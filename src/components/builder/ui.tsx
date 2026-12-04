import Link from 'next/link';
import type { ReactNode } from 'react';

const TONE_TOP: Record<'mint' | 'purple' | 'blue' | 'magenta', string> = {
  mint: 'border-t-2 border-t-sbg-mint',
  purple: 'border-t-2 border-t-sbg-purple',
  blue: 'border-t-2 border-t-sbg-blue',
  magenta: 'border-t-2 border-t-sbg-magenta',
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
  tone?: 'mint' | 'purple' | 'blue' | 'magenta';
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
