import Link from 'next/link';
import type { ReactNode } from 'react';
import { TAG_GLYPH, TAG_LABEL, TAG_TONE } from '@/components/site/tone';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import { initials } from '@/lib/content/selectors';
import { formatDate, formatMonthYear } from '@/lib/format';
import { ACCENT_CLASSES, optionLabel } from '@/lib/platform/customise';
import type { Slot } from '@/lib/platform/portal';

export type PassProfile = {
  displayName: string;
  handle: string;
  accentKey: string;
  frameKey: string;
  bannerKey: string;
  titleKey: string | null;
  createdAt: Date;
};

/** The square face on the pass: initials on the member's accent, with their frame. Blank on the sign-in page. */
export function PassFace({ profile, small = false }: { profile: Pick<PassProfile, 'displayName' | 'accentKey' | 'frameKey'> | null; small?: boolean }) {
  const size = small ? 'size-12 text-base' : 'size-12 text-base sm:size-[60px] sm:text-xl';
  if (!profile) return <span className={`grid flex-none place-items-center bg-card-raised font-display font-semibold text-text-faint ${size}`}>?</span>;
  const accent = ACCENT_CLASSES[profile.accentKey] ?? ACCENT_CLASSES.lime;
  const frame = profile.frameKey === 'double' ? 'outline-[3px] outline-double outline-text-strong outline-offset-2' : '';
  return (
    <span aria-hidden className={`relative grid flex-none place-items-center font-display font-semibold text-black ${accent.bg} ${frame} ${size}`}>
      {initials(profile.displayName)}
      {profile.frameKey === 'pixel' && (
        <>
          <i className="absolute -top-1 -left-1 size-2 bg-text-strong" />
          <i className="absolute -right-1 -bottom-1 size-2 bg-text-strong" />
        </>
      )}
    </span>
  );
}

function SlotTile({ slot, index }: { slot: Slot; index: number }) {
  if (slot.kind === 'empty') return <li aria-hidden className="aspect-square border border-dashed border-text-faint/60" />;
  const { session } = slot;
  const label = `${session.title}, ${formatDate(session.startsAt)}: ${slot.kind === 'stamp' ? 'stamped' : slot.kind === 'missed' ? 'missed' : 'still to come'}`;
  const inner =
    slot.kind === 'stamp' ? (
      <GlyphTile glyph={TAG_GLYPH[session.tag]} tone={TAG_TONE[session.tag]} className="pt-stampin block size-full" style={{ animationDelay: `${index * 40}ms` }} />
    ) : slot.kind === 'missed' ? (
      <span className="pt-hatch block size-full border border-border" />
    ) : (
      <span className="block size-full border border-dashed border-text-faint" />
    );
  return (
    <li className="aspect-square">
      <Link href={`/builder/sessions/${session.slug}`} title={`${session.title} (${TAG_LABEL[session.tag]})`} aria-label={label} className="block size-full focus-visible:outline-2 focus-visible:outline-offset-2">
        {inner}
      </Link>
    </li>
  );
}

/**
 * The Builder Pass: who the member is, and one stamp per meeting that ran check-in. Pass `profile={null}` for the
 * empty pass on the sign-in page.
 */
export function StampPass({ profile, slots, stamps, action, className = '' }: { profile: PassProfile | null; slots: Slot[]; stamps: number; action?: ReactNode; className?: string }) {
  const title = profile ? optionLabel('TITLE', profile.titleKey) : null;
  return (
    <section aria-label="Builder Pass" className={`border border-border-strong bg-card ${className}`}>
      <div aria-hidden className="pt-strip" />
      <div className={`flex items-center gap-3 border-b border-border p-4 sm:gap-4 sm:px-[22px] sm:py-5 ${profile ? `banner-${profile.bannerKey}` : ''}`}>
        <PassFace profile={profile} />
        <div className="min-w-0 flex-1">
          <p className={`truncate text-lg leading-tight font-semibold sm:text-[21px] ${profile ? 'text-text-strong' : 'text-text-muted'}`}>{profile ? profile.displayName : 'Your name'}</p>
          <p className="mt-1 truncate font-display text-[13px] text-text-muted">
            {profile ? `@${profile.handle}, member since ${formatMonthYear(profile.createdAt)}` : 'Builder Pass, University of Cape Coast'}
          </p>
          {title && <span className="mt-2 inline-block border border-text-strong px-1.5 py-0.5 font-display text-[11px] font-semibold tracking-wider text-text-strong uppercase">{title}</span>}
        </div>
        {action}
      </div>
      <div className="flex items-center justify-between px-4 pt-4 font-display text-xs font-medium tracking-[0.08em] text-text-muted uppercase sm:px-[22px]">
        <span>{profile ? `${stamps} ${stamps === 1 ? 'stamp' : 'stamps'}` : 'Stamps'}</span>
        <span>One per meeting</span>
      </div>
      <ol className="grid grid-cols-6 gap-1.5 px-4 pt-3.5 pb-4 sm:gap-2 sm:px-[22px] sm:pb-[22px]">
        {slots.map((slot, i) => (
          <SlotTile key={slot.kind === 'empty' ? `empty-${i}` : slot.session.id} slot={slot} index={i} />
        ))}
      </ol>
      {profile && stamps === 0 && <p className="px-4 pb-4 text-sm text-text-muted sm:px-[22px]">Your first stamp comes at the next meeting.</p>}
    </section>
  );
}
