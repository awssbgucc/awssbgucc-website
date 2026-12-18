import { CopyButton } from '@/app/builder/(app)/CopyButton';
import type { PassProfile } from '@/components/builder/StampPass';
import { Cells, Pill, SectionHead } from '@/components/builder/ui';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { type CustomKind, OPTIONS, ownedKeys } from '@/lib/platform/customise';
import { type memberRecord, ownedRewardValues, referralSummary } from '@/lib/platform/member-data';
import { stampSlots } from '@/lib/platform/portal';
import { redemptionError } from '@/lib/platform/rules';
import { SITE_URL } from '@/lib/site';
import { PassStudio, type StyleOption } from './PassStudio';
import { RedeemButton } from './RedeemButton';

const STYLE_KINDS: CustomKind[] = ['BANNER', 'ACCENT', 'FRAME', 'TITLE'];

export async function RewardsTab({ userId, profile, referralCode, record, now }: { userId: string; profile: PassProfile; referralCode: string; record: Awaited<ReturnType<typeof memberRecord>>; now: Date }) {
  const [rewards, redemptions, owned, invites] = await Promise.all([
    db.reward.findMany({ where: { available: true }, orderBy: [{ kind: 'asc' }, { order: 'asc' }] }),
    db.redemption.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, include: { reward: true } }),
    ownedRewardValues(userId),
    referralSummary(userId),
  ]);
  const credits = record.credits;
  const active = redemptions.filter((r) => r.status !== 'CANCELLED');
  const offer = (reward: (typeof rewards)[number]) => {
    const taken = active.filter((r) => r.rewardId === reward.id).length;
    return { id: reward.id, cost: reward.cost, disabledReason: taken >= reward.perMemberLimit ? 'You have this.' : redemptionError({ reward, balance: credits, alreadyRedeemed: taken }) };
  };

  const options: StyleOption[] = STYLE_KINDS.flatMap((kind) => {
    const keys = ownedKeys(kind, owned);
    const list: StyleOption[] = kind === 'TITLE' ? [{ kind, key: null, label: 'No title', owned: true, reward: null }] : [];
    for (const option of OPTIONS[kind]) {
      const isOwned = keys.has(option.key);
      // When two listings sell the same style, offer the cheaper one.
      const reward = rewards.filter((r) => r.kind === kind && r.value === option.key).sort((a, b) => a.cost - b.cost)[0];
      if (!isOwned && !reward) continue;
      list.push({ kind, key: option.key, label: option.label, owned: isOwned, reward: !isOwned && reward ? offer(reward) : null });
    }
    return list;
  });
  const swag = rewards.filter((r) => !STYLE_KINDS.includes(r.kind as CustomKind));
  const inviteUrl = `${SITE_URL}/r/${referralCode}`;
  const slots = stampSlots(record.sessions, record.attended, now);

  return (
    <div className="flex flex-col gap-12">
      <div>
        <p className="flex items-baseline gap-3.5">
          <span className="font-display text-[52px] leading-none font-medium tracking-[-0.04em] text-text-strong sm:text-[64px]">{credits}</span>
          <span className="font-display text-sm text-text-muted">credits to spend</span>
        </p>
        <p className="mt-2 text-[15px] text-text-muted">Credits come with XP: every check-in, approved challenge, project and friend adds some. Spending them never lowers your XP.</p>
      </div>

      <section id="invite" aria-labelledby="invite-title" className="scroll-mt-20">
        <SectionHead id="invite-title" title="Invite friends" meta={`${invites.counted} counted, ${invites.joined} joined`} />
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-[15px] text-text-muted">Share your link. A friend counts once they check in at a meeting or get a challenge approved.</p>
            <div className="flex h-[52px] border border-border-strong">
              <span className="flex min-w-0 flex-1 items-center overflow-hidden bg-bg px-3.5 font-display text-[15px] font-medium whitespace-nowrap text-text-strong">{inviteUrl.replace(/^https?:\/\//, '')}</span>
              <CopyButton value={inviteUrl} label="Copy" className="flex-none bg-text-strong px-[18px] text-sm font-semibold text-bg" />
            </div>
            {invites.friends.length > 0 && (
              <ul className="mt-3">
                {invites.friends.map((f) => (
                  <li key={f.userId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-text-strong">{f.name}</p>
                      <p className="text-sm text-text-muted">{f.countedAt ? `Counted ${formatDate(f.countedAt)}.` : `Joined ${formatDate(f.joinedAt)}. Counts at their first check-in or approved challenge.`}</p>
                    </div>
                    <Pill tone={f.countedAt ? 'ok' : 'plain'}>{f.countedAt ? 'Counted' : 'Joined'}</Pill>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            {invites.goals.length === 0 ? (
              <p className="py-3 text-sm text-text-muted">No invite goals are set yet.</p>
            ) : (
              <ul>
                {invites.goals.map((g) => {
                  const have = Math.min(invites.counted, g.threshold);
                  const cells = g.threshold <= 10 ? Array.from({ length: g.threshold }, (_, i) => (i < have ? 'on' : i < have + invites.joined ? 'half' : 'off') as 'on' | 'half' | 'off') : null;
                  return (
                    <li key={g.id} className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3.5 border-b border-border py-3.5">
                      <span className="font-display text-[28px] leading-none font-medium text-text-strong">{g.threshold}</span>
                      <div className="min-w-0">
                        <p className="font-semibold text-text-strong">{g.title}</p>
                        {g.description && <p className="text-sm text-text-muted">{g.description}</p>}
                        {!g.earned && cells && (
                          <div className="mt-2">
                            <Cells cells={cells} label={`${have} of ${g.threshold}`} />
                          </div>
                        )}
                      </div>
                      {g.earned ? (
                        <Pill tone="ok">Done</Pill>
                      ) : (
                        <span className="font-display text-xs text-text-muted">
                          {have} of {g.threshold}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-3 text-[13px] text-text-muted">The core team sets the goals and the swag, and can change them.</p>
          </div>
        </div>
      </section>

      <section id="style" aria-labelledby="style-title" className="scroll-mt-20">
        <SectionHead id="style-title" title="Style your pass" meta="Click to preview" />
        <PassStudio profile={profile} slots={slots} stamps={record.counts.sessions} options={options} />
      </section>

      {swag.length > 0 && (
        <section aria-labelledby="swag-title">
          <SectionHead id="swag-title" title="From the core team" />
          <ul>
            {swag.map((reward) => {
              const o = offer(reward);
              return (
                <li key={reward.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-b border-border py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
                  <div className="min-w-0">
                    <p className="font-semibold text-text-strong">{reward.name}</p>
                    <p className="text-sm text-text-muted">
                      {reward.description}
                      {reward.stock !== null ? ` ${reward.stock} left.` : ''}
                    </p>
                  </div>
                  <span className="font-display text-sm font-semibold text-text-strong">{reward.cost} cr</span>
                  <div className="col-span-2 sm:col-span-1">
                    <RedeemButton rewardId={o.id} cost={o.cost} disabledReason={o.disabledReason} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="red-title">
        <SectionHead id="red-title" title="Your redemptions" />
        {redemptions.length === 0 ? (
          <p className="py-5 text-sm text-text-muted">Nothing yet.</p>
        ) : (
          <ul>
            {redemptions.map((r) => (
              <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-3.5">
                <div className="min-w-0">
                  <p className="font-semibold text-text-strong">{r.reward.name}</p>
                  <p className="font-display text-xs text-text-muted">
                    {r.cost} credits, {formatDate(r.createdAt)}
                  </p>
                </div>
                <Pill tone={r.status === 'FULFILLED' ? 'ok' : r.status === 'PENDING' ? 'warn' : 'line'}>
                  {r.status === 'PENDING' ? 'Waiting for handover' : r.status === 'CANCELLED' ? 'Refunded' : STYLE_KINDS.includes(r.reward.kind as CustomKind) ? 'Owned' : 'Handed over'}
                </Pill>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
