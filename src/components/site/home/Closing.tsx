import { Container } from '@/components/ui/Container';
import { FadeOnView } from '@/components/ui/FadeOnView';
import { Cta } from '../Cta';
import { PixelMap } from '../PixelMap';

/** The invitation, anchored to Cape Coast on the Ghana pixel map. */
export function Closing({ meetupUrl, whatsappUrl }: { meetupUrl: string; whatsappUrl?: string | null }) {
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
            <div className="closing-actions">
              <Cta href={meetupUrl} variant="mint">Join on Meetup</Cta>
              {whatsappUrl && <Cta href={whatsappUrl} variant="line">Join WhatsApp</Cta>}
              <Cta href="/builder" variant="arrow">Open the Builder Portal</Cta>
            </div>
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
