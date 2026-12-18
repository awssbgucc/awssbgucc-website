import type { Metadata } from 'next';
import { Fragment, type CSSProperties } from 'react';
import { Download } from 'lucide-react';
import { PartnerTile } from '@/components/site/PartnerTile';
import { ScdButton } from '@/components/site/scd/ScdButton';
import { ScdPageHead } from '@/components/site/scd/ScdPageHead';
import { ScdSymbol } from '@/components/site/scd/ScdSymbol';
import { Container } from '@/components/ui/Container';
import { getScd, getSiteSettings } from '@/lib/content/queries';
import {
  SCD_AUDIENCE,
  SCD_BUDGET,
  SCD_CONTACT,
  SCD_DECK,
  SCD_HACKATHON_PARTNER,
  SCD_IN_KIND,
  SCD_NUMBERS,
  SCD_PACKAGES,
  SCD_WHY_SPONSOR,
  formatCedis,
  scdEvent,
} from '@/lib/content/scd';
import { formatDate } from '@/lib/format';
import { eventPhase } from '@/lib/scd-calendar';
import type { ScdSymbolName } from '@/lib/scd-symbols';

export const metadata: Metadata = {
  title: 'Sponsor AWS Student Community Day Cape Coast 2027',
  description:
    'Partner with AWS Student Community Day Cape Coast, Sat 13 Feb 2027: packages from GH₵ 1,000, a Hackathon Partner package and in-kind support.',
};

/** Lists take the kit symbols in turn, so each line reads as its own. */
const LIST_SYMBOLS: ScdSymbolName[] = ['bird', 'sea', 'petals', 'grass', 'palm', 'rings', 'river', 'flower'];

/** A plain link, not a page transition: the deck is a file. */
function DeckLink({ variant = 'primary' }: { variant?: 'primary' | 'line' }) {
  return (
    <ScdButton href={SCD_DECK.href} variant={variant} download icon={<Download aria-hidden size={17} />}>
      {`Download the deck (PDF, ${SCD_DECK.size})`}
    </ScdButton>
  );
}

// Facts and prices come from the sponsorship deck (src/lib/content/scd.ts names each page); the words are our own.
// Sponsors are thanked on the page, never named as presenters: AWS hosts the series (plan draft, p4).
export default async function ScdSponsorPage() {
  const [s, { sponsors }] = await Promise.all([getSiteSettings(), getScd()]);
  const day = scdEvent(s);
  const past = eventPhase(day.startsAt, day.endsAt, new Date()) === 'after';
  const mail = `mailto:${SCD_CONTACT.email}?subject=${encodeURIComponent('Sponsoring AWS Student Community Day Cape Coast 2027')}`;
  const widest = Math.max(...SCD_BUDGET.map((b) => b.share));
  const prices = [...SCD_PACKAGES.map((p) => p.price), SCD_HACKATHON_PARTNER.price];

  return (
    <>
      <ScdPageHead
        symbol="rings"
        title={<>Sponsor <em>the day.</em></>}
        facts={[
          { label: 'In the room', value: '300+ expected' },
          { label: 'The day', value: formatDate(day.startsAt) },
          { label: 'Packages', value: `From ${formatCedis(Math.min(...prices))}` },
        ]}
        actions={
          past ? null : (
            <>
              <DeckLink />
              <ScdButton href={mail} variant="line">Email the team</ScdButton>
            </>
          )
        }
      >
        {past ? (
          <p>Thank you to every partner who backed the first AWS Student Community Day in Cape Coast on {formatDate(day.startsAt)}.</p>
        ) : (
          <p>
            Get in front of 300+ students and early-career developers in Cape Coast. Packages run from {formatCedis(Math.min(...prices))} to {formatCedis(Math.max(...prices))}, and every cedi goes directly into running the event.
          </p>
        )}
      </ScdPageHead>

      {sponsors.length > 0 && (
        <section className="scd-band" aria-labelledby="thanks-title">
          <Container>
            <p className="type-label" id="thanks-title">With thanks to</p>
            <div className="partner-row scd-thanks">{sponsors.map((partner) => <PartnerTile key={partner.id} partner={partner} />)}</div>
          </Container>
        </section>
      )}

      <section className="scd-band" id="why" aria-labelledby="why-title">
        <Container>
          <div className="scd-intro">
            <div>
              <p className="type-label">Why partner</p>
              <h2 id="why-title" className="scd-h2">What your support <em>does.</em></h2>
            </div>
            <p>AWS Student Community Day Cape Coast is entirely student-run. Sponsors make it possible, and students remember the companies that show up for them.</p>
          </div>
          <ol className="scd-why" data-reveal="steps">
            {SCD_WHY_SPONSOR.map((item, index) => (
              <li key={item.title} className={`tone-${item.tone}`} style={{ '--i': index } as CSSProperties}>
                <span className="scd-why-n">{String(index + 1).padStart(2, '0')}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="scd-band" id="room" aria-labelledby="room-title">
        <Container>
          <div className="scd-split">
            <div>
              <p className="type-label">Who you will meet</p>
              <h2 id="room-title" className="scd-h2">Who is in <em>the room.</em></h2>
              <ul className="scd-numbers scd-numbers-stack">
                {SCD_NUMBERS.map((n) => (
                  <li key={n.label} className={`tone-${n.tone}`}>
                    <ScdSymbol name={n.symbol} />
                    <strong>{n.value}</strong>
                    <span>{n.label}</span>
                  </li>
                ))}
              </ul>
            </div>
            <ul className="scd-audience" data-reveal="steps">
              {SCD_AUDIENCE.map((item, index) => (
                <li key={item} style={{ '--i': index } as CSSProperties}>
                  <ScdSymbol name={LIST_SYMBOLS[index % LIST_SYMBOLS.length]} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {!past && (
        <>
          <section className="scd-band" id="packages" aria-labelledby="packages-title">
            <Container>
              <div className="scd-intro">
                <div>
                  <p className="type-label">Packages</p>
                  <h2 id="packages-title" className="scd-h2">Pick your <em>level.</em></h2>
                </div>
                <p>Each tier includes everything below it. Prices are in Ghana cedis (GH₵). Need a custom package? Reach out and we’ll work something out.</p>
              </div>
              <ol className="scd-packages" data-reveal="steps">
                {SCD_PACKAGES.map((pack, index) => (
                  <li key={pack.name} className={`scd-package tone-${pack.tone}`} style={{ '--i': index } as CSSProperties}>
                    <div className="scd-package-head">
                      <h3>{pack.name}</h3>
                      <p className="scd-package-price">{formatCedis(pack.price)}</p>
                    </div>
                    <p className="scd-package-summary">{pack.summary}</p>
                    <p className="scd-package-credit">Credited as <b>“{pack.credit}”</b></p>
                    {pack.includes && <p className="type-label scd-package-includes">Everything in {pack.includes}, plus</p>}
                    <ul>
                      {pack.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
                    </ul>
                  </li>
                ))}
              </ol>
            </Container>
          </section>

          <section className="scd-band scd-band-flush" id="hackathon-partner" aria-labelledby="hack-partner-title">
            <Container>
              <div className="scd-panel scd-panel-pink scd-split">
                <div>
                  <p className="type-label">On its own or on top of a package</p>
                  <h2 id="hack-partner-title" className="scd-h2">{SCD_HACKATHON_PARTNER.name}, <em>{formatCedis(SCD_HACKATHON_PARTNER.price)}.</em></h2>
                  <p className="scd-copy">{SCD_HACKATHON_PARTNER.summary}</p>
                </div>
                <ul className="scd-ticks">
                  {SCD_HACKATHON_PARTNER.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
                </ul>
              </div>
            </Container>
          </section>

          <section className="scd-band" id="in-kind" aria-labelledby="in-kind-title">
            <Container>
              <div className="scd-intro">
                <div>
                  <p className="type-label">In kind</p>
                  <h2 id="in-kind-title" className="scd-h2">Give what you <em>already have.</em></h2>
                </div>
                <p>Goods and services count. We recognise them at the package level that matches their value.</p>
              </div>
              <ul className="scd-audience scd-audience-wide" data-reveal="steps">
                {SCD_IN_KIND.map((item, index) => (
                  <li key={item} style={{ '--i': index } as CSSProperties}>
                    <ScdSymbol name={LIST_SYMBOLS[index % LIST_SYMBOLS.length]} />
                    {item}
                  </li>
                ))}
              </ul>
            </Container>
          </section>
        </>
      )}

      <section className="scd-band" id="budget" aria-labelledby="budget-title">
        <Container>
          <div className="scd-intro">
            <div>
              <p className="type-label">Where it goes</p>
              <h2 id="budget-title" className="scd-h2">Every cedi, <em>accounted for.</em></h2>
            </div>
            <p>Our early estimate of how the budget splits. Food is the largest share: a full day is a long time to learn on an empty stomach.</p>
          </div>
          <ul className="scd-budget">
            {SCD_BUDGET.map((line) => (
              <li key={line.label} className={`tone-${line.tone}`}>
                <div className="scd-budget-label">
                  <p>{line.label}</p>
                  <span>{line.detail}</span>
                </div>
                <div className="scd-budget-bar" aria-hidden="true">
                  <span style={{ width: `${(line.share / widest) * 100}%` }} />
                </div>
                <p className="scd-budget-share">{line.share}%</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="scd-closing scd-night" id="contact" aria-labelledby="contact-title">
        <Container>
          <div className="scd-closing-inner">
            <p className="type-label">Talk to us</p>
            <h2 id="contact-title" className="scd-closing-title">
              Let&rsquo;s put your name <em>in the room.</em>
            </h2>
          </div>
          <dl className="scd-venue scd-venue-wide">
            <div>
              <dt>Email</dt>
              <dd>
                <a href={mail}>{SCD_CONTACT.email}</a>
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                {SCD_CONTACT.phones.map((phone, index) => (
                  <Fragment key={phone.href}>
                    {index > 0 && ' or '}
                    <a href={phone.href}>{phone.text}</a>
                  </Fragment>
                ))}
              </dd>
            </div>
            <div>
              <dt>Social</dt>
              <dd>{SCD_CONTACT.socials}</dd>
            </div>
          </dl>
          <div className="scd-actions">
            <DeckLink />
            <ScdButton href="/scd" variant="line">Back to the event</ScdButton>
          </div>
        </Container>
      </section>
    </>
  );
}
