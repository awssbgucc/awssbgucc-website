import '@/styles/public.css';
import '@/styles/motion.css';
import type { ReactNode } from 'react';
import { AnalyticsTracker } from './AnalyticsTracker';
import { AnnouncementBar } from './AnnouncementBar';
import { Footer } from './Footer';
import { IntroCurtain } from './motion/IntroCurtain';
import { RouteProgress } from './motion/RouteProgress';
import { Nav } from './Nav';
import { RevealObserver } from './RevealObserver';
import { ScdPromo } from './scd/ScdPromo';

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="public-site">
      <IntroCurtain />
      <RouteProgress />
      <AnnouncementBar />
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <RevealObserver />
      <AnalyticsTracker />
      <ScdPromo />
    </div>
  );
}
