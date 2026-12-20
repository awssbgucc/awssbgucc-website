import type { Metadata } from 'next';
import Link from 'next/link';
import { ExamSetForm } from '@/components/admin/ExamSetForm';
import { Empty, LINK, PageHeader, Panel } from '@/components/admin/ui';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { saveExamSet } from '../../actions';

export const metadata: Metadata = { title: 'New exam set' };

export default async function NewExamSetPage({ searchParams }: { searchParams: Promise<{ trackId?: string }> }) {
  await requireRole();
  const { trackId } = await searchParams;
  const tracks = await db.examTrack.findMany({
    orderBy: [{ order: 'asc' }, { code: 'asc' }],
    select: {
      id: true,
      code: true,
      title: true,
      defaultDurationMinutes: true,
      defaultPassingScorePct: true,
      defaultQuestionCount: true,
    },
  });

  return (
    <>
      <Link href="/admin/exams" className={`${LINK} mb-2 inline-flex min-h-10 items-center text-sm`}>
        All practice exams
      </Link>
      <PageHeader title="New exam set" description="Create a practice set inside a certification track, then add or bulk-import questions." />
      {tracks.length === 0 ? (
        <Empty action={{ href: '/admin/exams/tracks/new', label: 'Create a track first' }}>
          Create a certification track before creating an exam set.
        </Empty>
      ) : (
        <Panel>
          <ExamSetForm action={saveExamSet.bind(null, null)} tracks={tracks} defaultTrackId={trackId} />
        </Panel>
      )}
    </>
  );
}
