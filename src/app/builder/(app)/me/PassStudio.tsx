'use client';

import { useState } from 'react';
import { type PassProfile, StampPass } from '@/components/builder/StampPass';
import type { CustomKind } from '@/lib/platform/customise';
import type { Slot } from '@/lib/platform/portal';
import { applyCustomisation } from '../../actions/profile';
import { RedeemButton } from './RedeemButton';

export type StyleOption = {
  kind: CustomKind;
  key: string | null;
  label: string;
  owned: boolean;
  reward: { id: string; cost: number; disabledReason: string | null } | null;
};

const FIELD = { BANNER: 'bannerKey', ACCENT: 'accentKey', FRAME: 'frameKey', TITLE: 'titleKey' } as const;
const GROUPS: { kind: CustomKind; label: string }[] = [
  { kind: 'BANNER', label: 'Banners' },
  { kind: 'ACCENT', label: 'Accents' },
  { kind: 'FRAME', label: 'Frames' },
  { kind: 'TITLE', label: 'Titles' },
];

/** Click a style to see it on your pass, then use it if you own it or get it with credits. */
export function PassStudio({ profile, slots, stamps, options }: { profile: PassProfile; slots: Slot[]; stamps: number; options: StyleOption[] }) {
  const [picked, setPicked] = useState<StyleOption | null>(null);
  const preview = picked ? { ...profile, [FIELD[picked.kind]]: picked.key } : profile;
  const inUse = (o: StyleOption) => profile[FIELD[o.kind]] === o.key;

  return (
    <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <div className="lg:sticky lg:top-6">
        <StampPass profile={preview} slots={slots} stamps={stamps} />
        <div className="mt-3 flex min-h-11 flex-wrap items-center gap-3" aria-live="polite">
          {!picked || inUse(picked) ? (
            <p className="text-sm text-text-muted">This is how your pass looks now.</p>
          ) : picked.owned ? (
            <form action={applyCustomisation.bind(null, picked.kind, picked.key ?? '')}>
              <button type="submit" className="min-h-11 bg-sbg-green px-4 font-display text-sm font-semibold text-black">
                Use {picked.label}
              </button>
            </form>
          ) : picked.reward ? (
            <RedeemButton key={picked.reward.id} rewardId={picked.reward.id} cost={picked.reward.cost} disabledReason={picked.reward.disabledReason} label={`Get for ${picked.reward.cost} credits`} />
          ) : null}
          {picked && !inUse(picked) && (
            <button type="button" onClick={() => setPicked(null)} className="min-h-11 text-sm text-text-muted underline underline-offset-4 hover:text-text-strong">
              Back to yours
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {GROUPS.map(({ kind, label }) => {
          const items = options.filter((o) => o.kind === kind);
          if (items.length === 0) return null;
          return (
            <fieldset key={kind}>
              <legend className="mb-2.5 font-display text-xs font-medium tracking-[0.08em] text-text-muted uppercase">{label}</legend>
              <ul className="flex flex-wrap gap-2">
                {items.map((o) => {
                  const on = picked ? picked.kind === o.kind && picked.key === o.key : false;
                  return (
                    <li key={`${o.kind}-${o.key ?? 'none'}`}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setPicked(o)}
                        className={`inline-flex min-h-10 items-center gap-2 border px-3 text-sm font-medium ${on ? 'border-text-strong bg-text-strong text-bg' : 'border-border-strong text-text-strong hover:border-text-strong'}`}
                      >
                        {kind === 'BANNER' && o.key && <span aria-hidden className={`banner-${o.key} h-4 w-6 border border-border-strong`} />}
                        <span>{o.label}</span>
                        <span className={`font-display text-xs ${on ? '' : 'text-text-muted'}`}>{inUse(o) ? 'In use' : o.owned ? 'Owned' : o.reward ? `${o.reward.cost} cr` : ''}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          );
        })}
      </div>
    </div>
  );
}
