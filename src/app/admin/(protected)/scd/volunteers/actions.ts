'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { formValues, parseForm, type FormState } from '@/lib/admin/forms';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { audit } from '@/lib/platform/records';
import { APPLICATION_STATUS_LABELS, VERIFICATION_LABELS, scdReviewSchema } from '@/lib/validation/scd-volunteer';

const LIST = '/admin/scd/volunteers';

/** Saves an organiser's review: the decision, the team, whether the Meetup registration checks out, and private notes. */
export async function saveScdReview(id: string, _state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireRole();
  const parsed = parseForm(scdReviewSchema, formData);
  if (!parsed.ok) return parsed.state;
  const { assignedTeamId } = parsed.data;
  if (assignedTeamId) {
    const team = await db.volunteerTeam.findFirst({ where: { id: assignedTeamId, scope: 'SCD' }, select: { id: true } });
    if (!team) return { errors: { assignedTeamId: 'Choose one of the Community Day teams.' }, values: formValues(formData) };
  }
  const before = await db.scdVolunteerApplication.findUnique({
    where: { id },
    select: { status: true, meetupVerification: true, assignedTeam: { select: { name: true } }, assignedTeamId: true },
  });
  if (!before) return { message: 'This application was deleted. Go back to the list.' };

  const after = await db.scdVolunteerApplication.update({
    where: { id },
    data: { ...parsed.data, reviewedBy: admin.email },
    select: { assignedTeam: { select: { name: true } } },
  });

  const changes = [
    before.status !== parsed.data.status && `status ${APPLICATION_STATUS_LABELS[before.status]} to ${APPLICATION_STATUS_LABELS[parsed.data.status]}`,
    before.meetupVerification !== parsed.data.meetupVerification &&
      `Meetup ${VERIFICATION_LABELS[before.meetupVerification]} to ${VERIFICATION_LABELS[parsed.data.meetupVerification]}`,
    before.assignedTeamId !== assignedTeamId && `team ${before.assignedTeam?.name ?? 'none'} to ${after.assignedTeam?.name ?? 'none'}`,
  ].filter(Boolean);
  if (changes.length > 0) await audit(admin.email, 'scd_volunteer.review', 'ScdVolunteerApplication', id, changes.join('; '));

  revalidatePath(LIST);
  revalidatePath(`${LIST}/${id}`);
  return { saved: true };
}

/** Removes an application for good, for test runs and for applicants who ask. Admins only. */
export async function deleteScdApplication(id: string) {
  const admin = await requireRole('ADMIN');
  const gone = await db.scdVolunteerApplication.delete({ where: { id }, select: { email: true } }).catch(() => null);
  if (gone) await audit(admin.email, 'scd_volunteer.delete', 'ScdVolunteerApplication', id, gone.email);
  revalidatePath(LIST);
  redirect(LIST);
}

/** Opens or closes the public form. Organisers can test it while it is closed. Admins only. */
export async function setScdFormOpen(open: boolean) {
  const admin = await requireRole('ADMIN');
  await db.siteSettings.update({ where: { id: 1 }, data: { scdVolunteerFormOpen: open, updatedBy: admin.email } });
  await audit(admin.email, open ? 'scd_volunteer.form_open' : 'scd_volunteer.form_close', 'SiteSettings', '1');
  revalidatePath(LIST);
  // The route group is part of the cache tag: '/scd' alone would leave the public pages stale.
  revalidatePath('/(site)/scd', 'layout');
}

const deadlineSchema = z.object({
  closesAt: z
    .string()
    .trim()
    .refine((value) => value === '' || /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value), 'Use the date picker.')
    // Ghana is on GMT all year, so the time typed is UTC.
    .transform((value) => (value === '' ? null : new Date(`${value}Z`))),
});

/** Moves the deadline. Empty goes back to the date in the code (end of Sun 3 Jan 2027). Admins only. */
export async function saveScdDeadline(_state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireRole('ADMIN');
  const parsed = parseForm(deadlineSchema, formData);
  if (!parsed.ok) return parsed.state;
  await db.siteSettings.update({ where: { id: 1 }, data: { scdVolunteerClosesAt: parsed.data.closesAt, updatedBy: admin.email } });
  await audit(admin.email, 'scd_volunteer.deadline', 'SiteSettings', '1', parsed.data.closesAt?.toISOString() ?? 'default');
  revalidatePath(LIST);
  revalidatePath('/(site)/scd', 'layout');
  return { saved: true };
}
