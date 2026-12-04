'use client';

import { Eye, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { ACCENT_CLASSES, optionLabel, type CustomKind } from '@/lib/platform/customise';
import { RedeemButton } from './RedeemButton';

type RewardItem = {
  id: string;
  name: string;
  description: string;
  kind: string;
  cost: number;
  stock: number | null;
  value: string | null;
  taken: number;
  perMemberLimit: number;
  disabledReason: string | null;
};

type Group = {
  kind: string;
  label: string;
  items: RewardItem[];
};

const PREVIEWABLE = new Set(['BANNER', 'ACCENT', 'FRAME', 'TITLE']);

export function RewardsStudio({
  groups,
  displayName,
  handle,
  level,
  initialStyle,
}: {
  groups: Group[];
  displayName: string;
  handle: string;
  level: number;
  initialStyle: { bannerKey: string; accentKey: string; frameKey: string; titleKey: string | null };
}) {
  const [preview, setPreview] = useState(initialStyle);
  const isDirty =
    preview.bannerKey !== initialStyle.bannerKey ||
    preview.accentKey !== initialStyle.accentKey ||
    preview.frameKey !== initialStyle.frameKey ||
    preview.titleKey !== initialStyle.titleKey;

  const accent = ACCENT_CLASSES[preview.accentKey] ?? ACCENT_CLASSES.lime;
  const titleLabel = optionLabel('TITLE', preview.titleKey);

  function tryOn(kind: string, value: string) {
    setPreview((prev) => {
      if (kind === 'BANNER') return { ...prev, bannerKey: value };
      if (kind === 'ACCENT') return { ...prev, accentKey: value };
      if (kind === 'FRAME') return { ...prev, frameKey: value };
      if (kind === 'TITLE') return { ...prev, titleKey: value };
      return prev;
    });
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Live Try-On Card Preview */}
      <div className="portal-hero-card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="type-label text-lime">Live try-on preview</p>
            <p className="mt-0.5 text-sm text-text-muted">Click Try on on any banner, accent, frame or title below to preview it on your card.</p>
          </div>
          {isDirty && (
            <button
              type="button"
              onClick={() => setPreview(initialStyle)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-border-strong bg-bg px-3 text-xs font-medium text-text-strong hover:border-text-muted"
            >
              <RotateCcw size={13} aria-hidden />
              <span>Reset preview</span>
            </button>
          )}
        </div>

        <div className="overflow-hidden rounded-md border border-border-strong bg-bg">
          <div className={`banner-${preview.bannerKey} h-20 border-b border-border px-4 pt-3`} aria-hidden="true">
            <span className={`rounded-sm bg-bg/85 px-2 py-0.5 font-display text-[11px] font-medium ${accent.text}`}>Level {level}</span>
          </div>
          <div className="-mt-8 flex flex-wrap items-center gap-4 px-5 pb-5">
            <Avatar name={displayName} accent={preview.accentKey} frame={preview.frameKey} size="lg" />
            <div className="pt-6">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-lg font-semibold text-text-strong">{displayName}</p>
                {titleLabel && <span className={`rounded-full border px-2.5 py-0.5 font-display text-[11px] ${accent.border} ${accent.text}`}>{titleLabel}</span>}
              </div>
              <p className={`font-display text-xs ${accent.text}`}>@{handle}</p>
            </div>
          </div>
        </div>
      </div>

      {groups.map(({ kind, label, items }) => (
        <section key={kind} aria-labelledby={`kind-${kind}`}>
          <h2 id={`kind-${kind}`} className="type-label mb-4 text-text-muted">
            {label}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((reward) => {
              const canTry = PREVIEWABLE.has(reward.kind) && !!reward.value;
              const isTrying =
                (reward.kind === 'BANNER' && preview.bannerKey === reward.value) ||
                (reward.kind === 'ACCENT' && preview.accentKey === reward.value) ||
                (reward.kind === 'FRAME' && preview.frameKey === reward.value) ||
                (reward.kind === 'TITLE' && preview.titleKey === reward.value);
              const val = reward.value ?? '';
              const accentClass = ACCENT_CLASSES[val] ?? ACCENT_CLASSES.lime;

              return (
                <li key={reward.id} className="flex flex-col overflow-hidden rounded-md border border-border-strong bg-card">
                  {/* Visual preview strip per reward kind */}
                  {reward.kind === 'BANNER' && reward.value && <div className={`banner-${reward.value} h-20 border-b border-border`} aria-hidden />}

                  {reward.kind === 'ACCENT' && reward.value && (
                    <div className="flex h-20 items-center justify-between border-b border-border bg-bg px-5" aria-hidden>
                      <span className={`size-8 rounded-full ${accentClass.bg}`} />
                      <span className={`rounded-full border px-3 py-1 font-display text-xs ${accentClass.border} ${accentClass.text}`}>@{handle}</span>
                    </div>
                  )}

                  {reward.kind === 'FRAME' && reward.value && (
                    <div className="flex h-20 items-center justify-center border-b border-border bg-bg px-5" aria-hidden>
                      <Avatar name={displayName} accent={preview.accentKey} frame={reward.value} size="md" />
                    </div>
                  )}

                  {reward.kind === 'TITLE' && reward.value && (
                    <div className="flex h-20 items-center justify-center border-b border-border bg-bg px-5" aria-hidden>
                      <span className={`rounded-full border px-3.5 py-1 font-display text-xs font-medium ${accent.border} ${accent.text}`}>
                        {optionLabel(reward.kind as CustomKind, reward.value) ?? reward.name}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold text-text-strong">{reward.name}</p>
                      <span className="shrink-0 font-display text-sm text-lime">{reward.cost} cr</span>
                    </div>
                    <p className="mt-2 flex-1 text-sm text-text-muted">{reward.description}</p>
                    {reward.stock !== null && <p className="type-label mt-3 text-text-muted">{reward.stock} left</p>}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                      <RedeemButton rewardId={reward.id} cost={reward.cost} disabledReason={reward.disabledReason} />
                      {canTry && (
                        <button
                          type="button"
                          onClick={() => tryOn(reward.kind, val)}
                          className={`inline-flex min-h-9 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium transition-colors ${
                            isTrying ? 'border-lime bg-lime/10 text-lime' : 'border-border-strong text-text-muted hover:text-text-strong'
                          }`}
                        >
                          <Eye size={13} aria-hidden />
                          <span>{isTrying ? 'Previewing' : 'Try on'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
