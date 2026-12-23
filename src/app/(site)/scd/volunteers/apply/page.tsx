import type { Metadata } from 'next';
import { ScdApplyForm } from '@/components/site/scd/ScdApplyForm';
import { ScdButton } from '@/components/site/scd/ScdButton';
import { ScdSymbol } from '@/components/site/scd/ScdSymbol';
import { Container } from '@/components/ui/Container';
import { currentAdmin } from '@/lib/auth';
import { getScdVolunteerTeams, getSiteSettings } from '@/lib/content/queries';
import { SCD_MEETUP_EVENT_URL, SCD_REGISTRATION_HELP, SCD_VOLUNTEER_FORM_MINUTES, SCD_VOLUNTEER_SELECTION, SCD_VOLUNTEER_TARGET, scdEvent, scdVolunteerWindow } from '@/lib/content/scd';
import { UCC_PROGRAMMES } from '@/lib/content/ucc-programmes';
import { formatDate } from '@/lib/format';
import { eventPhase } from '@/lib/scd-calendar';

export const metadata: Metadata = {
  title: 'Apply to volunteer, AWS Student Community Day Cape Coast 2027',
  description: 'Apply to help run AWS Student Community Day Cape Coast 2027 at University of Cape Coast. It takes about 5 to 7 minutes.',
  robots: { index: false },
};

type Props = { searchParams: Promise<{ team?: string }> };

/**
 * The volunteer application (Joel's form, 17 Dec 2026). The public sees it while the dashboard switch is on and the
 * deadline has not passed. Signed-in organisers always see it, marked as test mode when it is off, so the team can try
 * the whole flow before opening it.
 */
export default async function ScdApplyPage({ searchParams }: Props) {
  const [s, teams, admin, { team }] = await Promise.all([getSiteSettings(), getScdVolunteerTeams(), currentAdmin(), searchParams]);
  const day = scdEvent(s);
  const now = new Date();
  const window = scdVolunteerWindow(s, now);
  const over = eventPhase(day.startsAt, day.endsAt, now) === 'after';
  const open = teams.filter((t) => t.open);
  const enoughTeams = open.length >= 2;
  const showForm = enoughTeams && !over && (window.accepting || Boolean(admin));

  return (
    <section className="scd-apply-page">
      <Container>
        <div className="scd-apply-shell">
          <header>
            <p className="type-label">Volunteer application</p>
            <h1 className="scd-apply-h1">
              Apply to <em>join the crew.</em>
            </h1>
            <p>
              AWS Student Community Day Cape Coast, {formatDate(day.startsAt)}, {day.venue}.
            </p>
          </header>

          {showForm ? (
            <ScdApplyForm
              teams={open.map((t) => ({ slug: t.slug, name: t.name, summary: t.summary }))}
              programmes={UCC_PROGRAMMES}
              links={{ meetup: s.meetupUrl, register: s.scdRegisterUrl ?? SCD_MEETUP_EVENT_URL, whatsapp: s.whatsappUrl, linkedin: s.linkedinUrl, instagram: s.instagramUrl }}
              registrationHelp={SCD_REGISTRATION_HELP}
              contactEmail={s.email}
              facts={{
                target: SCD_VOLUNTEER_TARGET,
                teamCount: open.length,
                day: formatDate(day.startsAt),
                closes: formatDate(window.closesAt),
                selection: formatDate(SCD_VOLUNTEER_SELECTION),
                minutes: SCD_VOLUNTEER_FORM_MINUTES,
              }}
              codeOfConductHref="/code-of-conduct"
              privacyHref="/privacy"
              testMode={!window.accepting}
              initialFirst={team && open.some((t) => t.slug === team) ? team : null}
            />
          ) : (
            <div className="scd-apply-card scd-apply-closed">
              <ScdSymbol name="palm" />
              <h2 className="scd-apply-title">{over ? 'The day is done.' : window.pastDeadline ? 'Applications are closed.' : 'Applications are not open yet.'}</h2>
              <p>
                {over
                  ? 'Thank you to everyone who volunteered.'
                  : window.pastDeadline
                    ? `Volunteer applications closed on ${formatDate(window.closesAt)}. Thank you to everyone who applied: selected volunteers hear from us by ${formatDate(SCD_VOLUNTEER_SELECTION)}.`
                    : 'Join the Meetup group and you will hear as soon as they open.'}
              </p>
              <div className="scd-actions">
                <ScdButton href={s.meetupUrl}>Join us on Meetup</ScdButton>
                <ScdButton href="/scd/volunteers" variant="line">
                  About volunteering
                </ScdButton>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
