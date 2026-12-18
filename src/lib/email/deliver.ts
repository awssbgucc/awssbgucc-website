import { after } from 'next/server';
import { errorMessage, logError } from '@/lib/log';
import { isEmailConfigured, sendEmail, type EmailMessage } from './send';

/**
 * Sends receipts and team notices once the response has gone, so nobody waits on email to see "sent". One at a time,
 * inside Resend's rate limit. A failure is logged and never reaches the person: their form was saved either way.
 */
export function sendAfterResponse(tag: string, ...messages: EmailMessage[]) {
  if (!isEmailConfigured() || messages.length === 0) return;
  after(async () => {
    for (const message of messages) {
      try {
        const result = await sendEmail(message);
        if (!result.ok) logError(`${tag}_email_failed`, { status: result.status, detail: result.detail });
      } catch (error) {
        logError(`${tag}_email_failed`, { message: errorMessage(error) });
      }
    }
  });
}
