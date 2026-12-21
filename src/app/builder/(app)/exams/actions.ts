'use server';

import { redirect } from 'next/navigation';
import { createExamAttempt } from '@/lib/exams/access';
import { requireMember } from '@/lib/member';
import { startAttemptSchema } from '@/lib/validation/exam';

const ERROR_CODES: Record<string, string> = {
  'You do not have access to this exam.': 'no_access',
  'This exam set is not available right now.': 'unavailable',
  'Practice mode is disabled for this exam set.': 'practice_disabled',
  'This exam set has no active questions yet.': 'no_questions',
  'Selected domain does not belong to this certification track.': 'invalid_domain',
  'No active questions are available for the selected domain.': 'empty_domain',
};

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
    const code = ERROR_CODES[result.error] ?? 'failed';
    redirect(`/builder/exams?error=${code}`);
  }

  redirect(`/builder/exams/attempts/${result.attemptId}`);
}
