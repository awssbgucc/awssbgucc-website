import type { ReactNode } from 'react';
import { Container } from '@/components/ui/Container';
import type { ScdSymbolName } from '@/lib/scd-symbols';
import { ScdSkyline } from './ScdSkyline';
import { ScdSymbol } from './ScdSymbol';

export type ScdFact = { label: string; value: string };

/** Each fact takes a kit colour in turn, as in the overview's hero. */
const FACT_TONES = ['orange', 'blue', 'green'] as const;

/**
 * The title band of each inner event page, centred like the overview's hero and over the same Cape Coast skyline: the
 * page's kit symbol, the title, a short intro, an optional feature (the volunteer perks), the page's key facts in one
 * row, and the way in. The header's
 * event menu already says where you are, so there is no trail (Joel, 16 Dec 2026).
 */
export function ScdPageHead({
  title,
  symbol,
  feature,
  facts,
  actions,
  children,
}: {
  title: ReactNode;
  symbol: ScdSymbolName;
  feature?: ReactNode;
  facts?: ScdFact[];
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="scd-page-head">
      <Container>
        <div className="scd-page-head-inner">
          <ScdSymbol name={symbol} className="scd-page-symbol" />
          <h1 className="scd-page-title">{title}</h1>
          {children && <div className="scd-page-intro">{children}</div>}
          {feature}
          {facts && facts.length > 0 && (
            <dl className={`scd-hero-facts scd-page-facts${facts.every((fact) => fact.value.length <= 18) ? ' is-even' : ''}`}>
              {facts.map((fact, index) => (
                <div key={fact.label} className={`tone-${FACT_TONES[index % FACT_TONES.length]}`}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {actions && <div className="scd-actions">{actions}</div>}
          <ScdSkyline className="scd-skyline" />
        </div>
      </Container>
    </header>
  );
}
