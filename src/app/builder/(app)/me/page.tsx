import type { Metadata } from 'next';
import { PageHead, Tabs } from '@/components/builder/ui';
import { isAdminEmail, requireMember } from '@/lib/member';
import { currentRecord } from '@/lib/platform/member-data';
import { RecordTab } from './RecordTab';
import { RewardsTab } from './RewardsTab';
import { SettingsTab } from './SettingsTab';

export const metadata: Metadata = { title: 'Me' };

type Props = { searchParams: Promise<{ tab?: string }> };

const TABS = ['record', 'rewards', 'settings'] as const;

export default async function MePage({ searchParams }: Props) {
  const { user, profile } = await requireMember();
  const { tab: asked } = await searchParams;
  const tab = (TABS as readonly string[]).includes(asked ?? '') ? (asked as (typeof TABS)[number]) : 'record';
  const now = new Date();
  const [record, isAdmin] = await Promise.all([currentRecord(user.id), isAdminEmail(user.email)]);

  return (
    <>
      <PageHead title="Me" />
      <Tabs
        label="Me"
        current={tab}
        tabs={[
          { key: 'record', label: 'Record', href: '/builder/me' },
          { key: 'rewards', label: 'Rewards', href: '/builder/me?tab=rewards', meta: `${record.credits} credits` },
          { key: 'settings', label: 'Settings', href: '/builder/me?tab=settings' },
        ]}
      />
      {tab === 'record' && <RecordTab userId={user.id} profile={profile} record={record} now={now} />}
      {tab === 'rewards' && <RewardsTab userId={user.id} profile={profile} referralCode={profile.referralCode} record={record} now={now} />}
      {tab === 'settings' && <SettingsTab profile={profile} email={user.email} isAdmin={isAdmin} />}
    </>
  );
}
