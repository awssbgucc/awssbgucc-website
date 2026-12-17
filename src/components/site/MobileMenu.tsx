'use client';
import { Menu, X } from 'lucide-react';
import { Link } from '@/components/site/motion/TransitionLink';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import { ThemeSelector } from '@/components/ui/ThemeSelector';
import { SCD_SYMBOL_ROW } from '@/lib/scd-symbols';
import { Cta } from './Cta';
import { ScdButton } from './scd/ScdButton';
import { ScdSymbol } from './scd/ScdSymbol';

type MenuLink = { href: string; label: string };
/**
 * On Community Day pages the sheet lists the event's own menu, leads with its call to action in the event's button,
 * links back to the group and closes on the kit's symbol row.
 */
type EventMenu = { title: string; action: MenuLink };
type Props = { meetupUrl: string; whatsappUrl: string | null; links: MenuLink[]; event?: EventMenu };

// The sheet closes with a short animation, so closing waits for it unless motion is reduced.
const CLOSE_MS = 220;

export function MobileMenu({ meetupUrl, whatsappUrl, links, event }: Props) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  const close = useCallback((returnFocus = true) => {
    const element = dialog.current;
    if (!element?.open) return;
    const finish = () => {
      element.removeAttribute('data-closing');
      element.close();
      setOpen(false);
      if (returnFocus) trigger.current?.focus();
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    element.setAttribute('data-closing', '');
    window.setTimeout(finish, CLOSE_MS);
  }, []);

  useEffect(() => { close(false); }, [pathname, close]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  const items = event ? links : [...links, { href: '/certifications', label: 'Certifications' }, { href: '/partners', label: 'Partners' }];
  return (
    <div className="xl:hidden">
      <button ref={trigger} type="button" aria-expanded={open} aria-controls="mobile-menu" aria-label="Open menu" className="menu-button" onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
        <Menu aria-hidden size={22} />
      </button>
      <dialog
        ref={dialog}
        id="mobile-menu"
        aria-label="Menu"
        className="mobile-sheet"
        onCancel={(event) => { event.preventDefault(); close(); }}
        onKeyDown={(event) => {
          if (event.key !== 'Tab') return;
          // The appearance radios outside the chosen one are out of the tab order, so they are not the trap's ends.
          const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled]):not([tabindex="-1"])'));
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
          if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        }}
      >
        <div className="mobile-sheet-top">
          <span className="type-label text-text-muted">{event ? event.title : 'AWS SBG UCC'}</span>
          <button type="button" aria-label="Close menu" className="menu-button" onClick={() => close()}>
            <X size={22} aria-hidden />
          </button>
        </div>
        <nav aria-label="Mobile">
          <ul className="mobile-sheet-links">
            {items.map(({ href, label }, index) => (
              <li key={href} style={{ '--i': index } as React.CSSProperties}>
                <Link href={href} onClick={() => close(false)} aria-current={pathname === href ? 'page' : undefined}>
                  <span className="type-label">{String(index + 1).padStart(2, '0')}</span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mobile-sheet-actions">
          {event ? (
            <>
              <ScdButton href={event.action.href}>{event.action.label}</ScdButton>
              <ScdButton href="/" variant="text">AWS Student Builder Group at UCC</ScdButton>
            </>
          ) : (
            <>
              <Cta href={meetupUrl} variant="green">Join on Meetup</Cta>
              <Cta href="/builder" variant="line">Builder Portal</Cta>
              {whatsappUrl && <Cta href={whatsappUrl} variant="arrow">WhatsApp community</Cta>}
            </>
          )}
        </div>
        <div className="mobile-sheet-theme">
          <p className="type-label text-text-muted" aria-hidden>Appearance</p>
          <ThemeSelector labelled />
        </div>
        {event ? (
          <div className="scd-sheet-row" aria-hidden="true">
            {SCD_SYMBOL_ROW.map((name) => <ScdSymbol key={name} name={name} />)}
          </div>
        ) : (
          <div className="mobile-sheet-glyphs" aria-hidden="true">
            <GlyphTile glyph="split-d" tone="orange" />
            <span />
            <GlyphTile glyph="link" tone="blue" />
            <span />
            <GlyphTile glyph="arc" tone="pink" />
          </div>
        )}
      </dialog>
    </div>
  );
}
