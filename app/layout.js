import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { site } from '@/lib/site';
import { ORG_ID, WEBSITE_ID, jsonLd } from '@/lib/seo';

export const metadata = {
  icons: { icon: '/favicon.svg' },
  manifest: '/manifest.webmanifest',
  metadataBase: new URL(site.url),
  title: { default: 'Truck Dispatch Services for Owner-Operators | Siranay', template: '%s | Siranay Freight Management' },
  description: site.description,
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_US',
    images: [{ url: '/images/hero-full-reference.webp', width: 1800, height: 438, alt: 'Siranay Freight Management truck on a mountain highway' }]
  },
  twitter: { card: 'summary_large_image', images: ['/images/hero-full-reference.webp'] }
};

// The phone number in lib/site.js is still a placeholder; keep it out of structured data until it is real.
const hasRealPhone = !/000\)?[\s-]*000/.test(site.phone);

const siteSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: site.name,
      alternateName: site.shortName,
      url: `${site.url}/`,
      logo: { '@type': 'ImageObject', url: `${site.url}/images/logo-header.png` },
      image: `${site.url}/images/hero-full-reference.webp`,
      email: site.email,
      ...(hasRealPhone ? { telephone: site.phone } : {}),
      description: site.description,
      areaServed: [{ '@type': 'Country', name: 'United States' }, { '@type': 'Country', name: 'Canada' }],
      knowsLanguage: ['en', 'fr'],
      founder: { '@type': 'Person', name: 'Simone Harris', jobTitle: 'Founder', url: `${site.url}/about/` },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        email: site.email,
        availableLanguage: ['English', 'French'],
        areaServed: ['US', 'CA']
      },
      sameAs: [site.facebook]
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: `${site.url}/`,
      name: site.name,
      inLanguage: 'en-US',
      publisher: { '@id': ORG_ID }
    }
  ]
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-US">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(siteSchema)} />
      </body>
    </html>
  );
}
