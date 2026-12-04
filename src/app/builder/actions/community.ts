'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireMember } from '@/lib/member';

export async function toggleProjectKudo(projectId: string): Promise<{ ok: boolean; active?: boolean; count?: number }> {
  const { user } = await requireMember();
  const project = await db.project.findFirst({ where: { id: projectId, status: 'APPROVED' }, select: { id: true } });
  if (!project) return { ok: false };

  const existing = await db.projectKudo.findUnique({ where: { projectId_userId: { projectId, userId: user.id } } });
  let active = false;
  if (existing) {
    await db.projectKudo.delete({ where: { projectId_userId: { projectId, userId: user.id } } });
  } else {
    await db.projectKudo.create({ data: { projectId, userId: user.id } });
    active = true;
  }
  const count = await db.projectKudo.count({ where: { projectId } });
  revalidatePath('/builder/community');
  return { ok: true, active, count };
}

export async function toggleProjectBookmark(projectId: string): Promise<{ ok: boolean; active?: boolean }> {
  const { user } = await requireMember();
  const project = await db.project.findFirst({ where: { id: projectId, status: 'APPROVED' }, select: { id: true } });
  if (!project) return { ok: false };

  const existing = await db.projectBookmark.findUnique({ where: { projectId_userId: { projectId, userId: user.id } } });
  let active = false;
  if (existing) {
    await db.projectBookmark.delete({ where: { projectId_userId: { projectId, userId: user.id } } });
  } else {
    await db.projectBookmark.create({ data: { projectId, userId: user.id } });
    active = true;
  }
  revalidatePath('/builder/community');
  return { ok: true, active };
}
