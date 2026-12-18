'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import type { FormState } from '@/lib/admin/forms';
import { submitSessionFeedback } from '../../../actions/feedback';

type ExistingFeedback = { rating: number; topicRequest: string | null; comment: string | null } | null;

const INPUT = 'w-full min-h-11 border border-input-border bg-input px-3 py-2 text-sm text-text-strong placeholder:text-text-faint focus:border-focus focus:outline-none';

function SubmitButton({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="min-h-11 bg-primary px-5 font-display text-sm font-semibold text-on-primary hover:bg-primary/90 disabled:opacity-60">
      {pending ? 'Sending' : editing ? 'Update rating' : 'Send'}
    </button>
  );
}

/** One minute of feedback for a meeting the member came to: five squares and two optional lines. */
export function SessionFeedbackForm({ eventId, existing }: { eventId: string; existing: ExistingFeedback }) {
  const [state, action] = useActionState<FormState, FormData>(submitSessionFeedback.bind(null, eventId), {});
  const [rating, setRating] = useState(existing?.rating ?? 0);

  return (
    <form action={action} className="flex flex-col gap-4">
      <fieldset>
        <legend className="mb-2.5 text-sm text-text-muted">How was it, from 1 to 5?</legend>
        <div className="flex gap-2" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((value) => {
            const lit = value <= rating;
            return (
              <label
                key={value}
                className={`grid size-12 cursor-pointer place-items-center border font-display text-sm font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${
                  lit ? 'border-sbg-green bg-sbg-green text-black' : 'border-border-strong text-text-muted hover:border-text-strong hover:text-text-strong'
                }`}
              >
                <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="sr-only" />
                {value}
              </label>
            );
          })}
        </div>
        {state.errors?.rating && <p className="mt-1.5 text-sm font-medium text-danger">{state.errors.rating}</p>}
      </fieldset>

      <div>
        <label htmlFor="topicRequest" className="mb-1.5 block text-sm font-medium text-text-strong">
          What should we cover next <span className="text-xs font-normal text-text-muted">(optional)</span>
        </label>
        <input id="topicRequest" name="topicRequest" maxLength={120} defaultValue={existing?.topicRequest ?? ''} className={INPUT} />
        {state.errors?.topicRequest && <p className="mt-1.5 text-sm font-medium text-danger">{state.errors.topicRequest}</p>}
      </div>

      <div>
        <label htmlFor="comment" className="mb-1.5 block text-sm font-medium text-text-strong">
          Anything else <span className="text-xs font-normal text-text-muted">(optional)</span>
        </label>
        <textarea id="comment" name="comment" rows={3} maxLength={400} defaultValue={existing?.comment ?? ''} className={INPUT} />
        {state.errors?.comment && <p className="mt-1.5 text-sm font-medium text-danger">{state.errors.comment}</p>}
      </div>

      {state.message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {state.message}
        </p>
      )}
      {state.saved && (
        <p role="status" className="text-sm font-medium text-lime">
          Thanks. The core team reads every rating before planning the next meeting.
        </p>
      )}

      <div>
        <SubmitButton editing={Boolean(existing)} />
      </div>
    </form>
  );
}
