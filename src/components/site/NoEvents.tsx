import { Cta } from './Cta';
import { getSiteSettings } from '@/lib/content/queries';

export async function NoEvents() {
  const { meetupUrl } = await getSiteSettings();
  return (
    <div className="quiet-empty">
      <div className="contact-panel-steps" aria-hidden="true">
        <span /><span /><span /><span />
      </div>
      <div className="quiet-empty-body">
        <p className="type-label text-text-muted">Upcoming sessions</p>
        <h3 className="section-title">No upcoming events yet</h3>
        <p>Join us on Meetup to get notified as soon as the next talk, lab or bootcamp session is announced.</p>
        <Cta href={meetupUrl} variant="green">Join on Meetup</Cta>
      </div>
    </div>
  );
}
