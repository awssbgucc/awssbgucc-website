import Link from 'next/link';
import type { ProjectStatus, SubmissionStatus } from '@/generated/prisma/enums';
import { Pill, SectionHead } from '@/components/builder/ui';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import { Avatar } from '@/components/ui/Avatar';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { ProjectCard } from './ProjectCard';

const BUTTON = 'inline-flex min-h-10 items-center border border-border-strong px-3.5 font-display text-[13px] font-medium text-text-strong hover:border-text-strong';

const SUBMISSION: Record<SubmissionStatus, { label: string; tone: 'plain' | 'ok' | 'warn' }> = {
  PENDING: { label: 'In review', tone: 'plain' },
  APPROVED: { label: 'Approved', tone: 'ok' },
  CHANGES_REQUESTED: { label: 'Changes requested', tone: 'warn' },
  REJECTED: { label: 'Not accepted', tone: 'plain' },
};

const PROJECT: Record<ProjectStatus, { label: string; tone: 'plain' | 'ok' | 'warn' | 'line' }> = {
  DRAFT: { label: 'Draft', tone: 'line' },
  PENDING: { label: 'In review', tone: 'plain' },
  APPROVED: { label: 'Approved', tone: 'ok' },
  REJECTED: { label: 'Not approved', tone: 'warn' },
};

/* Challenges */

export async function ChallengesTab({ userId, now }: { userId: string; now: Date }) {
  const [challenges, rule] = await Promise.all([
    db.challenge.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { endsAt: 'asc' },
      select: {
        id: true,
        slug: true,
        title: true,
        startsAt: true,
        endsAt: true,
        xp: true,
        event: { select: { title: true } },
        submissions: { where: { userId }, select: { status: true } },
      },
    }),
    db.awardRule.findUnique({ where: { reason: 'SUBMISSION_APPROVED' } }),
  ]);
  const ruleXp = rule?.active ? rule.xp : 0;
  const open = challenges.filter((c) => c.startsAt <= now && c.endsAt >= now);
  const coming = challenges.filter((c) => c.startsAt > now);
  const closed = challenges.filter((c) => c.endsAt < now).reverse().slice(0, 8);

  const row = (c: (typeof challenges)[number], when: string, kind: 'open' | 'coming' | 'closed') => {
    const mine = c.submissions[0]?.status;
    return (
      <li key={c.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-b border-border py-[18px] sm:grid-cols-[auto_minmax(0,1fr)_auto]">
        <GlyphTile glyph="link" tone="pink" className={`size-11 ${kind === 'closed' ? 'opacity-40' : ''}`} />
        <div className="min-w-0">
          <h3 className={`text-lg leading-snug font-semibold ${kind === 'closed' ? 'text-text-muted' : 'text-text-strong'}`}>
            <Link href={`/builder/challenges/${c.slug}`} className="underline-offset-4 hover:underline">
              {c.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-text-muted">
            {c.event ? `Set after ${c.event.title}. ` : ''}
            {when}
          </p>
        </div>
        <div className="col-start-2 flex flex-wrap items-center gap-3 sm:col-start-auto sm:justify-end">
          {mine ? (
            <Pill tone={SUBMISSION[mine].tone}>{SUBMISSION[mine].label}</Pill>
          ) : kind === 'closed' ? (
            <span className="font-display text-[13px] text-text-muted">You did not enter</span>
          ) : (
            <span className="font-display text-[15px] font-semibold text-lime">+{c.xp ?? ruleXp} XP</span>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="open-title">
        <SectionHead id="open-title" title="Open now" meta={open.length > 0 ? `${open.length} open` : undefined} />
        {open.length === 0 ? (
          <p className="py-5 text-sm text-text-muted">No challenge is open right now. The next one is usually set at the monthly meeting.</p>
        ) : (
          <ul>{open.map((c) => row(c, `Closes ${formatDate(c.endsAt)}`, 'open'))}</ul>
        )}
      </section>
      {coming.length > 0 && (
        <section aria-labelledby="coming-title">
          <SectionHead id="coming-title" title="Coming up" />
          <ul>{coming.map((c) => row(c, `Opens ${formatDate(c.startsAt)}`, 'coming'))}</ul>
        </section>
      )}
      {closed.length > 0 && (
        <section aria-labelledby="closed-title">
          <SectionHead id="closed-title" title="Closed" />
          <ul>{closed.map((c) => row(c, `Closed ${formatDate(c.endsAt)}`, 'closed'))}</ul>
        </section>
      )}
    </div>
  );
}

/* Projects */

export async function ProjectsTab({ userId, savedOnly }: { userId: string; savedOnly: boolean }) {
  const [mine, shared, kudos, saved, rule] = await Promise.all([
    db.project.findMany({ where: { ownerId: userId }, orderBy: { updatedAt: 'desc' } }),
    db.project.findMany({
      where: { status: 'APPROVED', ...(savedOnly ? { bookmarks: { some: { userId } } } : {}) },
      include: { _count: { select: { kudos: true } }, owner: { select: { profile: { select: { handle: true, visibility: true } } } } },
      orderBy: { reviewedAt: 'desc' },
      take: 24,
    }),
    db.projectKudo.findMany({ where: { userId }, select: { projectId: true } }),
    db.projectBookmark.findMany({ where: { userId }, select: { projectId: true } }),
    db.awardRule.findUnique({ where: { reason: 'PROJECT_APPROVED' } }),
  ]);
  const kudoSet = new Set(kudos.map((k) => k.projectId));
  const savedSet = new Set(saved.map((b) => b.projectId));

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="yours-title">
        <SectionHead id="yours-title" title="Yours" meta={rule?.active ? `+${rule.xp} XP when approved` : undefined} />
        <ul>
          {mine.map((project) => (
            <li key={project.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-4">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-text-strong">
                  <Link href={`/builder/projects/${project.id}`} className="underline-offset-4 hover:underline">
                    {project.title}
                  </Link>
                </h3>
                <p className="mt-0.5 font-display text-[13px] text-text-muted">Updated {formatDate(project.updatedAt)}</p>
              </div>
              <span className="flex items-center gap-3">
                <Pill tone={PROJECT[project.status].tone}>{PROJECT[project.status].label}</Pill>
                {project.status === 'DRAFT' && (
                  <Link href={`/builder/projects/${project.id}`} className={BUTTON}>
                    Continue
                  </Link>
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex flex-wrap items-center gap-4">
          <Link href="/builder/projects/new" className="inline-flex min-h-11 items-center bg-primary px-5 font-display text-sm font-semibold text-on-primary hover:bg-primary/90">
            Add project
          </Link>
          <span className="text-sm text-text-muted">{mine.length === 0 ? 'Something you built with AWS. Nothing goes public until a reviewer approves it.' : 'Approved projects go on the public projects page.'}</span>
        </p>
      </section>

      <section aria-labelledby="members-title">
        <SectionHead
          id="members-title"
          title="From members"
          meta={
            <Link href={savedOnly ? '/builder/build?tab=projects' : '/builder/build?tab=projects&saved=1'} aria-pressed={savedOnly} className="normal-case underline underline-offset-4 hover:text-text-strong">
              {savedOnly ? 'Show all' : `Saved only (${savedSet.size})`}
            </Link>
          }
        />
        {shared.length === 0 ? (
          <p className="py-5 text-sm text-text-muted">{savedOnly ? 'Save a project to find it here.' : 'Approved member projects show here.'}</p>
        ) : (
          <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shared.map((p) => (
              <ProjectCard
                key={p.id}
                project={{
                  id: p.id,
                  slug: p.slug,
                  title: p.title,
                  summary: p.summary,
                  stack: p.stack,
                  owner: p.owner?.profile && p.owner.profile.visibility !== 'PRIVATE' ? p.owner.profile.handle : null,
                }}
                initialKudos={p._count.kudos}
                initialHasKudo={kudoSet.has(p.id)}
                initialBookmarked={savedSet.has(p.id)}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/* People */

export async function PeopleTab({ query, collabOnly }: { query: string; collabOnly: boolean }) {
  const members = await db.memberProfile.findMany({
    where: {
      status: 'ACTIVE',
      onboardedAt: { not: null },
      visibility: { in: ['MEMBERS', 'PUBLIC'] },
      ...(collabOnly ? { openToCollaborate: true } : {}),
      ...(query
        ? {
            OR: [
              { displayName: { contains: query, mode: 'insensitive' } },
              { handle: { contains: query, mode: 'insensitive' } },
              { programme: { contains: query, mode: 'insensitive' } },
              { collabFocus: { contains: query, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: { user: { select: { _count: { select: { checkIns: true } } } } },
    orderBy: [{ openToCollaborate: 'desc' }, { displayName: 'asc' }],
    take: 60,
  });
  const toggle = new URLSearchParams({ tab: 'people', ...(query ? { q: query } : {}), ...(collabOnly ? {} : { collab: '1' }) });

  return (
    <section aria-labelledby="people-title">
      <h2 id="people-title" className="sr-only">
        People
      </h2>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form role="search" action="/builder/build" className="flex flex-1 gap-2">
          <input type="hidden" name="tab" value="people" />
          {collabOnly && <input type="hidden" name="collab" value="1" />}
          <label htmlFor="people-q" className="sr-only">
            Search people
          </label>
          <input
            id="people-q"
            name="q"
            defaultValue={query}
            placeholder="Name, handle, programme or focus"
            className="min-h-11 w-full border border-input-border bg-input px-3 text-base text-text-strong placeholder:text-text-faint focus:border-focus focus:outline-none"
          />
          <button type="submit" className="min-h-11 bg-primary px-4 font-display text-sm font-semibold text-on-primary">
            Search
          </button>
        </form>
        <Link
          href={`/builder/build?${toggle.toString()}`}
          aria-pressed={collabOnly}
          className={`inline-flex min-h-11 items-center border px-3.5 font-display text-[13px] font-medium ${collabOnly ? 'border-sbg-green bg-sbg-green text-black' : 'border-border-strong text-text-muted hover:text-text-strong'}`}
        >
          Open to collaborate
        </Link>
      </div>

      {members.length === 0 ? (
        <p className="py-6 text-sm text-text-muted">{query || collabOnly ? 'Nobody matches that yet.' : 'No members have joined the directory yet.'}</p>
      ) : (
        <ul className="mt-5 border-t border-border-strong">
          {members.map((m) => {
            const stamps = m.user._count.checkIns;
            return (
              <li key={m.userId} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 border-b border-border py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                <Avatar name={m.displayName} accent={m.accentKey} frame={m.frameKey} />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-text-strong">
                    {m.visibility === 'PUBLIC' ? (
                      <Link href={`/builders/${m.handle}`} className="underline-offset-4 hover:underline">
                        {m.displayName}
                      </Link>
                    ) : (
                      m.displayName
                    )}
                    <span className="ml-2 font-display text-xs font-normal text-text-muted">@{m.handle}</span>
                  </p>
                  {m.programme && <p className="truncate text-sm text-text-muted">{m.programme}</p>}
                  {m.openToCollaborate && (
                    <p className="mt-1.5 inline-block border border-sbg-green px-1.5 py-0.5 font-display text-[11px] text-text-strong">Open to collaborate{m.collabFocus ? `: ${m.collabFocus}` : ''}</p>
                  )}
                </div>
                <span className="col-start-2 font-display text-[13px] text-text-muted sm:col-start-auto">
                  {stamps} {stamps === 1 ? 'stamp' : 'stamps'}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-4 text-[13px] text-text-muted">
        Only members who chose to be listed show here. Change yours in{' '}
        <Link href="/builder/me?tab=settings#privacy" className="underline underline-offset-4 hover:text-text-strong">
          Settings
        </Link>
        .
      </p>
    </section>
  );
}
