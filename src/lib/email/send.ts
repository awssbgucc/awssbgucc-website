/**
 * Every email the site sends goes through here, to Resend (https://resend.com). The sender must be on a domain that is
 * verified in Resend: awssbgucc.com is. Resend's test sender (onboarding@resend.dev) only reaches the account owner,
 * which is why the newsletter failed for everyone else (18 Dec 2026).
 */

const ENDPOINT = 'https://api.resend.com/emails';
const BATCH_ENDPOINT = 'https://api.resend.com/emails/batch';
// Resend takes at most 100 emails per batch call.
const BATCH_SIZE = 100;

export const DEFAULT_FROM_ADDRESS = 'hello@awssbgucc.com';
export const GROUP_SENDER_NAME = 'AWS SBG UCC';
export const SCD_SENDER_NAME = 'AWS Student Community Day Cape Coast';

export type EmailMessage = {
  from?: string;
  to: string[];
  reply_to?: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
};

export type SendResult =
  | { ok: true; id: string }
  | { ok: false; code: 'NOT_CONFIGURED' | 'DELIVERY_FAILED'; status?: number; detail?: string };

type Options = { apiKey?: string; fetchImpl?: typeof fetch; sleep?: (ms: number) => Promise<void> };

export function isEmailConfigured(apiKey = process.env.RESEND_API_KEY) {
  return !!apiKey?.trim();
}

/** The address mail comes from: CONTACT_FROM_EMAIL if set, otherwise hello@awssbgucc.com. */
export function senderAddress(env = process.env.CONTACT_FROM_EMAIL) {
  const configured = env?.trim();
  if (!configured) return DEFAULT_FROM_ADDRESS;
  return configured.match(/<([^>]+)>/)?.[1]?.trim() ?? configured;
}

/** A From header with the given display name, for example "AWS SBG UCC <hello@awssbgucc.com>". */
export function sender(name = GROUP_SENDER_NAME, env = process.env.CONTACT_FROM_EMAIL) {
  return `${name} <${senderAddress(env)}>`;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function post(url: string, body: unknown, options: Options) {
  const apiKey = options.apiKey ?? process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  const fetcher = options.fetchImpl ?? fetch;
  const sleep = options.sleep ?? wait;
  const request = () =>
    fetcher(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  let response = await request();
  // Resend allows a few requests a second. One wait and retry covers a burst, such as two emails for one form.
  if (response.status === 429) {
    const seconds = Number(response.headers.get('retry-after'));
    await sleep(Number.isFinite(seconds) && seconds > 0 ? Math.min(seconds, 5) * 1000 : 1000);
    response = await request();
  }
  return response;
}

function withSender(message: EmailMessage) {
  return { ...message, from: message.from ?? sender() };
}

export async function sendEmail(message: EmailMessage, options: Options = {}): Promise<SendResult> {
  const response = await post(ENDPOINT, withSender(message), options);
  if (!response) return { ok: false, code: 'NOT_CONFIGURED' };
  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).slice(0, 300);
    return { ok: false, code: 'DELIVERY_FAILED', status: response.status, detail };
  }
  const data = (await response.json().catch(() => ({}))) as { id?: string };
  return { ok: true, id: data.id ?? 'sent' };
}

export type BatchResult = { sent: number; failed: number; errors: { status?: number; detail?: string }[]; configured: boolean };

/** Sends many emails in batches of 100: one request per batch keeps a newsletter inside Resend's rate limit. */
export async function sendEmailBatch(messages: EmailMessage[], options: Options = {}): Promise<BatchResult> {
  const result: BatchResult = { sent: 0, failed: 0, errors: [], configured: isEmailConfigured(options.apiKey) };
  if (!result.configured) return { ...result, failed: messages.length };
  for (let i = 0; i < messages.length; i += BATCH_SIZE) {
    const chunk = messages.slice(i, i + BATCH_SIZE).map(withSender);
    try {
      const response = await post(BATCH_ENDPOINT, chunk, options);
      if (response?.ok) {
        result.sent += chunk.length;
        continue;
      }
      result.failed += chunk.length;
      result.errors.push({ status: response?.status, detail: (await response?.text().catch(() => ''))?.slice(0, 300) });
    } catch (error) {
      result.failed += chunk.length;
      result.errors.push({ detail: error instanceof Error ? error.message.slice(0, 300) : 'network error' });
    }
  }
  return result;
}
