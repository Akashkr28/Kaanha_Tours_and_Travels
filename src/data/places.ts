/**
 * Places for the "Build your own trip" planner.
 *
 * Distances: a leg uses the road distance from ROAD_KM when we know it; otherwise the
 * straight-line distance between the two places × ROAD_FACTOR (shown to customers as "≈").
 * All road distances are approximate. Adjust them from your own trip records.
 */

export interface Place {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  /** Typical sightseeing time at this stop, in hours (used to suggest days) */
  visitHours: number;
  /** Typical local driving while sightseeing here, in km (added to the total) */
  localKm: number;
}

/** Where every trip starts (and, for return trips, ends) */
export const ORIGIN_ID = 'jamshedpur';

export const places: Place[] = [
  // Jharkhand
  {
    id: 'jamshedpur',
    name: 'Jamshedpur',
    region: 'Jharkhand',
    lat: 22.8046,
    lng: 86.2029,
    visitHours: 0,
    localKm: 0,
  },
  {
    id: 'ghatshila',
    name: 'Ghatshila',
    region: 'Jharkhand',
    lat: 22.585,
    lng: 86.48,
    visitHours: 3,
    localKm: 10,
  },
  {
    id: 'ranchi',
    name: 'Ranchi',
    region: 'Jharkhand',
    lat: 23.3441,
    lng: 85.3096,
    visitHours: 3,
    localKm: 20,
  },
  {
    id: 'ranchi-airport',
    name: 'Ranchi Airport',
    region: 'Jharkhand',
    lat: 23.3143,
    lng: 85.3217,
    visitHours: 0,
    localKm: 0,
  },
  {
    id: 'dassam',
    name: 'Dassam Falls',
    region: 'Jharkhand',
    lat: 23.144,
    lng: 85.466,
    visitHours: 1.5,
    localKm: 0,
  },
  {
    id: 'jonha',
    name: 'Jonha Falls',
    region: 'Jharkhand',
    lat: 23.342,
    lng: 85.609,
    visitHours: 1.5,
    localKm: 0,
  },
  {
    id: 'hundru',
    name: 'Hundru Falls',
    region: 'Jharkhand',
    lat: 23.451,
    lng: 85.651,
    visitHours: 2,
    localKm: 0,
  },
  {
    id: 'patratu',
    name: 'Patratu Valley',
    region: 'Jharkhand',
    lat: 23.64,
    lng: 85.3,
    visitHours: 3,
    localKm: 0,
  },
  {
    id: 'netarhat',
    name: 'Netarhat',
    region: 'Jharkhand',
    lat: 23.485,
    lng: 84.268,
    visitHours: 6,
    localKm: 60,
  },
  {
    id: 'bokaro',
    name: 'Bokaro',
    region: 'Jharkhand',
    lat: 23.6693,
    lng: 86.1511,
    visitHours: 1,
    localKm: 10,
  },
  {
    id: 'dhanbad',
    name: 'Dhanbad',
    region: 'Jharkhand',
    lat: 23.7957,
    lng: 86.4304,
    visitHours: 1,
    localKm: 10,
  },
  {
    id: 'hazaribagh',
    name: 'Hazaribagh',
    region: 'Jharkhand',
    lat: 23.9925,
    lng: 85.3637,
    visitHours: 3,
    localKm: 20,
  },
  {
    id: 'deoghar',
    name: 'Deoghar',
    region: 'Jharkhand',
    lat: 24.4826,
    lng: 86.6955,
    visitHours: 6,
    localKm: 30,
  },
  {
    id: 'basukinath',
    name: 'Basukinath',
    region: 'Jharkhand',
    lat: 24.3905,
    lng: 87.083,
    visitHours: 3,
    localKm: 0,
  },
  // West Bengal and Sikkim
  {
    id: 'kharagpur',
    name: 'Kharagpur',
    region: 'West Bengal & Sikkim',
    lat: 22.346,
    lng: 87.232,
    visitHours: 0,
    localKm: 0,
  },
  {
    id: 'digha',
    name: 'Digha',
    region: 'West Bengal & Sikkim',
    lat: 21.6266,
    lng: 87.5074,
    visitHours: 8,
    localKm: 30,
  },
  {
    id: 'mandarmani',
    name: 'Mandarmani',
    region: 'West Bengal & Sikkim',
    lat: 21.663,
    lng: 87.699,
    visitHours: 6,
    localKm: 0,
  },
  {
    id: 'kolkata',
    name: 'Kolkata',
    region: 'West Bengal & Sikkim',
    lat: 22.5726,
    lng: 88.3639,
    visitHours: 8,
    localKm: 40,
  },
  {
    id: 'kolkata-airport',
    name: 'Kolkata Airport',
    region: 'West Bengal & Sikkim',
    lat: 22.6547,
    lng: 88.4467,
    visitHours: 0,
    localKm: 0,
  },
  {
    id: 'durgapur',
    name: 'Durgapur',
    region: 'West Bengal & Sikkim',
    lat: 23.5204,
    lng: 87.3119,
    visitHours: 1,
    localKm: 10,
  },
  {
    id: 'siliguri',
    name: 'Siliguri (NJP)',
    region: 'West Bengal & Sikkim',
    lat: 26.7271,
    lng: 88.3953,
    visitHours: 2,
    localKm: 0,
  },
  {
    id: 'darjeeling',
    name: 'Darjeeling',
    region: 'West Bengal & Sikkim',
    lat: 27.041,
    lng: 88.2663,
    visitHours: 16,
    localKm: 60,
  },
  {
    id: 'gangtok',
    name: 'Gangtok',
    region: 'West Bengal & Sikkim',
    lat: 27.3389,
    lng: 88.6065,
    visitHours: 16,
    localKm: 50,
  },
  // Odisha
  {
    id: 'rourkela',
    name: 'Rourkela',
    region: 'Odisha',
    lat: 22.2604,
    lng: 84.8536,
    visitHours: 2,
    localKm: 10,
  },
  {
    id: 'bhubaneswar',
    name: 'Bhubaneswar',
    region: 'Odisha',
    lat: 20.2961,
    lng: 85.8245,
    visitHours: 6,
    localKm: 40,
  },
  {
    id: 'puri',
    name: 'Puri',
    region: 'Odisha',
    lat: 19.8135,
    lng: 85.8312,
    visitHours: 10,
    localKm: 20,
  },
  {
    id: 'konark',
    name: 'Konark',
    region: 'Odisha',
    lat: 19.8876,
    lng: 86.0945,
    visitHours: 4,
    localKm: 0,
  },
  {
    id: 'chilika',
    name: 'Chilika Lake (Satapada)',
    region: 'Odisha',
    lat: 19.665,
    lng: 85.443,
    visitHours: 4,
    localKm: 0,
  },
  // Bihar
  {
    id: 'gaya',
    name: 'Gaya',
    region: 'Bihar',
    lat: 24.7914,
    lng: 85.0002,
    visitHours: 3,
    localKm: 10,
  },
  {
    id: 'bodh-gaya',
    name: 'Bodh Gaya',
    region: 'Bihar',
    lat: 24.6961,
    lng: 84.987,
    visitHours: 8,
    localKm: 30,
  },
  {
    id: 'rajgir',
    name: 'Rajgir',
    region: 'Bihar',
    lat: 25.0262,
    lng: 85.4219,
    visitHours: 5,
    localKm: 20,
  },
  {
    id: 'nalanda',
    name: 'Nalanda',
    region: 'Bihar',
    lat: 25.1357,
    lng: 85.4438,
    visitHours: 3,
    localKm: 0,
  },
  {
    id: 'patna',
    name: 'Patna',
    region: 'Bihar',
    lat: 25.5941,
    lng: 85.1376,
    visitHours: 4,
    localKm: 20,
  },
  // Uttar Pradesh
  {
    id: 'varanasi',
    name: 'Varanasi',
    region: 'Uttar Pradesh',
    lat: 25.3176,
    lng: 82.9739,
    visitHours: 14,
    localKm: 40,
  },
  {
    id: 'prayagraj',
    name: 'Prayagraj',
    region: 'Uttar Pradesh',
    lat: 25.4358,
    lng: 81.8463,
    visitHours: 6,
    localKm: 30,
  },
];

/** Known approximate road distances in km (either direction). */
const ROAD_KM: [string, string, number][] = [
  ['jamshedpur', 'ghatshila', 45],
  ['jamshedpur', 'ranchi', 130],
  ['jamshedpur', 'ranchi-airport', 135],
  ['jamshedpur', 'dassam', 95],
  ['jamshedpur', 'patratu', 170],
  ['jamshedpur', 'netarhat', 290],
  ['jamshedpur', 'bokaro', 150],
  ['jamshedpur', 'dhanbad', 160],
  ['jamshedpur', 'hazaribagh', 220],
  ['jamshedpur', 'deoghar', 330],
  ['jamshedpur', 'basukinath', 370],
  ['jamshedpur', 'kharagpur', 140],
  ['jamshedpur', 'digha', 250],
  ['jamshedpur', 'mandarmani', 270],
  ['jamshedpur', 'kolkata', 280],
  ['jamshedpur', 'kolkata-airport', 300],
  ['jamshedpur', 'durgapur', 230],
  ['jamshedpur', 'siliguri', 650],
  ['jamshedpur', 'rourkela', 190],
  ['jamshedpur', 'bhubaneswar', 440],
  ['jamshedpur', 'puri', 500],
  ['jamshedpur', 'konark', 500],
  ['jamshedpur', 'gaya', 380],
  ['jamshedpur', 'bodh-gaya', 380],
  ['jamshedpur', 'rajgir', 430],
  ['jamshedpur', 'nalanda', 440],
  ['jamshedpur', 'patna', 440],
  ['jamshedpur', 'varanasi', 560],
  ['jamshedpur', 'prayagraj', 685],
  ['ranchi', 'ranchi-airport', 10],
  ['ranchi', 'dassam', 40],
  ['ranchi', 'jonha', 45],
  ['ranchi', 'hundru', 45],
  ['jonha', 'hundru', 25],
  ['ranchi', 'patratu', 40],
  ['ranchi', 'netarhat', 155],
  ['ranchi', 'hazaribagh', 95],
  ['ranchi', 'bokaro', 115],
  ['hazaribagh', 'bodh-gaya', 140],
  ['dhanbad', 'deoghar', 120],
  ['deoghar', 'basukinath', 45],
  ['digha', 'mandarmani', 30],
  ['digha', 'kolkata', 185],
  ['kolkata', 'durgapur', 170],
  ['siliguri', 'darjeeling', 75],
  ['darjeeling', 'gangtok', 100],
  ['gangtok', 'siliguri', 120],
  ['puri', 'konark', 35],
  ['puri', 'bhubaneswar', 65],
  ['konark', 'bhubaneswar', 65],
  ['puri', 'chilika', 50],
  ['gaya', 'bodh-gaya', 15],
  ['bodh-gaya', 'rajgir', 80],
  ['gaya', 'rajgir', 70],
  ['rajgir', 'nalanda', 15],
  ['nalanda', 'patna', 90],
  ['rajgir', 'patna', 105],
  ['gaya', 'patna', 100],
  ['bodh-gaya', 'varanasi', 250],
  ['varanasi', 'prayagraj', 125],
];

/** Straight-line distance × this ≈ road distance, for pairs not in ROAD_KM */
export const ROAD_FACTOR = 1.35;
/** Average driving speed including short breaks (km/h), used to suggest days */
export const AVG_SPEED_KMH = 45;
/** Comfortable travel + sightseeing hours in a day */
export const HOURS_PER_DAY = 11;
/** Shown price range around the estimate (actual km usually lands in here) */
export const RANGE = { low: 0.95, high: 1.1 };

const roadIndex = new Map<string, number>();
for (const [a, b, km] of ROAD_KM) {
  roadIndex.set(`${a}|${b}`, km);
  roadIndex.set(`${b}|${a}`, km);
}

export function knownRoadKm(a: string, b: string): number | undefined {
  return roadIndex.get(`${a}|${b}`);
}

export function getPlace(id: string): Place | undefined {
  return places.find((p) => p.id === id);
}

/** Regions in display order, for grouping the stop picker */
export const regions = [...new Set(places.map((p) => p.region))];
