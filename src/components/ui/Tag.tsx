import type { ReactNode } from 'react';

// Keys match the EventTag enum in docs/ADMIN.md. Colours follow the kit meanings in docs/DESIGN.md (New SBG identity).
export type EventTag = 'BOOTCAMP' | 'BUILD' | 'TALK' | 'NETWORKING' | 'COMMUNITY_DAY';

const TAGS: Record<EventTag, { label: string; classes: string }> = {
  BOOTCAMP: { label: 'Bootcamp', classes: 'border-purple/50 bg-purple/10 text-lavender' },
  BUILD: { label: 'Build session', classes: 'border-pink/40 bg-pink/8 text-pink' },
  TALK: { label: 'Talk', classes: 'border-blue/40 bg-blue/8 text-blue' },
  NETWORKING: { label: 'Networking', classes: 'border-lime/40 bg-lime/8 text-lime' },
  COMMUNITY_DAY: { label: 'AWS Student Community Day', classes: 'border-orange/40 bg-orange/8 text-orange' },
};

export function Tag({ tag, icon }: { tag: EventTag; icon?: ReactNode }) {
  const { label, classes } = TAGS[tag];
  return (
    <span className={`inline-flex items-center gap-1 border px-2.5 py-0.5 text-xs font-medium ${classes}`}>
      {icon}
      {label}
    </span>
  );
}
