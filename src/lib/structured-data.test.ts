import { describe, expect, it } from 'vitest';
import { homeStructuredData, toJsonLd } from './structured-data';

describe('homeStructuredData', () => {
  it('names the site with its short names', () => {
    const [site] = homeStructuredData({});
    expect(site['@type']).toBe('WebSite');
    expect(site.alternateName).toContain('AWS SBG UCC');
  });

  it('gives the group a logo and only the profile links it has', () => {
    const [, org] = homeStructuredData({ meetupUrl: 'https://www.meetup.com/x', linkedinUrl: null, xUrl: 'https://x.com/y' });
    expect(org.logo).toMatch(/\/brand\/sbg-profile-picture-1200\.png$/);
    expect(org.sameAs).toEqual(['https://www.meetup.com/x', 'https://x.com/y', 'https://www.tiktok.com/@awssbgucc']);
  });

  it('always lists TikTok, which is not a dashboard setting', () => {
    const [, org] = homeStructuredData({});
    expect(org.sameAs).toEqual(['https://www.tiktok.com/@awssbgucc']);
  });
});

describe('toJsonLd', () => {
  it('cannot close the script tag', () => {
    expect(toJsonLd({ a: '</script><b>' })).not.toContain('<');
  });
});
