import type { BrandTone } from '@/lib/brand';
import type { GlyphName } from '@/lib/brand-glyphs';
import type { EventTag } from '@/lib/content/types';

/** One meaning per kit colour across the site (docs/DESIGN.md, New SBG identity). Green also means "now or next". */
export const TAG_TONE: Record<EventTag, BrandTone> = {
  BOOTCAMP: 'purple',
  BUILD: 'pink',
  TALK: 'blue',
  NETWORKING: 'green',
  COMMUNITY_DAY: 'orange',
};

/** The glyph tile that marks each kind of event, in its tag colour. */
export const TAG_GLYPH: Record<EventTag, GlyphName> = {
  BOOTCAMP: 'spark',
  BUILD: 'link',
  TALK: 'split-d',
  NETWORKING: 'trio',
  COMMUNITY_DAY: 'five-dots',
};

export const TAG_LABEL: Record<EventTag, string> = {
  BOOTCAMP: 'Bootcamp',
  BUILD: 'Build session',
  TALK: 'Talk',
  NETWORKING: 'Networking',
  COMMUNITY_DAY: 'AWS Student Community Day',
};
