import { Container } from '@/components/ui/Container';
import { FadeOnView } from '@/components/ui/FadeOnView';
import { PixelMap } from '../PixelMap';
import { WayRows, type WayRow } from '../WayRows';

/** The invitation, anchored to Cape Coast on the Ghana pixel map, with the ways in as the kit's wayfinding rows. */
export function Closing({ meetupUrl, whatsappUrl }: { meetupUrl: string; whatsappUrl?: string | null }) {
  const rows: WayRow[] = [
    { href: meetupUrl, label: 'Join on Meetup', tone: 'green', glyph: 'trio' },
    ...(whatsappUrl ? [{ href: whatsappUrl, label: 'Join WhatsApp', tone: 'blue', glyph: 'link' } satisfies WayRow] : []),
    { href: '/builder', label: 'Open the Builder Portal', tone: 'purple', glyph: 'spark' },
    { href: '/events', label: 'Explore events', tone: 'orange', glyph: 'five-dots' },
  ];
  return (
    <section className="closing" aria-labelledby="closing-title">
      <Container>
        <div className="closing-layout">
          <div className="closing-copy" data-reveal="rise">
            <p className="type-label text-lime">Cape Coast, Ghana</p>
            <h2 id="closing-title" className="closing-title">Come build with us.</h2>
            <p className="closing-lead">
              Membership is free on Meetup, where every event is posted first. Sign in to the Builder Portal to check in at sessions, access lab
              materials and share your projects.
            </p>
            <WayRows rows={rows} className="closing-ways" />
          </div>
          <div className="closing-map" id="about">
            {/* The map assembles when it scrolls into view, not at load while it is off screen. */}
            <FadeOnView>
              <PixelMap />
            </FadeOnView>
          </div>
        </div>
      </Container>
    </section>
  );
}
