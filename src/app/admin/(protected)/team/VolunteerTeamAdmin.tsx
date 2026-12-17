'use client';

import { Plus } from 'lucide-react';
import { useActionState, useState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import type { FormState } from '@/lib/admin/forms';
import { VOLUNTEER_STATUS_VALUES, type VolunteerStatusValue } from '@/lib/validation/volunteer';
import { createVolunteerTeam, updateVolunteerApplicationStatus } from './actions';

const INPUT = 'w-full min-h-10 rounded-sm border border-input-border bg-input px-3 py-2 text-sm text-text-strong focus:border-focus focus:outline-none';

function AddButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90 disabled:opacity-60"
    >
      {pending ? 'Saving' : 'Create sub-team'}
    </button>
  );
}

export function AddVolunteerTeamPanel() {
  const [openForm, setOpenForm] = useState(false);
  const [state, action] = useActionState<FormState, FormData>(createVolunteerTeam, {});

  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={() => setOpenForm((v) => !v)}
        className="inline-flex min-h-9 items-center gap-2 rounded-md border border-border-strong bg-card px-3.5 text-sm font-medium text-text-strong hover:border-text-muted"
      >
        <Plus size={15} aria-hidden />
        <span>{openForm ? 'Hide sub-team form' : 'Add volunteer sub-team'}</span>
      </button>

      {openForm && (
        <form action={action} className="mt-4 max-w-2xl rounded-lg border border-border-strong bg-card p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="vteam-name" className="mb-1 block text-xs font-medium text-text-strong">
                Sub-team name
              </label>
              <input id="vteam-name" name="name" required placeholder="e.g. Design and Graphics" className={INPUT} />
              {state.errors?.name && <p className="mt-1 text-xs text-danger">{state.errors.name}</p>}
            </div>
            <div>
              <label htmlFor="vteam-lead" className="mb-1 block text-xs font-medium text-text-strong">
                Under lead role (optional)
              </label>
              <input id="vteam-lead" name="leadRole" placeholder="e.g. Marketing and Communications" className={INPUT} />
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="vteam-scope" className="mb-1 block text-xs font-medium text-text-strong">
                Where it shows
              </label>
              <select id="vteam-scope" name="scope" defaultValue="GROUP" className={INPUT}>
                <option value="GROUP">All year, on the Team page</option>
                <option value="SCD">Community Day, on /scd/volunteers</option>
              </select>
            </div>
            <div>
              <label htmlFor="vteam-headcount" className="mb-1 block text-xs font-medium text-text-strong">
                Volunteers needed (optional)
              </label>
              <input id="vteam-headcount" name="headcount" inputMode="numeric" placeholder="e.g. 4" className={INPUT} />
              {state.errors?.headcount && <p className="mt-1 text-xs text-danger">{state.errors.headcount}</p>}
            </div>
          </div>
          <div className="mt-4">
            <label htmlFor="vteam-summary" className="mb-1 block text-xs font-medium text-text-strong">
              Summary
            </label>
            <textarea
              id="vteam-summary"
              name="summary"
              required
              rows={2}
              placeholder="Short sentence explaining how volunteers help this unit."
              className={INPUT}
            />
            {state.errors?.summary && <p className="mt-1 text-xs text-danger">{state.errors.summary}</p>}
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm text-text">
            <input type="checkbox" name="open" defaultChecked />
            <span>Open for student applications now</span>
          </label>

          {state.message && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {state.message}
            </p>
          )}
          {state.saved && (
            <p role="status" className="mt-3 text-sm font-medium text-lime">
              Sub-team added. It is live on the Team page, or on /scd/volunteers for a Community Day team.
            </p>
          )}

          <div className="mt-4">
            <AddButton />
          </div>
        </form>
      )}
    </div>
  );
}

export function ApplicationStatusSelect({ id, status }: { id: string; status: VolunteerStatusValue }) {
  const [value, setValue] = useState<VolunteerStatusValue>(status);
  const [pending, startTransition] = useTransition();

  return (
    <select
      aria-label="Application status"
      value={value}
      disabled={pending}
      onChange={(e) => {
        const next = e.target.value as VolunteerStatusValue;
        setValue(next);
        startTransition(async () => {
          await updateVolunteerApplicationStatus(id, next);
        });
      }}
      className="min-h-8 rounded-sm border border-border-strong bg-bg px-2 text-xs font-medium text-text-strong"
    >
      {VOLUNTEER_STATUS_VALUES.map((s) => (
        <option key={s} value={s}>
          {s.charAt(0) + s.slice(1).toLowerCase()}
        </option>
      ))}
    </select>
  );
}
