import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { assertMemberExamSetAccess } from '@/lib/exams/access';
import { isResponseCorrect } from '@/lib/exams/engine';
import { currentMember } from '@/lib/member';
import { checkAnswerSchema } from '@/lib/validation/exam';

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

  const parsed = checkAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: 'Select at least one answer before checking.' }, { status: 400 });
  }

  const attempt = await db.examAttempt.findFirst({
    where: { id: attemptId, userId: member.user.id },
  });
  if (!attempt) return NextResponse.json({ message: 'Attempt not found.' }, { status: 404 });

  // Never reveal answers during Exam Mode.
  if (attempt.mode !== 'PRACTICE') {
    return NextResponse.json({ message: 'Immediate answer checking is only available in Practice Mode.' }, { status: 403 });
  }

  const access = await assertMemberExamSetAccess(member.user.id, attempt.examSetId);
  if (!access) return NextResponse.json({ message: 'Exam access revoked.' }, { status: 403 });

  if (attempt.status !== 'IN_PROGRESS') {
    return NextResponse.json({ message: 'This attempt has already ended.' }, { status: 409 });
  }

  const { questionId, selectedOptionIds } = parsed.data;
  if (!attempt.questionOrder.includes(questionId)) {
    return NextResponse.json({ message: 'Question is not part of this attempt.' }, { status: 400 });
  }

  const question = await db.examQuestion.findUnique({
    where: { id: questionId },
    include: { options: { orderBy: { order: 'asc' } } },
  });
  if (!question) return NextResponse.json({ message: 'Question not found.' }, { status: 404 });

  const validOptionSet = new Set(question.options.map((o) => o.id));
  const cleanSelected = [...new Set(selectedOptionIds.filter((id) => validOptionSet.has(id)))];
  const correctOptionIds = question.options.filter((o) => o.isCorrect).map((o) => o.id);
  const isCorrect = isResponseCorrect(cleanSelected, correctOptionIds);

  await db.examResponse.upsert({
    where: { attemptId_questionId: { attemptId: attempt.id, questionId } },
    create: {
      attemptId: attempt.id,
      questionId,
      selectedOptionIds: cleanSelected,
      struckOptionIds: [],
      flagged: false,
      isCorrect,
      checkedAt: new Date(),
    },
    update: {
      selectedOptionIds: cleanSelected,
      isCorrect,
      checkedAt: new Date(),
    },
  });

  const answeredCount = await db.examResponse.count({
    where: { attemptId: attempt.id, NOT: { selectedOptionIds: { isEmpty: true } } },
  });
  await db.examAttempt.update({ where: { id: attempt.id }, data: { answeredCount } });

  const optionExplanations: Record<string, string | null> = {};
  for (const opt of question.options) {
    optionExplanations[opt.id] = opt.explanation;
  }

  return NextResponse.json({
    ok: true,
    isCorrect,
    correctOptionIds,
    explanation: question.explanation,
    referenceUrl: question.referenceUrl,
    optionExplanations,
  });
}
