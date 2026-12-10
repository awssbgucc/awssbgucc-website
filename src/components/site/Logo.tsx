import { Link } from '@/components/site/motion/TransitionLink';
import { Chip } from '@/components/ui/brand/Chip';
import { PixelMark } from '@/components/ui/brand/PixelMark';
import { SbgLockup } from '@/components/ui/brand/SbgLockup';

// The header brand. On phones the standalone pixel mark fills one header cell, the way Builder Center sets it, so the
// wide lockup never squeezes the menu; from 640px the full lockup shows. The campus is always a separate green chip,
// the way the kit adds a campus. The lockup files come from src/lib/brand.ts; CSS picks the file for the theme.
export function Logo() {
  return (
    <Link href="/" className="sbg-lockup" aria-label="AWS Student Builder Group at University of Cape Coast, home">
      <PixelMark size="var(--lockup-h)" motion="hover" className="sbg-lockup-mark" />
      <SbgLockup height={40} />
      <Chip tone="green" className="sbg-lockup-campus">
        <span className="campus-full">University of Cape Coast</span>
        <span className="campus-short">UCC</span>
      </Chip>
    </Link>
  );
}
