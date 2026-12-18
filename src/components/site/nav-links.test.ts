import { describe, expect, it } from 'vitest';
import { COMMUNITY_GROUP, isNavGroup, navItems, navLinks } from './nav-links';

describe('desktop nav', () => {
  it('puts Projects, Team, Writing and Resources under Community', () => {
    const labels = navItems(false).map((item) => item.label);
    expect(labels).toEqual(['About', 'Events', 'Community', 'Contact']);
    expect(COMMUNITY_GROUP.items.map((item) => item.href)).toEqual(['/projects', '/team', '/blog', '/resources']);
  });

  it('adds the Community Day link only while its page is on', () => {
    expect(navItems(true).map((item) => item.label)).toEqual(['About', 'Events', 'Community', 'AWS Student Community Day', 'Contact']);
  });

  it('tells a group from a link', () => {
    expect(navItems(false).filter(isNavGroup)).toHaveLength(1);
  });
});

describe('phone nav', () => {
  it('keeps the flat list in its old order', () => {
    expect(navLinks(false).map((link) => link.label)).toEqual(['About', 'Events', 'Projects', 'Resources', 'Team', 'Writing', 'Contact']);
    expect(navLinks(true).at(-1)).toEqual({ href: '/scd', label: 'AWS Student Community Day' });
  });
});
