import type { ReactNode } from 'react';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';

/**
 * Page opening: label, a large mono title, one paragraph, and optional facts. Two glyph tiles sit on the rule, a cell
 * apart. On arrival the label and title type in, the green cursor blinks, and the brand strip draws along the rule.
 */
export function PageIntro({ title, intro, label = 'AWS SBG UCC', children }: { title: string; intro: string; label?: string; children?: ReactNode }) {
  return (
    <header className="page-intro">
      <div className="page-intro-steps" aria-hidden="true">
        <GlyphTile glyph="quad-petal" tone="blue" />
        <span />
        <GlyphTile glyph="five-dots" tone="green" />
      </div>
      <p className="type-label text-text-muted">{label}</p>
      <div className="page-intro-grid">
        <h1 className="page-title">{title}<span className="hero-cursor" aria-hidden="true" /></h1>
        <div>
          <p className="page-lead">{intro}</p>
          {children}
        </div>
      </div>
    </header>
  );
}
