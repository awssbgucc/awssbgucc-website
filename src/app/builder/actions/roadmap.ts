'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { parseForm, type FormState } from '@/lib/admin/forms';
import { hasNoDashOrEmoji } from '@/lib/copy-rules';
import { db } from '@/lib/db';
import { requireMember } from '@/lib/member';
import { withinLimit } from '@/lib/platform/records';
import { getRoadmapTrack } from '@/lib/platform/roadmaps';
import { optionalText, requiredHttpsUrl, requiredText } from '@/lib/validation/shared';

const MINUTE = 60 * 1000;

export async function selectStudyTrack(trackKey: string): Promise<{ ok: boolean; trackKey?: string }> {
  const { user } = await requireMember();
  const track = getRoadmapTrack(trackKey);
  if (!track) return { ok: false };

  await db.$transaction([
    db.memberProfile.update({
      where: { userId: user.id },
      data: { activeTrackKey: track.key },
    }),
    db.studyTrackProgress.upsert({
      where: { userId_trackKey: { userId: user.id, trackKey: track.key } },
      create: { userId: user.id, trackKey: track.key, completedIds: [] },
      update: {},
    }),
  ]);

  revalidatePath('/builder', 'layout');
  return { ok: true, trackKey: track.key };
}

export async function toggleTrackMilestone(trackKey: string, milestoneId: string): Promise<{ ok: boolean; completedIds?: string[] }> {
  const { user } = await requireMember();
  const track = getRoadmapTrack(trackKey);
  if (!track) return { ok: false };
  if (!track.milestones.some((m) => m.id === milestoneId)) return { ok: false };

  const existing = await db.studyTrackProgress.findUnique({
    where: { userId_trackKey: { userId: user.id, trackKey: track.key } },
    select: { completedIds: true },
  });
  const current = new Set(existing?.completedIds ?? []);
  if (current.has(milestoneId)) {
    current.delete(milestoneId);
  } else {
    current.add(milestoneId);
  }
  const nextIds = [...current];

  await db.$transaction([
    db.memberProfile.update({
      where: { userId: user.id },
      data: { activeTrackKey: track.key },
    }),
    db.studyTrackProgress.upsert({
      where: { userId_trackKey: { userId: user.id, trackKey: track.key } },
      create: { userId: user.id, trackKey: track.key, completedIds: nextIds },
      update: { completedIds: nextIds },
    }),
  ]);

  revalidatePath('/builder/progress');
  revalidatePath('/builder');
  return { ok: true, completedIds: nextIds };
}

const memberCertSchema = z.object({
  certName: requiredText('Certification name').refine((v) => v.length <= 120, 'Keep the certification name to 120 characters.'),
  certCode: z.string().trim().max(20).optional().default('').pipe(optionalText),
  certLevel: z.enum(['FOUNDATIONAL', 'ASSOCIATE', 'PROFESSIONAL', 'SPECIALTY']),
  pathway: z
    .enum(['', 'BOOTCAMP_VOUCHER', 'AMALITECH', 'SELF_STUDY', 'OTHER'])
    .optional()
    .default('')
    .transform((value) => (value === '' ? null : value)),
  credlyUrl: requiredHttpsUrl.refine((url) => {
    try {
      const host = new URL(url).hostname.replace(/^www\./, '');
      return host === 'credly.com' || host.endsWith('.credly.com');
    } catch {
      return false;
    }
  }, 'Use your public Credly verification badge URL (starting with https://www.credly.com/).'),
  earnedAt: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((value) => {
      if (value === '') return true;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const parsed = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
    }, 'Use a valid date.')
    .transform((value) => (value === '' ? null : new Date(`${value}T00:00:00.000Z`))),
});

export async function submitMemberCertification(_state: FormState, formData: FormData): Promise<FormState> {
  const { user, profile } = await requireMember();
  if (!(await withinLimit(`cert:${user.id}`, 5, 24 * 60 * MINUTE))) {
    return { message: 'You have submitted several certifications today. Please wait for the core team to review them.' };
  }

  const parsed = parseForm(memberCertSchema, formData);
  if (!parsed.ok) return parsed.state;

  const { certName, certCode, certLevel, pathway, credlyUrl, earnedAt } = parsed.data;
  if (!hasNoDashOrEmoji(profile.displayName)) {
    return { message: 'Remove dashes or emojis from your display name before submitting.' };
  }

  await db.$transaction([
    db.memberCertification.create({
      data: {
        userId: user.id,
        memberName: profile.displayName,
        programme: profile.programme,
        levelOfStudy: profile.level,
        certName,
        certCode,
        certLevel,
        pathway,
        credlyUrl,
        earnedAt,
        status: 'DRAFT',
      },
    }),
    db.notification.create({
      data: {
        userId: user.id,
        title: `Submitted ${certName}`,
        body: 'The core team will verify your Credly link and publish it to the public certifications wall.',
        href: '/builder/progress#roadmap',
      },
    }),
  ]);

  revalidatePath('/builder/progress');
  revalidatePath('/admin/certifications');
  revalidatePath('/admin', 'layout');
  return { saved: true };
}
