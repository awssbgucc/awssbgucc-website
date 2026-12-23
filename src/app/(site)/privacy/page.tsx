import type { Metadata } from 'next';
import { PageIntro } from '@/components/site/PageIntro';
import { Container } from '@/components/ui/Container';
import { getSiteSettings } from '@/lib/content/queries';

export const metadata: Metadata = { title: 'Privacy notice' };

// TODO(joel): have this checked against Ghana's Data Protection Act, 2012 (Act 843), and ask UCC whether the group
// must register with the Data Protection Commission, before the builder portal opens to members.
// Everything below describes what the code actually stores; change it if the code changes.
const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: 'Who we are',
    body: [
      'The AWS Student Builder Group at University of Cape Coast is a student-led group in the AWS Student Builder Groups program. It is run by students, not by Amazon Web Services or the university.',
    ],
  },
  {
    title: 'What we store when you sign in',
    body: [
      'From Google: your name, your email address, whether Google has verified it, your Google account ID, and the address of your Google profile photo (which the site does not show). Google also sends sign-in tokens; they are used once to read your email address and are not kept.',
      'From you: the profile you fill in (name, handle, programme, level, department, interests, a short bio, GitHub and LinkedIn links) and your privacy choices.',
      'From your activity: the sessions you check in at, challenge submissions and reviewer feedback, projects you add, XP and credit history, achievements, rewards you redeem and your notifications.',
      'For security: your session, the time it started, and the IP address and browser your sign-in came from.',
    ],
  },
  {
    title: 'What we never collect',
    body: [
      "Student ID numbers, dates of birth, home addresses or payment details. We ask for a phone number only when you apply to volunteer. RSVPs stay on Meetup, under Meetup's own terms.",
    ],
  },
  {
    title: 'Newsletter subscriptions',
    body: [
      'When you subscribe to our newsletter, we store your email address, any first name you choose to share, which page you subscribed from, and a private unsubscribe token.',
      'We use this only to email community updates, event announcements and recaps via Resend. Every email includes a one-click link to unsubscribe immediately.',
    ],
  },
  {
    title: 'Volunteer applications',
    body: [
      'When you apply to volunteer, we store the answers you give: your name, email address, WhatsApp number, programme and level, where you stay if you tell us, your LinkedIn and any other profile links, whether you have registered for the event on Meetup, your experience and skills, your team choices and written answers, your consent choices and how you heard about us.',
      'Only the core team sees them, in the dashboard. They use them to review applications, check Meetup registrations and coordinate volunteers, and they add a decision and notes that you do not see. Applications are never shown on the public site.',
      'To correct or remove your application, email us.',
    ],
  },
  {
    title: 'Who can see it',
    body: [
      'Your profile is private unless you change it. Private means only you and the core team can see it.',
      'If you choose members, signed-in members see your name, handle, programme and interests in the member directory. If you choose public, anyone can see your profile page, your approved projects and your achievements. Search engines list it only if you also allow that.',
      'Your name appears on a challenge leaderboard only if you switch that on. Your email is never shown to other members.',
      'The core team sees member records to run sessions, review work and hand over rewards. Every sensitive change they make is recorded in an audit log.',
    ],
  },
  {
    title: 'Site visits and error monitoring',
    body: [
      'We record basic first-party visit counts without cookies: the page visited, external referring website domain, campaign query tags if present, device category (desktop, mobile or tablet), key community link clicks, and a daily rotating anonymous hash computed on our server. Raw IP addresses are not stored in our analytics table.',
      'We also use Sentry to record unexpected application errors and slow request diagnostics so we can fix broken pages quickly.',
    ],
  },
  {
    title: 'Where it is kept',
    body: [
      'In a PostgreSQL database hosted by Neon, and images in an Amazon S3 bucket. The site runs on AWS Amplify Hosting, newsletter emails are sent via Resend, and error diagnostics are processed via Sentry.',
    ],
  },
  {
    title: 'Your choices',
    body: [
      'Change your profile and visibility at any time from the Builder Portal.',
      'Download your data as a file from your profile page.',
      'Delete your account from your profile page. That removes your profile, check-ins, submissions, projects, XP, credits and redemptions. We keep a note that a deletion happened, with your email address and account ID, so we can show the request was handled. The note does not include your profile or records.',
      'To correct something, such as a missed check-in, send a request from your profile page or email us.',
    ],
  },
];

export default async function PrivacyPage() {
  const { email } = await getSiteSettings();
  return (
    <section className="band band-top">
      <Container>
        <PageIntro
          label="Data and privacy"
          title="Privacy notice"
          intro={`How data is handled across the public site and the Builder Portal. Send any questions to ${email}.`}
        />
        <div className="policy-content">
          <div className="policy-sections">
            {SECTIONS.map((section) => (
              <section key={section.title} className="policy-section">
                <h2>{section.title}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
