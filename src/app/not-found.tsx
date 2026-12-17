import { NotFoundContent } from '@/components/site/NotFoundContent';
import { SiteChrome } from '@/components/site/SiteChrome';

// The standalone SBG pixel mark, the final logo from the Dec 2026 kit.
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundContent />
    </SiteChrome>
  );
}
