'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { formValues, parseForm, type FormState } from '@/lib/admin/forms';
import { moveInList } from '@/lib/admin/order';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { deleteUnused, imageError } from '@/lib/uploads/s3';
import { teamSchema } from '@/lib/validation/team';
import { VOLUNTEER_STATUS_VALUES, volunteerSlugify, volunteerTeamCreateSchema, type VolunteerStatusValue } from '@/lib/validation/volunteer';

export async function saveMember(id: string | null, _state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireRole();
  const parsed = parseForm(teamSchema, formData);
  if (!parsed.ok) return parsed.state;
  const existing = id ? await db.teamMember.findUnique({ where: { id }, select: { photoUrl: true } }) : null;
  const photoError = imageError(parsed.data.photoUrl, existing?.photoUrl ?? null, 'team', id);
  if (photoError) return { errors: { photoUrl: photoError }, values: formValues(formData) };
  const data = { ...parsed.data, updatedBy: admin.email };
  if (id) {
    await db.teamMember.update({ where: { id }, data });
  } else {
    const last = await db.teamMember.aggregate({ _max: { order: true } });
    await db.teamMember.create({ data: { ...data, order: (last._max.order ?? 0) + 1 } });
  }
  await deleteUnused([existing?.photoUrl], [data.photoUrl]);
  revalidatePath('/admin/team');
  revalidatePath('/team');
  revalidatePath('/');
  redirect('/admin/team');
}

export async function toggleMember(id: string, active: boolean) {
  const admin = await requireRole();
  await db.teamMember.update({ where: { id }, data: { active, updatedBy: admin.email } });
  revalidatePath('/admin/team');
  revalidatePath('/team');
  revalidatePath('/');
}

export async function moveMember(id: string, direction: 'up' | 'down') {
  const admin = await requireRole();
  const members = await db.teamMember.findMany({ orderBy: { order: 'asc' }, select: { id: true } });
  const ids = moveInList(members.map((m) => m.id), id, direction);
  await db.$transaction(ids.map((memberId, index) => db.teamMember.update({ where: { id: memberId }, data: { order: index + 1, updatedBy: admin.email } })));
  revalidatePath('/admin/team');
  revalidatePath('/team');
  revalidatePath('/');
}

export async function deleteMember(id: string) {
  await requireRole();
  const member = await db.teamMember.delete({ where: { id } });
  await deleteUnused([member.photoUrl]);
  revalidatePath('/admin/team');
  revalidatePath('/team');
  revalidatePath('/');
  redirect('/admin/team');
}

export async function toggleVolunteerTeam(id: string, open: boolean) {
  const admin = await requireRole();
  await db.volunteerTeam.update({ where: { id }, data: { open, updatedBy: admin.email } });
  revalidatePath('/team');
  revalidatePath('/admin/team');
}

export async function createVolunteerTeam(_state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireRole();
  const raw = {
    name: String(formData.get('name') ?? ''),
    leadRole: String(formData.get('leadRole') ?? ''),
    summary: String(formData.get('summary') ?? ''),
    scope: formData.get('scope') === 'SCD' ? 'SCD' : 'GROUP',
    headcount: String(formData.get('headcount') ?? ''),
    open: formData.get('open') === 'on',
  };
  const parsed = volunteerTeamCreateSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'name');
      if (!errors[key]) errors[key] = issue.message;
    }
    return { errors, message: 'Check the highlighted fields.', values: { name: raw.name, leadRole: raw.leadRole, summary: raw.summary, headcount: raw.headcount } };
  }

  const base = volunteerSlugify(parsed.data.name) || 'student-team';
  const existing = await db.volunteerTeam.findUnique({ where: { slug: base }, select: { id: true } });
  const slug = existing ? `${base}-${Date.now().toString(36)}` : base;
  const last = await db.volunteerTeam.aggregate({ _max: { order: true } });

  await db.volunteerTeam.create({
    data: {
      slug,
      name: parsed.data.name,
      leadRole: parsed.data.leadRole,
      summary: parsed.data.summary,
      scope: parsed.data.scope,
      headcount: parsed.data.headcount,
      open: parsed.data.open,
      order: (last._max.order ?? 0) + 1,
      updatedBy: admin.email,
    },
  });

  revalidatePath('/team');
  revalidatePath('/scd/volunteers');
  revalidatePath('/admin/team');
  return { saved: true };
}

export async function deleteVolunteerTeam(id: string) {
  await requireRole();
  await db.volunteerTeam.delete({ where: { id } });
  revalidatePath('/team');
  revalidatePath('/admin/team');
}

export async function updateVolunteerApplicationStatus(id: string, status: VolunteerStatusValue) {
  await requireRole();
  if (!VOLUNTEER_STATUS_VALUES.includes(status)) return;
  await db.volunteerApplication.update({ where: { id }, data: { status } });
  revalidatePath('/admin/team');
}
