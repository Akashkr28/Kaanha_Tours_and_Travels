import { fleet } from './fleet';

/**
 * Business details used across the site, the footer, contact page and SEO schema.
 * Replace every value in [SQUARE BRACKETS] with the real details before going live.
 */
export const site = {
  name: 'Kaanha Tours and Travels',
  shortName: 'Kaanha Tours',
  tagline: 'Every journey, planned like family.',
  /** Live site URL, no trailing slash. Also update public/robots.txt. */
  url: 'https://kaanhatravels.com',
  phone: {
    /** Shown on the page */
    display: '+91 99554 41904',
    /** Used in tel: links. Full number with country code, digits only after the +. */
    e164: '+919955441904',
  },
  /** WhatsApp number: country code + number, digits only (used for wa.me links) */
  whatsapp: '919955441904',
  email: 'abhay.singh630@gmail.com',
  /** Opens the review form of our Google Business Profile (same link as brand/review QR) */
  googleReviewUrl:
    'https://search.google.com/local/writereview?placeid=ChIJH27FCEuLvkMR4JZiowbIFfE',
  address: {
    street: '81/D, Near Shiv Sai Mandir Dwar, Shiv Sai Mandir Line, Birsanagar',
    locality: 'Jamshedpur',
    region: 'Jharkhand',
    postalCode: '831019',
    country: 'IN',
  },
  /** Text used for the Google Maps embed; replace with the exact office address or a place name */
  // Area-level for now: Google Maps can't find the exact street. For a precise pin, use the
  // office's coordinates here, e.g. '22.7780,86.2360' (copied from Google Maps).
  mapQuery: 'Birsanagar, Jamshedpur, Jharkhand 831019',
  hours: [{ days: 'All days', time: 'Available 24 hours' }],
  /** Opening hours in schema.org format for search engines, e.g. "Mo-Sa 09:30-19:30". Leave empty until confirmed. */
  openingHoursSchema: ['Mo-Su 00:00-23:59'] as string[],
  social: {
    facebook: '',
    instagram: '',
    youtube: '',
  },
  /** Business start (YYYY-MM). Used in the stats strip and for search engines. */
  founded: '2026-06',
  /** Successful trips so far. Update this as the number grows. */
  tripsCompleted: 16,
  /**
   * Stats strip on the home page (built below from the values above). Only use numbers you
   * can back up. Once you have a Google rating, you could add it here, e.g.
   *   { value: '4.9', label: 'Google rating' },
   */
  stats: [] as { value: string; label: string }[],
  /**
   * "Trusted by" line under the stats strip.
   * Set namedClient to 'Prabhat Khabar' only after they have agreed to be named on the site;
   * until then the line describes them without the name.
   */
  trustedBy: {
    namedClient: '' as string,
    unnamedClient: 'a leading Jharkhand newspaper',
    others: 'families and local businesses across Jamshedpur',
  },
  defaultWhatsAppMessage: 'Namaste! I would like to plan a trip with Kaanha Tours and Travels.',
  /** Pre-filled message for the "Scan to book" QR code */
  bookingWhatsAppMessage:
    'Namaste! I would like to book a ride with Kaanha Tours and Travels. Pick-up: , Drop: , Date: , Travellers: ',
} as const;

const foundedMonth = new Date(`${site.founded}-01T00:00:00`).toLocaleString('en-IN', {
  month: 'long',
});

site.stats.push(
  { value: site.founded.slice(0, 4), label: `Serving Jamshedpur since ${foundedMonth}` },
  { value: String(site.tripsCompleted), label: 'Successful trips so far' },
  // Counted from src/data/fleet.ts, so it stays correct when vehicles are added or removed
  { value: String(fleet.length), label: 'Vehicle types, car to mini bus' },
  { value: '24/7', label: 'On-trip support' },
);

export const fullAddress = [
  site.address.street,
  site.address.locality,
  `${site.address.region} - ${site.address.postalCode}`,
].join(', ');

export function whatsappLink(message: string = site.defaultWhatsAppMessage): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const phoneLink = `tel:${site.phone.e164}`;
export const emailLink = `mailto:${site.email}`;
