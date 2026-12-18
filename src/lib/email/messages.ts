import { topicLabel, type ContactPayload } from '@/lib/validation/contact';
import { SITE_URL } from '@/lib/site';
import { details, label, list, paragraph, quoted, renderEmail } from './layout';
import { markdownToEmailHtml, markdownToText } from './markdown';
import { SCD_SENDER_NAME, sender, type EmailMessage } from './send';

/**
 * Every email the site sends, one builder per moment: a receipt to the person who filled in a form, a notice to the
 * core team's inbox, the newsletter welcome and each campaign.
 */

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name.trim();

/**
 * Receipts go to an address nobody has verified, so they never repeat what was typed: otherwise anyone could send a
 * stranger a message of their choosing from our domain. Only a plain first name survives, or none.
 */
function safeFirstName(name: string) {
  const first = firstName(name);
  return /^[\p{L}][\p{L}'-]{0,29}$/u.test(first) ? first : null;
}

const lines = (...parts: (string | false | null | undefined)[]) => parts.filter((part) => part !== false && part != null).join('\n');

// Contact form

export function contactNotice(payload: ContactPayload, to: string): EmailMessage {
  const topic = topicLabel(payload.topic);
  return {
    to: [to],
    reply_to: payload.email,
    subject: `[${topic}] ${payload.subject || `Message from ${payload.name}`}`,
    text: lines(
      `Topic: ${topic}`,
      `From: ${payload.name} <${payload.email}>`,
      payload.organisation && `Organisation: ${payload.organisation}`,
      payload.subject && `Subject: ${payload.subject}`,
      '',
      payload.message,
      '',
      'Reply to this email to answer them.',
    ),
    html: renderEmail({
      preheader: `${payload.name}: ${payload.message.slice(0, 90)}`,
      eyebrow: `Contact form / ${topic}`,
      title: payload.subject || `Message from ${payload.name}`,
      body:
        details([
          ['Topic', topic],
          ['Name', payload.name],
          ['Email', payload.email],
          ['Organisation', payload.organisation],
        ]) +
        label('Message') +
        quoted(payload.message) +
        paragraph('Reply to this email to answer them. They got a receipt saying the core team will reply.'),
      cta: { label: `Reply to ${firstName(payload.name)}`, href: `mailto:${payload.email}` },
      reason: 'Sent from the contact form on awssbgucc.com.',
    }),
  };
}

export function contactReceipt(payload: ContactPayload, teamEmail: string): EmailMessage {
  const name = safeFirstName(payload.name);
  return {
    to: [payload.email],
    reply_to: teamEmail,
    subject: 'We got your message',
    text: lines(
      name ? `Hi ${name},` : 'Hi,',
      '',
      'Thanks for writing to the AWS Student Builder Group at the University of Cape Coast. Your message reached the core team, and one of us will reply to this address.',
      '',
      `To add anything, reply to this email or write to ${teamEmail}.`,
    ),
    html: renderEmail({
      preheader: 'Your message reached the core team. We will reply to this address.',
      eyebrow: topicLabel(payload.topic),
      title: name ? `Thanks, ${name}. We got your message` : 'Thanks. We got your message',
      body:
        paragraph('Your message reached the core team of the AWS Student Builder Group at the University of Cape Coast, and one of us will reply to this address.') +
        paragraph(`To add anything, reply to this email or write to ${teamEmail}.`),
      cta: { label: 'See upcoming events', href: `${SITE_URL}/events` },
      reason: 'You are getting this because you sent a message through the contact form on awssbgucc.com. If that was not you, ignore this email.',
    }),
  };
}

// Volunteer teams (/team)

export type VolunteerTeamApplication = {
  name: string;
  email: string;
  programme?: string | null;
  level?: string | null;
  phone?: string | null;
  note: string;
  teamName: string;
};

export function volunteerTeamReceipt(application: VolunteerTeamApplication, teamEmail: string): EmailMessage {
  const name = safeFirstName(application.name);
  return {
    to: [application.email],
    reply_to: teamEmail,
    subject: `Your application to the ${application.teamName}`,
    text: lines(
      name ? `Hi ${name},` : 'Hi,',
      '',
      `Thanks for applying to join the ${application.teamName}. We have your application, and the team lead will get back to you at this address.`,
      '',
      'To change anything, reply to this email.',
    ),
    html: renderEmail({
      preheader: `We have your application to the ${application.teamName}.`,
      eyebrow: 'Volunteer teams',
      title: name ? `Thanks, ${name}. We have your application` : 'Thanks. We have your application',
      body:
        paragraph(`Thanks for applying to join the ${application.teamName}. The team lead reads every application and will get back to you at this address.`) +
        paragraph('To change anything, reply to this email.'),
      cta: { label: 'Meet the team', href: `${SITE_URL}/team` },
      reason: 'You are getting this because you applied to a volunteer team on awssbgucc.com. If that was not you, ignore this email.',
    }),
  };
}

export function volunteerTeamNotice(application: VolunteerTeamApplication, to: string): EmailMessage {
  return {
    to: [to],
    reply_to: application.email,
    subject: `New volunteer for the ${application.teamName}: ${application.name}`,
    text: lines(
      `Team: ${application.teamName}`,
      `Name: ${application.name}`,
      `Email: ${application.email}`,
      application.phone && `Phone: ${application.phone}`,
      application.programme && `Programme: ${application.programme}`,
      application.level && `Level: ${application.level}`,
      '',
      application.note,
      '',
      `Review it: ${SITE_URL}/admin/team`,
    ),
    html: renderEmail({
      preheader: `${application.name} applied to the ${application.teamName}.`,
      eyebrow: 'New volunteer application',
      title: `${application.name} wants to join the ${application.teamName}`,
      body:
        details([
          ['Team', application.teamName],
          ['Email', application.email],
          ['Phone', application.phone],
          ['Programme', application.programme],
          ['Level', application.level],
        ]) +
        label('Why they applied') +
        quoted(application.note) +
        paragraph('They got a receipt saying the team lead will get back to them. Reply to this email to answer them.'),
      cta: { label: 'Open the dashboard', href: `${SITE_URL}/admin/team` },
      reason: 'Sent when someone applies to a volunteer team on awssbgucc.com.',
    }),
  };
}

// AWS Student Community Day volunteers (/scd/volunteers/apply)

// firstChoice and secondChoice are team names from the database, never typed text: the route maps the chosen slugs.
export type ScdApplication = {
  id: string;
  fullName: string;
  email: string;
  whatsapp: string;
  programme: string;
  level: string;
  firstChoice: string;
  secondChoice: string;
  wantsLead: boolean;
  motivation: string;
};

export function scdVolunteerReceipt(application: ScdApplication, event: { when: string }, teamEmail: string): EmailMessage {
  const name = safeFirstName(application.fullName);
  const steps = [
    'The volunteer leads read every application against the roles the day needs.',
    'We email you at this address to say whether you have a place, and what comes next.',
    'To change anything in your application, reply to this email.',
  ];
  return {
    from: sender(SCD_SENDER_NAME),
    to: [application.email],
    reply_to: teamEmail,
    subject: 'We have your volunteer application',
    text: lines(
      name ? `Hi ${name},` : 'Hi,',
      '',
      `Thank you for applying to volunteer at AWS Student Community Day Cape Coast 2027 on ${event.when}. Your application is in.`,
      '',
      `First choice: ${application.firstChoice}`,
      `Second choice: ${application.secondChoice}`,
      '',
      'What happens next:',
      ...steps.map((step, i) => `${i + 1}. ${step}`),
      '',
      `${SITE_URL}/scd`,
    ),
    html: renderEmail({
      identity: 'scd',
      preheader: 'Your application to volunteer at AWS Student Community Day Cape Coast is in.',
      eyebrow: 'Volunteer application',
      title: name ? `Thanks, ${name}. Your application is in` : 'Thanks. Your application is in',
      body:
        paragraph(`Thank you for applying to volunteer at AWS Student Community Day Cape Coast 2027 on ${event.when}. Here is what you chose.`, 'scd') +
        details(
          [
            ['First choice', application.firstChoice],
            ['Second choice', application.secondChoice],
          ],
          'scd',
        ) +
        label('What happens next', 'scd') +
        list(steps, 'scd'),
      cta: { label: 'See the programme', href: `${SITE_URL}/scd` },
      reason: 'You are getting this because you applied to volunteer at AWS Student Community Day Cape Coast. If that was not you, ignore this email.',
    }),
  };
}

export function scdVolunteerNotice(application: ScdApplication, to: string): EmailMessage {
  const href = `${SITE_URL}/admin/scd/volunteers/${application.id}`;
  return {
    from: sender(SCD_SENDER_NAME),
    to: [to],
    reply_to: application.email,
    subject: `New Community Day volunteer: ${application.fullName}`,
    text: lines(
      `Name: ${application.fullName}`,
      `Email: ${application.email}`,
      `WhatsApp: ${application.whatsapp}`,
      `Programme: ${application.programme}, level ${application.level}`,
      `First choice: ${application.firstChoice}`,
      `Second choice: ${application.secondChoice}`,
      `Wants to lead: ${application.wantsLead ? 'Yes' : 'No'}`,
      '',
      application.motivation,
      '',
      `Review it: ${href}`,
    ),
    html: renderEmail({
      identity: 'scd',
      preheader: `${application.fullName} applied, first choice ${application.firstChoice}.`,
      eyebrow: 'New volunteer application',
      title: `${application.fullName} applied to volunteer`,
      body:
        details(
          [
            ['Email', application.email],
            ['WhatsApp', application.whatsapp],
            ['Programme', `${application.programme}, level ${application.level}`],
            ['First choice', application.firstChoice],
            ['Second choice', application.secondChoice],
            ['Wants to lead', application.wantsLead ? 'Yes' : 'No'],
          ],
          'scd',
        ) +
        label('Why they want to volunteer', 'scd') +
        quoted(application.motivation, 'scd') +
        paragraph('They got a receipt saying we will email them about next steps.', 'scd'),
      cta: { label: 'Review the application', href },
      reason: 'Sent when someone applies to volunteer at AWS Student Community Day on awssbgucc.com.',
    }),
  };
}

// Newsletter

export function newsletterWelcome({ email, name, unsubscribeUrl, replyTo }: { email: string; name?: string | null; unsubscribeUrl: string; replyTo?: string }): EmailMessage {
  const safe = name ? safeFirstName(name) : null;
  const greeting = safe ? `Hi ${safe},` : 'Hi there,';
  const coming = ['New sessions on campus, with the date, time and room.', 'Bootcamps and challenges you can join.', 'Recaps and what members built.'];
  return {
    to: [email],
    ...(replyTo ? { reply_to: replyTo } : {}),
    subject: 'Welcome to the AWS SBG UCC newsletter',
    text: lines(greeting, '', 'You are on the mailing list of the AWS Student Builder Group at the University of Cape Coast. You will hear from us about:', ...coming.map((c) => `- ${c}`), '', `Upcoming events: ${SITE_URL}/events`, `Unsubscribe: ${unsubscribeUrl}`),
    html: renderEmail({
      preheader: 'You will hear about sessions, bootcamps and recaps at UCC.',
      eyebrow: 'Newsletter',
      title: 'You are on the list',
      body: paragraph(greeting) + paragraph('You are on the mailing list of the AWS Student Builder Group at the University of Cape Coast. Here is what we send:') + list(coming),
      cta: { label: 'See upcoming events', href: `${SITE_URL}/events` },
      reason: 'You are getting this because you subscribed on awssbgucc.com.',
      unsubscribeUrl,
    }),
    headers: { 'List-Unsubscribe': `<${unsubscribeUrl}>` },
  };
}

export function campaignEmail({
  email,
  subscriberName,
  subject,
  previewText,
  body,
  unsubscribeUrl,
  replyTo,
}: {
  email: string;
  subscriberName?: string | null;
  subject: string;
  previewText?: string | null;
  body: string;
  unsubscribeUrl: string;
  replyTo?: string;
}): EmailMessage {
  const greeting = subscriberName ? `Hi ${firstName(subscriberName)},` : null;
  return {
    to: [email],
    ...(replyTo ? { reply_to: replyTo } : {}),
    subject,
    text: lines(greeting, greeting && '', markdownToText(body), '', `Unsubscribe: ${unsubscribeUrl}`),
    html: renderEmail({
      preheader: previewText || subject,
      eyebrow: 'AWS SBG UCC update',
      title: subject,
      body: (greeting ? paragraph(greeting) : '') + markdownToEmailHtml(body),
      reason: 'You are getting this because you subscribed to the AWS SBG UCC newsletter on awssbgucc.com.',
      unsubscribeUrl,
    }),
    headers: { 'List-Unsubscribe': `<${unsubscribeUrl}>` },
  };
}
