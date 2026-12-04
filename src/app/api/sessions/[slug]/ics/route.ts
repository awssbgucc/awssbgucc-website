import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { buildEventIcs } from '@/lib/platform/ics';
import { SITE_URL } from '@/lib/site';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await db.event.findFirst({
    where: { slug, status: 'PUBLISHED' },
    select: { id: true, slug: true, title: true, summary: true, startsAt: true, endsAt: true, venue: true },
  });
  if (!event) return NextResponse.json({ message: 'Session not found.' }, { status: 404 });

  const ics = buildEventIcs({
    ...event,
    url: `${SITE_URL}/events/${event.slug}`,
  });

  return new NextResponse(ics, {
    headers: {
      'content-type': 'text/calendar; charset=utf-8',
      'content-disposition': `attachment; filename="sbg-ucc-${event.slug}.ics"`,
      'cache-control': 'public, max-age=300',
    },
  });
}
