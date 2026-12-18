import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AdminForm } from '@/components/admin/AdminForm';
import { TextArea, TextField } from '@/components/admin/fields';
import { Pill, SectionHead } from '@/components/builder/ui';
import { Markdown } from '@/components/site/Markdown';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import { db } from '@/lib/db';
import { formatDate, formatTime } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { submitChallenge } from '../../../actions/challenges';

export const metadata: Metadata = { title: 'Challenge' };

type Props = { params: Promise<{ slug: string }> };

export default async function ChallengePage({ params }: Props) {
  const { user } = await requireMember();
  const { slug } = await params;
  const challenge = await db.challenge.findFirst({ where: { slug, status: 'PUBLISHED' }, include: { event: { select: { slug: true, title: true } } } });
  if (!challenge) notFound();
  const [submission, rule, board] = await Promise.all([
    db.submission.findUnique({ where: { challengeId_userId: { challengeId: challenge.id, userId: user.id } }, include: { history: { orderBy: { createdAt: 'desc' } } } }),
    db.awardRule.findUnique({ where: { reason: 'SUBMISSION_APPROVED' } }),
    challenge.leaderboardEnabled
      ? db.submission.findMany({
          where: { challengeId: challenge.id, status: 'APPROVED' },
          orderBy: [{ score: { sort: 'desc', nulls: 'last' } }, { reviewedAt: 'asc' }],
          take: 20,
          include: { user: { select: { profile: { select: { displayName: true, handle: true, showOnLeaderboards: true } } } } },
        })
      : Promise.resolve([]),
  ]);
  const now = new Date();
  const open = challenge.startsAt <= now && challenge.endsAt >= now;
  const editable = open && (!submission || submission.status === 'PENDING' || submission.status === 'CHANGES_REQUESTED');
  const xp = challenge.xp ?? (rule?.active ? rule.xp : 0);
  const credits = challenge.credits ?? (rule?.active ? rule.credits : 0);

  const status = submission
    ? { PENDING: { label: 'In review', tone: 'plain' as const }, APPROVED: { label: 'Approved', tone: 'ok' as const }, CHANGES_REQUESTED: { label: 'Changes requested', tone: 'warn' as const }, REJECTED: { label: 'Not accepted', tone: 'plain' as const } }[submission.status]
    : { label: 'Not started', tone: 'line' as const };

  return (
    <>
      <Link href="/builder/build" className="mb-3 inline-flex min-h-9 items-center font-display text-[13px] text-text-muted hover:text-text-strong">
        &lt; Build
      </Link>
      <header className="flex items-center gap-4 sm:gap-5">
        <GlyphTile glyph="link" tone="pink" className="size-14 flex-none sm:size-[72px]" />
        <div className="min-w-0">
          <h1 className="font-display text-[26px] leading-[1.1] font-medium tracking-[-0.03em] text-text-strong sm:text-4xl">{challenge.title}</h1>
          <p className="mt-2 font-display text-[13px] text-text-muted sm:text-sm">
            {open ? `Open, closes ${formatDate(challenge.endsAt)}, ${formatTime(challenge.endsAt)}` : now < challenge.startsAt ? `Opens ${formatDate(challenge.startsAt)}` : `Closed ${formatDate(challenge.endsAt)}`}
            <span className="ml-3 font-semibold text-lime">
              +{xp} XP, +{credits} credits
            </span>
          </p>
        </div>
      </header>

      <div className="mt-9 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,1fr)] lg:items-start lg:gap-9">
        <div className="flex min-w-0 flex-col gap-10">
          <section aria-labelledby="brief-title">
            <SectionHead id="brief-title" title="Brief" />
            <div className="pt-5">
              <Markdown>{challenge.brief}</Markdown>
            </div>
          </section>
          <section aria-labelledby="req-title">
            <SectionHead id="req-title" title="Requirements" />
            <div className="pt-5">
              <Markdown>{challenge.requirements}</Markdown>
            </div>
          </section>
          {challenge.rules && (
            <section aria-labelledby="rules-title">
              <SectionHead id="rules-title" title="Rules" />
              <div className="pt-5">
                <Markdown>{challenge.rules}</Markdown>
              </div>
            </section>
          )}
          {challenge.event && (
            <p className="text-sm text-text-muted">
              Set after{' '}
              <Link href={`/builder/sessions/${challenge.event.slug}`} className="underline underline-offset-4 hover:text-text-strong">
                {challenge.event.title}
              </Link>
              .
            </p>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="sub-title" className="border border-border-strong">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
              <h2 id="sub-title" className="font-display text-sm font-medium tracking-[0.08em] text-text-strong uppercase">
                Your submission
              </h2>
              <Pill tone={status.tone}>{status.label}</Pill>
            </div>
            <div className="px-5 py-5">
              {submission?.feedback && (
                <div className="mb-5 border border-border-strong p-4">
                  <p className="font-display text-xs tracking-[0.08em] text-text-muted uppercase">Reviewer feedback</p>
                  <p className="mt-2 text-sm whitespace-pre-line text-text-strong">{submission.feedback}</p>
                  {submission.score !== null && (
                    <p className="mt-2 font-display text-sm text-lime">
                      Score {submission.score} of {challenge.maxScore}
                    </p>
                  )}
                </div>
              )}
              {editable ? (
                <AdminForm framed={false} action={submitChallenge.bind(null, challenge.id)} submitLabel={submission ? 'Update submission' : 'Submit'}>
                  <TextField name="repoUrl" label="GitHub repository" defaultValue={submission?.repoUrl} help="Public repository with a README explaining what you built." />
                  <TextField name="demoUrl" label="Live link" defaultValue={submission?.demoUrl} help="Optional." />
                  <TextArea name="notes" label="Notes for the reviewer" defaultValue={submission?.notes} help="Optional. What you tried, trade-offs, or what you would improve next." />
                </AdminForm>
              ) : submission ? (
                <dl className="flex flex-col gap-3 text-sm">
                  <div>
                    <dt className="font-display text-xs tracking-[0.08em] text-text-muted uppercase">Repository</dt>
                    <dd>
                      <a href={submission.repoUrl} className="break-all underline underline-offset-4">
                        {submission.repoUrl}
                      </a>
                    </dd>
                  </div>
                  {submission.demoUrl && (
                    <div>
                      <dt className="font-display text-xs tracking-[0.08em] text-text-muted uppercase">Live link</dt>
                      <dd>
                        <a href={submission.demoUrl} className="break-all underline underline-offset-4">
                          {submission.demoUrl}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              ) : (
                <p className="text-sm text-text-muted">{now < challenge.startsAt ? 'Submissions open on the start date.' : 'This challenge has closed.'}</p>
              )}

              {submission && submission.history.length > 0 && (
                <ol className="mt-6 flex flex-col gap-2.5 border-t border-border pt-4">
                  {submission.history.map((h) => (
                    <li key={h.id} className="text-sm">
                      <span className="font-display text-xs text-text-muted">{formatDate(h.createdAt)}</span>{' '}
                      <span className="text-text-strong">{{ PENDING: 'Sent for review', APPROVED: 'Approved', CHANGES_REQUESTED: 'Changes requested', REJECTED: 'Not accepted' }[h.status]}</span>
                      {h.note && <span className="block text-text-muted">{h.note}</span>}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>

          {challenge.leaderboardEnabled && (
            <section aria-labelledby="lb-title">
              <SectionHead id="lb-title" title="Leaderboard" meta="Approved, opted in" />
              {board.length === 0 ? (
                <p className="py-4 text-sm text-text-muted">Approved submissions are ranked here by score, with earlier approvals first on a tie.</p>
              ) : (
                <ol className="border border-t-0 border-border-strong">
                  {board.map((entry, index) => {
                    const profile = entry.user.profile;
                    const me = entry.userId === user.id;
                    const named = profile?.showOnLeaderboards || me;
                    return (
                      <li key={entry.id} className={`grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-4 py-3 text-[15px] last:border-b-0 ${me ? 'bg-text-strong text-bg' : ''}`}>
                        <span className={`font-display text-sm font-semibold ${me ? '' : 'text-text-muted'}`}>{index + 1}</span>
                        <span className="truncate">{me ? 'You' : named ? profile?.displayName : 'A member'}</span>
                        <span className="font-display text-sm font-semibold">{entry.score ?? 'n/a'}</span>
                      </li>
                    );
                  })}
                </ol>
              )}
              <p className="mt-2.5 text-xs text-text-muted">Names show only for members who chose to appear on leaderboards.</p>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
