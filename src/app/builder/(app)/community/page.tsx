import { Search, Sparkles } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageTitle } from '@/components/builder/ui';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { db } from '@/lib/db';
import { requireMember } from '@/lib/member';
import { INTERESTS } from '@/lib/platform/customise';
import { ProjectCommunityCard } from './ProjectCommunityCard';

export const metadata: Metadata = { title: 'Members and projects' };

type Props = { searchParams: Promise<{ q?: string; interest?: string; collab?: string; saved?: string }> };

export default async function CommunityPage({ searchParams }: Props) {
  const { user, profile } = await requireMember();
  const { q = '', interest = '', collab = '', saved = '' } = await searchParams;
  const query = q.trim().slice(0, 60);
  const chosen = (INTERESTS as readonly string[]).includes(interest) ? interest : '';
  const collabOnly = collab === '1';
  const savedOnly = saved === '1';

  const [members, projects, myKudos, myBookmarks] = await Promise.all([
    db.memberProfile.findMany({
      where: {
        status: 'ACTIVE',
        onboardedAt: { not: null },
        visibility: { in: ['MEMBERS', 'PUBLIC'] },
        ...(chosen ? { interests: { has: chosen } } : {}),
        ...(collabOnly ? { openToCollaborate: true } : {}),
        ...(query
          ? {
              OR: [
                { displayName: { contains: query, mode: 'insensitive' } },
                { handle: { contains: query, mode: 'insensitive' } },
                { collabFocus: { contains: query, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ openToCollaborate: 'desc' }, { displayName: 'asc' }],
      take: 60,
    }),
    db.project.findMany({
      where: {
        status: 'APPROVED',
        ...(savedOnly ? { bookmarks: { some: { userId: user.id } } } : {}),
        ...(query ? { OR: [{ title: { contains: query, mode: 'insensitive' } }, { stack: { has: query } }] } : {}),
      },
      include: { _count: { select: { kudos: true } } },
      orderBy: { reviewedAt: 'desc' },
      take: 18,
    }),
    db.projectKudo.findMany({ where: { userId: user.id }, select: { projectId: true } }),
    db.projectBookmark.findMany({ where: { userId: user.id }, select: { projectId: true } }),
  ]);

  const kudoSet = new Set(myKudos.map((k) => k.projectId));
  const bookmarkSet = new Set(myBookmarks.map((b) => b.projectId));
  const hasFilters = Boolean(query || chosen || collabOnly || savedOnly);

  function filterUrl(overrides: Partial<{ q: string; interest: string; collab: string; saved: string }>) {
    const params = new URLSearchParams();
    const nq = overrides.q !== undefined ? overrides.q : query;
    const ni = overrides.interest !== undefined ? overrides.interest : chosen;
    const nc = overrides.collab !== undefined ? overrides.collab : collabOnly ? '1' : '';
    const ns = overrides.saved !== undefined ? overrides.saved : savedOnly ? '1' : '';
    if (nq) params.set('q', nq);
    if (ni) params.set('interest', ni);
    if (nc) params.set('collab', nc);
    if (ns) params.set('saved', ns);
    const qs = params.toString();
    return qs ? `/builder/community?${qs}` : '/builder/community';
  }

  return (
    <>
      <PageTitle
        label="Community"
        title="Members and projects"
        intro="Find study buddies, browse visible builders and give kudos to shipped AWS projects."
        action={
          <Link
            href="/builder/profile#collaborate"
            className="inline-flex min-h-10 items-center gap-2 rounded-sm border border-border-strong bg-card px-3.5 text-sm font-medium text-text-strong hover:border-text-muted"
          >
            <Sparkles size={14} aria-hidden className="text-lime" />
            <span>{profile.openToCollaborate ? 'Study buddy: On' : 'Turn on Study Buddy'}</span>
          </Link>
        }
      />

      {/* Filter form & quick toggles */}
      <div className="mb-8 rounded-md border border-border-strong bg-card p-4 sm:p-5">
        <form role="search" className="flex flex-col gap-3 sm:flex-row" action="/builder/community">
          <label htmlFor="q" className="sr-only">
            Search members and projects
          </label>
          <div className="relative flex-1">
            <Search size={16} aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-muted" />
            <input
              id="q"
              name="q"
              defaultValue={query}
              placeholder="Search by name, @handle, focus or AWS service"
              className="min-h-11 w-full rounded-sm border border-input-border bg-input pr-3 pl-9 text-base text-text-strong placeholder:text-text-faint focus:border-focus focus:outline-none"
            />
          </div>
          <label htmlFor="interest" className="sr-only">
            Interest
          </label>
          <select id="interest" name="interest" defaultValue={chosen} className="min-h-11 rounded-sm border border-input-border bg-input px-3 text-base text-text-strong">
            <option value="">Any interest</option>
            {INTERESTS.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
          {collabOnly && <input type="hidden" name="collab" value="1" />}
          {savedOnly && <input type="hidden" name="saved" value="1" />}
          <button type="submit" className="min-h-11 rounded-sm bg-primary px-5 text-sm font-medium text-on-primary hover:bg-primary/90">
            Search
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <Link
            href={filterUrl({ collab: collabOnly ? '' : '1' })}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
              collabOnly ? 'border-lime bg-lime/10 text-lime' : 'border-border-strong bg-bg text-text-muted hover:text-text-strong'
            }`}
          >
            <Sparkles size={12} aria-hidden />
            <span>Open to collaborate</span>
          </Link>
          <Link
            href={filterUrl({ saved: savedOnly ? '' : '1' })}
            className={`inline-flex min-h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors ${
              savedOnly ? 'border-cyan bg-cyan/10 text-cyan' : 'border-border-strong bg-bg text-text-muted hover:text-text-strong'
            }`}
          >
            Saved projects ({bookmarkSet.size})
          </Link>
          {hasFilters && (
            <Link href="/builder/community" className="ml-auto text-xs font-medium text-text-muted underline underline-offset-4 hover:text-text-strong">
              Reset filters
            </Link>
          )}
        </div>
      </div>

      {/* Members grid */}
      <section aria-labelledby="members-heading">
        <h2 id="members-heading" className="type-label mb-4 text-text-muted">
          Members ({members.length})
        </h2>
        {members.length === 0 ? (
          <EmptyState label="No members to show">
            {hasFilters ? 'No visible members match those filters.' : 'No members have opted in to the directory yet.'}
          </EmptyState>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m) => (
              <li key={m.userId} className="portal-card-interactive flex gap-4 rounded-md border border-border-strong bg-card p-4">
                <Avatar name={m.displayName} accent={m.accentKey} frame={m.frameKey} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {m.visibility === 'PUBLIC' ? (
                      <Link href={`/builders/${m.handle}`} className="truncate font-semibold text-text-strong underline-offset-4 hover:underline">
                        {m.displayName}
                      </Link>
                    ) : (
                      <p className="truncate font-semibold text-text-strong">{m.displayName}</p>
                    )}
                  </div>
                  <p className="font-display text-xs text-text-muted">@{m.handle}</p>
                  {m.programme && <p className="mt-1 truncate text-xs text-text-muted">{m.programme}</p>}
                  {m.openToCollaborate && (
                    <div className="mt-2 rounded-sm border border-lime/35 bg-lime/8 px-2.5 py-1.5">
                      <p className="flex items-center gap-1 text-[11px] font-medium text-lime">
                        <Sparkles size={11} aria-hidden />
                        <span>{m.collabFocus || 'Open to collaborate'}</span>
                      </p>
                      {m.collabNote && <p className="mt-0.5 line-clamp-2 text-xs text-text-muted">{m.collabNote}</p>}
                    </div>
                  )}
                  {m.interests.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {m.interests.slice(0, 3).map((i) => (
                        <Badge key={i}>{i}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Approved projects */}
      <section aria-labelledby="projects-heading" className="mt-12">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="projects-heading" className="type-label text-text-muted">
            {savedOnly ? `Saved projects (${projects.length})` : `Approved projects (${projects.length})`}
          </h2>
        </div>
        {projects.length === 0 ? (
          <EmptyState label={savedOnly ? 'No saved projects yet' : 'No projects yet'}>
            {savedOnly ? 'Bookmark projects below to find them quickly here.' : 'Approved projects appear here and on the public projects page.'}
          </EmptyState>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <ProjectCommunityCard
                key={p.id}
                project={{ id: p.id, slug: p.slug, title: p.title, summary: p.summary, stack: p.stack, imageUrl: p.imageUrl }}
                initialKudos={p._count.kudos}
                initialHasKudo={kudoSet.has(p.id)}
                initialBookmarked={bookmarkSet.has(p.id)}
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
