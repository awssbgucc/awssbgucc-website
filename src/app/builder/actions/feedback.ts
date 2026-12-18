'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { parseForm, type FormState } from '@/lib/admin/forms';
import { db } from '@/lib/db';
import { requireMember } from '@/lib/member';
import { optionalText } from '@/lib/validation/shared';

const feedbackSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Select a rating from 1 to 5.').max(5, 'Select a rating from 1 to 5.'),
  topicRequest: z.string().trim().max(120, 'Keep topic requests to 120 characters.').optional().default('').pipe(optionalText),
  comment: z.string().trim().max(400, 'Keep comments to 400 characters.').optional().default('').pipe(optionalText),
});

export async function submitSessionFeedback(eventId: string, _state: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireMember();
  const [event, checkIn] = await Promise.all([
    db.event.findFirst({ where: { id: eventId, status: 'PUBLISHED' }, select: { slug: true } }),
    db.checkIn.findUnique({ where: { eventId_userId: { eventId, userId: user.id } }, select: { id: true } }),
  ]);
  if (!event || !checkIn) {
    return { message: 'Only attendees who checked in to this session can leave feedback.' };
  }

  const parsed = parseForm(feedbackSchema, formData);
  if (!parsed.ok) return parsed.state;

  await db.sessionFeedback.upsert({
    where: { eventId_userId: { eventId, userId: user.id } },
    create: { eventId, userId: user.id, ...parsed.data },
    update: parsed.data,
  });

  revalidatePath(`/builder/sessions/${event.slug}`);
  revalidatePath('/builder/sessions');
  return { saved: true };
}
