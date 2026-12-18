import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { normaliseCode } from '@/lib/platform/rules';
import { PORTAL_SOON_PATH, portalOpen } from '@/lib/portal-gate';

// A member's invite link. A known code goes on to sign-in, which carries it to the welcome form.
export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  if (!portalOpen()) return NextResponse.redirect(new URL(PORTAL_SOON_PATH, request.nextUrl.origin), 307);
  const code = normaliseCode((await params).code).slice(0, 20);
  const referrer = code ? await db.memberProfile.findUnique({ where: { referralCode: code }, select: { status: true } }) : null;
  const target = new URL(referrer?.status === 'ACTIVE' ? `/sign-in?ref=${code}` : '/sign-in', request.nextUrl.origin);
  return NextResponse.redirect(target, 307);
}
