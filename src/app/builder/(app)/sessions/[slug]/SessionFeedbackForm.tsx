'use client';

import { CheckCircle2, Star } from 'lucide-react';
import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import type { FormState } from '@/lib/admin/forms';
import { submitSessionFeedback } from '../../../actions/feedback';

type ExistingFeedback = {
  rating: number;
  topicRequest: string | null;
  comment: string | null;
} | null;

const INPUT = 'w-full min-h-10 rounded-sm border border-input-border bg-input px-3 py-2 text-sm text-text-strong placeholder:text-text-faint focus:border-focus focus:outline-none';

function SubmitButton({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-10 items-center rounded-sm bg-primary px-4 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90 disabled:opacity-60"
    >
      {pending ? 'Saving' : editing ? 'Update feedback' : 'Send feedback'}
    </button>
  );
}

export function SessionFeedbackForm({ eventId, existing }: { eventId: string; existing: ExistingFeedback }) {
  const [state, action] = useActionState<FormState, FormData>(submitSessionFeedback.bind(null, eventId), {});
  const [rating, setRating] = useState(existing?.rating ?? 5);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-sm font-medium text-text-strong">How was this session?</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Session rating">
          {[1, 2, 3, 4, 5].map((value) => {
            const selected = rating === value;
            return (
              <label
                key={value}
                className={`inline-flex min-h-10 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-sm border px-3 font-display text-sm transition-colors ${
                  selected ? 'border-lime bg-lime/10 text-lime' : 'border-border-strong bg-bg text-text-muted hover:text-text-strong'
                }`}
              >
                <input
                  type="radio"
                  name="rating"
                  value={value}
                  checked={selected}
                  onChange={() => setRating(value)}
                  className="sr-only"
                />
                <Star size={14} aria-hidden className={selected ? 'fill-current' : ''} />
                <span>{value}</span>
              </label>
            );
          })}
        </div>
        {state.errors?.rating && <p className="mt-1.5 text-sm font-medium text-danger">{state.errors.rating}</p>}
      </div>

      <div>
        <label htmlFor="topicRequest" className="mb-1.5 block text-sm font-medium text-text-strong">
          Topic to cover next <span className="text-xs font-normal text-text-muted">(optional)</span>
        </label>
        <input
          id="topicRequest"
          name="topicRequest"
          maxLength={120}
          defaultValue={existing?.topicRequest ?? ''}
          placeholder="e.g. Containers with Amazon ECS or Bedrock RAG"
          className={INPUT}
        />
        {state.errors?.topicRequest && <p className="mt-1.5 text-sm font-medium text-danger">{state.errors.topicRequest}</p>}
      </div>

      <div>
        <label htmlFor="comment" className="mb-1.5 block text-sm font-medium text-text-strong">
          Quick note <span className="text-xs font-normal text-text-muted">(optional)</span>
        </label>
        <textarea
          id="comment"
          name="comment"
          rows={3}
          maxLength={400}
          defaultValue={existing?.comment ?? ''}
          placeholder="What worked well or could be clearer?"
          className={INPUT}
        />
        {state.errors?.comment && <p className="mt-1.5 text-sm font-medium text-danger">{state.errors.comment}</p>}
      </div>

      {state.message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {state.message}
        </p>
      )}
      {state.saved && (
        <p role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-lime">
          <CheckCircle2 size={15} aria-hidden />
          <span>Feedback saved. Thank you!</span>
        </p>
      )}

      <div>
        <SubmitButton editing={Boolean(existing)} />
      </div>
    </form>
  );
}
