import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmAction } from '@/components/admin/ConfirmAction';
import { ExamSetForm } from '@/components/admin/ExamSetForm';
import { LINK, PageHeader, Panel } from '@/components/admin/ui';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { deleteExamSet, saveExamSet } from '../../actions';

export const metadata: Metadata = { title: 'Exam set settings' };

export default async function EditExamSetPage({ params }: { params: Promise<{ setId: string }> }) {
  const admin = await requireRole();
  const { setId } = await params;

  const [examSet, tracks] = await Promise.all([
    db.examSet.findUnique({
      where: { id: setId },
      include: {
        track: { select: { id: true, code: true } },
        _count: { select: { questions: true, attempts: true } },
      },
    }),
    db.examTrack.findMany({
      orderBy: [{ order: 'asc' }, { code: 'asc' }],
      select: {
        id: true,
        code: true,
        title: true,
        defaultDurationMinutes: true,
        defaultPassingScorePct: true,
        defaultQuestionCount: true,
      },
    }),
  ]);
  if (!examSet) notFound();

  return (
    <>
      <Link href="/admin/exams" className={`${LINK} mb-2 inline-flex min-h-10 items-center text-sm`}>
        All practice exams
      </Link>
      <PageHeader
        title={examSet.title}
        description={`${examSet.track.code} | ${examSet._count.questions} questions in bank | ${examSet._count.attempts} attempts recorded`}
        secondaryAction={{ href: `/admin/exams/sets/${examSet.id}/results`, label: 'View results' }}
        action={{ href: `/admin/exams/sets/${examSet.id}/questions`, label: 'Manage questions' }}
      />

      <Panel title="Exam set settings">
        <ExamSetForm action={saveExamSet.bind(null, examSet.id)} tracks={tracks} examSet={examSet} />
      </Panel>

      {admin.role === 'ADMIN' && (
        <section className="mt-10 border-t border-border pt-6">
          <ConfirmAction
            action={deleteExamSet.bind(null, examSet.id)}
            label="Delete exam set"
            question={`This deletes "${examSet.title}", all its questions, and all recorded attempts.`}
          />
        </section>
      )}
    </>
  );
}
