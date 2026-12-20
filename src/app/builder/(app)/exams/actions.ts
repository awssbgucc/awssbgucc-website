'use server';

import { redirect } from 'next/navigation';
import { createExamAttempt } from '@/lib/exams/access';
import { requireMember } from '@/lib/member';
import { startAttemptSchema } from '@/lib/validation/exam';

export async function startExamAttempt(formData: FormData): Promise<void> {
  const { user } = await requireMember();
  const parsed = startAttemptSchema.safeParse({
    examSetId: String(formData.get('examSetId') ?? ''),
    mode: String(formData.get('mode') ?? 'EXAM'),
    domainFilterId: String(formData.get('domainFilterId') ?? ''),
  });
  if (!parsed.success) {
    redirect('/builder/exams?error=invalid');
  }

  const result = await createExamAttempt({
    userId: user.id,
    examSetId: parsed.data.examSetId,
    mode: parsed.data.mode,
    domainFilterId: parsed.data.domainFilterId,
  });

  if (!result.ok) {
    redirect(`/builder/exams?error=${encodeURIComponent(result.error)}`);
  }

  redirect(`/builder/exams/attempts/${result.attemptId}`);
}
