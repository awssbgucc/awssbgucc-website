import { Trophy } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageTitle } from '@/components/builder/ui';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { requireMember } from '@/lib/member';

export const metadata: Metadata = { title: 'Challenges' };

export default async function ChallengesPage() {
  const { user } = await requireMember();
  const now = new Date();
  const [challenges, mine, rule] = await Promise.all([
    db.challenge.findMany({ where: { status: 'PUBLISHED' }, orderBy: { endsAt: 'desc' }, include: { _count: { select: { submissions: { where: { status: 'APPROVED' } } } } } }),
    db.submission.findMany({ where: { userId: user.id }, select: { challengeId: true, status: true } }),
    db.awardRule.findUnique({ where: { reason: 'SUBMISSION_APPROVED' } }),
  ]);
  const status = new Map(mine.map((s) => [s.challengeId, s.status]));
  const open = challenges.filter((c) => c.startsAt <= now && c.endsAt >= now);
  const soon = challenges.filter((c) => c.startsAt > now);
  const closed = challenges.filter((c) => c.endsAt < now);
  const defaultXp = rule?.active ? rule.xp : 0;
  const defaultCredits = rule?.active ? rule.credits : 0;

  const list = (items: typeof challenges, empty: string) =>
    items.length === 0 ? (
      <p className="text-sm text-text-muted">{empty}</p>
    ) : (
      <ul className="grid gap-4 md:grid-cols-2">
        {items.map((c) => {
          const xp = c.xp ?? defaultXp;
          const credits = c.credits ?? defaultCredits;
          return (
            <li key={c.id}>
              <Link href={`/builder/challenges/${c.slug}`} className="portal-card-interactive flex h-full flex-col rounded-md border border-border-strong bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="type-label text-text-muted">
                    {c.endsAt < now ? 'Closed' : c.startsAt > now ? `Opens ${formatDate(c.startsAt)}` : `Closes ${formatDate(c.endsAt)}`}
                  </p>
                  {status.has(c.id) ? <StatusBadge status={status.get(c.id)!} /> : c.startsAt <= now && c.endsAt >= now ? <Badge tone="cyan">Open</Badge> : null}
                </div>
                <div className="mt-3 flex items-start gap-2.5">
                  <Trophy size={18} aria-hidden className="mt-1 shrink-0 text-purple" />
                  <p className="text-lg font-semibold text-text-strong">{c.title}</p>
                </div>
                <p className="mt-2 line-clamp-2 flex-1 text-sm text-text-muted">{c.summary}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="type-label text-text-muted">{c._count.submissions} approved</span>
                  {(xp > 0 || credits > 0) && (
                    <span className="font-display text-xs text-lime">
                      +{xp} XP · +{credits} cr
                    </span>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    );

  return (
    <>
      <PageTitle
        label="Challenges"
        title="Practice challenges"
        intro="Each challenge includes a brief, requirements and a deadline. A reviewer from the technical team checks your submission before XP and credits are awarded."
      />
      {challenges.length === 0 ? (
        <EmptyState label="No challenges yet">Challenges are posted after build sessions. You will get a notification when one opens.</EmptyState>
      ) : (
        <div className="flex flex-col gap-10">
          <section>
            <h2 className="type-label mb-4 text-text-muted">Open now ({open.length})</h2>
            {list(open, 'No challenge is open right now.')}
          </section>
          {soon.length > 0 && (
            <section>
              <h2 className="type-label mb-4 text-text-muted">Coming up ({soon.length})</h2>
              {list(soon, '')}
            </section>
          )}
          <section>
            <h2 className="type-label mb-4 text-text-muted">Closed ({closed.length})</h2>
            {list(closed, 'No closed challenges yet.')}
          </section>
        </div>
      )}
    </>
  );
}
