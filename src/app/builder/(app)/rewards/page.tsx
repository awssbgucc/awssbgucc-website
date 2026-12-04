import type { Metadata } from 'next';
import { PageTitle, Panel, TextLink } from '@/components/builder/ui';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { balances } from '@/lib/platform/engine';
import { levelFor, redemptionError } from '@/lib/platform/rules';
import { RewardsStudio } from './RewardsStudio';

export const metadata: Metadata = { title: 'Rewards' };

const KIND_LABELS: Record<string, string> = {
  BANNER: 'Profile banners',
  ACCENT: 'Accent colours',
  FRAME: 'Frames',
  TITLE: 'Titles',
  PHYSICAL: 'Items from the team',
  OTHER: 'Other',
};
const KIND_ORDER = ['BANNER', 'ACCENT', 'FRAME', 'TITLE', 'PHYSICAL', 'OTHER'];

export default async function RewardsPage() {
  const { user, profile } = await requireMember();
  const [{ credits, xp }, rewards, redemptions] = await Promise.all([
    balances(user.id),
    db.reward.findMany({ where: { available: true }, orderBy: [{ kind: 'asc' }, { order: 'asc' }] }),
    db.redemption.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, include: { reward: true } }),
  ]);
  const level = levelFor(xp);
  const active = redemptions.filter((r) => r.status !== 'CANCELLED');
  const count = (rewardId: string) => active.filter((r) => r.rewardId === rewardId).length;
  const groups = KIND_ORDER.map((kind) => ({
    kind,
    label: KIND_LABELS[kind],
    items: rewards
      .filter((r) => r.kind === kind)
      .map((reward) => {
        const taken = count(reward.id);
        const disabledReason = taken >= reward.perMemberLimit ? 'You own this.' : redemptionError({ reward, balance: credits, alreadyRedeemed: taken });
        return {
          id: reward.id,
          name: reward.name,
          description: reward.description,
          kind: reward.kind,
          cost: reward.cost,
          stock: reward.stock,
          value: reward.value,
          taken,
          perMemberLimit: reward.perMemberLimit,
          disabledReason,
        };
      }),
  })).filter((g) => g.items.length > 0);

  return (
    <>
      <PageTitle
        label="Rewards"
        title="Spend your credits"
        intro="Credits are earned alongside XP from verified participation. Spending credits never reduces your XP or level."
        action={
          <div className="rounded-md border border-border-strong bg-card px-5 py-3 text-right">
            <p className="type-label text-text-muted">Balance</p>
            <p className="font-display text-3xl font-medium text-lime">{credits} cr</p>
          </div>
        }
      />

      {groups.length === 0 ? (
        <EmptyState label="Nothing to redeem yet">No rewards are available yet. Your credits stay in your balance.</EmptyState>
      ) : (
        <RewardsStudio
          groups={groups}
          displayName={profile.displayName}
          handle={profile.handle}
          level={level.level}
          initialStyle={{
            bannerKey: profile.bannerKey,
            accentKey: profile.accentKey,
            frameKey: profile.frameKey,
            titleKey: profile.titleKey,
          }}
        />
      )}

      <Panel title="Your redemptions" className="mt-10" action={<TextLink href="/builder/profile#customise">Use what you redeemed</TextLink>}>
        {redemptions.length === 0 ? (
          <p className="text-sm text-text-muted">Nothing redeemed yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {redemptions.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium text-text-strong">{r.reward.name}</p>
                  <p className="type-label text-text-muted">
                    {formatDate(r.createdAt)}, {r.cost} credits{r.status === 'CANCELLED' ? ', refunded' : ''}
                  </p>
                </div>
                {r.status === 'PENDING' ? <Badge tone="lavender">Waiting for handover</Badge> : <StatusBadge status={r.status} />}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
