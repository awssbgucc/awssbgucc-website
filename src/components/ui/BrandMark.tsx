import Link from 'next/link';
import { Chip } from './brand/Chip';
import { SbgLockup } from './brand/SbgLockup';

/** The SBG lockup with a green label chip under it, for the portal, dashboard and sign-in screens. */
export function BrandMark({ href, label }: { href: string; label: string; compact?: boolean }) {
  return (
    <Link href={href} className="brand-mark" aria-label={`AWS Student Builder Group at University of Cape Coast, ${label}`}>
      <SbgLockup height={28} />
      <Chip tone="green">{label}</Chip>
    </Link>
  );
}
