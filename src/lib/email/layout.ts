import { SITE_URL } from '@/lib/site';

/**
 * The shell every email wears. Two identities: the group's (black header with the Builder Groups lockup and the UCC
 * chip, the five-colour strip, square corners, mono headings, green button) and AWS Student Community Day's (the
 * event's ink header and mark, its strip in the mark's order, petal corners, blue button). Tables and inline styles,
 * because many email clients ignore style sheets; the strip is table cells, because Outlook drops gradients.
 */

export type EmailIdentity = 'group' | 'scd';

export function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "'SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace";

const LOOK = {
  group: {
    page: '#ececec',
    head: '#000000',
    strip: ['#ff6200', '#6ee750', '#0578ff', '#b052ff', '#ff4d8b'],
    radius: '0',
    tipRadius: '0',
    titleFont: MONO,
    titleWeight: '600',
    accent: '#00683f',
    button: { bg: '#6ee750', text: '#000000', radius: '0' },
    label: '#55585f',
    text: '#1f2731',
    strong: '#000000',
    rule: '#e5e7eb',
    panel: '#f5f5f5',
  },
  scd: {
    page: '#e4edf5',
    head: '#0a0e13',
    strip: ['#ad5dfe', '#ff9900', '#00e582', '#42b4ff', '#ff57e9'],
    radius: '24px',
    tipRadius: '4px',
    titleFont: SANS,
    titleWeight: '800',
    accent: '#0b6fb8',
    button: { bg: '#42b4ff', text: '#161d26', radius: '26px 26px 26px 6px' },
    label: '#4d5966',
    text: '#1f2833',
    strong: '#161d26',
    rule: '#dde5ee',
    panel: '#eef4f9',
  },
} as const;

function header(identity: EmailIdentity, siteUrl: string) {
  const look = LOOK[identity];
  const brand =
    identity === 'group'
      ? `<a href="${siteUrl}" style="text-decoration:none;"><img src="${siteUrl}/brand/sbg-logo-builder-groups-on-black.png" width="188" height="34" alt="AWS Student Builder Groups" style="display:inline-block;border:0;vertical-align:middle;" /></a>` +
        `<span style="display:inline-block;margin-left:12px;padding:5px 8px;border:1px solid #3a3a3a;font-family:${MONO};font-size:11px;letter-spacing:0.08em;color:#ffffff;vertical-align:middle;">UCC</span>`
      : `<a href="${siteUrl}/scd" style="text-decoration:none;"><img src="${siteUrl}/brand/email/scd-logo-on-dark.png" width="169" height="44" alt="AWS Student Community Day Cape Coast 2027" style="display:block;border:0;" /></a>`;
  const corner = identity === 'scd' ? `border-radius:${look.radius} ${look.radius} 0 0;` : '';
  const cells = look.strip.map((colour) => `<td height="4" style="height:4px;line-height:4px;font-size:0;background:${colour};">&nbsp;</td>`).join('');
  return (
    `<tr><td style="padding:24px 28px;background:${look.head};${corner}">${brand}</td></tr>` +
    `<tr><td style="padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;"><tr>${cells}</tr></table></td></tr>`
  );
}

export type EmailParts = {
  identity?: EmailIdentity;
  /** Shown by inboxes beside the subject, never in the email itself. */
  preheader: string;
  eyebrow: string;
  title: string;
  /** Safe HTML: build it with paragraph(), details(), quoted() and list(). */
  body: string;
  cta?: { label: string; href: string };
  /** Why the reader got this email, at the bottom. */
  reason: string;
  unsubscribeUrl?: string;
  siteUrl?: string;
};

export function renderEmail({ identity = 'group', preheader, eyebrow, title, body, cta, reason, unsubscribeUrl, siteUrl = SITE_URL }: EmailParts) {
  const look = LOOK[identity];
  const button = cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 4px;"><tr><td style="background:${look.button.bg};border-radius:${look.button.radius};">` +
      `<a href="${escapeHtml(cta.href)}" style="display:inline-block;padding:14px 24px;font-family:${SANS};font-size:15px;font-weight:600;color:${look.button.text};text-decoration:none;border-radius:${look.button.radius};">${escapeHtml(cta.label)}&nbsp;&nbsp;&rarr;</a>` +
      '</td></tr></table>'
    : '';
  const footerLinks = [
    `<a href="${siteUrl}" style="color:${look.label};text-decoration:underline;">awssbgucc.com</a>`,
    ...(identity === 'scd' ? [`<a href="${siteUrl}/scd" style="color:${look.label};text-decoration:underline;">Community Day</a>`] : []),
    ...(unsubscribeUrl ? [`<a href="${escapeHtml(unsubscribeUrl)}" style="color:${look.label};text-decoration:underline;">Unsubscribe</a>`] : []),
  ].join('&nbsp;&nbsp;&middot;&nbsp;&nbsp;');
  const bodyCorner = identity === 'scd' ? `border-radius:0 0 ${look.radius} ${look.tipRadius};` : '';

  return [
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />',
    '<meta name="color-scheme" content="light" /><meta name="supported-color-schemes" content="light" />',
    `<title>${escapeHtml(title)}</title></head>`,
    `<body style="margin:0;padding:0;background:${look.page};">`,
    `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${escapeHtml(preheader)}</div>`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${look.page};"><tr><td align="center" style="padding:28px 12px;">`,
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border-collapse:separate;">',
    header(identity, siteUrl),
    `<tr><td style="padding:32px 28px 36px;background:#ffffff;${bodyCorner}">`,
    `<p style="margin:0 0 10px;font-family:${MONO};font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:${look.label};">${escapeHtml(eyebrow)}</p>`,
    `<h1 style="margin:0 0 20px;font-family:${look.titleFont};font-size:24px;line-height:1.25;font-weight:${look.titleWeight};color:${look.strong};">${escapeHtml(title)}</h1>`,
    body,
    button,
    '</td></tr>',
    `<tr><td style="padding:20px 28px 0;font-family:${SANS};font-size:12px;line-height:1.6;color:${look.label};">`,
    `<p style="margin:0 0 6px;">${escapeHtml(reason)}</p>`,
    '<p style="margin:0 0 6px;">AWS Student Builder Group, University of Cape Coast, Cape Coast, Ghana.</p>',
    `<p style="margin:0;">${footerLinks}</p>`,
    '</td></tr>',
    '</table></td></tr></table></body></html>',
  ].join('');
}

/** Block helpers. Each escapes what it is given, so callers pass plain text. */
export function paragraph(text: string, identity: EmailIdentity = 'group') {
  const look = LOOK[identity];
  return `<p style="margin:0 0 16px;font-family:${SANS};font-size:15px;line-height:1.65;color:${look.text};">${escapeHtml(text)}</p>`;
}

export function details(rows: [string, string | null | undefined][], identity: EmailIdentity = 'group') {
  const look = LOOK[identity];
  const body = rows
    .filter((row): row is [string, string] => !!row[1])
    .map(
      ([label, value]) =>
        `<tr><td valign="top" style="padding:10px 12px 10px 0;border-bottom:1px solid ${look.rule};width:132px;font-family:${MONO};font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:${look.label};">${escapeHtml(label)}</td>` +
        `<td valign="top" style="padding:10px 0;border-bottom:1px solid ${look.rule};font-family:${SANS};font-size:14px;line-height:1.5;color:${look.strong};">${escapeHtml(value)}</td></tr>`,
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;border-collapse:collapse;border-top:1px solid ${look.rule};">${body}</table>`;
}

export function quoted(text: string, identity: EmailIdentity = 'group') {
  const look = LOOK[identity];
  return `<div style="margin:0 0 20px;padding:16px 18px;background:${look.panel};border-left:3px solid ${look.strip[identity === 'group' ? 1 : 3]};font-family:${SANS};font-size:14px;line-height:1.65;color:${look.text};white-space:pre-wrap;">${escapeHtml(text)}</div>`;
}

export function list(items: string[], identity: EmailIdentity = 'group') {
  const look = LOOK[identity];
  const rows = items
    .map(
      (item, index) =>
        `<tr><td valign="top" style="padding:0 12px 12px 0;font-family:${MONO};font-size:13px;font-weight:600;color:${look.accent};">0${index + 1}</td>` +
        `<td valign="top" style="padding:0 0 12px;font-family:${SANS};font-size:15px;line-height:1.55;color:${look.text};">${escapeHtml(item)}</td></tr>`,
    )
    .join('');
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 8px;">${rows}</table>`;
}

/** A small label above a block, like "Your message". */
export function label(text: string, identity: EmailIdentity = 'group') {
  const look = LOOK[identity];
  return `<p style="margin:24px 0 8px;font-family:${MONO};font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:${look.label};">${escapeHtml(text)}</p>`;
}

export const EMAIL_STYLE = { SANS, MONO, LOOK };
