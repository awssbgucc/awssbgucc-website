import Image from 'next/image';
import { BRAND } from '@/lib/brand';

/**
 * The main logo: aws + pixel mark + "Builder Groups" (interim raster, src/lib/brand.ts). Its lettering is white, so dark
 * surfaces get the transparent file and light ones get the on-black plate; CSS shows one. Keep it 28px tall or more.
 */
export function SbgLockup({ height = 40, alt = '', className }: { height?: number; alt?: string; className?: string }) {
  const { onDark, onBlack } = BRAND.lockup;
  const width = Math.round((height * onDark.width) / onDark.height);
  return (
    <span className={`sbg-lockup-logo ${className ?? ''}`}>
      <Image src={onDark.src} alt={alt} width={width} height={height} unoptimized className="only-dark" />
      <Image src={onBlack.src} alt={alt} width={width} height={height} unoptimized className="only-light" />
    </span>
  );
}
