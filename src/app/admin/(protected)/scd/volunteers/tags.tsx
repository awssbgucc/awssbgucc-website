import { APPLICATION_STATUS_LABELS, VERIFICATION_LABELS } from '@/lib/validation/scd-volunteer';

const TAG = 'inline-flex items-center rounded-sm border px-2 py-0.5 text-xs font-medium whitespace-nowrap';

const STATUS_CLASSES: Record<keyof typeof APPLICATION_STATUS_LABELS, string> = {
  NEW: 'border-purple/35 bg-purple/10 text-purple',
  SELECTED: 'border-lime/35 bg-lime/10 text-lime',
  WAITLISTED: 'border-blue/35 bg-blue/10 text-blue',
  UNSUCCESSFUL: 'border-border-strong bg-bg-alt text-text-muted',
};

const VERIFICATION_CLASSES: Record<keyof typeof VERIFICATION_LABELS, string> = {
  PENDING: 'border-border-strong bg-bg-alt text-text-muted',
  VERIFIED: 'border-lime/35 bg-lime/10 text-lime',
  NOT_VERIFIED: 'border-danger/35 bg-danger/10 text-danger',
};

export function StatusTag({ value }: { value: keyof typeof APPLICATION_STATUS_LABELS }) {
  return <span className={`${TAG} ${STATUS_CLASSES[value]}`}>{APPLICATION_STATUS_LABELS[value]}</span>;
}

export function VerificationTag({ value }: { value: keyof typeof VERIFICATION_LABELS }) {
  return <span className={`${TAG} ${VERIFICATION_CLASSES[value]}`}>{VERIFICATION_LABELS[value]}</span>;
}
