'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { formValues, isUniqueError, parseForm, type FormState } from '@/lib/admin/forms';
import { requireRole } from '@/lib/auth';
import { normaliseEmail } from '@/lib/auth-rules';
import { db } from '@/lib/db';
import { parseExamQuestionsCsv, parseExamQuestionsJson } from '@/lib/exams/import';
import { getExamPreset } from '@/lib/exams/presets';
import { audit, notify } from '@/lib/platform/records';
import { examDomainSchema, examQuestionInputSchema, examSetSchema, examTrackSchema, grantAccessSchema } from '@/lib/validation/exam';

function revalidateExams(trackId?: string, setId?: string) {
  revalidatePath('/admin/exams');
  revalidatePath('/builder/exams');
  if (trackId) {
    revalidatePath(`/admin/exams/tracks/${trackId}`);
    revalidatePath(`/admin/exams/tracks/${trackId}/access`);
  }
  if (setId) {
    revalidatePath(`/admin/exams/sets/${setId}`);
    revalidatePath(`/admin/exams/sets/${setId}/questions`);
    revalidatePath(`/admin/exams/sets/${setId}/results`);
  }
}

export async function createTrackFromPreset(code: string): Promise<FormState> {
  const admin = await requireRole();
  const preset = getExamPreset(code);
  if (!preset) return { errors: { form: 'Preset not found.' } };

  const existing = await db.examTrack.findUnique({ where: { code: preset.code }, select: { id: true } });
  if (existing) {
    redirect(`/admin/exams/tracks/${existing.id}`);
  }

  const created = await db.$transaction(async (tx) => {
    const track = await tx.examTrack.create({
      data: {
        code: preset.code,
        slug: preset.slug,
        title: preset.title,
        certLevel: preset.certLevel,
        description: preset.description,
        defaultDurationMinutes: preset.durationMinutes,
        defaultPassingScorePct: preset.passingScorePct,
        defaultQuestionCount: preset.questionCount,
        updatedBy: admin.email,
      },
    });
    await tx.examDomain.createMany({
      data: preset.domains.map((domain, index) => ({
        trackId: track.id,
        name: domain.name,
        weightPct: domain.weightPct,
        order: index,
      })),
    });
    return track;
  });

  await audit(admin.email, 'exam.track.create', 'ExamTrack', created.id, `${created.code} (preset)`);
  revalidateExams(created.id);
  redirect(`/admin/exams/tracks/${created.id}`);
}

export async function saveExamTrack(id: string | null, _state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireRole();
  const parsed = parseForm(examTrackSchema, formData);
  if (!parsed.ok) return parsed.state;
  const data = { ...parsed.data, updatedBy: admin.email };

  let trackId = id;
  try {
    if (id) {
      await db.examTrack.update({ where: { id }, data });
      await audit(admin.email, 'exam.track.update', 'ExamTrack', id, data.code);
    } else {
      const created = await db.examTrack.create({ data });
      trackId = created.id;
      await audit(admin.email, 'exam.track.create', 'ExamTrack', created.id, data.code);
    }
  } catch (error) {
    if (!isUniqueError(error)) throw error;
    return { errors: { code: 'Another track already uses this code or slug.' }, values: formValues(formData) };
  }

  revalidateExams(trackId ?? undefined);
  redirect(`/admin/exams/tracks/${trackId}`);
}

export async function deleteExamTrack(id: string) {
  const admin = await requireRole('ADMIN');
  const track = await db.examTrack.findUnique({ where: { id }, select: { code: true } });
  if (track) {
    await db.examTrack.delete({ where: { id } });
    await audit(admin.email, 'exam.track.delete', 'ExamTrack', id, track.code);
  }
  revalidateExams();
  redirect('/admin/exams');
}

export async function saveExamDomain(trackId: string, domainId: string | null, _state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireRole();
  const parsed = parseForm(examDomainSchema, formData);
  if (!parsed.ok) return parsed.state;

  const track = await db.examTrack.findUnique({ where: { id: trackId }, select: { id: true } });
  if (!track) return { errors: { form: 'Track not found.' }, values: formValues(formData) };

  try {
    if (domainId) {
      const existing = await db.examDomain.findFirst({ where: { id: domainId, trackId }, select: { id: true } });
      if (!existing) return { errors: { form: 'Domain not found in this track.' }, values: formValues(formData) };
      await db.examDomain.update({ where: { id: existing.id }, data: parsed.data });
    } else {
      await db.examDomain.create({ data: { trackId, ...parsed.data } });
    }
  } catch (error) {
    if (!isUniqueError(error)) throw error;
    return { errors: { name: 'A domain with that name already exists in this track.' }, values: formValues(formData) };
  }

  await audit(admin.email, domainId ? 'exam.domain.update' : 'exam.domain.create', 'ExamTrack', trackId, parsed.data.name);
  revalidateExams(trackId);
  return { saved: true, message: domainId ? 'Domain updated.' : 'Domain added.' };
}

export async function deleteExamDomain(trackId: string, domainId: string): Promise<void> {
  const admin = await requireRole('ADMIN');
  const domain = await db.examDomain.findFirst({ where: { id: domainId, trackId }, select: { id: true, name: true } });
  if (!domain) return;
  const usedCount = await db.examQuestion.count({ where: { domainId: domain.id } });
  if (usedCount > 0) return;
  await db.examDomain.delete({ where: { id: domain.id } });
  await audit(admin.email, 'exam.domain.delete', 'ExamTrack', trackId, domain.name);
  revalidateExams(trackId);
}

export async function saveExamSet(id: string | null, _state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireRole();
  const parsed = parseForm(examSetSchema, formData);
  if (!parsed.ok) return parsed.state;

  const track = await db.examTrack.findUnique({ where: { id: parsed.data.trackId }, select: { id: true } });
  if (!track) return { errors: { trackId: 'Selected track was not found.' }, values: formValues(formData) };

  if (parsed.data.status === 'PUBLISHED') {
    const activeCount = id ? await db.examQuestion.count({ where: { examSetId: id, active: true } }) : 0;
    if (activeCount === 0) {
      return {
        errors: { status: 'Add at least one active question before publishing this exam set.' },
        values: formValues(formData),
      };
    }
  }

  const data = { ...parsed.data, updatedBy: admin.email };
  let setId = id;
  try {
    if (id) {
      await db.examSet.update({ where: { id }, data });
      await audit(admin.email, 'exam.set.update', 'ExamSet', id, `${data.title} (${data.status})`);
    } else {
      const created = await db.examSet.create({ data });
      setId = created.id;
      await audit(admin.email, 'exam.set.create', 'ExamSet', created.id, data.title);
    }
  } catch (error) {
    if (!isUniqueError(error)) throw error;
    return { errors: { slug: 'Another exam set already uses this slug.' }, values: formValues(formData) };
  }

  revalidateExams(parsed.data.trackId, setId ?? undefined);
  if (!id) redirect(`/admin/exams/sets/${setId}/questions`);
  return { saved: true, message: 'Exam set saved.' };
}

export async function deleteExamSet(id: string) {
  const admin = await requireRole('ADMIN');
  const set = await db.examSet.findUnique({ where: { id }, select: { title: true, trackId: true } });
  if (set) {
    await db.examSet.delete({ where: { id } });
    await audit(admin.email, 'exam.set.delete', 'ExamSet', id, set.title);
    revalidateExams(set.trackId);
  }
  redirect('/admin/exams');
}

export async function saveExamQuestion(
  examSetId: string,
  questionId: string | null,
  payload: unknown,
): Promise<{ ok: true; questionId: string } | { ok: false; error: string }> {
  const admin = await requireRole();
  const parsed = examQuestionInputSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid question data.' };
  }

  const examSet = await db.examSet.findUnique({
    where: { id: examSetId },
    select: { id: true, trackId: true },
  });
  if (!examSet) return { ok: false, error: 'Exam set not found.' };

  const domain = await db.examDomain.findFirst({
    where: { id: parsed.data.domainId, trackId: examSet.trackId },
    select: { id: true },
  });
  if (!domain) return { ok: false, error: 'Selected domain does not belong to this track.' };

  const savedId = await db.$transaction(async (tx) => {
    if (questionId) {
      await tx.examQuestion.update({
        where: { id: questionId, examSetId },
        data: {
          domainId: parsed.data.domainId,
          prompt: parsed.data.prompt,
          type: parsed.data.type,
          selectCount: parsed.data.selectCount,
          explanation: parsed.data.explanation,
          referenceUrl: parsed.data.referenceUrl,
          active: parsed.data.active,
          updatedBy: admin.email,
        },
      });
      // Preserve existing option IDs when updating so historical attempt responses keep intact references.
      const existingOptions = await tx.examOption.findMany({ where: { questionId }, select: { id: true } });
      const incomingIds = new Set(parsed.data.options.map((o) => o.id).filter((id): id is string => Boolean(id)));
      const toDelete = existingOptions.filter((o) => !incomingIds.has(o.id)).map((o) => o.id);
      if (toDelete.length > 0) {
        await tx.examOption.deleteMany({ where: { id: { in: toDelete } } });
      }
      for (let i = 0; i < parsed.data.options.length; i += 1) {
        const opt = parsed.data.options[i];
        if (opt.id && existingOptions.some((e) => e.id === opt.id)) {
          await tx.examOption.update({
            where: { id: opt.id },
            data: { text: opt.text, isCorrect: opt.isCorrect, explanation: opt.explanation, order: i },
          });
        } else {
          await tx.examOption.create({
            data: { questionId, text: opt.text, isCorrect: opt.isCorrect, explanation: opt.explanation, order: i },
          });
        }
      }
      return questionId;
    }

    const last = await tx.examQuestion.findFirst({
      where: { examSetId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });
    const created = await tx.examQuestion.create({
      data: {
        examSetId,
        domainId: parsed.data.domainId,
        prompt: parsed.data.prompt,
        type: parsed.data.type,
        selectCount: parsed.data.selectCount,
        explanation: parsed.data.explanation,
        referenceUrl: parsed.data.referenceUrl,
        active: parsed.data.active,
        order: (last?.order ?? -1) + 1,
        updatedBy: admin.email,
        options: {
          create: parsed.data.options.map((opt, index) => ({
            text: opt.text,
            isCorrect: opt.isCorrect,
            explanation: opt.explanation,
            order: index,
          })),
        },
      },
      select: { id: true },
    });
    return created.id;
  });

  revalidateExams(examSet.trackId, examSetId);
  return { ok: true, questionId: savedId };
}

export async function toggleQuestionActive(examSetId: string, questionId: string, nextActive: boolean): Promise<{ ok: boolean }> {
  const admin = await requireRole();
  await db.examQuestion.update({
    where: { id: questionId, examSetId },
    data: { active: nextActive, updatedBy: admin.email },
  });
  revalidateExams(undefined, examSetId);
  return { ok: true };
}

export async function deleteExamQuestion(examSetId: string, questionId: string): Promise<{ ok: boolean }> {
  const admin = await requireRole('ADMIN');
  const q = await db.examQuestion.findFirst({ where: { id: questionId, examSetId }, select: { id: true } });
  if (!q) return { ok: false };
  await db.examQuestion.delete({ where: { id: questionId } });
  await audit(admin.email, 'exam.question.delete', 'ExamQuestion', questionId, `set ${examSetId}`);
  revalidateExams(undefined, examSetId);
  return { ok: true };
}

export async function importExamQuestions(
  examSetId: string,
  format: 'json' | 'csv',
  rawText: string,
): Promise<{ ok: true; imported: number } | { ok: false; error: string }> {
  const admin = await requireRole();
  if (rawText.length > 500_000) {
    return { ok: false, error: 'Import file is too large (maximum 500 KB).' };
  }
  const examSet = await db.examSet.findUnique({
    where: { id: examSetId },
    include: {
      track: {
        include: { domains: { orderBy: { order: 'asc' } } },
      },
    },
  });
  if (!examSet) return { ok: false, error: 'Exam set not found.' };
  if (examSet.track.domains.length === 0) {
    return { ok: false, error: 'Add domains to this certification track before importing questions.' };
  }

  const domainNames = examSet.track.domains.map((d) => d.name);
  const parsed = format === 'json' ? parseExamQuestionsJson(rawText, domainNames) : parseExamQuestionsCsv(rawText, domainNames);
  if (parsed.errors.length > 0) {
    const first = parsed.errors[0];
    return {
      ok: false,
      error: `${parsed.errors.length} validation error(s). First error (row ${first.row}): ${first.message}`,
    };
  }
  if (parsed.questions.length === 0) {
    return { ok: false, error: 'No valid questions found to import.' };
  }
  if (parsed.questions.length > 500) {
    return { ok: false, error: 'Import at most 500 questions at a time.' };
  }

  const domainByName = new Map(examSet.track.domains.map((d) => [d.name.toLowerCase(), d.id]));

  await db.$transaction(async (tx) => {
    const last = await tx.examQuestion.findFirst({
      where: { examSetId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });
    let orderCursor = (last?.order ?? -1) + 1;

    for (const q of parsed.questions) {
      const domainId = domainByName.get(q.domainName.toLowerCase());
      if (!domainId) continue;
      await tx.examQuestion.create({
        data: {
          examSetId,
          domainId,
          prompt: q.prompt,
          type: q.type,
          selectCount: q.selectCount,
          explanation: q.explanation,
          referenceUrl: q.referenceUrl,
          active: true,
          order: orderCursor,
          updatedBy: admin.email,
          options: {
            create: q.options.map((opt, idx) => ({
              text: opt.text,
              isCorrect: opt.isCorrect,
              explanation: opt.explanation,
              order: idx,
            })),
          },
        },
      });
      orderCursor += 1;
    }
  });

  await audit(admin.email, 'exam.questions.import', 'ExamSet', examSetId, `${parsed.questions.length} via ${format}`);
  revalidateExams(examSet.trackId, examSetId);
  return { ok: true, imported: parsed.questions.length };
}

export async function grantTrackAccess(trackId: string, _state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireRole();
  const parsed = parseForm(grantAccessSchema, formData);
  if (!parsed.ok) return parsed.state;

  const [track, member] = await Promise.all([
    db.examTrack.findUnique({ where: { id: trackId }, select: { id: true, code: true, title: true } }),
    db.user.findUnique({ where: { id: parsed.data.userId }, select: { id: true, email: true, name: true } }),
  ]);
  if (!track) return { errors: { form: 'Track not found.' } };
  if (!member) return { errors: { userId: 'Member not found.' } };

  await db.examTrackAccess.upsert({
    where: { trackId_userId: { trackId, userId: member.id } },
    create: {
      trackId,
      userId: member.id,
      grantedBy: admin.email,
      note: parsed.data.note,
      expiresAt: parsed.data.expiresAt,
    },
    update: {
      grantedBy: admin.email,
      note: parsed.data.note,
      expiresAt: parsed.data.expiresAt,
    },
  });

  await audit(admin.email, 'exam.access.grant', 'ExamTrack', trackId, `${track.code} to ${member.email}`);
  if (parsed.data.sendNotification) {
    await notify(member.id, `Practice exams open: ${track.code}`, {
      body: `You now have access to ${track.title} practice and exam mode sets.`,
      href: '/builder/exams',
    });
  }

  revalidateExams(trackId);
  revalidatePath(`/admin/members/${member.id}`);
  return { saved: true, message: `Granted ${track.code} access to ${member.name}.` };
}

export async function bulkGrantFromEvent(trackId: string, _state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireRole();
  const eventId = String(formData.get('eventId') ?? '').trim();
  const note = String(formData.get('note') ?? '').trim() || null;
  const sendNotification = formData.get('sendNotification') === 'on';
  if (!eventId) return { errors: { eventId: 'Select an event first.' } };

  const [track, event, checkIns] = await Promise.all([
    db.examTrack.findUnique({ where: { id: trackId }, select: { id: true, code: true, title: true } }),
    db.event.findUnique({ where: { id: eventId }, select: { id: true, title: true } }),
    db.checkIn.findMany({ where: { eventId }, select: { userId: true } }),
  ]);
  if (!track) return { errors: { form: 'Track not found.' } };
  if (!event) return { errors: { eventId: 'Event not found.' } };
  if (checkIns.length === 0) return { errors: { eventId: 'No check-ins recorded for that event.' } };

  const existing = await db.examTrackAccess.findMany({
    where: { trackId, userId: { in: checkIns.map((c) => c.userId) } },
    select: { userId: true },
  });
  const alreadyHas = new Set(existing.map((e) => e.userId));
  const newUserIds = checkIns.map((c) => c.userId).filter((uid) => !alreadyHas.has(uid));

  if (newUserIds.length > 0) {
    await db.examTrackAccess.createMany({
      data: newUserIds.map((userId) => ({
        trackId,
        userId,
        grantedBy: admin.email,
        note: note ?? `Checked in at ${event.title}`,
      })),
      skipDuplicates: true,
    });
    if (sendNotification) {
      await db.notification.createMany({
        data: newUserIds.map((userId) => ({
          userId,
          title: `Practice exams open: ${track.code}`,
          body: `You now have access to ${track.title} practice and exam mode sets.`,
          href: '/builder/exams',
        })),
      });
    }
  }

  await audit(
    admin.email,
    'exam.access.bulk_event',
    'ExamTrack',
    trackId,
    `${newUserIds.length} new grant(s) from ${event.title}`,
  );
  revalidateExams(trackId);
  return {
    saved: true,
    message: `Granted ${newUserIds.length} new member(s) from ${event.title} (${alreadyHas.size} already had access).`,
  };
}

export async function bulkGrantByEmails(trackId: string, _state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireRole();
  const raw = String(formData.get('emails') ?? '');
  const note = String(formData.get('note') ?? '').trim() || null;
  const sendNotification = formData.get('sendNotification') === 'on';

  const emails = [...new Set(raw.split(/[\s,;]+/).map(normaliseEmail).filter((e) => e.includes('@')))];
  if (emails.length === 0) return { errors: { emails: 'Enter at least one valid email address.' } };

  const track = await db.examTrack.findUnique({ where: { id: trackId }, select: { id: true, code: true, title: true } });
  if (!track) return { errors: { form: 'Track not found.' } };

  const users = await db.user.findMany({ where: { email: { in: emails } }, select: { id: true, email: true } });
  const matchedEmails = new Set(users.map((u) => normaliseEmail(u.email)));
  const missingCount = emails.filter((e) => !matchedEmails.has(e)).length;

  const existing = await db.examTrackAccess.findMany({
    where: { trackId, userId: { in: users.map((u) => u.id) } },
    select: { userId: true },
  });
  const alreadyHas = new Set(existing.map((e) => e.userId));
  const newUsers = users.filter((u) => !alreadyHas.has(u.id));

  if (newUsers.length > 0) {
    await db.examTrackAccess.createMany({
      data: newUsers.map((u) => ({ trackId, userId: u.id, grantedBy: admin.email, note })),
      skipDuplicates: true,
    });
    if (sendNotification) {
      await db.notification.createMany({
        data: newUsers.map((u) => ({
          userId: u.id,
          title: `Practice exams open: ${track.code}`,
          body: `You now have access to ${track.title} practice and exam mode sets.`,
          href: '/builder/exams',
        })),
      });
    }
  }

  await audit(
    admin.email,
    'exam.access.bulk_email',
    'ExamTrack',
    trackId,
    `${newUsers.length} new grant(s), ${missingCount} not found`,
  );
  revalidateExams(trackId);
  const parts = [`Granted ${newUsers.length} new member(s).`];
  if (alreadyHas.size > 0) parts.push(`${alreadyHas.size} already had access.`);
  if (missingCount > 0) parts.push(`${missingCount} email(s) had no portal account yet.`);
  return { saved: true, message: parts.join(' ') };
}

export async function revokeTrackAccess(trackId: string, userId: string): Promise<void> {
  const admin = await requireRole();
  const member = await db.user.findUnique({ where: { id: userId }, select: { email: true } });
  await db.examTrackAccess.deleteMany({ where: { trackId, userId } });
  await audit(admin.email, 'exam.access.revoke', 'ExamTrack', trackId, member?.email ?? userId);
  revalidateExams(trackId);
  revalidatePath(`/admin/members/${userId}`);
}

export async function grantTrackFromMemberPage(userId: string, _state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireRole();
  const trackId = String(formData.get('trackId') ?? '').trim();
  const note = String(formData.get('note') ?? '').trim() || null;
  const sendNotification = formData.get('sendNotification') === 'on';
  if (!trackId) return { errors: { trackId: 'Select a certification track.' } };

  const [track, member] = await Promise.all([
    db.examTrack.findUnique({ where: { id: trackId }, select: { id: true, code: true, title: true } }),
    db.user.findUnique({ where: { id: userId }, select: { id: true, email: true } }),
  ]);
  if (!track || !member) return { errors: { trackId: 'Track or member not found.' } };

  await db.examTrackAccess.upsert({
    where: { trackId_userId: { trackId, userId } },
    create: { trackId, userId, grantedBy: admin.email, note },
    update: { grantedBy: admin.email, note },
  });

  await audit(admin.email, 'exam.access.grant', 'ExamTrack', trackId, `${track.code} to ${member.email}`);
  if (sendNotification) {
    await notify(userId, `Practice exams open: ${track.code}`, {
      body: `You now have access to ${track.title} practice and exam mode sets.`,
      href: '/builder/exams',
    });
  }

  revalidateExams(trackId);
  revalidatePath(`/admin/members/${userId}`);
  return { saved: true, message: `Granted ${track.code} access.` };
}
