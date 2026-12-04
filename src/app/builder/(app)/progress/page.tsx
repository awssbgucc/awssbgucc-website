import { Award, Flame } from 'lucide-react';
import type { Metadata } from 'next';
import { PageTitle, Panel } from '@/components/builder/ui';
import { XpRing } from '@/components/builder/XpRing';
import { ActivityCalendar } from '@/components/ui/ActivityCalendar';
import { Badge } from '@/components/ui/Badge';
import { ParticipationGrid } from '@/components/ui/ParticipationGrid';
import { Progress } from '@/components/ui/Progress';
import { Stat } from '@/components/ui/Stat';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { criterionCounts } from '@/lib/platform/engine';
import { activityDays, memberRecord } from '@/lib/platform/member-data';
import { CRITERION_LABELS, LEVEL_THRESHOLDS, REFERRAL_MONTHLY_CAP } from '@/lib/platform/rules';
import { RoadmapPanel } from './RoadmapPanel';

export const metadata: Metadata = { title: 'Progress' };

const REASONS: Record<string, string> = {
  CHECK_IN: 'Check-in',
  SUBMISSION_APPROVED: 'Approved submission',
  PROJECT_APPROVED: 'Approved project',
  REFERRAL: 'Referral',
  ACHIEVEMENT: 'Achievement',
  ADJUSTMENT: 'Adjustment by the team',
  REDEMPTION: 'Redemption',
  REFUND: 'Refund',
};

export default async function ProgressPage() {
  const { user, profile } = await requireMember();
  const [record, counts, achievements, owned, ledger, rules, days, trackRows, submittedCerts] = await Promise.all([
    memberRecord(user.id),
    criterionCounts(user.id),
    db.achievement.findMany({ where: { active: true }, orderBy: { order: 'asc' } }),
    db.memberAchievement.findMany({ where: { userId: user.id } }),
    db.ledgerEntry.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 50 }),
    db.awardRule.findMany({ where: { active: true } }),
    activityDays(user.id),
    db.studyTrackProgress.findMany({ where: { userId: user.id }, select: { trackKey: true, completedIds: true } }),
    db.memberCertification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } }),
  ]);

  const earned = new Map(owned.map((o) => [o.achievementId, o.awardedAt]));
  const { level } = record;
  const trackProgressMap = Object.fromEntries(trackRows.map((row) => [row.trackKey, row.completedIds]));

  return (
    <div className="flex flex-col gap-6">
      <PageTitle
        label="Progress"
        title="Your record and roadmap"
        intro="Your record reflects verified participation: session check-ins, reviewed challenges and approved projects. Signing in alone does not earn XP."
        action={
          <nav aria-label="Page sections" className="flex flex-wrap gap-2">
            {[
              ['#overview', 'Overview'],
              ['#roadmap', 'AWS Roadmap'],
              ['#achievements', 'Achievements'],
              ['#history', 'History'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="inline-flex min-h-9 items-center rounded-full border border-border-strong bg-card px-3 text-xs font-medium text-text-strong hover:border-text-muted"
              >
                {label}
              </a>
            ))}
          </nav>
        }
      />

      {/* Level hero + Streak callout */}
      <div id="overview" className="grid gap-6 lg:grid-cols-3 scroll-mt-20">
        <div className="portal-hero-card p-5 sm:p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-6">
            <XpRing level={level.level} progress={level.progress} xp={record.xp} toNext={level.toNext} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="type-label text-lime">Level {level.level}</p>
              <p className="mt-1 font-display text-lg font-medium text-text-strong sm:text-xl">
                {level.next === null ? `${level.xp} XP, top level` : `${level.xp} of ${level.next} XP`}
              </p>
              <Progress value={level.progress} label={`Progress to level ${level.level + 1}`} className="mt-3" />
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Stat value={record.xp} label="XP" />
                <Stat value={record.credits} label="Credits" />
                <Stat value={record.streak.current} label="Streak" hint={`Best: ${record.streak.longest}`} />
                <Stat value={record.counts.sessions} label="Sessions" />
              </div>
            </div>
          </div>
        </div>

        <Panel tone="mint" title="How streaks work">
          <div className="flex items-start gap-3">
            <Flame size={20} aria-hidden className="mt-0.5 shrink-0 text-lime" />
            <p className="text-sm leading-relaxed text-text-muted">
              Streaks count consecutive group sessions with check-in enabled, not calendar days. Breaks between campus weeks never reset your streak, though missing a checked session does.
            </p>
          </div>
        </Panel>
      </div>

      {/* Participation grids */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Session attendance">{record.sessions.length === 0 ? <p className="text-sm text-text-muted">No session has run check-in yet.</p> : <ParticipationGrid sessions={record.sessions} attended={record.attended} />}</Panel>
        <Panel title="Activity calendar">
          <ActivityCalendar days={days} />
        </Panel>
      </div>

      {/* AWS Certification Roadmap + Credly submission */}
      <RoadmapPanel
        initialActiveKey={profile.activeTrackKey ?? 'clf-c02'}
        initialProgress={trackProgressMap}
        defaultName={profile.displayName}
        submittedCerts={submittedCerts.map((c) => ({
          id: c.id,
          certName: c.certName,
          certCode: c.certCode,
          credlyUrl: c.credlyUrl,
          status: c.status,
          createdAt: formatDate(c.createdAt),
        }))}
      />

      {/* Achievements */}
      <Panel
        id="achievements"
        tone="purple"
        title="Achievements"
        className="scroll-mt-20"
        action={
          <span className="type-label text-lime">
            {earned.size} of {achievements.length}
          </span>
        }
      >
        {achievements.length === 0 ? (
          <p className="text-sm text-text-muted">No achievements are set up yet.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.map((a) => {
              const at = earned.get(a.id);
              const current = Math.min(counts[a.criterion], a.threshold);
              return (
                <li key={a.id} className={`rounded-md border p-4 ${at ? 'achievement-earned border-lime/40 bg-lime/5' : 'border-border-strong bg-bg'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Award size={16} aria-hidden className={at ? 'text-lime' : 'text-text-muted'} />
                      <p className={`font-semibold ${at ? 'text-text-strong' : 'text-text-muted'}`}>{a.title}</p>
                    </div>
                    {at ? (
                      <Badge tone="lime">Earned</Badge>
                    ) : (
                      <span className="font-display text-xs text-text-muted">
                        {current}/{a.threshold}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-text-muted">{a.description}</p>
                  {!at && <Progress value={current / a.threshold} label={`${a.title} progress`} className="mt-3" />}
                  <p className="type-label mt-3 text-[11px] text-text-muted">
                    {at ? `Earned ${formatDate(at)}` : `${CRITERION_LABELS[a.criterion]}: ${a.threshold}`}
                    {(a.xp > 0 || a.credits > 0) && `, +${a.xp} XP, +${a.credits} cr`}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      {/* History ledger + Rules & Levels */}
      <div id="history" className="grid gap-6 scroll-mt-20 lg:grid-cols-[1fr_340px]">
        <Panel title="History">
          {ledger.length === 0 ? (
            <p className="text-sm text-text-muted">No activity yet. Your first session check-in will appear here.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead>
                  <tr className="text-text-muted">
                    <th className="border-b border-border-strong py-2 pr-4 font-medium">Date</th>
                    <th className="border-b border-border-strong py-2 pr-4 font-medium">What</th>
                    <th className="border-b border-border-strong py-2 pr-4 text-right font-medium">XP</th>
                    <th className="border-b border-border-strong py-2 text-right font-medium">Credits</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.map((entry) => (
                    <tr key={entry.id}>
                      <td className="border-b border-border py-2.5 pr-4 font-display text-xs text-text-muted">{formatDate(entry.createdAt)}</td>
                      <td className="border-b border-border py-2.5 pr-4">
                        <span className="block text-text-strong">{entry.note ?? REASONS[entry.reason]}</span>
                        <span className="text-xs text-text-muted">{REASONS[entry.reason]}</span>
                      </td>
                      <td className={`border-b border-border py-2.5 pr-4 text-right font-display ${entry.xp > 0 ? 'text-lime' : ''}`}>{entry.xp || ''}</td>
                      <td className="border-b border-border py-2.5 text-right font-display">{entry.credits || ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title="How points work">
            <ul className="flex flex-col gap-3 text-sm">
              {rules.map((rule) => (
                <li key={rule.reason} className="border-b border-border pb-3 last:border-b-0 last:pb-0">
                  <p className="text-text-strong">{rule.description}</p>
                  <p className="type-label mt-1 text-lime">
                    +{rule.xp} XP, +{rule.credits} credits
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-text-muted">
              Each milestone is awarded once. Referral rewards are capped at {REFERRAL_MONTHLY_CAP} per month. Removing a check-in reverses its award.
            </p>
          </Panel>

          <Panel title="Levels">
            <ol className="grid grid-cols-2 gap-x-6 gap-y-1.5 font-display text-sm">
              {LEVEL_THRESHOLDS.map((xp, index) => (
                <li key={xp} className={`flex justify-between rounded-sm px-2 py-0.5 ${index + 1 === level.level ? 'bg-lime/10 font-semibold text-lime' : 'text-text-muted'}`}>
                  <span>Level {index + 1}</span>
                  <span>{xp}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </div>
  );
}
