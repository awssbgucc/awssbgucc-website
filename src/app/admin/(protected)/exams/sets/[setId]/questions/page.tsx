import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExamQuestionManager } from '@/components/admin/ExamQuestionManager';
import { LINK, PageHeader } from '@/components/admin/ui';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';

export const metadata: Metadata = { title: 'Exam questions' };

export default async function ExamSetQuestionsPage({ params }: { params: Promise<{ setId: string }> }) {
  const admin = await requireRole();
  const { setId } = await params;

  const examSet = await db.examSet.findUnique({
    where: { id: setId },
    include: {
      track: {
        include: {
          domains: { orderBy: [{ order: 'asc' }, { name: 'asc' }] },
        },
      },
      questions: {
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
        include: {
          options: { orderBy: { order: 'asc' } },
        },
      },
    },
  });
  if (!examSet) notFound();

  return (
    <>
      <Link href="/admin/exams" className={`${LINK} mb-2 inline-flex min-h-10 items-center text-sm`}>
        All practice exams
      </Link>
      <PageHeader
        title={`${examSet.title}: questions`}
        description={`${examSet.track.code} | ${examSet.durationMinutes} min | ${examSet.passingScorePct}% pass | draws ${examSet.questionCount} active question(s) per attempt`}
        secondaryAction={{ href: `/admin/exams/sets/${examSet.id}/results`, label: 'View results' }}
        action={{ href: `/admin/exams/sets/${examSet.id}`, label: 'Set settings' }}
      />

      <ExamQuestionManager
        examSetId={examSet.id}
        targetCount={examSet.questionCount}
        domains={examSet.track.domains.map((d) => ({
          id: d.id,
          name: d.name,
          weightPct: d.weightPct,
        }))}
        questions={examSet.questions.map((q) => ({
          id: q.id,
          domainId: q.domainId,
          prompt: q.prompt,
          type: q.type,
          selectCount: q.selectCount,
          explanation: q.explanation,
          referenceUrl: q.referenceUrl,
          active: q.active,
          order: q.order,
          options: q.options.map((o) => ({
            id: o.id,
            text: o.text,
            isCorrect: o.isCorrect,
            explanation: o.explanation,
            order: o.order,
          })),
        }))}
        canDelete={admin.role === 'ADMIN'}
      />
    </>
  );
}
