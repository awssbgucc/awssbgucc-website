import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { assertMemberExamSetAccess, expireAttemptIfNeeded, gradeAndFinalizeAttempt } from '@/lib/exams/access';
import { isMajorIntegrityEvent } from '@/lib/exams/engine';
import { assertSameOrigin } from '@/lib/http';
import { currentMember } from '@/lib/member';
import { withinLimit } from '@/lib/platform/records';
import { integrityEventSchema } from '@/lib/validation/exam';

export async function POST(request: Request, context: { params: Promise<{ attemptId: string }> }) {
  if (!assertSameOrigin(request)) return NextResponse.json({ message: 'Cross-origin requests are not allowed.' }, { status: 403 });
  const member = await currentMember();
  if (!member) return NextResponse.json({ message: 'Sign in first.' }, { status: 401 });

  const { attemptId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = integrityEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid integrity event.' }, { status: 400 });
  }

  const rawAttempt = await db.examAttempt.findFirst({
    where: { id: attemptId, userId: member.user.id },
  });
  if (!rawAttempt) return NextResponse.json({ message: 'Attempt not found.' }, { status: 404 });

  const access = await assertMemberExamSetAccess(member.user.id, rawAttempt.examSetId);
  if (!access) return NextResponse.json({ message: 'Exam access revoked.' }, { status: 403 });

  const attempt = await expireAttemptIfNeeded(rawAttempt);
  if (attempt.status !== 'IN_PROGRESS') {
    return NextResponse.json({
      ok: true,
      terminated: attempt.status === 'TERMINATED',
      expired: attempt.status === 'EXPIRED',
      integrityFlagsCount: attempt.integrityFlagsCount,
      majorStrikesCount: attempt.majorStrikesCount,
      maxIntegrityStrikes: access.examSet.maxIntegrityStrikes,
    });
  }

  if (!(await withinLimit(`exam-integrity:${attempt.id}`, 60, 5 * 60_000))) {
    return NextResponse.json({ message: 'Too many integrity events recorded.' }, { status: 429 });
  }

  const isMajor = attempt.mode === 'EXAM' && isMajorIntegrityEvent(parsed.data.type);

  const updated = await db.$transaction(async (tx) => {
    await tx.examIntegrityEvent.create({
      data: {
        attemptId: attempt.id,
        type: parsed.data.type,
        questionIndex: parsed.data.questionIndex ?? null,
        detail: parsed.data.detail ?? null,
      },
    });
    return tx.examAttempt.update({
      where: { id: attempt.id },
      data: {
        integrityFlagsCount: { increment: 1 },
        ...(isMajor ? { majorStrikesCount: { increment: 1 } } : {}),
      },
      select: { integrityFlagsCount: true, majorStrikesCount: true },
    });
  });

  const maxStrikes = attempt.mode === 'EXAM' ? access.examSet.maxIntegrityStrikes : null;
  let terminated = false;
  if (maxStrikes !== null && updated.majorStrikesCount >= maxStrikes) {
    await gradeAndFinalizeAttempt(attempt.id, 'TERMINATED');
    terminated = true;
  }

  return NextResponse.json({
    ok: true,
    integrityFlagsCount: updated.integrityFlagsCount,
    majorStrikesCount: updated.majorStrikesCount,
    maxIntegrityStrikes: maxStrikes,
    terminated,
  });
}
