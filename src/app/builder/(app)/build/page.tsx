import type { Metadata } from 'next';
import { PageHead, Tabs } from '@/components/builder/ui';
import { db } from '@/lib/db';
import { requireMember } from '@/lib/member';
import { ChallengesTab, PeopleTab, ProjectsTab } from './tabs';

export const metadata: Metadata = { title: 'Build' };

type Props = { searchParams: Promise<{ tab?: string; q?: string; collab?: string; saved?: string }> };

const TABS = ['challenges', 'projects', 'people'] as const;

export default async function BuildPage({ searchParams }: Props) {
  const { user } = await requireMember();
  const params = await searchParams;
  const tab = (TABS as readonly string[]).includes(params.tab ?? '') ? (params.tab as (typeof TABS)[number]) : 'challenges';
  const now = new Date();
  const openCount = await db.challenge.count({ where: { status: 'PUBLISHED', startsAt: { lte: now }, endsAt: { gte: now } } });

  return (
    <>
      <PageHead title="Build" sub="Challenges between meetings, the things you build, and the people building with you." />
      <Tabs
        label="Build"
        current={tab}
        tabs={[
          { key: 'challenges', label: 'Challenges', href: '/builder/build', meta: openCount > 0 ? `${openCount} open` : undefined },
          { key: 'projects', label: 'Projects', href: '/builder/build?tab=projects' },
          { key: 'people', label: 'People', href: '/builder/build?tab=people' },
        ]}
      />
      {tab === 'challenges' && <ChallengesTab userId={user.id} now={now} />}
      {tab === 'projects' && <ProjectsTab userId={user.id} savedOnly={params.saved === '1'} />}
      {tab === 'people' && <PeopleTab query={(params.q ?? '').trim().slice(0, 60)} collabOnly={params.collab === '1'} />}
    </>
  );
}
