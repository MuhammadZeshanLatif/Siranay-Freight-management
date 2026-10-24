import { site } from './site';

const DEFAULT_IMAGE = { url: '/images/hero-full-reference.webp', width: 1800, height: 438, alt: 'Siranay Freight Management truck on a mountain highway' };

// Page metadata with a trailing-slash canonical (the site exports with trailingSlash: true),
// matching Open Graph / Twitter tags, and en-US locale.
export function pageMeta({ title, description, path, image, absoluteTitle = true, type = 'website', noindex = false }) {
  const url = path === '/' ? '/' : `${path.replace(/\/$/, '')}/`;
  const images = [image || DEFAULT_IMAGE];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: { type, siteName: site.name, locale: 'en_US', title, description, url, images },
    twitter: { card: 'summary_large_image', title, description, images: images.map((i) => i.url) },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export const ORG_ID = `${site.url}/#organization`;
export const WEBSITE_ID = `${site.url}/#website`;

export function breadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site.url}${path}` })),
  };
}

export const jsonLd = (data) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') });
