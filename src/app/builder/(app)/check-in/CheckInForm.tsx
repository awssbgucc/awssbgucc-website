'use client';

import { ArrowRight, CheckCircle2, QrCode } from 'lucide-react';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { CountUp } from '@/components/ui/CountUp';
import { checkIn, type CheckInState } from '../../actions/sessions';

const INPUT = 'w-full min-h-12 rounded-sm border border-input-border bg-input px-3 py-2 text-base text-text-strong focus:border-focus focus:outline-none aria-[invalid=true]:border-danger';

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full justify-center sm:w-auto">
      {pending ? 'Checking in' : 'Check in'}
    </Button>
  );
}

export function CheckInForm({ sessions, event, code }: { sessions: { slug: string; title: string }[]; event: string; code: string }) {
  const [state, action] = useActionState<CheckInState, FormData>(checkIn, {});
  const [rawCode, setRawCode] = useState(state.values?.code ?? code);

  if (state.result) {
    const { title, xp, credits, duplicate } = state.result;
    return (
      <div role="status" className="portal-hero-card checkin-done flash-lime max-w-xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className={`checkin-cell ${duplicate ? 'is-duplicate' : ''}`} aria-hidden="true" />
          <p className="type-label text-lime">{duplicate ? 'Already checked in' : 'Checked in'}</p>
        </div>
        <h2 className="mt-3 flex items-center gap-2 text-xl font-semibold text-text-strong sm:text-2xl">
          <CheckCircle2 size={22} aria-hidden className="shrink-0 text-lime" />
          <span>{title}</span>
        </h2>
        {!duplicate && (xp > 0 || credits > 0) && (
          <div className="mt-4 inline-flex items-center gap-3 rounded-full border border-lime/40 bg-lime/10 px-4 py-1.5 font-display text-sm text-lime">
            <span className="sr-only">+{xp} XP, +{credits} credits</span>
            <span>+<CountUp value={xp} /> XP</span>
            <span aria-hidden>·</span>
            <span>+<CountUp value={credits} /> credits</span>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/builder">Back to home</Button>
          <Link href="/builder/sessions" className="inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-border-strong px-4 text-sm font-medium text-text-strong hover:border-text-muted">
            <span>Session materials</span>
            <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  const v = (key: string, fallback: string) => state.values?.[key] ?? fallback;
  const cleanChars = rawCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);

  return (
    <form key={JSON.stringify(state.values ?? {})} action={action} className="portal-hero-card max-w-xl p-5 sm:p-7">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2 text-sm text-text-muted">
          <QrCode size={16} aria-hidden className="text-lime" />
          <span>Enter the 6-character code projected in the room.</span>
        </div>

        <div>
          <label htmlFor="event" className="mb-1.5 block text-sm font-medium text-text-strong">
            Session
          </label>
          <select id="event" name="event" defaultValue={v('event', event)} aria-invalid={!!state.errors?.event} className={INPUT}>
            {sessions.length > 1 && <option value="">Choose the session</option>}
            {sessions.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
          {state.errors?.event && <p className="mt-1.5 text-sm font-medium text-danger">{state.errors.event}</p>}
        </div>

        <div>
          <label htmlFor="code" className="mb-2 block text-sm font-medium text-text-strong">
            Code
          </label>
          <div className="checkin-code-wrap">
            <input
              id="code"
              name="code"
              value={rawCode}
              onChange={(e) => setRawCode(e.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              inputMode="text"
              maxLength={12}
              aria-invalid={!!state.errors?.code}
              aria-describedby="code-help"
              className="checkin-code-real"
            />
            <div className="checkin-code-slots" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => {
                const ch = cleanChars[index] ?? '';
                const isCurrent = index === Math.min(cleanChars.length, 5);
                return (
                  <span key={index} className={`checkin-code-slot ${ch ? 'is-filled' : ''} ${isCurrent ? 'is-current' : ''}`}>
                    {ch}
                  </span>
                );
              })}
            </div>
          </div>
          <p id="code-help" className="mt-2 text-xs text-text-muted sm:text-sm">
            Six characters, letters and numbers (spaces do not matter).
          </p>
          {state.errors?.code && <p className="mt-1.5 text-sm font-medium text-danger">{state.errors.code}</p>}
        </div>

        {state.message && (
          <p role="alert" className="rounded-sm border border-danger/40 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
            {state.message}
          </p>
        )}

        <div>
          <Submit />
        </div>
      </div>
    </form>
  );
}
