export type IconName = 'home' | 'sessions' | 'build' | 'exams' | 'me' | 'notifications';

/** `also` lists pages that live under this place without sharing its address. */
export type NavItem = { href: string; label: string; icon: IconName; also?: string[] };

/** The four places of the portal, in the sidebar and the phone tab bar. */
export const NAV: NavItem[] = [
  { href: '/builder', label: 'Home', icon: 'home' },
  { href: '/builder/sessions', label: 'Sessions', icon: 'sessions', also: ['/builder/check-in'] },
  { href: '/builder/build', label: 'Build', icon: 'build', also: ['/builder/challenges', '/builder/projects'] },
  { href: '/builder/me', label: 'Me', icon: 'me' },
];

export const EXAMS_NAV: NavItem = { href: '/builder/exams', label: 'Exams', icon: 'exams' };

export const NOTIFICATIONS: NavItem = { href: '/builder/notifications', label: 'Notifications', icon: 'notifications' };

function under(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isActive(pathname: string, item: NavItem) {
  if (item.href === '/builder') return pathname === '/builder';
  return under(pathname, item.href) || (item.also ?? []).some((href) => under(pathname, href));
}
