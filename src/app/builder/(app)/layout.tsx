import { Bell } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SignOutButton } from '@/components/admin/SignOutButton';
import { MobileNav, SidebarNav } from '@/components/builder/ShellNav';
import { Avatar } from '@/components/ui/Avatar';
import { BrandMark } from '@/components/ui/BrandMark';
import { AppearanceRow, ThemeSelector } from '@/components/ui/ThemeSelector';
import { initials } from '@/lib/content/selectors';
import { db } from '@/lib/db';
import { isAdminEmail, requireMember } from '@/lib/member';
import { balances } from '@/lib/platform/engine';
import { levelFor } from '@/lib/platform/rules';

export default async function BuilderLayout({ children }: { children: ReactNode }) {
  const { user, profile } = await requireMember();
  const [unread, admin, wallet] = await Promise.all([
    db.notification.count({ where: { userId: user.id, readAt: null } }),
    isAdminEmail(user.email),
    balances(user.id),
  ]);
  const level = levelFor(wallet.xp);

  const footer = (
    <div className="flex flex-col gap-1 text-sm">
      {admin && (
        <Link href="/admin" className="inline-flex min-h-10 items-center font-medium text-text-muted underline-offset-4 hover:text-text-strong hover:underline">
          Admin dashboard
        </Link>
      )}
      <Link href="/" className="inline-flex min-h-10 items-center font-medium text-text-muted underline-offset-4 hover:text-text-strong hover:underline">
        Public site
      </Link>
      <SignOutButton to="/sign-in" className="self-start" />
    </div>
  );

  return (
    <div className="min-h-dvh bg-bg-alt lg:flex">
      <a href="#portal-main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-sm focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
        Skip to content
      </a>

      <aside className="portal-rail overscroll-contain hidden border-r border-border bg-bg lg:sticky lg:top-0 lg:self-start lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:p-5">
        <div className="px-2">
          <BrandMark href="/builder" label="Builder Portal" compact />
        </div>

        <Link href="/builder/progress" className="mt-5 flex items-center justify-between gap-2 rounded-md border border-border-strong bg-card px-3 py-2 text-xs transition-colors hover:border-text-muted">
          <span className="font-display font-medium text-lime">Level {level.level}</span>
          <span className="font-display text-text-muted">
            {wallet.xp} XP · {wallet.credits} cr
          </span>
        </Link>

        <SidebarNav unread={unread} />

        <AppearanceRow className="mt-auto px-2 pt-6 pb-4" />
        <div className="border-t border-border px-2 pt-4">
          <Link href="/builder/profile" className="flex items-center gap-3 rounded-sm py-1.5 hover:text-text-strong">
            <Avatar name={profile.displayName} accent={profile.accentKey} frame={profile.frameKey} size="sm" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-text-strong">{profile.displayName}</span>
              <span className="block truncate font-display text-xs text-text-muted">@{profile.handle}</span>
            </span>
          </Link>
          <div className="mt-2">{footer}</div>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between gap-3 border-b border-border bg-bg/92 px-4 backdrop-blur-md lg:hidden">
        <BrandMark href="/builder" label="Builder Portal" compact />
        <div className="flex items-center gap-2">
          <Link href="/builder/progress" className="rounded-sm border border-border-strong bg-card px-2.5 py-1 font-display text-xs font-medium text-lime">
            Lv {level.level} · {wallet.xp} XP
          </Link>
          <Link href="/builder/notifications" aria-label={`Notifications${unread > 0 ? `, ${unread} unread` : ''}`} className="relative inline-flex size-10 items-center justify-center rounded-sm text-text-muted hover:text-text-strong">
            <Bell size={18} aria-hidden />
            {unread > 0 && <span aria-hidden className="absolute top-2 right-2 size-2 rounded-full bg-lime" />}
          </Link>
          <Link href="/builder/profile" aria-label={`Your profile, ${initials(profile.displayName)}`} className="flex size-10 items-center justify-center">
            <Avatar name={profile.displayName} accent={profile.accentKey} frame={profile.frameKey} size="sm" />
          </Link>
        </div>
      </header>

      <main id="portal-main" className="view-in min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-[1140px]">{children}</div>
      </main>

      <MobileNav
        unread={unread}
        footer={
          <>
            <ThemeSelector labelled className="mb-5" />
            {footer}
          </>
        }
      />
    </div>
  );
}
