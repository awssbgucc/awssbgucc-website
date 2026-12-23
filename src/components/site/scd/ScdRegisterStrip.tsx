import { ArrowUpRight } from 'lucide-react';
import { Link } from '@/components/site/motion/TransitionLink';
import { Container } from '@/components/ui/Container';
import { getSiteSettings } from '@/lib/content/queries';
import { SCD_NAME, scdEvent } from '@/lib/content/scd';
import { countdown, formatDate } from '@/lib/format';

/**
 * A line above the header on every group page while registration for the day is open (Joel, 23 Dec 2026): the event,
 * its date, how soon, and the register link. The event pages leave it out, as their header has the register button.
 */
export async function ScdRegisterStrip() {
  const settings = await getSiteSettings().catch(() => null);
  if (!settings?.scdPageEnabled) return null;
  const day = scdEvent(settings);
  const now = new Date();
  if (day.endsAt <= now) return null;
  const soon = countdown(day.startsAt, now);
  return (
    <div className="scd-strip">
      <Container className="scd-strip-inner">
        <p className="scd-strip-copy">
          <span className="swatch swatch-pink" aria-hidden="true" />
          <Link href="/scd" className="scd-strip-name">
            {SCD_NAME} <span className="scd-strip-place">Cape Coast</span>
          </Link>
          <span className="scd-strip-when">
            {formatDate(day.startsAt)}
            {soon && soon !== 'Today' ? `, ${soon.toLowerCase()}` : ''}.<span className="scd-strip-free"> Free to attend.</span>
          </span>
        </p>
        <a href={day.registerUrl} className="scd-strip-go">
          <span>{soon === 'Today' ? 'Register now' : 'Register for free'}</span>
          <ArrowUpRight size={15} aria-hidden />
        </a>
      </Container>
    </div>
  );
}
