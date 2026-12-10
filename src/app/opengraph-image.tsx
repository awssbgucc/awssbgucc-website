import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { BRAND, BRAND_HEX, type BrandTone } from '@/lib/brand';
import { GLYPH_PATHS, type GlyphName } from '@/lib/brand-glyphs';
import { SITE_NAME } from '@/lib/site';

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The SBG identity on a share card: black, square cells with 1px rules, the brand row the exports close on, and a column
// of glyph tiles on the right edge. CSS variables are not available here, so colours come from BRAND_HEX.
const CELL = 75;
const COLUMN: { glyph: GlyphName; tone: BrandTone }[] = [
  { glyph: 'spark', tone: 'purple' },
  { glyph: 'arc', tone: 'pink' },
  { glyph: 'split-d', tone: 'orange' },
  { glyph: 'trio', tone: 'green' },
  { glyph: 'link', tone: 'blue' },
];

function tile(glyph: GlyphName, tone: BrandTone) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${BRAND_HEX[tone]}"/><path fill="#000" fill-rule="evenodd" d="${GLYPH_PATHS[glyph]}"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

function chip(text: string, background: string) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', height: CELL, padding: '0 26px', background, color: '#000', fontSize: 22, letterSpacing: '-0.01em' }}>
      {text}
    </div>
  );
}

export default async function OpengraphImage() {
  const cells = BRAND.lockupCells.onBlack;
  const cellsPng = await readFile(join(process.cwd(), 'public', cells.src));
  const cellsSrc = `data:image/png;base64,${cellsPng.toString('base64')}`;
  const rule = 'rgba(101,104,113,0.45)';

  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: BRAND_HEX.black, color: BRAND_HEX.white }}>
      {Array.from({ length: 15 }, (_, i) => (
        <div key={`v${i}`} style={{ position: 'absolute', top: 0, bottom: 0, left: (i + 1) * CELL, width: 1, background: rule }} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <div key={`h${i}`} style={{ position: 'absolute', left: 0, right: 0, top: (i + 1) * CELL, height: 1, background: rule }} />
      ))}

      <div style={{ position: 'absolute', top: 0, left: 0, display: 'flex' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cellsSrc} width={CELL * 2} height={CELL} alt="" />
        {chip('Student Builder Group', BRAND_HEX.white)}
        {chip('University of Cape Coast', BRAND_HEX.green)}
      </div>

      <div style={{ position: 'absolute', top: CELL, right: 0, display: 'flex', flexDirection: 'column' }}>
        {COLUMN.map(({ glyph, tone }) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={glyph} src={tile(glyph, tone)} width={CELL} height={CELL} alt="" />
        ))}
      </div>

      <div style={{ position: 'absolute', left: CELL, top: CELL * 3, right: CELL * 2, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontSize: 92, lineHeight: 1.05, letterSpacing: '-0.03em' }}>A campus of builders.</div>
        <div style={{ display: 'flex', marginTop: 36, fontSize: 30, color: '#a1a4ab' }}>{SITE_NAME}</div>
      </div>
    </div>,
    size,
  );
}
