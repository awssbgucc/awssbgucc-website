import Image from 'next/image';
import { Link } from '@/components/site/motion/TransitionLink';
import { PixelMark } from '@/components/ui/brand/PixelMark';
import { SCD_BRAND } from '@/lib/brand';

/** The event's horizontal mark. White lettering on dark, the black file on light; CSS shows one. */
export function ScdLogo({ height = 40, alt = SCD_BRAND.alt, className }: { height?: number; alt?: string; className?: string }) {
  const { onDark, onLight } = SCD_BRAND.horizontal;
  const width = Math.round((height * onDark.width) / onDark.height);
  return (
    <span className={`scd-logo ${className ?? ''}`}>
      <Image src={onDark.src} alt={alt} width={width} height={height} unoptimized className="only-dark" />
      <Image src={onLight.src} alt={alt} width={width} height={height} unoptimized className="only-light" />
    </span>
  );
}

/** The stacked mark. It only exists with white lettering, so it goes on dark surfaces. */
export function ScdLogoStacked({ height = 120, alt = SCD_BRAND.alt, className }: { height?: number; alt?: string; className?: string }) {
  const { onDark } = SCD_BRAND.stacked;
  return <Image src={onDark.src} alt={alt} width={Math.round((height * onDark.width) / onDark.height)} height={height} unoptimized className={className} />;
}

/**
 * The header brand on Community Day pages: the group's pixel mark, which leads home, then the event's mark, which leads
 * to the overview. The group hosts the day, so its mark comes first and stays small.
 */
export function ScdBrand() {
  return (
    <div className="scd-brand">
      <Link href="/" className="scd-brand-host" aria-label="AWS Student Builder Group at University of Cape Coast, home">
        <PixelMark size={28} motion="hover" />
      </Link>
      <span className="scd-brand-rule" aria-hidden="true" />
      <Link href="/scd" className="scd-brand-event" aria-label="AWS Student Community Day, overview">
        <ScdLogo height={42} alt="" />
      </Link>
    </div>
  );
}
