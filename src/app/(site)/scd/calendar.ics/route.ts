import { notFound } from 'next/navigation';
import { getSiteSettings } from '@/lib/content/queries';
import { scdEvent } from '@/lib/content/scd';
import { EDITIONS } from '@/lib/editions';
import { icsFile } from '@/lib/scd-calendar';
import { SITE_URL } from '@/lib/site';

export const revalidate = 900;

/** The day as a calendar file, for Apple Calendar, Outlook and anything else that opens .ics. Off with the page. */
export async function GET() {
  const settings = await getSiteSettings();
  if (!settings.scdPageEnabled) notFound();
  const day = scdEvent(settings);
  const file = icsFile(
    {
      title: EDITIONS.scd.name,
      start: day.startsAt,
      end: day.endsAt,
      location: day.venue,
      details: `Keynotes, focus sessions, an industry panel and the student hackathon final. Free: register at ${day.registerUrl}`,
      url: `${SITE_URL}/scd`,
    },
    `scd-cape-coast-${day.startsAt.getUTCFullYear()}@awssbgucc`,
    new Date(),
  );
  return new Response(file, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="student-community-day-cape-coast.ics"',
    },
  });
}
