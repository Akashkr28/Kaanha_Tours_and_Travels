import { photos } from './images';
import type { TourPackage, TripType } from './types';

/**
 * Tour packages. Every package is a road trip in Kaanha's own car, starting and ending at the
 * traveller's home in Jamshedpur.
 * - priceFrom: starting price PER CAR in INR (Ertiga, up to 6 travellers). Worked out from the
 *   billing Rate Card for the Ertiga VXI (₹10/km + ₹1,000/day + ₹500 night halt, from 1 Sep 2026)
 *   over the total km driven from Jamshedpur and back, rounded up to the next ₹100. Update these if your rates change. `null` shows "[PRICE]".
 * - Hotels, meals and entry fees are booked/paid by the traveller.
 * - Set `popular: true` on up to 4 packages to feature them on the home page.
 */

const HOME = 'your home in Jamshedpur';
const STAYS = 'Hotel stays and meals (booked by you)';

/** What every package includes: the car, driver and fuel from Jamshedpur and back. */
function carIncluded(): string[] {
  return [
    'Private AC car (or tempo traveller for groups) with an experienced driver',
    `Pick-up and drop at ${HOME}`,
    'Day-by-day route and sightseeing plan',
    'Fuel, tolls, parking and driver allowance',
    'On-trip phone support from our team',
  ];
}

export const packages: TourPackage[] = [
  {
    // ~1,135 km: Jamshedpur–Puri 500, Puri–Konark–Puri 70, Puri–Bhubaneswar 65, local 60, Bhubaneswar–Jamshedpur 440
    slug: 'puri-konark-bhubaneswar',
    planStops: ['puri', 'konark', 'bhubaneswar'],
    name: 'Puri – Konark – Bhubaneswar',
    type: ['pilgrimage', 'beach', 'family'],
    days: 5,
    nights: 4,
    route: 'Jamshedpur – Puri – Konark – Bhubaneswar – Jamshedpur',
    priceFrom: 18400,
    image: photos.jagannath,
    gallery: [photos.jagannath, photos.konarkWheel, photos.jagannathGate],
    intro:
      "Odisha's golden triangle by road from your doorstep. Darshan at Shree Jagannath, the stone chariot of Konark, evenings on Puri beach and the temple town of Bhubaneswar, with an optional dolphin boat ride on Chilika lake.",
    startPoint: 'Jamshedpur',
    vehicle: 'Car or tempo traveller',
    season: 'October – March',
    popular: true,
    itinerary: [
      {
        day: 1,
        title: 'Jamshedpur to Puri',
        description:
          'Early pick-up from your home and drive via Baharagora and Bhubaneswar to Puri (about 500 km). Evening on Puri beach.',
      },
      {
        day: 2,
        title: 'Jagannath darshan',
        description:
          'Early morning darshan at Shree Jagannath Temple. Afternoon free for the beach and the local markets.',
      },
      {
        day: 3,
        title: 'Konark and Chandrabhaga',
        description:
          'Drive along the marine drive to the Konark Sun Temple and Chandrabhaga beach. Optional Chilika boat ride. Back to Puri.',
      },
      {
        day: 4,
        title: 'Puri to Bhubaneswar',
        description:
          'Drive to Bhubaneswar. Lingaraj and Mukteswar temples, Dhauli Shanti Stupa and the Udayagiri caves. Overnight in Bhubaneswar.',
      },
      {
        day: 5,
        title: 'Bhubaneswar to Jamshedpur',
        description: 'Drive home to Jamshedpur (about 440 km), arriving by evening.',
      },
    ],
    included: carIncluded(),
    excluded: [STAYS, 'Temple, monument and boat tickets', 'Personal expenses'],
  },
  {
    // ~1,705 km: Jamshedpur–Siliguri 650, –Darjeeling 75, local 60, Darjeeling–Gangtok 100, local 50, Gangtok–Siliguri 120, Siliguri–Jamshedpur 650
    slug: 'darjeeling-gangtok',
    planStops: ['siliguri', 'darjeeling', 'gangtok', 'siliguri'],
    name: 'Darjeeling & Gangtok',
    type: ['hills', 'family'],
    days: 8,
    nights: 7,
    route: 'Jamshedpur – Siliguri – Darjeeling – Gangtok – Jamshedpur',
    priceFrom: 28600,
    image: photos.darjeeling,
    gallery: [photos.darjeeling, photos.teaGarden, photos.gangtok],
    intro:
      'Tea gardens, the toy train and sunrise over Kanchenjunga, followed by the monasteries and mountain views of Gangtok. A long road trip in your own car, with a halt in Siliguri on the way up and down.',
    startPoint: 'Jamshedpur',
    vehicle: 'Car or tempo traveller',
    season: 'March – June, Oct – Dec',
    popular: true,
    itinerary: [
      {
        day: 1,
        title: 'Jamshedpur to Siliguri',
        description:
          'Early start from home and a long drive to Siliguri (about 650 km), with breaks on the way. Overnight in Siliguri.',
      },
      {
        day: 2,
        title: 'Siliguri to Darjeeling',
        description: 'Drive up through the tea estates to Darjeeling. Evening on the Mall Road.',
      },
      {
        day: 3,
        title: 'Tiger Hill and town tour',
        description:
          'Early sunrise at Tiger Hill, Batasia Loop and Ghoom monastery. Afternoon at the zoo, HMI and a tea garden.',
      },
      {
        day: 4,
        title: 'Darjeeling to Gangtok',
        description:
          'Optional toy train joy ride in the morning, then drive along the Teesta to Gangtok.',
      },
      {
        day: 5,
        title: 'Tsomgo Lake and Baba Mandir',
        description:
          'Full-day excursion to Tsomgo Lake and Baba Harbhajan Singh Mandir by local Sikkim taxi (permit required).',
      },
      {
        day: 6,
        title: 'Gangtok sightseeing',
        description: 'Rumtek monastery, Banjhakri falls, Ganesh Tok and an evening on MG Marg.',
      },
      {
        day: 7,
        title: 'Gangtok to Siliguri',
        description: 'Drive down to Siliguri. Evening free for shopping. Overnight in Siliguri.',
      },
      {
        day: 8,
        title: 'Siliguri to Jamshedpur',
        description: 'Drive home to Jamshedpur (about 650 km).',
      },
    ],
    included: carIncluded(),
    excluded: [
      STAYS,
      'Local Sikkim taxi and permit for Tsomgo Lake (outside cars are not allowed there)',
      'Toy train tickets',
      'Entry fees, camera fees and personal expenses',
    ],
  },
  {
    // ~780 km: Jamshedpur–Deoghar 330, Basukinath return 90, local 30, Deoghar–Jamshedpur 330
    slug: 'deoghar-basukinath',
    planStops: ['deoghar', 'basukinath'],
    name: 'Deoghar – Basukinath',
    type: ['pilgrimage', 'family'],
    days: 3,
    nights: 2,
    route: 'Jamshedpur – Deoghar – Basukinath – Jamshedpur',
    priceFrom: 11800,
    image: photos.shivaSunset,
    gallery: [photos.shivaSunset, photos.rockyHills, photos.forestRiver],
    intro:
      'Darshan at Baba Baidyanath Dham, one of the twelve Jyotirlingas, and at Basukinath, with time for Trikut Pahar and Naulakha Mandir. A comfortable pilgrimage for elders, right here in Jharkhand.',
    startPoint: 'Jamshedpur',
    vehicle: 'Car or tempo traveller',
    season: 'All year (Shravan, Jul – Aug, is busiest)',
    popular: true,
    itinerary: [
      {
        day: 1,
        title: 'Jamshedpur to Deoghar',
        description:
          'Morning pick-up from home and drive to Deoghar (about 330 km). Evening darshan at Baba Baidyanath Dham.',
      },
      {
        day: 2,
        title: 'Basukinath and Deoghar',
        description:
          'Early morning puja at Baidyanath, then a drive to Basukinath Dham for darshan. Afternoon at Trikut Pahar and Naulakha Mandir.',
      },
      {
        day: 3,
        title: 'Deoghar to Jamshedpur',
        description: 'Visit Satsang Ashram if you like, then drive home to Jamshedpur.',
      },
    ],
    included: carIncluded(),
    excluded: [STAYS, 'Puja, VIP darshan and ropeway tickets', 'Personal expenses'],
  },
  {
    // ~610 km: Jamshedpur–Digha 250, Mandarmani return 60, Talsari 20, local 30, Digha–Jamshedpur 250
    slug: 'digha-mandarmani',
    planStops: ['digha', 'mandarmani'],
    name: 'Digha – Mandarmani',
    type: ['beach', 'family'],
    days: 3,
    nights: 2,
    route: 'Jamshedpur – Digha – Mandarmani – Jamshedpur',
    priceFrom: 10100,
    image: photos.beachSunset,
    gallery: [photos.beachSunset, photos.seaPromenade, photos.fishingBoat],
    intro:
      'The nearest sea from Jamshedpur. Sunrise at Digha, the long, quiet beach at Mandarmani and fresh seafood by the shore, an easy family break that needs only a weekend.',
    startPoint: 'Jamshedpur',
    vehicle: 'Car or tempo traveller',
    season: 'October – March',
    popular: true,
    itinerary: [
      {
        day: 1,
        title: 'Jamshedpur to Digha',
        description:
          'Morning pick-up from home and drive via Kharagpur to Digha (about 250 km). Evening on New Digha beach.',
      },
      {
        day: 2,
        title: 'Mandarmani and Talsari',
        description:
          'Sunrise on the beach, then Mandarmani for the day. Evening at Talsari and Udaipur beach on the Odisha border.',
      },
      {
        day: 3,
        title: 'Digha to Jamshedpur',
        description:
          'Morning at the Marine Aquarium or Amarabati Park, then drive home to Jamshedpur.',
      },
    ],
    included: carIncluded(),
    excluded: [STAYS, 'Entry fees and water sports', 'Personal expenses'],
  },
  {
    // ~1,465 km: Jamshedpur–Varanasi 560, local 65, Varanasi–Prayagraj 125, local 30, Prayagraj–Varanasi 125, Varanasi–Jamshedpur 560
    slug: 'varanasi-prayagraj',
    planStops: ['varanasi', 'prayagraj'],
    name: 'Varanasi & Prayagraj',
    type: ['pilgrimage', 'family'],
    days: 5,
    nights: 4,
    route: 'Jamshedpur – Varanasi – Prayagraj – Jamshedpur',
    priceFrom: 21700,
    image: photos.varanasiGhats,
    gallery: [photos.varanasiGhats, photos.gangaAarti, photos.prayagraj],
    intro:
      'Kashi Vishwanath darshan, a sunrise boat ride along the ghats and the evening Ganga aarti, then a holy dip at the Triveni Sangam in Prayagraj, all by road from Jamshedpur.',
    startPoint: 'Jamshedpur',
    vehicle: 'Car or tempo traveller',
    season: 'October – March',
    itinerary: [
      {
        day: 1,
        title: 'Jamshedpur to Varanasi',
        description:
          'Early pick-up from home and drive via Ranchi to Varanasi (about 560 km). Overnight in Varanasi.',
      },
      {
        day: 2,
        title: 'Kashi darshan and Sarnath',
        description:
          'Optional sunrise boat ride, then Kashi Vishwanath and Annapurna temples. Afternoon at Sarnath and the evening Ganga aarti at Dashashwamedh Ghat.',
      },
      {
        day: 3,
        title: 'Varanasi to Prayagraj',
        description:
          'Drive to Prayagraj for a boat ride to the Triveni Sangam and the Bade Hanuman Mandir. Overnight in Prayagraj.',
      },
      {
        day: 4,
        title: 'Prayagraj to Varanasi',
        description: 'Anand Bhawan in the morning, then drive back to Varanasi. Evening free.',
      },
      {
        day: 5,
        title: 'Varanasi to Jamshedpur',
        description: 'Drive home to Jamshedpur.',
      },
    ],
    included: carIncluded(),
    excluded: [STAYS, 'Boat rides, puja, VIP darshan and guide fees', 'Personal expenses'],
  },
  {
    // ~640 km: Jamshedpur–Netarhat 290 each way, plus about 60 km of local sightseeing
    slug: 'netarhat-weekend',
    planStops: ['netarhat'],
    name: 'Netarhat Weekend',
    type: ['hills', 'family'],
    days: 2,
    nights: 1,
    route: 'Jamshedpur – Ranchi – Netarhat – Jamshedpur',
    priceFrom: 8900,
    image: photos.netarhatSunset,
    gallery: [photos.netarhatSunset, photos.netarhatForest, photos.foggyForest],
    intro:
      'The "Queen of Chotanagpur" is a short drive from home. Pine forests, Magnolia Point sunset and the waterfalls of the plateau, all in a relaxed weekend.',
    startPoint: 'Jamshedpur',
    vehicle: 'Car or tempo traveller',
    season: 'All year (best Oct – Mar)',
    itinerary: [
      {
        day: 1,
        title: 'Jamshedpur to Netarhat',
        description:
          'Early start from your doorstep in Jamshedpur. Drive via Ranchi to Netarhat. Sunset at Magnolia Point.',
      },
      {
        day: 2,
        title: 'Sunrise and return',
        description:
          'Sunrise at Koel View Point, visit Upper Ghaghri falls and the pine forest, then drive back to Jamshedpur.',
      },
    ],
    included: carIncluded(),
    excluded: [STAYS, 'Entry fees', 'Personal expenses'],
  },
  {
    // ~945 km: Jamshedpur–Bodh Gaya 380, local 30, Bodh Gaya–Rajgir–Nalanda 85, local 20, Rajgir–Jamshedpur 430
    slug: 'bodh-gaya-rajgir-nalanda',
    planStops: ['bodh-gaya', 'gaya', 'rajgir', 'nalanda'],
    name: 'Bodh Gaya – Rajgir – Nalanda',
    type: ['pilgrimage', 'family'],
    days: 4,
    nights: 3,
    route: 'Jamshedpur – Bodh Gaya – Rajgir – Nalanda – Jamshedpur',
    priceFrom: 15000,
    image: photos.mahabodhi,
    gallery: [photos.mahabodhi, photos.greatBuddha, photos.nalandaRuins],
    intro:
      'Where the Buddha found enlightenment. The Mahabodhi Temple and monasteries of Bodh Gaya, the Vishnupad Temple in Gaya, the ropeway and hot springs of Rajgir and the ruins of ancient Nalanda university.',
    startPoint: 'Jamshedpur',
    vehicle: 'Car or tempo traveller',
    season: 'October – March',
    itinerary: [
      {
        day: 1,
        title: 'Jamshedpur to Bodh Gaya',
        description:
          'Morning pick-up from home and drive via Ranchi and Hazaribagh to Bodh Gaya (about 380 km). Evening at the Mahabodhi Temple.',
      },
      {
        day: 2,
        title: 'Bodh Gaya and Gaya',
        description:
          'The Great Buddha Statue and the Thai, Japanese and Bhutanese monasteries. Afternoon at the Vishnupad Temple in Gaya.',
      },
      {
        day: 3,
        title: 'Rajgir and Nalanda',
        description:
          'Drive to Rajgir for the ropeway to the Vishwa Shanti Stupa and the hot springs, then the Nalanda ruins and museum. Overnight in Rajgir.',
      },
      {
        day: 4,
        title: 'Rajgir to Jamshedpur',
        description: 'Drive home to Jamshedpur (about 430 km).',
      },
    ],
    included: carIncluded(),
    excluded: [STAYS, 'Ropeway, museum and monument tickets', 'Personal expenses'],
  },
  {
    // ~420 km: Jamshedpur–Ranchi 130 via Dassam, Hundru/Jonha detours 60, Patratu return 80, local 20, Ranchi–Jamshedpur 130
    slug: 'ranchi-waterfalls-patratu',
    planStops: ['dassam', 'jonha', 'hundru', 'ranchi', 'patratu'],
    name: 'Ranchi Waterfalls & Patratu',
    type: ['hills', 'family'],
    days: 2,
    nights: 1,
    route: 'Jamshedpur – Dassam – Hundru – Ranchi – Patratu – Jamshedpur',
    priceFrom: 6700,
    image: photos.jharkhandFalls,
    gallery: [photos.jharkhandFalls, photos.cliffLake, photos.forestRiver],
    intro:
      "Jharkhand's best waterfalls in one easy trip: Dassam, Jonha and Hundru, then the winding valley road and dam views of Patratu. Best right after the monsoon, when the falls are full.",
    startPoint: 'Jamshedpur',
    vehicle: 'Car or tempo traveller',
    season: 'July – February (falls fullest after the monsoon)',
    itinerary: [
      {
        day: 1,
        title: 'Dassam, Jonha and Hundru falls',
        description:
          'Morning pick-up from home. Stop at Dassam Falls on the way to Ranchi, then Jonha and Hundru falls. Overnight in Ranchi.',
      },
      {
        day: 2,
        title: 'Patratu Valley and return',
        description:
          'Drive the hairpin road through Patratu Valley to the dam and lake. Afternoon at Rock Garden and Kanke Dam, then home to Jamshedpur.',
      },
    ],
    included: carIncluded(),
    excluded: [STAYS, 'Entry and parking fees at the falls', 'Personal expenses'],
  },
];

export const tripTypeLabels: Record<TripType, string> = {
  pilgrimage: 'Pilgrimage',
  hills: 'Hills',
  beach: 'Beach',
  family: 'Family',
};

export const tripTypes = Object.keys(tripTypeLabels) as TripType[];

export function getPackage(slug: string): TourPackage | undefined {
  return packages.find((p) => p.slug === slug);
}
