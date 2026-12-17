'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * Picks one of two server-rendered slots by route. The site header uses it to show the Community Day menu on /scd
 * pages in place of the site menu, so those pages keep one header instead of stacking a second bar under it.
 */
export function ByRoute({ prefix, match, other }: { prefix: string; match?: ReactNode; other: ReactNode }) {
  const pathname = usePathname();
  const inside = pathname === prefix || pathname.startsWith(`${prefix}/`);
  return <>{inside && match !== undefined ? match : other}</>;
}
