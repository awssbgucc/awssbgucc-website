'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { checkIn, type CheckInState } from '@/app/builder/actions/sessions';

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="min-h-12 bg-sbg-green px-5 font-display text-sm font-semibold text-black disabled:opacity-60">
      {pending ? 'Checking in' : 'Check in'}
    </button>
  );
}

/** The six code cells on an open ticket. The page reloads with the stamp once the check-in is recorded. */
export function TicketCheckIn({ slug }: { slug: string }) {
  const [state, action] = useActionState<CheckInState, FormData>(checkIn, {});
  const [raw, setRaw] = useState(state.values?.code ?? '');
  const chars = raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
  const error = state.message ?? state.errors?.code ?? state.errors?.event;

  if (state.result) {
    return (
      <p role="status" className="font-display text-sm text-lime">
        {state.result.duplicate ? 'You were already checked in.' : `You are in. +${state.result.xp} XP, +${state.result.credits} credits.`}
      </p>
    );
  }

  return (
    <form action={action}>
      <input type="hidden" name="event" value={slug} />
      <label htmlFor={`code-${slug}`} className="block text-sm text-text-muted">
        Enter the code shown in the room.
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <div className="checkin-code-wrap w-full max-w-[300px]">
          <input
            id={`code-${slug}`}
            name="code"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            autoComplete="one-time-code"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={8}
            aria-invalid={!!error}
            aria-describedby={error ? `code-${slug}-error` : undefined}
            className="checkin-code-real"
          />
          <div aria-hidden className="checkin-code-slots">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className={`checkin-code-slot ${chars[i] ? 'is-filled' : ''} ${i === chars.length ? 'is-current' : ''}`}>
                {chars[i] ?? ''}
              </span>
            ))}
          </div>
        </div>
        <Submit />
      </div>
      {error && (
        <p id={`code-${slug}-error`} role="alert" className="mt-2.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
