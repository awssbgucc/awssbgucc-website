import { describe, expect, it, vi } from 'vitest';
import { contactSchema, isContactTopic } from '@/lib/validation/contact';
import { escapeHtml } from './layout';
import { markdownToEmailHtml } from './markdown';
import { campaignEmail, contactNotice, contactReceipt, newsletterWelcome, scdVolunteerReceipt } from './messages';
import { sendEmail, sendEmailBatch, sender, senderAddress } from './send';

const VALID = {
  topic: 'partnership' as const,
  name: 'Ama Mensah',
  email: 'AMA@ucc.edu.gh',
  organisation: 'CITSA',
  subject: 'Joint cloud workshop',
  message: 'We would like to co-host an introductory AWS session for our department next month.',
  website: '',
};

describe('contactSchema', () => {
  it('accepts valid contact submissions and normalises email', () => {
    const parsed = contactSchema.safeParse(VALID);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.email).toBe('ama@ucc.edu.gh');
      expect(parsed.data.organisation).toBe('CITSA');
    }
  });

  it('rejects short messages and invalid emails', () => {
    const parsed = contactSchema.safeParse({ ...VALID, email: 'not-an-email', message: 'Hi' });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const fields = parsed.error.issues.map((i) => i.path[0]);
      expect(fields).toContain('email');
      expect(fields).toContain('message');
    }
  });

  it('recognises known contact topics', () => {
    expect(isContactTopic('partnership')).toBe(true);
    expect(isContactTopic('unknown')).toBe(false);
    expect(isContactTopic(null)).toBe(false);
  });
});


describe('sender', () => {
  it('sends from the verified domain unless CONTACT_FROM_EMAIL says otherwise', () => {
    expect(senderAddress(undefined)).toBe('hello@awssbgucc.com');
    expect(senderAddress('Team <team@awssbgucc.com>')).toBe('team@awssbgucc.com');
    expect(sender('AWS SBG UCC', '')).toBe('AWS SBG UCC <hello@awssbgucc.com>');
  });
});

describe('sendEmail', () => {
  it('returns NOT_CONFIGURED when no API key is set', async () => {
    const fetchImpl = vi.fn();
    const result = await sendEmail({ to: ['a@b.co'], subject: 's', html: 'h', text: 't' }, { apiKey: '', fetchImpl });
    expect(result).toEqual({ ok: false, code: 'NOT_CONFIGURED' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('adds the sender and waits once when Resend says too many requests', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response('{}', { status: 429, headers: { 'retry-after': '1' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: 'em_1' }), { status: 200 }));
    const sleep = vi.fn().mockResolvedValue(undefined);
    const result = await sendEmail({ to: ['a@b.co'], subject: 's', html: 'h', text: 't' }, { apiKey: 'k', fetchImpl, sleep });
    expect(result).toEqual({ ok: true, id: 'em_1' });
    expect(sleep).toHaveBeenCalledWith(1000);
    const body = JSON.parse(fetchImpl.mock.calls[1][1].body);
    expect(body.from).toMatch(/<.+@awssbgucc\.com>$/);
  });

  it('reports what Resend said when it refuses', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response('{"message":"The domain is not verified"}', { status: 403 }));
    const result = await sendEmail({ to: ['a@b.co'], subject: 's', html: 'h', text: 't' }, { apiKey: 'k', fetchImpl });
    expect(result).toMatchObject({ ok: false, code: 'DELIVERY_FAILED', status: 403, detail: expect.stringContaining('not verified') });
  });
});

describe('sendEmailBatch', () => {
  it('sends in batches of 100 and counts a refused batch as failed', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response('{"data":[]}', { status: 200 }))
      .mockResolvedValueOnce(new Response('{"message":"nope"}', { status: 422 }));
    const messages = Array.from({ length: 150 }, (_, i) => ({ to: [`m${i}@b.co`], subject: 's', html: 'h', text: 't' }));
    const result = await sendEmailBatch(messages, { apiKey: 'k', fetchImpl });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(fetchImpl.mock.calls[0][0]).toBe('https://api.resend.com/emails/batch');
    expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toHaveLength(100);
    expect(result).toMatchObject({ sent: 100, failed: 50 });
    expect(result.errors[0]).toMatchObject({ status: 422 });
  });
});

describe('email content', () => {
  it('escapes what people typed', () => {
    expect(escapeHtml('<script>"x"</script>')).toBe('&lt;script&gt;&quot;x&quot;&lt;/script&gt;');
    const notice = contactNotice({ ...VALID, message: 'Hello <b>team</b>, a longer message here.', email: 'ama@ucc.edu.gh' }, 'team@example.com');
    expect(notice.html).toContain('Hello &lt;b&gt;team&lt;/b&gt;');
    expect(notice.reply_to).toBe('ama@ucc.edu.gh');
    expect(notice.to).toEqual(['team@example.com']);
  });

  it('sends the person who wrote a receipt that replies to the team', () => {
    const receipt = contactReceipt({ ...VALID, email: 'ama@ucc.edu.gh' }, 'team@example.com');
    expect(receipt.to).toEqual(['ama@ucc.edu.gh']);
    expect(receipt.reply_to).toBe('team@example.com');
    expect(receipt.html).toContain('Thanks, Ama.');
  });

  it('never repeats typed text in a receipt, so the form cannot mail strangers our words or theirs', () => {
    const spam = { ...VALID, name: 'http://spam.example now', email: 'victim@ucc.edu.gh', message: 'Buy cheap pills at spam dot example, a long message.' };
    const receipt = contactReceipt(spam, 'team@example.com');
    expect(receipt.html).not.toContain('pills');
    expect(receipt.html).not.toContain('spam');
    expect(receipt.text).not.toContain('pills');
    expect(receipt.html).toContain('Thanks. We got your message');
    expect(newsletterWelcome({ email: 'v@b.co', name: 'http://spam.example', unsubscribeUrl: 'https://x/u' }).html).not.toContain('spam');
  });

  it('dresses Community Day mail in the event identity', () => {
    const application = { fullName: 'Kofi Boateng', email: 'k@ucc.edu.gh', firstChoice: 'Registration', secondChoice: 'Media' };
    const receipt = scdVolunteerReceipt(application, { when: 'Sat 13 Feb 2027' }, 'team@example.com');
    expect(receipt.from).toMatch(/^AWS Student Community Day Cape Coast </);
    expect(receipt.html).toContain('/brand/email/scd-logo-on-dark.png');
    expect(receipt.html).toContain('Registration');
  });

  it('sends applicants who have not registered to the event page on Meetup', () => {
    const application = { fullName: 'Kofi Boateng', email: 'k@ucc.edu.gh', firstChoice: 'Registration', secondChoice: 'Media' };
    const register = 'https://www.meetup.com/aws-sbg-at-university-of-cape-coast/events/317929002/';
    const receipt = scdVolunteerReceipt(application, { when: 'Sat 13 Feb 2027', register }, 'team@example.com');
    expect(receipt.text).toContain(`Register: ${register}`);
    expect(receipt.html).toContain('Register for free');
    expect(scdVolunteerReceipt(application, { when: 'Sat 13 Feb 2027' }, 'team@example.com').text).not.toContain('Register:');
  });

  it('renders a campaign body with headings, lists, emphasis and safe links only', () => {
    const html = markdownToEmailHtml('## Next session\n\n- **Bring** a laptop\n- *Free*\n\n1. One\n\n<script>x</script>\n\n[site](https://awssbgucc.com) [bad](javascript:alert(1))');
    expect(html).toContain('<h3');
    expect(html).toContain('<ul');
    expect(html).toContain('<ol');
    expect(html).toContain('<em>Free</em>');
    expect(html).toContain('href="https://awssbgucc.com"');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('<script>');
    expect(markdownToEmailHtml('`<b>x</b> & y`')).toContain('&lt;b&gt;x&lt;/b&gt; &amp; y');
    const campaign = campaignEmail({ email: 'a@b.co', subscriberName: 'Esi Owusu', subject: 'December', body: 'Hello', unsubscribeUrl: 'https://x/u?t=1' });
    expect(campaign.headers?.['List-Unsubscribe']).toBe('<https://x/u?t=1>');
    expect(campaign.text).toContain('Hi Esi,');
    const phishing = campaignEmail({
      email: 'a@b.co',
      subscriberName: 'https://evil.example/claim',
      subject: 'December',
      body: 'Hello',
      unsubscribeUrl: 'https://x/u?t=1',
    });
    expect(phishing.text).not.toContain('evil.example');
    expect(phishing.html).not.toContain('evil.example');
    expect(newsletterWelcome({ email: 'a@b.co', unsubscribeUrl: 'https://x/u' }).html).toContain('Unsubscribe');
  });
});
