import { Bell } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SignOutButton } from '@/components/admin/SignOutButton';
import { LevelMeter } from '@/components/builder/LevelMeter';
import { SidebarNav, TabBar } from '@/components/builder/ShellNav';
import { Avatar } from '@/components/ui/Avatar';
import { BrandMark } from '@/components/ui/BrandMark';
import { PixelMark } from '@/components/ui/brand/PixelMark';
import { db } from '@/lib/db';
import { hasAnyExamAccess } from '@/lib/exams/access';
import { isAdminEmail, requireMember } from '@/lib/member';
import { currentRecord } from '@/lib/platform/member-data';

/** Two short bars per meeting in a row, up to five, as the sidebar's streak mark. */
function StreakBars({ count }: { count: number }) {
  return (
    <span aria-hidden className="mr-1.5 inline-flex gap-[3px] align-[-1px]">
      {Array.from({ length: Math.max(1, Math.min(count, 5)) }, (_, i) => (
        <i key={i} className={`block h-3 w-[5px] ${count > 0 ? 'bg-text-strong' : 'bg-border-strong'}`} />
      ))}
    </span>
  );
}

export default async function BuilderLayout({ children }: { children: ReactNode }) {
  const { user, profile } = await requireMember();
  const [unread, admin, record, hasExams] = await Promise.all([
    db.notification.count({ where: { userId: user.id, readAt: null } }),
    isAdminEmail(user.email),
    currentRecord(user.id),
    hasAnyExamAccess(user.id),
  ]);
  const { level } = record;
  const levelLabel = level.next === null ? `Level ${level.level}, top level` : `Level ${level.level}, ${record.xp} of ${level.next} XP`;

  return (
    <div className="min-h-dvh bg-bg md:grid md:grid-cols-[72px_minmax(0,1fr)] lg:grid-cols-[248px_minmax(0,1fr)]">
      <a href="#portal-main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto overscroll-contain border-r border-border bg-bg-alt md:flex">
        <div className="flex h-16 flex-none items-center justify-center border-b border-border lg:justify-start lg:px-5">
          <span className="hidden lg:block">
            <BrandMark href="/builder" label="Builder Portal" />
          </span>
          <Link href="/builder" className="lg:hidden" aria-label="Builder Portal home">
            <PixelMark size={24} />
          </Link>
        </div>

        <Link href="/builder/me" aria-label={levelLabel} className="block flex-none border-b border-border px-2 py-4 hover:bg-card lg:px-5 lg:pt-[18px]">
          <span className="flex items-baseline justify-center font-display text-[13px] text-text-muted lg:justify-between">
            <span className="text-[15px] font-semibold tracking-tight text-text-strong lg:text-xl">LV {level.level}</span>
            <span className="hidden lg:inline">
              <b className="font-semibold text-text-strong">{record.xp}</b>
              {level.next !== null && ` / ${level.next} XP`}
            </span>
          </span>
          <LevelMeter progress={level.progress} label={levelLabel} className="mt-2.5 hidden lg:grid" />
          <span className="mt-3 hidden justify-between font-display text-xs text-text-muted lg:flex">
            <span>
              <b className="font-semibold text-text-strong">{record.credits}</b> credits
            </span>
            <span>
              <StreakBars count={record.streak.current} />
              {record.streak.current} in a row
            </span>
          </span>
        </Link>

        <SidebarNav unread={unread} hasExams={hasExams} />

        <div className="mt-auto flex-none border-t border-border px-2 py-3.5 lg:px-5">
          <Link href="/builder/me" className="flex items-center justify-center gap-3 lg:justify-start" aria-label={`${profile.displayName}, your record`}>
            <Avatar name={profile.displayName} accent={profile.accentKey} frame={profile.frameKey} size="sm" />
            <span className="hidden min-w-0 lg:block">
              <span className="block truncate text-sm text-text-strong">{profile.displayName}</span>
              <span className="block truncate font-display text-xs text-text-muted">@{profile.handle}</span>
            </span>
          </Link>
          <div className="mt-3 hidden flex-wrap gap-x-4 gap-y-1 font-display text-xs text-text-muted lg:flex">
            {admin && (
              <Link href="/admin" className="underline-offset-4 hover:text-text-strong hover:underline">
                Admin dashboard
              </Link>
            )}
            <Link href="/" className="underline-offset-4 hover:text-text-strong hover:underline">
              Public site
            </Link>
          </div>
          <SignOutButton to="/sign-in" className="mt-3 hidden lg:inline-flex" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-bg px-4 md:hidden">
          <Link href="/builder" aria-label="Builder Portal home">
            <PixelMark size={24} />
          </Link>
          <Link href="/builder/me" aria-label={levelLabel} className="ml-1 flex items-center gap-2 font-display text-xs font-semibold text-text-strong">
            LV {level.level}
            <LevelMeter progress={level.progress} label={levelLabel} className="w-20 gap-[2px]" cellClassName="h-2.5" />
          </Link>
          <span className="ml-auto flex items-center gap-1.5">
            <Link
              href="/builder/notifications"
              aria-label={`Notifications${unread > 0 ? `, ${unread} unread` : ''}`}
              className="relative inline-flex size-10 items-center justify-center text-text-muted hover:text-text-strong"
            >
              <Bell size={19} aria-hidden />
              {unread > 0 && <span aria-hidden className="absolute top-2 right-2 size-2 bg-sbg-green" />}
            </Link>
            <Link href="/builder/me" aria-label="Me" className="flex size-10 items-center justify-center">
              <Avatar name={profile.displayName} accent={profile.accentKey} frame={profile.frameKey} size="sm" />
            </Link>
          </span>
        </header>

        <main id="portal-main" className="view-in flex-1 px-4 pt-6 pb-28 sm:px-6 md:pb-16 lg:px-9 lg:pt-10">
          <div className="mx-auto max-w-[1140px]">{children}</div>
        </main>
      </div>

      <TabBar hasExams={hasExams} />
    </div>
  );
}
