'use client';

import '@/styles/scd-promo.css';
import { X } from 'lucide-react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Link } from '@/components/site/motion/TransitionLink';
import { SCD_BRAND } from '@/lib/brand';
import { SCD_SYMBOL_ROW } from '@/lib/scd-symbols';
import { ScdArrow, ScdSymbol } from './ScdSymbol';

const DELAY_MS = 6_000;
const KEY = 'scd-promo';
// After "Not now" the card stays away for three days; after a visit to the event page, for a month.
const QUIET_AFTER_CLOSE_MS = 3 * 24 * 3_600_000;
const QUIET_AFTER_VISIT_MS = 30 * 24 * 3_600_000;

function quietUntil() {
  try {
    return Number(window.localStorage.getItem(KEY) ?? 0);
  } catch {
    return 0;
  }
}

function stayQuiet(ms: number) {
  try {
    window.localStorage.setItem(KEY, String(Date.now() + ms));
  } catch {
    // Private windows can refuse storage; the card then simply returns on the next visit.
  }
}

function daysToGo(startsAt: string) {
  const days = Math.ceil((new Date(startsAt).getTime() - Date.now()) / 86_400_000);
  if (days <= 0) return 'Today';
  return days === 1 ? '1 day to go' : `${days} days to go`;
}

type Props = { fontClass: string; startsAt: string; when: string; venue: string; lead: string };

export function ScdPromoDialog({ fontClass, startsAt, when, venue, lead }: Props) {
  const pathname = usePathname();
  const ref = useRef<HTMLDialogElement>(null);
  const [countdown, setCountdown] = useState('');
  const onEventPage = pathname === '/scd' || pathname.startsWith('/scd/');

  useEffect(() => {
    if (onEventPage) {
      // Someone who found the event page by themselves does not need the card.
      stayQuiet(QUIET_AFTER_VISIT_MS);
      return;
    }
    if (quietUntil() > Date.now()) return;
    const timer = window.setTimeout(() => {
      const dialog = ref.current;
      if (!dialog || dialog.open || quietUntil() > Date.now()) return;
      setCountdown(daysToGo(startsAt));
      dialog.showModal();
    }, DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [onEventPage, startsAt]);

  function close() {
    stayQuiet(QUIET_AFTER_CLOSE_MS);
    ref.current?.close();
  }

  if (onEventPage) return null;
  const { onDark } = SCD_BRAND.stacked;

  return (
    <dialog
      ref={ref}
      className={`scd-promo ${fontClass}`}
      aria-labelledby="scd-promo-title"
      onCancel={() => stayQuiet(QUIET_AFTER_CLOSE_MS)}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="scd-promo-card">
        <span className="scd-promo-strip" aria-hidden="true" />
        <button type="button" className="scd-promo-close" onClick={close} aria-label="Close">
          <X size={18} aria-hidden />
        </button>

        <div className="scd-promo-head">
          <Image src={onDark.src} alt={SCD_BRAND.alt} width={Math.round((96 * onDark.width) / onDark.height)} height={96} unoptimized />
          {countdown && <p className="scd-promo-count">{countdown}</p>}
        </div>

        <h2 id="scd-promo-title" className="scd-promo-title">
          A free cloud and AI conference, <em>on campus</em>
        </h2>
        <p className="scd-promo-lead">{lead}</p>

        <dl className="scd-promo-facts">
          <div>
            <dt>When</dt>
            <dd>{when}</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>{venue}</dd>
          </div>
        </dl>

        <div className="scd-promo-actions">
          <Link href="/scd" className="scd-promo-go" onClick={() => { stayQuiet(QUIET_AFTER_VISIT_MS); ref.current?.close(); }}>
            <span>See Community Day</span>
            <ScdArrow />
          </Link>
          <button type="button" className="scd-promo-later" onClick={close}>
            Not now
          </button>
        </div>

        <div className="scd-promo-symbols" aria-hidden="true">
          {SCD_SYMBOL_ROW.map((name) => <ScdSymbol key={name} name={name} />)}
        </div>
      </div>
    </dialog>
  );
}
