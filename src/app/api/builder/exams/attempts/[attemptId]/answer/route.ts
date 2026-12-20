import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { assertMemberExamSetAccess, expireAttemptIfNeeded } from '@/lib/exams/access';
import { currentMember } from '@/lib/member';
import { answerSaveSchema } from '@/lib/validation/exam';

export async function POST(request: Request, context: { params: Promise<{ attemptId: string }> }) {
  const member = await currentMember();
  if (!member) return NextResponse.json({ message: 'Sign in first.' }, { status: 401 });

  const { attemptId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = answerSaveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? 'Invalid answer payload.' }, { status: 400 });
  }

  const rawAttempt = await db.examAttempt.findFirst({
    where: { id: attemptId, userId: member.user.id },
  });
  if (!rawAttempt) return NextResponse.json({ message: 'Attempt not found.' }, { status: 404 });

  const access = await assertMemberExamSetAccess(member.user.id, rawAttempt.examSetId);
  if (!access) return NextResponse.json({ message: 'Exam access revoked.' }, { status: 403 });

  const attempt = await expireAttemptIfNeeded(rawAttempt);
  if (attempt.status !== 'IN_PROGRESS') {
    return NextResponse.json({ ok: false, expired: attempt.status === 'EXPIRED', status: attempt.status });
  }

  const { questionId, selectedOptionIds, struckOptionIds, flagged, timeSpentSec } = parsed.data;
  if (!attempt.questionOrder.includes(questionId)) {
    return NextResponse.json({ message: 'Question is not part of this attempt.' }, { status: 400 });
  }

  const validOptions = await db.examOption.findMany({
    where: { questionId },
    select: { id: true },
  });
  const validOptionSet = new Set(validOptions.map((o) => o.id));
  const cleanSelected = [...new Set(selectedOptionIds.filter((id) => validOptionSet.has(id)))];
  const cleanStruck = [...new Set(struckOptionIds.filter((id) => validOptionSet.has(id)))];

  await db.examResponse.upsert({
    where: { attemptId_questionId: { attemptId: attempt.id, questionId } },
    create: {
      attemptId: attempt.id,
      questionId,
      selectedOptionIds: cleanSelected,
      struckOptionIds: cleanStruck,
      flagged,
      timeSpentSec: timeSpentSec ?? 0,
    },
    update: {
      selectedOptionIds: cleanSelected,
      struckOptionIds: cleanStruck,
      flagged,
      ...(timeSpentSec !== undefined ? { timeSpentSec } : {}),
    },
  });

  const answeredCount = await db.examResponse.count({
    where: {
      attemptId: attempt.id,
      NOT: { selectedOptionIds: { isEmpty: true } },
    },
  });

  await db.examAttempt.update({
    where: { id: attempt.id },
    data: { answeredCount },
  });

  return NextResponse.json({ ok: true, answeredCount });
}
