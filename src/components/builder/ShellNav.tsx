'use client';

import { Bell, CalendarDays, FolderGit2, Gift, Home, MoreHorizontal, QrCode, Terminal, TrendingUp, Trophy, User, Users, X, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { isActive, MOBILE_PRIMARY, NAV_GROUPS, type IconName } from './nav';

const ICONS: Record<IconName, LucideIcon> = {
  home: Home,
  sessions: CalendarDays,
  checkin: QrCode,
  challenges: Trophy,
  lab: Terminal,
  projects: FolderGit2,
  progress: TrendingUp,
  rewards: Gift,
  community: Users,
  notifications: Bell,
  profile: User,
};

const ALL = NAV_GROUPS.flatMap((group) => group.items);

function Count({ value }: { value: number }) {
  if (value === 0) return null;
  return (
    <span className="ml-auto rounded-full bg-sbg-mint px-1.5 font-display text-[11px] leading-5 font-medium text-grey-850">
      <span className="sr-only">, </span>
      {value > 99 ? '99+' : value}
      <span className="sr-only"> unread</span>
    </span>
  );
}

export function SidebarNav({ unread }: { unread: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Builder portal" className="mt-6 flex flex-col gap-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.title}>
          <p className="type-label px-3 text-[11px] text-text-muted">{group.title}</p>
          <ul className="mt-1.5 flex flex-col gap-0.5">
            {group.items.map(({ href, label, icon }) => {
              const Icon = ICONS[icon];
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-10 items-center gap-3 rounded-sm border-l-2 px-3 text-sm font-medium transition-colors duration-150 ease-brand ${
                      active
                        ? 'border-lime bg-card-raised text-text-strong'
                        : 'border-transparent text-text-muted hover:bg-card hover:text-text-strong'
                    }`}
                  >
                    <Icon aria-hidden size={16} className={active ? 'text-lime' : ''} />
                    <span className="truncate">{label}</span>
                    {icon === 'notifications' && <Count value={unread} />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function MobileNav({ unread, footer }: { unread: number; footer: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const primary = ALL.filter((item) => MOBILE_PRIMARY.includes(item.href));
  const rest = ALL.filter((item) => !MOBILE_PRIMARY.includes(item.href));
  const moreActive = rest.some((item) => isActive(pathname, item.href));

  return (
    <>
      <nav aria-label="Builder portal" className="fixed inset-x-0 bottom-0 z-40 border-t border-border-strong bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <ul className="grid grid-cols-5">
          {primary.map(({ href, label, icon }) => {
            const Icon = ICONS[icon];
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium ${active ? 'text-text-strong' : 'text-text-muted'}`}
                >
                  {active && <span aria-hidden className="absolute top-0 h-0.5 w-8 rounded-full bg-lime" />}
                  <Icon aria-hidden size={18} className={active ? 'text-lime' : ''} />
                  {label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="builder-more"
              onClick={() => setOpen(!open)}
              className={`relative flex min-h-14 w-full flex-col items-center justify-center gap-1 text-[11px] font-medium ${moreActive || open ? 'text-text-strong' : 'text-text-muted'}`}
            >
              {(moreActive || open) && <span aria-hidden className="absolute top-0 h-0.5 w-8 rounded-full bg-lime" />}
              {open ? <X aria-hidden size={18} /> : <MoreHorizontal aria-hidden size={18} className={moreActive ? 'text-lime' : ''} />}
              More
              {unread > 0 && <span aria-hidden className="absolute top-2.5 right-[calc(50%-14px)] size-2 rounded-full bg-lime" />}
              {unread > 0 && <span className="sr-only">, {unread} unread notifications</span>}
            </button>
          </li>
        </ul>
      </nav>

      {open && (
        <div className="fixed inset-x-0 top-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-30 flex flex-col justify-end bg-overlay backdrop-blur-xs lg:hidden" onClick={() => setOpen(false)}>
          <div
            id="builder-more"
            role="dialog"
            aria-modal="true"
            aria-label="More pages"
            onClick={(e) => e.stopPropagation()}
            className="portal-sheet max-h-[82dvh] overflow-y-auto rounded-t-xl border-t border-border-strong bg-bg px-5 pt-3 pb-6"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border-strong" aria-hidden="true" />
            <div className="mb-3 flex items-center justify-between">
              <p className="type-label text-text-muted">Portal pages</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="inline-flex size-9 items-center justify-center rounded-sm border border-border-strong text-text-muted hover:text-text-strong">
                <X size={16} aria-hidden />
              </button>
            </div>
            <ul className="grid grid-cols-2 gap-2.5">
              {rest.map(({ href, label, icon }) => {
                const Icon = ICONS[icon];
                const active = isActive(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-14 items-center gap-2.5 rounded-md border px-3 py-2.5 text-sm font-medium transition-colors ${active ? 'border-lime bg-lime/10 text-text-strong' : 'border-border-strong bg-card text-text-strong hover:bg-card-raised'}`}
                    >
                      <Icon aria-hidden size={17} className={active ? 'text-lime' : 'text-text-muted'} />
                      <span className="min-w-0 truncate">{label}</span>
                      {icon === 'notifications' && <Count value={unread} />}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 border-t border-border pt-5">{footer}</div>
          </div>
        </div>
      )}
    </>
  );
}
