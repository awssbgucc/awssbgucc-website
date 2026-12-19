import type { ReactNode } from 'react';
import { SiteChrome } from '@/components/site/SiteChrome';

// Public pages revalidate on demand when edited in the admin, and on a 15-minute timer so finished events
// move from upcoming to past automatically without waking Neon or writing ISR cache every minute.
export const revalidate = 900;

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
