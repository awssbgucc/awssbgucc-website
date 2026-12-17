import { PixelMark } from '@/components/ui/brand/PixelMark';
import { Container } from '@/components/ui/Container';
import { Cta } from '@/components/site/Cta';

/** Shared 404 body used by both the public (site) segment and the root fallback. */
export function NotFoundContent() {
  return (
    <section className="band band-grid">
      <Container>
        <div className="flex flex-col items-start gap-6 py-10">
          <PixelMark size={72} />
          <p className="type-label text-text-muted">404</p>
          <h1 className="page-title">Page not found</h1>
          <p className="page-lead">This page does not exist, or it may have moved.</p>
          <div className="flex flex-wrap gap-4">
            <Cta href="/" variant="green">Back to the home page</Cta>
            <Cta href="/events" variant="line">Browse events</Cta>
          </div>
        </div>
      </Container>
    </section>
  );
}
