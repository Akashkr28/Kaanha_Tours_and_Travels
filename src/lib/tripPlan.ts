import {
  AVG_SPEED_KMH,
  getPlace,
  HOURS_PER_DAY,
  knownRoadKm,
  ORIGIN_ID,
  RANGE,
  ROAD_FACTOR,
  type Place,
} from '../data/places';
import { estimateFare, type FareEstimate, type VehicleFare } from './fare';
import { fareRules } from '../data/fares';

export interface TripLeg {
  from: Place;
  to: Place;
  km: number;
  /** true when worked out from the map (straight line × road factor), not a known road distance */
  approx: boolean;
}

export interface TripPlan {
  legs: TripLeg[];
  /** Legs + local sightseeing driving */
  totalKm: number;
  driveHours: number;
  visitHours: number;
  suggestedDays: number;
}

function haversineKm(a: Place, b: Place): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function legDistance(from: Place, to: Place): { km: number; approx: boolean } {
  if (from.id === to.id) return { km: 0, approx: false };
  const known = knownRoadKm(from.id, to.id);
  if (known !== undefined) return { km: known, approx: false };
  return { km: Math.round((haversineKm(from, to) * ROAD_FACTOR) / 5) * 5, approx: true };
}

/** Route from Jamshedpur through the stops, optionally back to Jamshedpur. */
export function planTrip(stopIds: string[], returnHome: boolean): TripPlan | null {
  const origin = getPlace(ORIGIN_ID);
  const stops = stopIds.map(getPlace).filter((p): p is Place => !!p);
  if (!origin || stops.length === 0) return null;

  const path = [origin, ...stops, ...(returnHome ? [origin] : [])];
  const legs: TripLeg[] = [];
  for (let i = 1; i < path.length; i++) {
    const from = path[i - 1]!;
    const to = path[i]!;
    const d = legDistance(from, to);
    if (d.km > 0) legs.push({ from, to, ...d });
  }

  const legKm = legs.reduce((s, l) => s + l.km, 0);
  // Count sightseeing (time and local km) once per place, even if the route passes it twice
  const visited = [...new Map(stops.map((p) => [p.id, p])).values()];
  const localKm = visited.reduce((s, p) => s + p.localKm, 0);
  const visitHours = visited.reduce((s, p) => s + p.visitHours, 0);
  const totalKm = legKm + localKm;
  const driveHours = totalKm / AVG_SPEED_KMH;

  return {
    legs,
    totalKm,
    driveHours,
    visitHours,
    suggestedDays: Math.max(1, Math.ceil((driveHours + visitHours) / HOURS_PER_DAY)),
  };
}

export interface TripQuote {
  estimate: FareEstimate;
  low: number;
  high: number;
}

const roundTo100 = (v: number, dir: 'down' | 'up') =>
  (dir === 'down' ? Math.floor(v / 100) : Math.ceil(v / 100)) * 100;

/** Price for the plan, plus a range because the odometer km will differ a little. */
export function quoteTrip(plan: TripPlan, days: number, fare: VehicleFare): TripQuote {
  // The route already includes any return leg, so only the per-day minimum applies here
  const rules = { oneWayBillsReturn: false, minKmPerDay: fareRules.minKmPerDay };
  const at = (km: number) =>
    estimateFare({ distanceKm: km, journey: 'one-way', days, fare, rules, nights: days - 1 });
  return {
    estimate: at(plan.totalKm),
    low: roundTo100(at(plan.totalKm * RANGE.low).total, 'down'),
    high: roundTo100(at(plan.totalKm * RANGE.high).total, 'up'),
  };
}
