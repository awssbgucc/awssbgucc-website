import localFont from 'next/font/local';
import { getSiteSettings } from '@/lib/content/queries';
import { scdEvent } from '@/lib/content/scd';
import { formatDate, formatTime } from '@/lib/format';
import { ScdPromoDialog } from './ScdPromoDialog';

// The event's typeface, as on the Community Day pages. Not preloaded: the browser only fetches it if the card opens.
const mona = localFont({
  src: '../../../../public/fonts/scd/mona-sans.woff2',
  weight: '200 900',
  display: 'swap',
  preload: false,
  declarations: [{ prop: 'font-stretch', value: '75% 125%' }],
});

/**
 * A card that invites visitors to the AWS Student Community Day page a few seconds after they arrive (Joel, 18 Dec
 * 2026). Only while the event page is switched on and the day is still ahead; never on the event pages themselves.
 */
export async function ScdPromo() {
  const settings = await getSiteSettings().catch(() => null);
  if (!settings?.scdPageEnabled) return null;
  const event = scdEvent(settings);
  if (event.endsAt.getTime() < Date.now()) return null;
  return (
    <ScdPromoDialog
      fontClass={mona.className}
      startsAt={event.startsAt.toISOString()}
      when={`${formatDate(event.startsAt)}, ${formatTime(event.startsAt)}`}
      venue={event.venue}
      register={event.registerUrl}
      lead="A keynote, three focus sessions, an industry panel and a hackathon final, organised by the AWS Student Builder Group at UCC."
    />
  );
}
