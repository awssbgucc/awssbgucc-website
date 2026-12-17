'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Link } from '@/components/site/motion/TransitionLink';

export type ScdNavItem = { href: string; label: string };

const HOME = '/scd';

/**
 * The Community Day menu, shown in the site header on every /scd page. Items are pages (/scd/speakers) or sections of
 * the overview (/scd#programme). On the overview the section in view is marked; on another page, that page is.
 */
export function ScdNavLinks({ items }: { items: ScdNavItem[] }) {
  const pathname = usePathname();
  const [section, setSection] = useState<string | null>(null);
  const onHome = pathname === HOME;

  useEffect(() => {
    setSection(null);
    if (!onHome || !('IntersectionObserver' in window)) return;
    const sections = items
      .filter((item) => item.href.startsWith(`${HOME}#`))
      .map((item) => document.getElementById(item.href.slice(HOME.length + 1)))
      .filter((el): el is HTMLElement => !!el);
    // Sections crossing a band a third of the way down the screen. Between listed sections, Overview is marked.
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target.id) : visible.delete(entry.target.id)));
        const first = sections.find((el) => visible.has(el.id));
        setSection(first ? `${HOME}#${first.id}` : null);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items, onHome]);

  const current = onHome ? section ?? HOME : pathname;

  return (
    <ul className="nav-links">
      {items.map((item) => {
        const marked = current === item.href ? (item.href.includes('#') ? 'location' : 'page') : undefined;
        const hash = item.href.startsWith(`${HOME}#`) ? item.href.slice(HOME.length) : null;
        return (
          <li key={item.href}>
            {onHome && hash ? (
              <a href={hash} className="nav-link" aria-current={marked}>{item.label}</a>
            ) : (
              <Link href={item.href} className="nav-link" aria-current={marked}>{item.label}</Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
