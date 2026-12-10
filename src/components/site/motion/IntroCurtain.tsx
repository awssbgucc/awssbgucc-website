import type { CSSProperties } from 'react';
import { PixelMark } from '@/components/ui/brand/PixelMark';
import { BRAND_TONES } from '@/lib/brand';
import { IntroDismiss } from './IntroDismiss';

/**
 * The first-visit intro: on black, the pixel mark assembles square by square, the group's name types in under it and
 * the brand strip fills in five steps; then five columns lift away in pixel-mark order, each trailing its colour, and
 * the page is underneath. About 1.6 seconds, once per session (INTRO_SCRIPT), pure CSS so it runs before hydration,
 * never under reduced motion, and it never takes a click. Hidden unless it is playing, and IntroDismiss removes it
 * after two seconds in any case.
 */
export function IntroCurtain() {
  return (
    <div className="intro" data-theme="dark" aria-hidden="true">
      <div className="intro-cols">
        {BRAND_TONES.map((tone, i) => (
          <span key={tone} style={{ '--i': i, '--tone': `var(--color-sbg-${tone})` } as CSSProperties} />
        ))}
      </div>
      <div className="intro-stage">
        <PixelMark size={88} motion="build" />
        <p className="intro-label">AWS Student Builder Group / UCC</p>
        <span className="intro-strip" />
      </div>
      <IntroDismiss />
    </div>
  );
}
