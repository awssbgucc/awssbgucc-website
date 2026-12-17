import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { Container } from '@/components/ui/Container';
import { Cta } from '@/components/site/Cta';
import { PageIntro } from '@/components/site/PageIntro';
import { PartnerTile } from '@/components/site/PartnerTile';
import { SectionHead } from '@/components/site/SectionHead';
import { getPartners } from '@/lib/content/queries';
import type { PartnerType } from '@/lib/content/types';

export const metadata: Metadata = {
  title: 'Partners',
  description: 'The student associations and organisations the AWS Student Builder Group at University of Cape Coast works with.',
};

const GROUPS: { type: PartnerType; title: string }[] = [
  { type: 'CAMPUS', title: 'Campus partners' },
  { type: 'SPONSOR', title: 'Sponsors' },
  { type: 'COMMUNITY', title: 'Community partners' },
];

const WAYS_TO_PARTNER = [
  {
    num: '01',
    tone: 'green',
    title: 'Campus associations and clubs',
    text: 'Co-host a workshop, study track or hands-on lab for students in your department or club.',
  },
  {
    num: '02',
    tone: 'blue',
    title: 'Companies and industry teams',
    text: 'Give a guest talk, run a technical workshop or join a career session with students.',
  },
  {
    num: '03',
    tone: 'purple',
    title: 'Sponsors and supporters',
    text: 'Support a campus build session, study track, swag or AWS Student Community Day.',
  },
] as const;

export default async function PartnersPage() {
  const partners = await getPartners();
  return (
    <>
      <section className="band band-top">
        <Container>
          <PageIntro
            label="Working together"
            title="Partners"
            intro="Student associations, tech companies and organisations supporting student builders at the University of Cape Coast."
          />
          {partners.length > 0 ? (
            GROUPS.map(({ type, title }) => {
              const group = partners.filter((partner) => partner.type === type);
              if (group.length === 0) return null;
              return (
                <div key={type} className="mt-12 first:mt-0">
                  <h2 className="type-label text-text-muted">{title}</h2>
                  <div className="partner-row mt-4">
                    {group.map((partner) => (
                      <PartnerTile key={partner.id} partner={partner} />
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="partner-call">
              <p className="text-text-muted max-w-[60ch]">
                We are currently open for founding campus and industry partners for the 2026 academic year.
              </p>
              <ol className="partner-call-grid" data-reveal="steps">
                {WAYS_TO_PARTNER.map((item, index) => (
                  <li key={item.num} className="partner-call-card" style={{ '--i': index } as CSSProperties}>
                    <div className="partner-call-head">
                      <span className="type-label text-text-muted">{item.num}</span>
                      <span className={`swatch swatch-${item.tone}`} aria-hidden="true" />
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </Container>
      </section>
      <section className="band band-alt" aria-labelledby="work-title">
        <Container>
          <SectionHead
            label="Campus and industry"
            title="Work with us"
            id="work-title"
            action={
              <Cta href="/contact?topic=partnership" variant="green">
                Contact the team
              </Cta>
            }
          >
            We collaborate with campus associations, tech companies and organisations to host workshops, guest talks and student build sessions.
          </SectionHead>
        </Container>
      </section>
    </>
  );
}
