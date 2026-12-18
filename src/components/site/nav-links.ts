export type NavLink = { href: string; label: string };
export type NavGroupLink = NavLink & { tone: 'purple' | 'green' | 'blue' | 'pink'; note: string };
export type NavGroup = { label: string; items: NavGroupLink[] };
export type NavItem = NavLink | NavGroup;

/** Desktop header (18 Dec 2026, Joel): the four pages about the community share one menu, so the bar stays short. */
export const COMMUNITY_GROUP: NavGroup = {
  label: 'Community',
  items: [
    { href: '/projects', label: 'Projects', tone: 'purple', note: 'What members built' },
    { href: '/team', label: 'Team', tone: 'green', note: 'Who runs the group' },
    { href: '/blog', label: 'Writing', tone: 'blue', note: 'Recaps and notes' },
    { href: '/resources', label: 'Resources', tone: 'pink', note: 'Where to learn' },
  ],
};

const SCD_LINK: NavLink = { href: '/scd', label: 'AWS Student Community Day' };

export function isNavGroup(item: NavItem): item is NavGroup {
  return 'items' in item;
}

/** The desktop bar. The Community Day link appears only while its page is switched on. */
export function navItems(scdPageEnabled: boolean): NavItem[] {
  return [
    { href: '/about', label: 'About' },
    { href: '/events', label: 'Events' },
    COMMUNITY_GROUP,
    ...(scdPageEnabled ? [SCD_LINK] : []),
    { href: '/contact', label: 'Contact' },
  ];
}

/** The phone menu keeps its flat list, in the order it has always had. */
export function navLinks(scdPageEnabled: boolean): NavLink[] {
  const [projects, team, writing, resources] = COMMUNITY_GROUP.items.map(({ href, label }) => ({ href, label }));
  const links = [{ href: '/about', label: 'About' }, { href: '/events', label: 'Events' }, projects, resources, team, writing, { href: '/contact', label: 'Contact' }];
  return scdPageEnabled ? [...links, SCD_LINK] : links;
}
