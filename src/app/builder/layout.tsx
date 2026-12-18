import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { gatePortal } from '@/lib/portal-gate';
import '@/styles/portal.css';

// Every portal page is personal, so none is indexed or cached.
export const metadata: Metadata = {
  title: { default: 'Builder Portal', template: '%s | Builder Portal' },
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function BuilderRootLayout({ children }: { children: ReactNode }) {
  await gatePortal();
  return children;
}
