import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ExamRunner, type RunnerCheckedResult, type RunnerQuestion } from '@/components/builder/exams/ExamRunner';
import { db } from '@/lib/db';
import { assertMemberExamSetAccess, expireAttemptIfNeeded } from '@/lib/exams/access';
import { requireMember } from '@/lib/member';

export const metadata: Metadata = { title: 'Exam session' };

export default async function BuilderExamAttemptPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { user, profile } = await requireMember();
  const { attemptId } = await params;

  const rawAttempt = await db.examAttempt.findFirst({
    where: { id: attemptId, userId: user.id },
    include: {
      examSet: { include: { track: { select: { code: true } } } },
      responses: true,
    },
  });
  if (!rawAttempt) notFound();

  const access = await assertMemberExamSetAccess(user.id, rawAttempt.examSetId);
  if (!access) redirect('/builder');

  const checkedAttempt = await expireAttemptIfNeeded(rawAttempt);
  if (checkedAttempt.status !== 'IN_PROGRESS') {
    redirect(`/builder/exams/attempts/${attemptId}/results`);
  }

  const questions = await db.examQuestion.findMany({
    where: { id: { in: rawAttempt.questionOrder } },
    include: {
      domain: { select: { name: true } },
      options: {
        orderBy: { order: 'asc' },
        select: {
          id: true,
          text: true,
          // Only read grading metadata on the server for Practice Mode checked responses.
          ...(rawAttempt.mode === 'PRACTICE' ? { isCorrect: true, explanation: true } : {}),
        },
      },
    },
  });

  const questionMap = new Map(questions.map((q) => [q.id, q]));
  const responseMap = new Map(rawAttempt.responses.map((r) => [r.questionId, r]));
  const optionOrderMap = (rawAttempt.optionOrder ?? {}) as Record<string, string[]>;

  const runnerQuestions: RunnerQuestion[] = rawAttempt.questionOrder
    .map((qid) => {
      const q = questionMap.get(qid);
      if (!q) return null;
      const r = responseMap.get(qid);

      const frozenIds = optionOrderMap[qid];
      const optionById = new Map(q.options.map((o) => [o.id, o]));
      const orderedOptions = frozenIds
        ? frozenIds.map((oid) => optionById.get(oid)).filter((o): o is NonNullable<typeof o> => Boolean(o))
        : q.options;

      // In Exam Mode, never expose correctness or explanations to the browser.
      let checkedResult: RunnerCheckedResult | null = null;
      if (rawAttempt.mode === 'PRACTICE' && r?.checkedAt) {
        const optionExplanations: Record<string, string | null> = {};
        const correctOptionIds: string[] = [];
        for (const opt of q.options) {
          const full = opt as { id: string; text: string; isCorrect?: boolean; explanation?: string | null };
          optionExplanations[full.id] = full.explanation ?? null;
          if (full.isCorrect) correctOptionIds.push(full.id);
        }
        checkedResult = {
          isCorrect: Boolean(r.isCorrect),
          correctOptionIds,
          explanation: q.explanation,
          referenceUrl: q.referenceUrl,
          optionExplanations,
        };
      }

      return {
        id: q.id,
        domainName: q.domain.name,
        prompt: q.prompt,
        type: q.type,
        selectCount: q.selectCount,
        options: orderedOptions.map((o) => ({ id: o.id, text: o.text })),
        selectedOptionIds: r?.selectedOptionIds ?? [],
        struckOptionIds: r?.struckOptionIds ?? [],
        flagged: r?.flagged ?? false,
        timeSpentSec: r?.timeSpentSec ?? 0,
        checkedResult,
      };
    })
    .filter((item): item is RunnerQuestion => item !== null);

  return (
    <ExamRunner
      attemptId={rawAttempt.id}
      examTitle={rawAttempt.examSet.title}
      trackCode={rawAttempt.examSet.track.code}
      mode={rawAttempt.mode}
      expiresAtIso={rawAttempt.expiresAt ? rawAttempt.expiresAt.toISOString() : null}
      maxIntegrityStrikes={rawAttempt.examSet.maxIntegrityStrikes}
      initialMajorStrikes={rawAttempt.majorStrikesCount}
      memberHandle={profile.handle}
      memberEmail={user.email}
      initialQuestions={runnerQuestions}
    />
  );
}
