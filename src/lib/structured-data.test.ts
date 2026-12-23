import { describe, expect, it } from 'vitest';
import { homeStructuredData, scdStructuredData, toJsonLd } from './structured-data';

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

describe('scdStructuredData', () => {
  const day = {
    name: 'AWS Student Community Day Cape Coast 2027',
    description: 'A free conference.',
    startsAt: new Date('2027-02-13T10:00:00Z'),
    endsAt: new Date('2027-02-13T16:00:00Z'),
    venue: 'SGS Auditorium, University of Cape Coast',
    registerUrl: 'https://www.meetup.com/aws-sbg-at-university-of-cape-coast/events/317929002/',
    image: '/media/events/x.jpg',
  };

  it('describes a free, in-person event with the register link as its offer', () => {
    const data = scdStructuredData(day);
    expect(data['@type']).toBe('Event');
    expect(data.startDate).toBe('2027-02-13T10:00:00.000Z');
    expect(data.isAccessibleForFree).toBe(true);
    expect(data.offers).toMatchObject({ url: day.registerUrl, price: 0, priceCurrency: 'GHS' });
    expect(data.location.address.addressCountry).toBe('GH');
  });

  it('makes a site path into a full image address', () => {
    expect(scdStructuredData(day).image[0]).toMatch(/^https?:\/\/.+\/media\/events\/x\.jpg$/);
  });
});
