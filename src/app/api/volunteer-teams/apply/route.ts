import { NextResponse } from 'next/server';
import { recordServerAnalyticsEvent } from '@/lib/analytics';
import { getSiteSettings } from '@/lib/content/queries';
import { db } from '@/lib/db';
import { sendAfterResponse } from '@/lib/email/deliver';
import { volunteerTeamReceipt } from '@/lib/email/messages';
import { errorMessage, logError } from '@/lib/log';
import { withinLimit } from '@/lib/platform/records';
import { volunteerApplySchema } from '@/lib/validation/volunteer';

const BODY_LIMIT = 16_000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX = 5;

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

export async function POST(request: Request) {
  const text = await readUpTo(request, BODY_LIMIT);
  if (text === null) {
    return NextResponse.json({ ok: false, message: 'Submission payload is too large.' }, { status: 413 });
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, message: 'Invalid request format.' }, { status: 400 });
  }

  const parsed = volunteerApplySchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'note');
      if (!errors[key]) errors[key] = issue.message;
    }
    return NextResponse.json({ ok: false, errors, message: 'Check the highlighted fields and try again.' }, { status: 400 });
  }

  // Silently accept honeypot submissions so automated bots stop retrying.
  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  try {
    const allowed = await withinLimit(`volunteer:${clientIp(request)}`, RATE_MAX, RATE_WINDOW_MS);
    if (!allowed) {
      return NextResponse.json(
        { ok: false, message: 'You have sent several applications recently. Please wait a few minutes before trying again.' },
        { status: 429 },
      );
    }
  } catch (error) {
    logError('volunteer_rate_limit_error', { message: errorMessage(error) });
  }

  const team = await db.volunteerTeam.findUnique({ where: { slug: parsed.data.teamSlug } });
  if (!team || !team.open) {
    return NextResponse.json(
      { ok: false, message: 'This team is not accepting applications right now.' },
      { status: 400 },
    );
  }

  try {
    await db.volunteerApplication.create({
      data: {
        teamId: team.id,
        name: parsed.data.name,
        email: parsed.data.email,
        programme: parsed.data.programme,
        level: parsed.data.level,
        phone: parsed.data.phone,
        note: parsed.data.note,
      },
    });
    const settings = await getSiteSettings().catch(() => null);
    const inbox = process.env.CONTACT_TO_EMAIL?.trim() || settings?.email;
    if (inbox) {
      const application = { ...parsed.data, teamName: team.name };
      // Only the applicant hears back; the team reads applications in the dashboard (Joel, 19 Dec 2026).
      sendAfterResponse('volunteer_team', volunteerTeamReceipt(application, inbox));
    }
    await recordServerAnalyticsEvent({
      eventType: 'volunteer_apply',
      path: '/team',
      label: team.slug,
      request,
    });
    return NextResponse.json({ ok: true, teamName: team.name }, { status: 201 });
  } catch (error) {
    logError('volunteer_apply_error', { message: errorMessage(error) });
    return NextResponse.json(
      { ok: false, message: 'Could not save your application right now. Please try again.' },
      { status: 500 },
    );
  }
}
