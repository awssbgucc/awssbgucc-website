import '@/styles/public.css';
import '@/styles/motion.css';
import type { ReactNode } from 'react';
import { AnalyticsTracker } from './AnalyticsTracker';
import { AnnouncementBar } from './AnnouncementBar';
import { ByRoute } from './ByRoute';
import { Footer } from './Footer';
import { IntroCurtain } from './motion/IntroCurtain';
import { RouteProgress } from './motion/RouteProgress';
import { Nav } from './Nav';
import { RevealObserver } from './RevealObserver';
import { ScdPromo } from './scd/ScdPromo';
import { ScdRegisterStrip } from './scd/ScdRegisterStrip';

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="public-site">
      <IntroCurtain />
      <RouteProgress />
      <AnnouncementBar />
      <ByRoute prefix="/scd" match={null} other={<ScdRegisterStrip />} />
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <RevealObserver />
      <AnalyticsTracker />
      <ScdPromo />
    </div>
  );
}
