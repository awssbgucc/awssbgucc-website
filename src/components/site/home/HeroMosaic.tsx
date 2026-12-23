import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import type { CSSProperties } from 'react';
import { Container } from '@/components/ui/Container';
import type { BrandTone } from '@/lib/brand';
import type { GlyphName } from '@/lib/brand-glyphs';
import { eventPhoto, focusFor } from '@/lib/content/media';
import type { Event } from '@/lib/content/types';
import { countdown, dateParts } from '@/lib/format';
import { Cta } from '../Cta';
import { BuildField } from '../motion/BuildField';
import { GlyphColumn } from '../motion/GlyphColumn';
import { Link } from '../motion/TransitionLink';

const i = (index: number) => ({ '--i': index }) as CSSProperties;

// The glyph column on the photo's right edge, as the kit's exports stack them. It drops in and then flips tiles slowly.
const HERO_GLYPHS: { glyph: GlyphName; tone: BrandTone }[] = [
  { glyph: 'spark', tone: 'purple' },
  { glyph: 'arc', tone: 'pink' },
  { glyph: 'split-d', tone: 'orange' },
  { glyph: 'trio', tone: 'green' },
  { glyph: 'link', tone: 'blue' },
];

/**
 * Clean opening split: direct headline and invitation on the left, one real campus photograph and a single
 * session strip on the right, with the kit's brand strip on top and a glyph column on the photo's edge.
 */
export function HeroMosaic({
  meetupUrl,
  whatsappUrl: _whatsappUrl,
  next,
  latest: _latest,
  now,
  register,
}: {
  meetupUrl: string;
  whatsappUrl?: string | null;
  next?: Event;
  latest?: Event;
  now: Date;
  /** The register link for AWS Student Community Day while registration is open; it takes the second button. */
  register?: string;
}) {
  void _whatsappUrl;
  void _latest;
  const main = eventPhoto('fcc-everyone');
  const when = next ? dateParts(next.startsAt) : null;
  const soon = next ? countdown(next.startsAt, now) : null;

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-field" aria-hidden="true" />
      <BuildField />
      <Container>
        <p className="type-label hero-eyebrow">
          <span className="swatch swatch-green" aria-hidden="true" />
          AWS Student Builder Group / University of Cape Coast
        </p>
        <div className="hero-layout">
          <div className="hero-copy">
            <h1 id="hero-title" className="hero-title">
              <span className="hero-line"><span style={i(0)}>Build with cloud</span></span>{' '}
              <span className="hero-line"><span style={i(1)}>and AI at UCC.<span className="hero-cursor" aria-hidden="true" /></span></span>
            </h1>
            <p className="hero-lead">
              A student-led AWS builder community at the University of Cape Coast. Hands-on labs, certification bootcamps, industry talks and
              collaborative projects across cloud, software and AI. Open to all UCC students, with no prior experience needed.
            </p>
            <div className="hero-actions">
              <Cta href={meetupUrl} variant="green">Join on Meetup</Cta>
              {register ? (
                <Cta href={register} variant="line">Register for Community Day</Cta>
              ) : (
                <Cta href="/events" variant="line">Explore events</Cta>
              )}
            </div>
          </div>

          <div className="hero-frame">
            <div className="hero-frame-steps" aria-hidden="true" />
            <div className="hero-media">
              <figure className="hero-photo">
                <Image
                  src={main.src}
                  alt={main.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  style={{ objectPosition: focusFor(main.src) }}
                />
                <figcaption data-theme="dark">From Code to Cloud, New Science Annex</figcaption>
              </figure>
              <GlyphColumn tiles={HERO_GLYPHS} className="hero-glyphs" />
            </div>
            {next && when ? (
              <Link href={`/events/${next.slug}`} className="hero-session-bar">
                <span className="hero-session-main">
                  <span className="type-label hero-session-kicker">
                    <span className="swatch swatch-green" aria-hidden="true" />
                    Next session / {when.weekday} {when.day} {when.month}
                    {soon ? ` / ${soon}` : ''}
                  </span>
                  <span className="hero-session-title">{next.title.split(':')[0]}</span>
                </span>
                <ArrowRight size={18} className="hero-session-arrow" aria-hidden />
              </Link>
            ) : (
              <Link href="/events#bootcamp" className="hero-session-bar">
                <span className="hero-session-main">
                  <span className="type-label hero-session-kicker">
                    <span className="swatch swatch-purple" aria-hidden="true" />
                    Weekly bootcamp / Saturdays, 4:30 PM, LT5
                  </span>
                  <span className="hero-session-title">Zero to Cloud Practitioner</span>
                </span>
                <ArrowRight size={18} className="hero-session-arrow" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
