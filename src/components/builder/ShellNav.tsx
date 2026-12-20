'use client';

import { Bell, CalendarDays, ClipboardCheck, CodeXml, Home, User, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { EXAMS_NAV, isActive, NAV, NOTIFICATIONS, type IconName, type NavItem } from './nav';

const ICONS: Record<IconName, LucideIcon> = {
  home: Home,
  sessions: CalendarDays,
  build: CodeXml,
  exams: ClipboardCheck,
  me: User,
  notifications: Bell,
};

function visibleNavItems(hasExams: boolean): NavItem[] {
  if (!hasExams) return NAV;
  // Insert Exams right before Me.
  return [...NAV.slice(0, 3), EXAMS_NAV, ...NAV.slice(3)];
}

function SideLink({ item, active, count = 0 }: { item: NavItem; active: boolean; count?: number }) {
  const Icon = ICONS[item.icon];
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      title={item.label}
      className={`flex h-11 items-center justify-center gap-3 px-3 font-display text-sm font-medium transition-colors duration-150 lg:justify-start ${
        active ? 'bg-card text-text-strong shadow-[inset_3px_0_var(--color-sbg-green)]' : 'text-text-muted hover:bg-card hover:text-text-strong'
      }`}
    >
      <span className="relative">
        <Icon aria-hidden size={19} />
        {count > 0 && <span aria-hidden className="absolute -top-1 -right-1 size-2 bg-sbg-green lg:hidden" />}
      </span>
      <span className="sr-only lg:not-sr-only">{item.label}</span>
      {count > 0 && (
        <span className="ml-auto hidden bg-sbg-green px-1.5 font-display text-[11px] leading-5 font-semibold text-black lg:inline">
          {count > 99 ? '99+' : count}
        </span>
      )}
      {count > 0 && <span className="sr-only">, {count} unread</span>}
    </Link>
  );
}

/** The sidebar menu: labels on desktop, icons only on the tablet rail. */
export function SidebarNav({ unread, hasExams = false }: { unread: number; hasExams?: boolean }) {
  const pathname = usePathname();
  const items = visibleNavItems(hasExams);
  return (
    <nav aria-label="Builder portal" className="grid gap-0.5 px-2.5 py-3">
      {items.map((item) => (
        <SideLink key={item.href} item={item} active={isActive(pathname, item)} />
      ))}
      <div aria-hidden className="mx-3 my-2 h-px bg-border" />
      <SideLink item={NOTIFICATIONS} active={isActive(pathname, NOTIFICATIONS)} count={unread} />
    </nav>
  );
}

/** The phone tab bar: four places normally, five when the member has exam access. */
export function TabBar({ hasExams = false }: { hasExams?: boolean }) {
  const pathname = usePathname();
  const items = visibleNavItems(hasExams);
  return (
    <nav aria-label="Builder portal" className="fixed inset-x-0 bottom-0 z-40 border-t border-border-strong bg-bg pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className={`grid ${items.length === 5 ? 'grid-cols-5' : 'grid-cols-4'}`}>
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          const active = isActive(pathname, item);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-14 flex-col items-center justify-center gap-1 font-display text-[11px] font-medium ${active ? 'text-text-strong' : 'text-text-muted'}`}
              >
                {active && <span aria-hidden className="absolute inset-x-4 top-0 h-0.5 bg-sbg-green" />}
                <Icon aria-hidden size={19} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
