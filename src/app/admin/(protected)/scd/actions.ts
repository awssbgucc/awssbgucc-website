'use server';

import { revalidatePath } from 'next/cache';
import { formValues, parseForm, type FormState } from '@/lib/admin/forms';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { deleteUnused, imageError } from '@/lib/uploads/s3';
import { scdFaqSchema, scdSessionSchema, scdSpeakerSchema } from '@/lib/validation/platform';

// Cached pages are tagged by their file path, route group included, so '/scd' alone would miss them.
const refresh = () => {
  revalidatePath('/admin/scd');
  revalidatePath('/(site)/scd', 'layout');
};

const done = () => {
  refresh();
  return { saved: true };
};

async function nextOrder(model: { aggregate: (args: { _max: { order: true } }) => Promise<{ _max: { order: number | null } }> }) {
  return ((await model.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
}

export async function addScdSession(_state: FormState, formData: FormData): Promise<FormState> {
  await requireRole();
  const parsed = parseForm(scdSessionSchema, formData);
  if (!parsed.ok) return parsed.state;
  await db.scdSession.create({ data: { ...parsed.data, order: await nextOrder(db.scdSession) } });
  return done();
}

/** Adds a speaker (id null) or saves one. A photo can be added once the speaker exists, as uploads need the record id. */
export async function saveScdSpeaker(id: string | null, _state: FormState, formData: FormData): Promise<FormState> {
  await requireRole();
  const parsed = parseForm(scdSpeakerSchema, formData);
  if (!parsed.ok) return parsed.state;
  const existing = id ? await db.scdSpeaker.findUnique({ where: { id }, select: { photoUrl: true } }) : null;
  const photoError = imageError(parsed.data.photoUrl, existing?.photoUrl ?? null, 'speakers', id);
  if (photoError) return { errors: { photoUrl: photoError }, values: formValues(formData) };
  if (id) {
    await db.scdSpeaker.update({ where: { id }, data: parsed.data });
  } else {
    await db.scdSpeaker.create({ data: { ...parsed.data, photoUrl: null, order: await nextOrder(db.scdSpeaker) } });
  }
  await deleteUnused([existing?.photoUrl], [parsed.data.photoUrl]);
  return done();
}

export async function addScdFaq(_state: FormState, formData: FormData): Promise<FormState> {
  await requireRole();
  const parsed = parseForm(scdFaqSchema, formData);
  if (!parsed.ok) return parsed.state;
  await db.scdFaq.create({ data: { ...parsed.data, order: await nextOrder(db.scdFaq) } });
  return done();
}

export async function toggleSpeaker(id: string, status: 'DRAFT' | 'PUBLISHED') {
  await requireRole();
  await db.scdSpeaker.update({ where: { id }, data: { status } });
  refresh();
}

export async function deleteScdItem(kind: 'session' | 'speaker' | 'faq', id: string) {
  await requireRole();
  if (kind === 'session') await db.scdSession.delete({ where: { id } });
  if (kind === 'speaker') await deleteUnused([(await db.scdSpeaker.delete({ where: { id } })).photoUrl]);
  if (kind === 'faq') await db.scdFaq.delete({ where: { id } });
  refresh();
}
