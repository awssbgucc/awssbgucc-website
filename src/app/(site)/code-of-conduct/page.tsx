import type { Metadata } from 'next';
import { PageIntro } from '@/components/site/PageIntro';
import { Container } from '@/components/ui/Container';
import { getSiteSettings } from '@/lib/content/queries';
import { AWS_EVENT_TERMS_URL } from '@/lib/site';

export const metadata: Metadata = { title: 'Code of conduct' };

// TODO(joel): review with the core team before the builder portal opens. It applies to sessions and to the portal.
const RULES = [
  ['Respect people', 'No harassment, insults or discrimination, in the room or online. Disagree with ideas, not with people.'],
  ['Submit your own work', 'Credit anyone who helped and any code you reused. Only name teammates who agreed to be named.'],
  ['Keep secrets out', 'Never put AWS keys, passwords or tokens in a repository, a screenshot or a submission.'],
  ['Check in honestly', 'Check in only at sessions you attend. Sharing a check-in code with people outside the room is not allowed, and the check-in will be removed.'],
  ['Mind the cost', 'Clean up the AWS resources you create in a lab. Nobody should get a surprise bill.'],
  ['Follow the event terms', 'Events follow the AWS Event Terms and Conditions.'],
];

export default async function CodeOfConductPage() {
  const { email } = await getSiteSettings();
  return (
    <section className="band band-top">
      <Container>
        <PageIntro label="Community standards" title="Code of conduct" intro="Shared expectations for everyone at our sessions and inside the Builder Portal." />
        <div className="policy-content">
          <dl className="policy-list">
            {RULES.map(([title, body]) => (
              <div key={title} className="policy-row">
                <dt>{title}</dt>
                <dd>
                  {body}
                  {title === 'Follow the event terms' && (
                    <>
                      {' '}
                      <a href={AWS_EVENT_TERMS_URL}>Read them</a>.
                    </>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <div className="policy-note">
            <h2>If something goes wrong</h2>
            <p>
              Tell any member of the core team, or email{' '}
              <a href={`mailto:${email}`} className="text-text-strong underline underline-offset-4">
                {email}
              </a>
              . The team can remove submissions, check-ins or rewards, and suspend accounts when needed. Every moderation action is logged.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
