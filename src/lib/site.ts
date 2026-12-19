export const SITE_NAME = 'AWS Student Builder Group at University of Cape Coast';
export const SITE_DESCRIPTION =
  'AWS SBG UCC is the student-led AWS builder community at the University of Cape Coast. Hands-on labs, certification bootcamps, industry talks and projects across cloud, software and AI.';
// Without a trailing slash, so `${SITE_URL}/about` never becomes a double slash in the sitemap.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
export const AWS_EVENT_TERMS_URL = 'https://aws.amazon.com/events/terms/';
export const DEFAULT_SOCIAL_URLS = {
  whatsapp: 'https://chat.whatsapp.com/BnlWXQsAiJxBmZJwyYnpu0',
  linkedin: 'https://www.linkedin.com/company/awssbgucc',
  instagram: 'https://www.instagram.com/awssbgucc',
  x: 'https://x.com/awssbgucc',
} as const;
// TikTok (Joel, 19 Dec 2026). Fixed here, not in Site settings: a settings field needs a migration on Neon first.
export const TIKTOK_URL = 'https://www.tiktok.com/@awssbgucc';
