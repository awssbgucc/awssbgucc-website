import { BRAND } from '@/lib/brand';
import { SITE_NAME, SITE_URL, TIKTOK_URL } from '@/lib/site';

/** The short names people type into search. Google reads them as other names for the site and the group. */
export const SITE_ALTERNATE_NAMES = ['AWS SBG UCC', 'AWS Student Builder Group UCC', 'AWS SBG at UCC'] as const;

type Links = { meetupUrl?: string | null; linkedinUrl?: string | null; instagramUrl?: string | null; xUrl?: string | null };

/**
 * schema.org data for the home page: the site, for the site name in results, and the group, for its logo and the
 * profiles that belong to it. Google only reads the WebSite block from the home page.
 */
export function homeStructuredData(links: Links) {
  const sameAs = [links.meetupUrl, links.linkedinUrl, links.instagramUrl, links.xUrl, TIKTOK_URL].filter((u): u is string => !!u);
  const site = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    alternateName: [...SITE_ALTERNATE_NAMES],
    url: `${SITE_URL}/`,
  };
  const org = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    alternateName: [...SITE_ALTERNATE_NAMES],
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}${BRAND.profilePicture.src}`,
    ...(sameAs.length > 0 && { sameAs }),
  };
  return [site, org] as const;
}

/** JSON for a script tag. Escapes "<" so no value can close the tag early. */
export function toJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
