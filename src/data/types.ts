export type TripType = 'pilgrimage' | 'hills' | 'beach' | 'family';

export interface Photo {
  /** Full Unsplash image URL without size params, e.g. https://images.unsplash.com/photo-... */
  src: string;
  alt: string;
  /** Photographer credit / source page (optional) */
  credit?: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface TourPackage {
  slug: string;
  name: string;
  /** One or more trip types; the first is shown as the main tag */
  type: TripType[];
  days: number;
  nights: number;
  /** Route summary, e.g. "Jamshedpur – Puri – Konark – Jamshedpur" */
  route: string;
  /** Starting price per car in INR. Use null until the real price is confirmed (shows "[PRICE]"). */
  priceFrom: number | null;
  /** Card / hero image */
  image: Photo;
  /** Extra photos for the detail page grid */
  gallery: Photo[];
  intro: string;
  startPoint: string;
  vehicle: string;
  season: string;
  /** Stops for the trip planner's "Customise this trip" (place ids from src/data/places.ts) */
  planStops: string[];
  /** Show on the home page "Popular packages" section */
  popular?: boolean;
  itinerary: ItineraryDay[];
  included: string[];
  excluded: string[];
}

export interface Service {
  slug: string;
  title: string;
  description: string;
  /** Name of a lucide-react icon, see src/components/Icon.tsx */
  icon: 'package' | 'car' | 'plane' | 'users' | 'briefcase' | 'shield' | 'map';
  /** Show on the home page */
  featured?: boolean;
}

export interface Vehicle {
  name: string;
  seats: string;
  bestFor: string;
  /** Words that identify this vehicle in billing (/admin → Rate Cards), for its live rate */
  billingMatch: string[];
}

export type GalleryCategory = 'pilgrimage' | 'hills' | 'beach' | 'groups';

export interface GalleryItem extends Photo {
  category: GalleryCategory;
  /** Aspect ratio used to vary masonry heights, e.g. "4/5", "3/2", "1/1" */
  ratio: '4/5' | '3/2' | '1/1' | '2/3';
}
