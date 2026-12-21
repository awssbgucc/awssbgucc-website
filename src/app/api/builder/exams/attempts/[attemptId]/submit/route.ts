import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { assertMemberExamSetAccess, gradeAndFinalizeAttempt } from '@/lib/exams/access';
import { assertSameOrigin } from '@/lib/http';
import { currentMember } from '@/lib/member';

export async function POST(request: Request, context: { params: Promise<{ attemptId: string }> }) {
  if (!assertSameOrigin(request)) return NextResponse.json({ message: 'Cross-origin requests are not allowed.' }, { status: 403 });
  const member = await currentMember();
  if (!member) return NextResponse.json({ message: 'Sign in first.' }, { status: 401 });

  const { attemptId } = await context.params;
  const attempt = await db.examAttempt.findFirst({
    where: { id: attemptId, userId: member.user.id },
    select: { id: true, examSetId: true, mode: true, status: true, expiresAt: true },
  });
  if (!attempt) return NextResponse.json({ message: 'Attempt not found.' }, { status: 404 });

  const access = await assertMemberExamSetAccess(member.user.id, attempt.examSetId);
  if (!access) return NextResponse.json({ message: 'Exam access revoked.' }, { status: 403 });

  const targetStatus =
    attempt.mode === 'EXAM' && attempt.expiresAt && Date.now() >= attempt.expiresAt.getTime()
      ? 'EXPIRED'
      : 'SUBMITTED';

  const finalized = await gradeAndFinalizeAttempt(attempt.id, targetStatus);
  if (!finalized) return NextResponse.json({ message: 'Attempt not found.' }, { status: 404 });

  return NextResponse.json({ ok: true, attemptId: finalized.id, status: finalized.status });
}
