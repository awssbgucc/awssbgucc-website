'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import type { FormState } from '@/lib/admin/forms';
import { CERT_LEVELS, CERT_PATHWAYS } from '@/lib/validation/certification';
import { submitMemberCertification } from '../../actions/roadmap';

const INPUT = 'w-full min-h-11 border border-input-border bg-input px-3 py-2 text-base text-text-strong placeholder:text-text-faint focus:border-focus focus:outline-none';
const LABEL = 'mb-1 block text-sm font-medium text-text-strong';

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="min-h-11 bg-primary px-4 font-display text-sm font-semibold text-on-primary disabled:opacity-60">
      {pending ? 'Sending' : 'Send for checking'}
    </button>
  );
}

/** Add an AWS Certification from Credly. The core team checks it before it shows anywhere. */
export function CertForm() {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState<FormState, FormData>(submitMemberCertification, {});

  if (!open && !state.saved) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-10 items-center border border-border-strong px-3.5 font-display text-[13px] font-medium text-text-strong hover:border-text-strong">
        Add from Credly
      </button>
    );
  }
  if (state.saved) return <p role="status" className="text-sm font-medium text-lime">Sent. The core team checks it, then it shows on the certifications page.</p>;

  return (
    <form action={action} className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-4 border border-border-strong p-5 sm:grid-cols-2">
      <div>
        <label htmlFor="certName" className={LABEL}>
          Certification
        </label>
        <input id="certName" name="certName" required placeholder="AWS Certified Cloud Practitioner" className={INPUT} />
        {state.errors?.certName && <p className="mt-1 text-sm text-danger">{state.errors.certName}</p>}
      </div>
      <div>
        <label htmlFor="certCode" className={LABEL}>
          Exam code <span className="font-normal text-text-muted">(optional)</span>
        </label>
        <input id="certCode" name="certCode" placeholder="CLF-C02" className={INPUT} />
      </div>
      <div>
        <label htmlFor="certLevel" className={LABEL}>
          Level
        </label>
        <select id="certLevel" name="certLevel" className={INPUT}>
          {CERT_LEVELS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="pathway" className={LABEL}>
          How you prepared
        </label>
        <select id="pathway" name="pathway" defaultValue="" className={INPUT}>
          {CERT_PATHWAYS.map((p) => (
            <option key={p.value || 'none'} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="credlyUrl" className={LABEL}>
          Public Credly badge link
        </label>
        <input id="credlyUrl" name="credlyUrl" type="url" required placeholder="https://www.credly.com/badges/..." className={INPUT} />
        {state.errors?.credlyUrl && <p className="mt-1 text-sm text-danger">{state.errors.credlyUrl}</p>}
      </div>
      <div>
        <label htmlFor="earnedAt" className={LABEL}>
          Date earned <span className="font-normal text-text-muted">(optional)</span>
        </label>
        <input id="earnedAt" name="earnedAt" type="date" className={INPUT} />
      </div>
      {state.message && (
        <p role="alert" className="text-sm font-medium text-danger sm:col-span-2">
          {state.message}
        </p>
      )}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Submit />
        <button type="button" onClick={() => setOpen(false)} className="min-h-11 text-sm text-text-muted">
          Cancel
        </button>
      </div>
    </form>
  );
}
