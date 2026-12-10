'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import { BRAND_TONES, type BrandTone } from '@/lib/brand';
import { GLYPH_NAMES, type GlyphName } from '@/lib/brand-glyphs';
import { reducedMotion } from '@/lib/motion';

type Tile = { glyph: GlyphName; tone: BrandTone };

const EVERY_MS = 2600;
const FLIP_MS = 360;

/**
 * A column of glyph tiles that drops in cell by cell, then every few seconds turns one tile over to a different glyph
 * and colour, like a split-flap board. The first render is the server's list, so nothing jumps on hydration. It stops
 * off screen and in background tabs, never moves under reduced motion, and is hidden from assistive technology.
 */
export function GlyphColumn({ tiles: initial, className = '' }: { tiles: Tile[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tiles, setTiles] = useState(initial);
  const [flipping, setFlipping] = useState<number | null>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host || reducedMotion()) return;
    let visible = true;
    let last = -1;
    const timers: number[] = [];
    const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    watcher.observe(host);

    const interval = window.setInterval(() => {
      if (!visible || document.hidden) return;
      let index = Math.floor(Math.random() * initial.length);
      if (index === last) index = (index + 1) % initial.length;
      last = index;
      setFlipping(index);
      // Swap the face at the half-turn, when the tile is edge-on.
      timers.push(window.setTimeout(() => {
        setTiles((current) => {
          const used = new Set(current.map((tile) => tile.glyph));
          const glyphs = GLYPH_NAMES.filter((name) => !used.has(name));
          const tones = BRAND_TONES.filter((tone) => tone !== current[index].tone && tone !== current[index - 1]?.tone && tone !== current[index + 1]?.tone);
          const next = [...current];
          next[index] = { glyph: glyphs[Math.floor(Math.random() * glyphs.length)], tone: tones[Math.floor(Math.random() * tones.length)] };
          return next;
        });
      }, FLIP_MS / 2));
      timers.push(window.setTimeout(() => setFlipping(null), FLIP_MS));
    }, EVERY_MS);

    return () => {
      window.clearInterval(interval);
      timers.forEach((timer) => window.clearTimeout(timer));
      watcher.disconnect();
    };
  }, [initial.length]);

  return (
    <div ref={ref} className={`glyph-column ${className}`} aria-hidden="true">
      {tiles.map((tile, index) => (
        <span key={index} className="glyph-cell" style={{ '--i': index } as CSSProperties}>
          <GlyphTile glyph={tile.glyph} tone={tile.tone} className={flipping === index ? 'is-flipping' : ''} />
        </span>
      ))}
    </div>
  );
}
