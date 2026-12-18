'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from './motion/TransitionLink';
import { isNavGroup, type NavGroup, type NavItem } from './nav-links';

const isCurrent = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/**
 * Marks the section you are in with a green cell, the same cell that marks Cape Coast on the map. The cell slides to
 * whichever link the pointer or keyboard focus is on, and back to the current page when it leaves. Without
 * JavaScript the current page keeps its static marker from CSS. A group (Community) is a button that opens a panel.
 */
export function NavLinks({ links }: { links: NavItem[] }) {
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);
  const marker = useRef<HTMLSpanElement>(null);

  const moveTo = useCallback((link: HTMLElement | null, instant = false) => {
    const cell = marker.current;
    const host = list.current;
    if (!cell || !host) return;
    if (!link) { cell.dataset.shown = 'false'; return; }
    const x = link.getBoundingClientRect().left - host.getBoundingClientRect().left - 12;
    // Arriving on a page places the cell at once; only pointer and focus moves slide it.
    if (instant) cell.style.transition = 'none';
    cell.style.transform = `translateX(${x}px)`;
    cell.dataset.shown = 'true';
    if (instant) { void cell.offsetWidth; cell.style.transition = ''; }
  }, []);
  const toCurrent = useCallback(
    (instant = false) => moveTo(list.current?.querySelector<HTMLElement>(':scope > li > [aria-current="page"], :scope > li > [data-current="true"]') ?? null, instant),
    [moveTo],
  );

  useLayoutEffect(() => {
    list.current?.setAttribute('data-marker', 'live');
    toCurrent(true);
    const onResize = () => toCurrent(true);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [pathname, toCurrent]);

  return (
    <ul className="nav-links" ref={list} onPointerLeave={() => toCurrent()} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) toCurrent(); }}>
      {links.map((item) =>
        isNavGroup(item) ? (
          <NavGroupMenu key={item.label} group={item} pathname={pathname} onHighlight={moveTo} />
        ) : (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
              className="nav-link"
              onPointerEnter={(event) => moveTo(event.currentTarget)}
              onFocus={(event) => moveTo(event.currentTarget)}
            >
              {item.label}
            </Link>
          </li>
        ),
      )}
      <li aria-hidden="true" className="nav-marker-slot"><span ref={marker} className="nav-marker" data-shown="false" /></li>
    </ul>
  );
}

/** A disclosure: opens on click or hover, closes on Escape, a click outside, focus leaving it or a new page. */
function NavGroupMenu({ group, pathname, onHighlight }: { group: NavGroup; pathname: string; onHighlight: (el: HTMLElement) => void }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLLIElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  // A mouse that reaches the button has already opened the menu by hover, so its click keeps it open instead of
  // toggling it shut. The next click closes it.
  const openedByHover = useRef(false);
  const current = group.items.some((item) => isCurrent(pathname, item.href));

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const hoverOpen = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    window.clearTimeout(closeTimer.current);
    if (!open) openedByHover.current = true;
    setOpen(true);
  };
  const hoverClose = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    closeTimer.current = window.setTimeout(() => setOpen(false), 180);
  };

  return (
    <li
      ref={root}
      className="nav-group"
      data-open={open}
      onPointerEnter={hoverOpen}
      onPointerLeave={hoverClose}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false); }}
    >
      <button
        ref={button}
        type="button"
        className="nav-link nav-group-button"
        aria-expanded={open}
        aria-controls={panelId}
        data-current={current}
        onClick={() => {
          if (open && openedByHover.current) {
            openedByHover.current = false;
            return;
          }
          openedByHover.current = false;
          setOpen(!open);
        }}
        onPointerEnter={(event) => onHighlight(event.currentTarget)}
        onFocus={(event) => onHighlight(event.currentTarget)}
      >
        {group.label}
        <svg className="nav-group-caret" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M0 2h2v2h2v2h2V4h2V2h2v2H8v2H6v2H4V6H2V4H0z" fill="currentColor" />
        </svg>
      </button>
      <div id={panelId} className="nav-group-panel" hidden={!open}>
        <ul>
          {group.items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="nav-group-link" aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}>
                <span className={`swatch swatch-${item.tone}`} aria-hidden="true" />
                <span className="nav-group-label">{item.label}</span>
                <span className="nav-group-note">{item.note}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
