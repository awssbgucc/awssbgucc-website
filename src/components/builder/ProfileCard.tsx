import { Sparkles } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import type { MemberProfile } from '@/generated/prisma/client';
import { ACCENT_CLASSES, optionLabel } from '@/lib/platform/customise';

/** The banner, initials, name and title, as other people see them. On the public profile page the name is the h1. */
export function ProfileCard({ profile, level, nameIsHeading = false }: { profile: MemberProfile; level?: number; nameIsHeading?: boolean }) {
  const Name = nameIsHeading ? 'h1' : 'p';
  const accent = ACCENT_CLASSES[profile.accentKey] ?? ACCENT_CLASSES.lime;
  const title = optionLabel('TITLE', profile.titleKey);
  return (
    <div className="portal-hero-card">
      <div className={`banner-${profile.bannerKey} h-24 border-b border-border sm:h-32`} aria-hidden />
      <div className="-mt-10 px-5 pb-5 sm:px-6">
        <div className="flex items-end justify-between gap-3">
          <Avatar name={profile.displayName} accent={profile.accentKey} frame={profile.frameKey} size="lg" />
          {level !== undefined && (
            <span className={`rounded-sm border px-2.5 py-1 font-display text-xs font-medium ${accent.border} ${accent.text} bg-bg`}>
              Level {level}
            </span>
          )}
        </div>
        <Name className="mt-3 text-xl font-semibold text-text-strong">{profile.displayName}</Name>
        <p className="font-display text-sm text-text-muted">@{profile.handle}</p>
        {title && <p className={`type-label mt-2 ${accent.text}`}>{title}</p>}
        {profile.openToCollaborate && (
          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-lime/40 bg-lime/10 px-2.5 py-0.5 text-xs font-medium text-lime">
            <Sparkles size={12} aria-hidden />
            <span>Open to collaborate{profile.collabFocus ? `: ${profile.collabFocus}` : ''}</span>
          </p>
        )}
        {profile.bio && <p className="mt-3 max-w-[56ch] text-sm text-text-muted">{profile.bio}</p>}
      </div>
    </div>
  );
}
