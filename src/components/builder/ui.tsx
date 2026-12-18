import Link from 'next/link';
import type { ReactNode } from 'react';
import { AWS_EVENT_TERMS_URL } from '@/lib/site';

const TONE_TOP: Record<'green' | 'purple' | 'blue' | 'pink', string> = {
  green: 'border-t-2 border-t-sbg-green',
  purple: 'border-t-2 border-t-sbg-purple',
  blue: 'border-t-2 border-t-sbg-blue',
  pink: 'border-t-2 border-t-sbg-pink',
};

export function PageTitle({ title, intro, action, label }: { title: string; intro?: ReactNode; action?: ReactNode; label?: string }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
      <div className="min-w-0">
        {label && <p className="type-label mb-2 text-lime">{label}</p>}
        <h1 className="type-section text-text-strong">{title}</h1>
        {intro && <div className="mt-2.5 max-w-[64ch] text-sm text-text-muted sm:text-base">{intro}</div>}
      </div>
      {action}
    </header>
  );
}

export function Panel({
  id,
  title,
  action,
  children,
  className = '',
  tone,
}: {
  id?: string;
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  tone?: 'green' | 'purple' | 'blue' | 'pink';
}) {
  return (
    <section id={id} className={`min-w-0 rounded-md border border-border-strong bg-card p-5 sm:p-6 ${tone ? TONE_TOP[tone] : ''} ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold text-text-strong">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-10 items-center text-sm font-medium text-text-muted underline-offset-4 hover:text-text-strong hover:underline">
      {children}
    </Link>
  );
}

/** A dated row: mono date column, then content. Used for sessions, history and activity. */
export function DatedRow({ date, children, href }: { date: ReactNode; children: ReactNode; href?: string }) {
  const body = (
    <div className="grid grid-cols-[88px_1fr] items-start gap-4 border-b border-border px-2 py-4 sm:grid-cols-[120px_1fr] sm:px-3">
      <p className="type-label pt-0.5 text-text-muted">{date}</p>
      <div className="min-w-0">{children}</div>
    </div>
  );
  return href ? (
    <Link href={href} className="block rounded-sm transition-colors duration-150 ease-brand hover:bg-card-raised">
      {body}
    </Link>
  ) : (
    body
  );
}

/* Redesign primitives, Dec 2026: flat, ruled, mono labels. */

/** A page title with an optional back link and one line under it. */
export function PageHead({ title, sub, crumb, action }: { title: ReactNode; sub?: ReactNode; crumb?: { href: string; label: string }; action?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-9">
      <div className="min-w-0">
        {crumb && (
          <Link href={crumb.href} className="mb-3 inline-flex min-h-9 items-center font-display text-[13px] text-text-muted hover:text-text-strong">
            &lt; {crumb.label}
          </Link>
        )}
        <h1 className="font-display text-[28px] leading-[1.1] font-medium tracking-[-0.03em] text-text-strong sm:text-4xl">{title}</h1>
        {sub && <div className="mt-2.5 max-w-[64ch] text-[15px] text-text-muted sm:text-[17px]">{sub}</div>}
      </div>
      {action}
    </header>
  );
}

/** A section heading: mono capitals on a rule, with a short note on the right. */
export function SectionHead({ title, meta, id }: { title: string; meta?: ReactNode; id?: string }) {
  return (
    <div className="flex items-end justify-between gap-3 border-b border-border-strong pb-3">
      <h2 id={id} className="font-display text-sm font-medium tracking-[0.08em] text-text-strong uppercase">
        {title}
      </h2>
      {meta && <span className="text-right font-display text-xs tracking-[0.08em] text-text-muted uppercase">{meta}</span>}
    </div>
  );
}

const PILL_TONES = {
  plain: 'bg-card-raised text-text-strong',
  ok: 'bg-sbg-green text-black',
  warn: 'bg-sbg-orange text-black',
  line: 'border border-border-strong text-text-muted',
};

/** A short status in mono capitals. */
export function Pill({ tone = 'plain', children, className = '' }: { tone?: keyof typeof PILL_TONES; children: ReactNode; className?: string }) {
  return <span className={`inline-block px-[7px] py-[5px] font-display text-[11px] leading-none font-semibold tracking-[0.06em] whitespace-nowrap uppercase ${PILL_TONES[tone]} ${className}`}>{children}</span>;
}

/** Next to every RSVP on Meetup link (docs/COMPLIANCE.md). */
export function TermsLine({ className = '' }: { className?: string }) {
  return (
    <p className={`text-xs text-text-muted ${className}`}>
      By registering, you agree to the{' '}
      <a href={AWS_EVENT_TERMS_URL} className="underline underline-offset-4 hover:text-text-strong">
        AWS Event Terms and Conditions
      </a>
      .
    </p>
  );
}

/** Tabs as links, so each tab has its own address and works without JavaScript. */
export function Tabs({ tabs, current, label }: { tabs: { key: string; label: string; href: string; meta?: string }[]; current: string; label: string }) {
  return (
    <nav aria-label={label} className="mb-8 flex overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_var(--color-border-strong)] [scrollbar-width:none]">
      {tabs.map((tab) => {
        const active = tab.key === current;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-12 flex-none items-center gap-2 border-b-2 px-3.5 font-display text-sm font-medium whitespace-nowrap ${
              active ? 'border-sbg-green text-text-strong' : 'border-transparent text-text-muted hover:text-text-strong'
            }`}
          >
            {tab.label}
            {tab.meta && <span className="text-xs font-normal text-text-muted">{tab.meta}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

/** Square progress cells: whole for done, hatched for waiting. */
export function Cells({ cells, label }: { cells: ('on' | 'half' | 'off')[]; label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex items-center gap-1">
      {cells.map((cell, i) => (
        <i key={i} className={`block size-5 border ${cell === 'on' ? 'border-sbg-green bg-sbg-green' : cell === 'half' ? 'pt-half' : 'border-border-strong'}`} />
      ))}
    </span>
  );
}
