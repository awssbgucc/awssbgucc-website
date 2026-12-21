import type { ExamAttempt, ExamMode, Prisma } from '@/generated/prisma/client';
import { db } from '@/lib/db';
import { calculateScore, isResponseCorrect, selectQuestionsForAttempt } from './engine';

export function activeAccessWhere(userId: string, now: Date = new Date()): Prisma.ExamTrackAccessWhereInput {
  return {
    userId,
    OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
  };
}

/** True when the member has at least one active certification track access grant. */
export async function hasAnyExamAccess(userId: string, now: Date = new Date()): Promise<boolean> {
  const row = await db.examTrackAccess.findFirst({
    where: activeAccessWhere(userId, now),
    select: { id: true },
  });
  return row !== null;
}

export async function assertMemberTrackAccess(userId: string, trackId: string, now: Date = new Date()) {
  return db.examTrackAccess.findFirst({
    where: { ...activeAccessWhere(userId, now), trackId },
    select: { id: true, expiresAt: true },
  });
}

export async function assertMemberExamSetAccess(userId: string, examSetId: string, now: Date = new Date()) {
  const examSet = await db.examSet.findUnique({
    where: { id: examSetId },
    include: {
      track: {
        include: {
          domains: { orderBy: [{ order: 'asc' }, { name: 'asc' }] },
        },
      },
    },
  });
  if (!examSet || examSet.status !== 'PUBLISHED') return null;
  const grant = await assertMemberTrackAccess(userId, examSet.trackId, now);
  if (!grant) return null;
  return { examSet, grant };
}

/** Loads all active tracks, published exam sets, active question counts, and member attempts for /builder/exams. */
export async function getMemberExamHub(userId: string, now: Date = new Date()) {
  const grants = await db.examTrackAccess.findMany({
    where: activeAccessWhere(userId, now),
    include: {
      track: {
        include: {
          domains: { orderBy: [{ order: 'asc' }, { name: 'asc' }] },
          sets: {
            where: { status: 'PUBLISHED' },
            orderBy: [{ order: 'asc' }, { title: 'asc' }],
            include: {
              questions: {
                where: { active: true },
                select: { id: true, domainId: true },
              },
              attempts: {
                where: { userId },
                orderBy: { startedAt: 'desc' },
                take: 25,
                select: {
                  id: true,
                  mode: true,
                  status: true,
                  domainFilterId: true,
                  totalQuestions: true,
                  answeredCount: true,
                  correctCount: true,
                  scorePct: true,
                  scaledScore: true,
                  passed: true,
                  startedAt: true,
                  expiresAt: true,
                  submittedAt: true,
                  durationSec: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: [{ track: { order: 'asc' } }, { track: { code: 'asc' } }],
  });

  return grants;
}

/** Creates a brand-new attempt with freshly shuffled question and option orders. */
export async function createExamAttempt(input: {
  userId: string;
  examSetId: string;
  mode: ExamMode;
  domainFilterId?: string | null;
}) {
  const access = await assertMemberExamSetAccess(input.userId, input.examSetId);
  if (!access) {
    return { ok: false as const, error: 'You do not have access to this exam.' };
  }

  const { examSet } = access;
  if (examSet.status !== 'PUBLISHED') {
    return { ok: false as const, error: 'This exam set is not available right now.' };
  }
  if (input.mode === 'PRACTICE' && !examSet.allowPracticeMode) {
    return { ok: false as const, error: 'Practice mode is disabled for this exam set.' };
  }

  const activeQuestions = await db.examQuestion.findMany({
    where: { examSetId: examSet.id, active: true },
    include: { options: { orderBy: { order: 'asc' }, select: { id: true } } },
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
  });

  if (activeQuestions.length === 0) {
    return { ok: false as const, error: 'This exam set has no active questions yet.' };
  }

  const domainFilterId = input.mode === 'PRACTICE' ? input.domainFilterId || null : null;
  if (domainFilterId && !examSet.track.domains.some((d) => d.id === domainFilterId)) {
    return { ok: false as const, error: 'Selected domain does not belong to this certification track.' };
  }

  const { questionOrder, optionOrder } = selectQuestionsForAttempt({
    questions: activeQuestions.map((q) => ({
      id: q.id,
      domainId: q.domainId,
      optionIds: q.options.map((o) => o.id),
      order: q.order,
    })),
    domains: examSet.track.domains.map((d) => ({ id: d.id, weightPct: d.weightPct })),
    targetCount: examSet.questionCount,
    shuffleQuestions: examSet.shuffleQuestions,
    shuffleOptions: examSet.shuffleOptions,
    domainFilterId,
  });

  if (questionOrder.length === 0) {
    return { ok: false as const, error: 'No active questions are available for the selected domain.' };
  }

  const startedAt = new Date();
  const expiresAt =
    input.mode === 'EXAM' ? new Date(startedAt.getTime() + examSet.durationMinutes * 60_000) : null;

  const attempt = await db.examAttempt.create({
    data: {
      examSetId: examSet.id,
      userId: input.userId,
      mode: input.mode,
      status: 'IN_PROGRESS',
      domainFilterId,
      questionOrder,
      optionOrder,
      totalQuestions: questionOrder.length,
      answeredCount: 0,
      startedAt,
      expiresAt,
    },
    select: { id: true },
  });

  return { ok: true as const, attemptId: attempt.id };
}

/**
 * Grades and finalises an attempt in a transaction. Idempotent: returns the
 * already-finalised row if another request finished it first.
 */
export async function gradeAndFinalizeAttempt(
  attemptId: string,
  targetStatus: 'SUBMITTED' | 'EXPIRED' | 'TERMINATED',
): Promise<ExamAttempt | null> {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "ExamAttempt" WHERE "id" = ${attemptId} FOR UPDATE`;
    const attempt = await tx.examAttempt.findUnique({
      where: { id: attemptId },
      include: {
        examSet: { select: { passingScorePct: true } },
        responses: true,
      },
    });
    if (!attempt) return null;
    if (attempt.status !== 'IN_PROGRESS') return attempt;

    const questions = await tx.examQuestion.findMany({
      where: { id: { in: attempt.questionOrder } },
      select: {
        id: true,
        options: {
          where: { isCorrect: true },
          select: { id: true },
        },
      },
    });
    const correctMap = new Map<string, string[]>();
    for (const q of questions) {
      correctMap.set(
        q.id,
        q.options.map((o) => o.id),
      );
    }

    const responseMap = new Map(attempt.responses.map((r) => [r.questionId, r]));
    let correctCount = 0;
    let answeredCount = 0;

    for (const questionId of attempt.questionOrder) {
      const correctIds = correctMap.get(questionId) ?? [];
      const existing = responseMap.get(questionId);
      const selected = existing?.selectedOptionIds ?? [];
      if (selected.length > 0) answeredCount += 1;
      const isCorrect = isResponseCorrect(selected, correctIds);
      if (isCorrect) correctCount += 1;

      if (existing) {
        await tx.examResponse.update({
          where: { id: existing.id },
          data: { isCorrect },
        });
      } else {
        await tx.examResponse.upsert({
          where: { attemptId_questionId: { attemptId: attempt.id, questionId } },
          create: {
            attemptId: attempt.id,
            questionId,
            selectedOptionIds: [],
            struckOptionIds: [],
            flagged: false,
            isCorrect,
          },
          update: { isCorrect },
        });
      }
    }

    const now = new Date();
    const submittedAt =
      targetStatus === 'EXPIRED' && attempt.expiresAt && attempt.expiresAt < now ? attempt.expiresAt : now;
    const durationSec = Math.max(0, Math.round((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000));
    const { scorePct, scaledScore, passed } = calculateScore(
      correctCount,
      attempt.questionOrder.length,
      attempt.examSet.passingScorePct,
    );

    return tx.examAttempt.update({
      where: { id: attempt.id },
      data: {
        status: targetStatus,
        answeredCount,
        correctCount,
        scorePct,
        scaledScore,
        passed,
        submittedAt,
        durationSec,
      },
    });
  });
}

/** Auto-expires an in-progress Exam Mode attempt if its server deadline has passed. */
export async function expireAttemptIfNeeded(attempt: ExamAttempt): Promise<ExamAttempt> {
  if (
    attempt.status === 'IN_PROGRESS' &&
    attempt.mode === 'EXAM' &&
    attempt.expiresAt &&
    Date.now() >= attempt.expiresAt.getTime()
  ) {
    const finalized = await gradeAndFinalizeAttempt(attempt.id, 'EXPIRED');
    if (finalized) return finalized;
  }
  return attempt;
}
