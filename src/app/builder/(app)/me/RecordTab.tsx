import Link from 'next/link';
import { LevelMeter } from '@/components/builder/LevelMeter';
import { StampPass } from '@/components/builder/StampPass';
import { Cells, Pill, SectionHead } from '@/components/builder/ui';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { criterionCounts } from '@/lib/platform/engine';
import type { memberRecord } from '@/lib/platform/member-data';
import { stampSlots } from '@/lib/platform/portal';
import { CRITERION_LABELS, LEVEL_THRESHOLDS, REFERRAL_MONTHLY_CAP } from '@/lib/platform/rules';
import type { PassProfile } from '@/components/builder/StampPass';
import { CertForm } from './CertForm';

const REASONS: Record<string, string> = {
  CHECK_IN: 'Checked in at a meeting',
  SUBMISSION_APPROVED: 'Challenge approved',
  PROJECT_APPROVED: 'Project approved',
  REFERRAL: 'A friend you invited counted',
  ACHIEVEMENT: 'Achievement',
  ADJUSTMENT: 'Adjusted by the core team',
  REDEMPTION: 'Spent on a reward',
  REFUND: 'Refund',
};

const RULE_LABELS: Record<string, string> = {
  CHECK_IN: 'Check in at a meeting',
  SUBMISSION_APPROVED: 'Challenge approved',
  PROJECT_APPROVED: 'Project approved',
  REFERRAL: 'A friend you invited counts',
};

type Record_ = Awaited<ReturnType<typeof memberRecord>>;

function Stat({ value, label, wide = false, children }: { value: string | number; label: string; wide?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`border-border px-5 py-[18px] ${wide ? 'col-span-2 border-b' : 'border-b odd:border-r [&:nth-last-child(-n+2)]:border-b-0'}`}>
      <p className="font-display text-[30px] leading-none font-medium tracking-[-0.03em] text-text-strong sm:text-[34px]">{value}</p>
      <p className="mt-2 font-display text-xs font-medium tracking-[0.06em] text-text-muted uppercase">{label}</p>
      {children}
    </div>
  );
}

export async function RecordTab({ userId, profile, record, now }: { userId: string; profile: PassProfile; record: Record_; now: Date }) {
  const [counts, achievements, owned, ledger, rules, certs] = await Promise.all([
    criterionCounts(userId),
    db.achievement.findMany({ where: { active: true }, orderBy: { order: 'asc' } }),
    db.memberAchievement.findMany({ where: { userId } }),
    db.ledgerEntry.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 30 }),
    db.awardRule.findMany({ where: { active: true } }),
    db.memberCertification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
  ]);
  const earned = new Map(owned.map((o) => [o.achievementId, o.awardedAt]));
  const { level } = record;
  const slots = stampSlots(record.sessions, record.attended, now);

  return (
    <div className="flex flex-col gap-12">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start">
        <StampPass
          profile={profile}
          slots={slots}
          stamps={record.counts.sessions}
          action={
            <Link href="/builder/me?tab=rewards#style" className="hidden min-h-9 flex-none items-center border border-border-strong bg-bg px-3 font-display text-xs font-medium text-text-strong hover:border-text-strong sm:inline-flex">
              Style pass
            </Link>
          }
        />
        <div className="grid grid-cols-2 border border-border-strong">
          <Stat wide value={`LV ${level.level}`} label={level.next === null ? 'Top level' : `${level.toNext} XP to level ${level.level + 1}`}>
            <LevelMeter progress={level.progress} label={`Progress to level ${level.level + 1}`} className="mt-3.5" />
          </Stat>
          <Stat value={record.xp} label="XP" />
          <Stat value={record.credits} label="Credits" />
          <Stat value={record.streak.current} label={`In a row, best ${record.streak.longest}`} />
          <Stat value={record.counts.sessions} label="Meetings" />
        </div>
      </div>

      <section aria-labelledby="ach-title">
        <SectionHead id="ach-title" title="Achievements" meta={`${earned.size} of ${achievements.length}`} />
        {achievements.length === 0 ? (
          <p className="py-5 text-sm text-text-muted">No achievements are set up yet.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-4">
            {achievements.map((a) => {
              const at = earned.get(a.id);
              const current = Math.min(counts[a.criterion], a.threshold);
              const cells = a.threshold <= 6 ? Array.from({ length: a.threshold }, (_, i) => (i < current ? 'on' : 'off') as 'on' | 'off') : null;
              return (
                <li key={a.id} className={`flex min-h-[150px] flex-col gap-2 p-4 ${at ? 'border border-text-strong bg-text-strong text-bg' : 'border border-dashed border-text-faint'}`}>
                  <span className={`font-display text-[40px] leading-none font-medium tracking-[-0.03em] ${at ? '' : 'text-text-faint'}`}>{a.threshold}</span>
                  <h3 className={`text-[15px] leading-snug font-semibold ${at ? '' : 'text-text-muted'}`}>{a.title}</h3>
                  <p className={`text-xs ${at ? 'opacity-75' : 'text-text-muted'}`}>{CRITERION_LABELS[a.criterion]}</p>
                  <div className="mt-auto">
                    {at ? (
                      <p className="font-display text-xs font-medium">Earned {formatDate(at)}</p>
                    ) : cells ? (
                      <Cells cells={cells} label={`${current} of ${a.threshold}`} />
                    ) : (
                      <p className="font-display text-xs text-text-muted">
                        {current} of {a.threshold}
                      </p>
                    )}
                    {(a.xp > 0 || a.credits > 0) && <p className={`mt-1.5 font-display text-xs ${at ? 'opacity-75' : 'text-text-faint'}`}>+{a.xp} XP{a.credits > 0 ? `, +${a.credits} credits` : ''}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="cert-title">
        <SectionHead id="cert-title" title="Certifications" />
        <p className="mt-4 mb-4 max-w-[62ch] text-[15px] text-text-muted">Passed an AWS Certification exam? Add the Credly badge and the core team checks it. Checked certifications show on the certifications page.</p>
        {certs.length > 0 && (
          <ul className="mb-4">
            {certs.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 border-b border-border py-3">
                <div className="min-w-0">
                  <a href={c.credlyUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-text-strong underline-offset-4 hover:underline">
                    {c.certName}
                  </a>
                  <p className="font-display text-xs text-text-muted">
                    {c.certCode ? `${c.certCode}, ` : ''}added {formatDate(c.createdAt)}
                  </p>
                </div>
                <Pill tone={c.status === 'PUBLISHED' ? 'ok' : 'plain'}>{c.status === 'PUBLISHED' ? 'Checked' : 'Waiting'}</Pill>
              </li>
            ))}
          </ul>
        )}
        <CertForm />
      </section>

      <section aria-labelledby="hist-title">
        <SectionHead id="hist-title" title="History" meta={ledger.length === 30 ? 'Latest 30' : undefined} />
        {ledger.length === 0 ? (
          <p className="py-5 text-sm text-text-muted">Nothing yet. Your first check-in shows here.</p>
        ) : (
          <ul>
            {ledger.map((entry) => (
              <li key={entry.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 border-b border-border py-3.5 sm:grid-cols-[128px_minmax(0,1fr)_auto]">
                <span className="order-3 col-span-2 font-display text-xs whitespace-nowrap text-text-muted sm:order-none sm:col-span-1 sm:text-[13px]">{formatDate(entry.createdAt)}</span>
                <span className="min-w-0 text-[15px] text-text-strong">{entry.note ?? REASONS[entry.reason]}</span>
                <span className="text-right font-display text-[13px] whitespace-nowrap">
                  {entry.xp !== 0 && <span className={entry.xp > 0 ? 'font-semibold text-lime' : 'text-text-muted'}>{entry.xp > 0 ? `+${entry.xp}` : entry.xp} XP</span>}
                  {entry.xp !== 0 && entry.credits !== 0 && <span className="text-text-muted">, </span>}
                  {entry.credits !== 0 && <span className="text-text-muted">{entry.credits > 0 ? `+${entry.credits}` : entry.credits} cr</span>}
                </span>
              </li>
            ))}
          </ul>
        )}

        <details className="mt-5 border border-border-strong">
          <summary className="cursor-pointer px-[18px] py-3.5 font-display text-[13px] font-medium tracking-[0.06em] text-text-strong uppercase">How XP works</summary>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-7 px-[18px] pb-[18px] md:grid-cols-2">
            <div>
              <table className="w-full text-sm">
                <tbody>
                  {rules
                    .filter((r) => RULE_LABELS[r.reason])
                    .map((r) => (
                      <tr key={r.reason}>
                        <td className="border-b border-border py-2">{RULE_LABELS[r.reason]}</td>
                        <td className="border-b border-border py-2 text-right font-display text-text-strong">
                          {r.xp} XP, {r.credits} credits
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-text-muted">
                Each award is given once. Invites count up to {REFERRAL_MONTHLY_CAP} a month. A removed check-in takes its award back. Signing in alone earns nothing.
              </p>
            </div>
            <table className="w-full text-sm">
              <tbody>
                {LEVEL_THRESHOLDS.slice(1).map((xp, i) => (
                  <tr key={xp} className={i + 2 === level.level ? 'font-semibold text-lime' : ''}>
                    <td className="border-b border-border py-2">Level {i + 2}</td>
                    <td className="border-b border-border py-2 text-right font-display">{xp.toLocaleString('en-GB')} XP</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
    </div>
  );
}
