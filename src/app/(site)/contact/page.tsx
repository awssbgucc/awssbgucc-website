import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { ContactForm, CopyEmailButton } from '@/components/site/ContactForm';
import { Link } from '@/components/site/motion/TransitionLink';
import { PageIntro } from '@/components/site/PageIntro';
import { SocialIcon, type SocialKind } from '@/components/site/SocialIcons';
import { Container } from '@/components/ui/Container';
import { getSiteSettings } from '@/lib/content/queries';
import { TIKTOK_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact the AWS Student Builder Group at University of Cape Coast about partnerships, speaking, sponsorships or general enquiries.',
};

export default async function ContactPage() {
  const s = await getSiteSettings();
  const rawChannels: { kind: SocialKind; label: string; href: string | null }[] = [
    { kind: 'meetup', label: 'Meetup', href: s.meetupUrl },
    { kind: 'whatsapp', label: 'WhatsApp', href: s.whatsappUrl },
    { kind: 'linkedin', label: 'LinkedIn', href: s.linkedinUrl },
    { kind: 'instagram', label: 'Instagram', href: s.instagramUrl },
    { kind: 'x', label: 'X', href: s.xUrl },
    { kind: 'tiktok', label: 'TikTok', href: TIKTOK_URL },
  ];
  const channels = rawChannels.filter((c): c is { kind: SocialKind; label: string; href: string } => !!c.href);

  return (
    <section className="band band-top">
      <Container>
        <PageIntro
          label="Get in touch"
          title="Contact"
          intro="Send a note to the core team about partnerships, speaking, sponsorships or general questions."
        />

        <div className="contact-layout">
          <ContactForm fallbackEmail={s.email} />

          <aside className="contact-sidebar" aria-label="Direct contact details">
            <div className="contact-card">
              <div className="contact-info-section">
                <p className="type-label text-text-muted">Direct email</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <a href={`mailto:${s.email}`} className="font-display text-base break-all text-text-strong underline underline-offset-4">
                    {s.email}
                  </a>
                  <CopyEmailButton email={s.email} />
                </div>
              </div>

              <div className="contact-info-section">
                <p className="type-label text-text-muted">Campus</p>
                <p className="mt-1.5 text-sm font-medium text-text-strong">University of Cape Coast, Ghana</p>
              </div>

              <div className="contact-quick-links">
                <Link href="/partners" className="contact-quick-link">
                  <span>Partner ways</span>
                  <ArrowUpRight size={15} aria-hidden />
                </Link>
                <Link href="/about#faq" className="contact-quick-link">
                  <span>Member FAQs</span>
                  <ArrowUpRight size={15} aria-hidden />
                </Link>
                <Link href="/team#volunteer-teams" className="contact-quick-link">
                  <span>Join a volunteer team</span>
                  <ArrowUpRight size={15} aria-hidden />
                </Link>
              </div>
            </div>

            {channels.length > 0 && (
              <div className="contact-channels">
                <p className="type-label text-text-muted">Community channels</p>
                <ul className="contact-channel-grid">
                  {channels.map((c) => (
                    <li key={c.label}>
                      <a href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                        <span className="flex items-center gap-2.5 text-sm font-medium text-text-strong">
                          <SocialIcon kind={c.kind} size={17} />
                          <span>{c.label}</span>
                        </span>
                        <ArrowUpRight size={15} aria-hidden className="shrink-0 text-text-muted" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        <p className="mt-8 max-w-[68ch] text-xs leading-relaxed text-text-muted">
          An independent, student-led community in the AWS Student Builder Groups program. For questions about AWS products, billing or account access, please contact AWS Support directly.
        </p>
      </Container>
    </section>
  );
}
