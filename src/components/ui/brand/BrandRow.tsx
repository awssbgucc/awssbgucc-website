import Image from 'next/image';
import { BRAND } from '@/lib/brand';
import { Chip } from './Chip';

/**
 * The row the exports close on: aws and the pixel mark as two cells, then a white chip with the group and a green chip
 * with the campus, all one cell tall (--cell). Black cells, so it belongs on a dark surface.
 */
export function BrandRow({ group = 'Student Builder Group', campus = 'University of Cape Coast' }: { group?: string; campus?: string }) {
  const cells = BRAND.lockupCells.onBlack;
  return (
    <span className="brand-row">
      <Image src={cells.src} alt="" width={cells.width} height={cells.height} unoptimized className="brand-row-cells" />
      <Chip tone="primary">{group}</Chip>
      <Chip tone="green">{campus}</Chip>
    </span>
  );
}
