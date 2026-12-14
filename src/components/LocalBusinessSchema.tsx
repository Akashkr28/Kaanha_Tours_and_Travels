import { Helmet } from 'react-helmet-async';
import { site } from '../data/site';
import { img, photos } from '../data/images';

/** LocalBusiness (TravelAgency) JSON-LD built from src/data/site.ts. */
export default function LocalBusinessSchema() {
  const sameAs = Object.values(site.social).filter(Boolean);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': `${site.url}/#business`,
    name: site.name,
    url: site.url,
    image: img(photos.darjeeling.src, 1200, 630),
    logo: `${site.url}/logo.jpeg`,
    telephone: site.phone.e164,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    areaServed: ['Jamshedpur', 'Jharkhand', 'India'],
    priceRange: '₹₹',
    foundingDate: site.founded,
    ...(site.openingHoursSchema.length ? { openingHours: site.openingHoursSchema } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}
