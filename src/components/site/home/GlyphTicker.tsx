import type { EventTag } from '@/lib/content/types';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import { TAG_GLYPH, TAG_LABEL, TAG_TONE } from '../tone';

const ORDER: EventTag[] = ['BOOTCAMP', 'BUILD', 'TALK', 'NETWORKING', 'COMMUNITY_DAY'];

/**
 * One cell tall band under the hero: what we run, each kind with its glyph tile and colour, drifting left. Four copies
 * make two identical halves, so moving by half loops without a seam. Pauses on hover, sits still under reduced motion.
 * The same list is on the events page, so the band is hidden from assistive technology.
 */
export function GlyphTicker() {
  return (
    <div className="ticker" aria-hidden="true">
      <ul className="ticker-track">
        {[0, 1, 2, 3].flatMap((copy) =>
          ORDER.map((tag) => (
            <li key={`${copy}-${tag}`} className="ticker-item">
              <GlyphTile glyph={TAG_GLYPH[tag]} tone={TAG_TONE[tag]} />
              <span>{TAG_LABEL[tag]}</span>
            </li>
          )),
        )}
      </ul>
    </div>
  );
}
