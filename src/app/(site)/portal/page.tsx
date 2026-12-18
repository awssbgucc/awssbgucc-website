import type { Metadata } from 'next';
import { Cta } from '@/components/site/Cta';
import { NewsletterForm } from '@/components/site/NewsletterForm';
import { PageIntro } from '@/components/site/PageIntro';
import { Container } from '@/components/ui/Container';

export const metadata: Metadata = {
  title: 'Builder portal: coming soon',
  description: 'The AWS SBG UCC builder portal opens soon: check in at sessions, take on challenges and keep a record of what you build.',
};

const COMING = [
  { label: 'Stamps', text: 'Check in at every monthly meeting and collect a stamp on your pass.' },
  { label: 'Challenges', text: 'Build something between meetings, submit it and earn XP when it is approved.' },
  { label: 'Invites', text: 'Bring a friend along with your own link and climb the monthly board.' },
  { label: 'Rewards', text: 'Spend the credits you earn on swag from the group.' },
];

// Shown in place of /builder and /sign-in while the portal is closed (src/lib/portal-gate.ts).
export default function PortalComingSoonPage() {
  return (
    <section className="band band-top">
      <Container>
        <PageIntro
          label="Builder portal"
          title="Coming soon"
          intro="We are putting the finishing touches on the members' portal. It opens to everyone shortly; until then, come to the next session."
        >
          <div className="mt-6 flex flex-wrap gap-4">
            <Cta href="/events" variant="green">See upcoming events</Cta>
            <Cta href="/" variant="line">Back to the home page</Cta>
          </div>
        </PageIntro>

        <ol className="mt-12 grid grid-cols-[minmax(0,1fr)] border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
          {COMING.map((item, i) => (
            <li key={item.label} className="border-r border-b border-border p-5">
              <p className="font-display text-xs text-text-muted">0{i + 1}</p>
              <p className="mt-3 font-display text-lg text-text-strong">{item.label}</p>
              <p className="mt-2 text-sm text-text">{item.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 max-w-xl">
          <p className="type-label text-text-muted">Hear when it opens</p>
          <p className="mt-2 text-sm text-text">Join the newsletter and we will email you the day the portal goes live.</p>
          <div className="mt-4">
            <NewsletterForm source="portal" />
          </div>
        </div>
      </Container>
    </section>
  );
}
