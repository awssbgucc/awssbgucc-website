'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { settleNavigation } from './TransitionLink';

/**
 * Ends a route view transition once the new route has committed, including routes outside the public layout, and
 * clears the pending mark that RouteProgress shows.
 */
export function NavigationSettled() {
  const pathname = usePathname();
  useEffect(() => {
    settleNavigation();
    delete document.documentElement.dataset.routePending;
  }, [pathname]);
  return null;
}
