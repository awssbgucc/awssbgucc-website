import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import crest from '@assets/pixel-art/ucc-crest.json';
import { PixelMap } from '@/components/site/PixelMap';
import { BrandRow } from '@/components/ui/brand/BrandRow';
import { Chip } from '@/components/ui/brand/Chip';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import { PixelMark } from '@/components/ui/brand/PixelMark';
import { SbgLockup } from '@/components/ui/brand/SbgLockup';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { FadeOnView } from '@/components/ui/FadeOnView';
import { PixelGrid } from '@/components/ui/PixelGrid';
import { Section } from '@/components/ui/Section';
import { Tag, type EventTag } from '@/components/ui/Tag';
import { BRAND_TONES } from '@/lib/brand';
import { GLYPH_NAMES } from '@/lib/brand-glyphs';

export const metadata: Metadata = { title: 'Styleguide', robots: { index: false } };

const TAGS: EventTag[] = ['BOOTCAMP', 'BUILD', 'TALK', 'NETWORKING', 'COMMUNITY_DAY'];

const SWATCHES = [
  'bg-bg', 'bg-bg-alt', 'bg-card', 'bg-card-raised', 'bg-lime', 'bg-blue', 'bg-purple', 'bg-pink', 'bg-orange', 'bg-sky', 'bg-lavender', 'bg-danger',
  'bg-sbg-orange', 'bg-sbg-green', 'bg-sbg-blue', 'bg-sbg-purple', 'bg-sbg-pink', 'bg-sbg-rule', 'bg-black', 'bg-white',
];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-16 last:mb-0">
      <h2 className="mb-6 text-sm font-medium text-text-muted">{title}</h2>
      {children}
    </div>
  );
}

export default function StyleguidePage() {
  if (process.env.NODE_ENV === 'production') notFound();

  return (
    <main>
      <Section>
        <Block title="Hero type and map">
          <div className="grid gap-12 xl:grid-cols-[auto_1fr] xl:items-center">
            <h1 className="type-hero">
              Build from
              <br />
              Cape Coast.
            </h1>
            <PixelMap />
          </div>
        </Block>
      </Section>

      <Section alt>
        <Block title="Type">
          <Eyebrow>About the group</Eyebrow>
          <p className="type-section mt-3">A place to learn cloud by doing it.</p>
          <p className="mt-4 max-w-[62ch]">
            We run bootcamps, hands-on build sessions and career talks, all built around AWS. Sessions are free and open
            to students from every department and level.
          </p>
          <p className="mt-4 text-sm font-medium text-text-muted">Sat 14 Nov 2026, 9:30 AM to 1:00 PM</p>
        </Block>

        <Block title="Buttons">
          <div className="flex flex-wrap items-center gap-4">
            <Button href="/styleguide">Join on Meetup</Button>
            <Button href="/styleguide" variant="secondary">
              Join the WhatsApp community
            </Button>
            <Button href="/styleguide" variant="text">
              See all events
            </Button>
          </div>
        </Block>

        <Block title="Tags">
          <div className="flex flex-wrap gap-3">
            {TAGS.map((tag) => (
              <Tag key={tag} tag={tag} />
            ))}
          </div>
        </Block>

        <Block title="Card">
          <Card className="max-w-md">
            <div className="flex items-center justify-between gap-4">
              <Tag tag="BUILD" />
              <span className="text-sm font-medium text-text-muted">Sat 14 Nov 2026</span>
            </div>
            <h3 className="mt-4 text-lg font-semibold">From Code to Cloud: Build and Deploy Your First Project on AWS</h3>
            <p className="mt-3 text-sm font-medium text-text-muted">Computer Lab, Science Annex, 9:30 AM</p>
          </Card>
        </Block>

        <Block title="Colour tokens">
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
            {SWATCHES.map((swatch) => (
              <div key={swatch} className={`aspect-square rounded-sm border border-border-strong ${swatch}`} />
            ))}
          </div>
        </Block>

      </Section>

      <Section alt>
        <Block title="Brand: lockup (interim), pixel mark (final), chips, glyph tiles (interim)">
          <div className="flex flex-wrap items-center gap-8">
            <SbgLockup height={48} />
            <PixelMark size={64} label="AWS Student Builder Group" />
            <Chip tone="primary">Student Builder Group</Chip>
            <Chip tone="green">University of Cape Coast</Chip>
          </div>
          <div className="mt-8 bg-black p-6" data-theme="dark">
            <BrandRow />
          </div>
          <span className="brand-strip mt-8" />
          <div className="mt-8 flex flex-wrap">
            {GLYPH_NAMES.map((glyph, i) => (
              <GlyphTile key={glyph} glyph={glyph} tone={BRAND_TONES[i % BRAND_TONES.length]} size={64} label={glyph} />
            ))}
          </div>
        </Block>
      </Section>

      <Section>
        <div className="grid gap-16 sm:grid-cols-2">
          <Block title="UCC crest, gated by uccCrestApproved outside this page">
            <figure className="w-40 lg:w-60">
              <FadeOnView>
                <PixelGrid data={crest} label="University of Cape Coast crest in pixel art" fade />
              </FadeOnView>
              <figcaption className="mt-3 text-sm font-medium text-text-muted">University of Cape Coast</figcaption>
            </figure>
          </Block>
        </div>
      </Section>
    </main>
  );
}
