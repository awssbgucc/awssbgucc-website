import { NextResponse } from 'next/server';
import { isUniqueError } from '@/lib/admin/forms';
import { recordServerAnalyticsEvent } from '@/lib/analytics';
import { currentAdmin } from '@/lib/auth';
import { getSiteSettings } from '@/lib/content/queries';
import { scdEvent, scdVolunteerWindow } from '@/lib/content/scd';
import { UCC_PROGRAMMES } from '@/lib/content/ucc-programmes';
import { db } from '@/lib/db';
import { sendAfterResponse } from '@/lib/email/deliver';
import { scdVolunteerNotice, scdVolunteerReceipt } from '@/lib/email/messages';
import { formatDate } from '@/lib/format';
import { errorMessage, logError } from '@/lib/log';
import { withinLimit } from '@/lib/platform/records';
import { SCD_COMMUNITY, scdApplicationRequestSchema, validateApplication, type ScdCommunityChannel } from '@/lib/validation/scd-volunteer';

const BODY_LIMIT = 32_000;
// Many students share one address on campus Wi-Fi, so the limit is generous: it only stops floods.
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX = 20;
// Six screens cannot be filled in faster than this by a person.
const MIN_ELAPSED_MS = 15_000;

async function readUpTo(request: Request, limit: number) {
  if (Number(request.headers.get('content-length') ?? 0) > limit) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function clientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim().slice(0, 64);
  return (request.headers.get('x-real-ip') ?? 'unknown').trim().slice(0, 64);
}

const reply = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Saves one AWS Student Community Day volunteer application (/scd/volunteers/apply). The answers are checked with the
 * same rules the form uses. A repeated submission with the same key (a double tap, or a retry after a lost response)
 * answers as saved without saving twice; a second application from the same email address is refused.
 */
export async function POST(request: Request) {
  const text = await readUpTo(request, BODY_LIMIT);
  if (text === null) return reply(413, { ok: false, message: 'That application is too large to send. Shorten your written answers and try again.' });

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return reply(400, { ok: false, message: 'Something went wrong sending the form. Reload the page and try again: your answers are kept.' });
  }
  const parsed = scdApplicationRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return reply(400, { ok: false, message: 'Something went wrong sending the form. Reload the page and try again: your answers are kept.' });
  }
  const { submissionKey, elapsedMs, website, answers } = parsed.data;

  // Bots fill the hidden field or race through the form. They are told it worked, so they stop retrying.
  if (website.trim() !== '' || elapsedMs < MIN_ELAPSED_MS) return reply(201, { ok: true });

  const settings = await getSiteSettings();
  const window = scdVolunteerWindow(settings);
  if (!window.accepting && !(await currentAdmin())) {
    return reply(403, {
      ok: false,
      message: window.pastDeadline ? 'Applications have closed, so we could not take this one.' : 'Applications are not open yet, so we could not take this one.',
    });
  }

  try {
    if (!(await withinLimit(`scd-volunteer:${clientIp(request)}`, RATE_MAX, RATE_WINDOW_MS))) {
      return reply(429, { ok: false, message: 'Several applications came from this network just now. Wait a few minutes, then submit again: your answers are kept.' });
    }
  } catch (error) {
    logError('scd_volunteer_rate_limit_error', { message: errorMessage(error) });
  }

  // A retry of an application that was saved: say so again.
  const again = await db.scdVolunteerApplication.findUnique({ where: { submissionKey }, select: { meetup: true } });
  if (again) return reply(200, { ok: true, meetup: again.meetup });

  const teams = await db.volunteerTeam.findMany({ where: { scope: 'SCD', open: true }, select: { id: true, slug: true, name: true } });
  const channels = SCD_COMMUNITY.map((c) => c.value).filter((value) => Boolean(settings[`${value}Url`])) as ScdCommunityChannel[];
  const { errors, data } = validateApplication(answers, { teams, programmes: UCC_PROGRAMMES, channels });
  if (!data) return reply(400, { ok: false, errors, message: 'Some answers need another look. They are marked in the form.' });

  const emailTaken = await db.scdVolunteerApplication.findUnique({ where: { email: data.email }, select: { id: true } });
  if (emailTaken) {
    return reply(409, {
      ok: false,
      errors: { email: `An application from this email address is already in. To change it, email ${settings.email}.` },
      message: 'We already have an application from this email address.',
    });
  }

  const idOf = (slug: string) => teams.find((t) => t.slug === slug)?.id as string;
  const { firstChoice, secondChoice, ...rest } = data;
  let created: { id: string };
  try {
    created = await db.scdVolunteerApplication.create({
      data: { ...rest, submissionKey, firstChoiceId: idOf(firstChoice), secondChoiceId: idOf(secondChoice) },
      select: { id: true },
    });
  } catch (error) {
    if (isUniqueError(error)) {
      const saved = await db.scdVolunteerApplication.findUnique({ where: { submissionKey }, select: { meetup: true } });
      if (saved) return reply(200, { ok: true, meetup: saved.meetup });
      return reply(409, {
        ok: false,
        errors: { email: `An application from this email address is already in. To change it, email ${settings.email}.` },
        message: 'We already have an application from this email address.',
      });
    }
    logError('scd_volunteer_apply_error', { message: errorMessage(error) });
    return reply(500, { ok: false, message: 'We could not save your application just now. Your answers are still here: try again in a moment.' });
  }

  const teamName = (slug: string) => teams.find((t) => t.slug === slug)?.name ?? 'Not recorded';
  const application = {
    id: created.id,
    fullName: data.fullName,
    email: data.email,
    whatsapp: data.whatsapp,
    programme: data.programme,
    level: data.level,
    firstChoice: teamName(firstChoice),
    secondChoice: teamName(secondChoice),
    wantsLead: data.wantsLead,
    motivation: data.motivation,
  };
  const inbox = process.env.CONTACT_TO_EMAIL?.trim() || settings.email;
  sendAfterResponse(
    'scd_volunteer',
    scdVolunteerReceipt(application, { when: formatDate(scdEvent(settings).startsAt) }, inbox),
    scdVolunteerNotice(application, inbox),
  );

  await recordServerAnalyticsEvent({ eventType: 'volunteer_apply', path: '/scd/volunteers/apply', label: 'scd', request }).catch(() => undefined);
  return reply(201, { ok: true, meetup: data.meetup });
}
