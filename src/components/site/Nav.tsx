import { Link } from '@/components/site/motion/TransitionLink';
import { ScdButton } from '@/components/site/scd/ScdButton';
import { ScdBrand } from '@/components/site/scd/ScdLogo';
import { ScdNavLinks } from '@/components/site/scd/ScdNavLinks';
import { Container } from '@/components/ui/Container';
import { getSiteSettings } from '@/lib/content/queries';
import { SCD_NAV, scdAttend } from '@/lib/content/scd';
import { ByRoute } from './ByRoute';
import { Cta } from './Cta';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { NavLinks } from './NavLinks';
import { navItems, navLinks } from './nav-links';

// One header everywhere. On the Community Day pages (/scd) it carries the event's mark after the group's pixel mark, the
// event's menu and its one call to action, in the event's identity (scd.css); the pixel mark still leads home.
export async function Nav() {
  const settings = await getSiteSettings();
  const { meetupUrl, whatsappUrl, scdPageEnabled } = settings;
  const links = navLinks(scdPageEnabled);
  const attend = scdAttend(settings);
  const event = scdPageEnabled;
  return (
    <header className="site-header">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-sm focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
        Skip to content
      </a>
      <Container className="site-header-inner">
        <ByRoute prefix="/scd" match={event ? <ScdBrand /> : undefined} other={<Logo />} />
        <ByRoute
          prefix="/scd"
          match={event ? <nav aria-label="AWS Student Community Day" className="hidden xl:block"><ScdNavLinks items={SCD_NAV} /></nav> : undefined}
          other={<nav aria-label="Main" className="hidden xl:block"><NavLinks links={navItems(scdPageEnabled)} /></nav>}
        />
        <div className="header-actions hidden shrink-0 items-center gap-5 xl:flex">
          <ByRoute
            prefix="/scd"
            match={event ? <ScdButton href={attend.href}>{attend.label}</ScdButton> : undefined}
            other={
              <>
                <Link href="/builder" className="nav-link">
                  Builder Portal
                </Link>
                <Cta href={meetupUrl} variant="green">Join on Meetup</Cta>
              </>
            }
          />
        </div>
        <ByRoute
          prefix="/scd"
          match={event ? <MobileMenu meetupUrl={meetupUrl} whatsappUrl={whatsappUrl} links={SCD_NAV} event={{ title: 'AWS Student Community Day', action: attend }} /> : undefined}
          other={<MobileMenu meetupUrl={meetupUrl} whatsappUrl={whatsappUrl} links={links} />}
        />
      </Container>
    </header>
  );
}
