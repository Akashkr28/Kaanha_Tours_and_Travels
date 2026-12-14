/**
 * Fare estimate, using the same formula as the billing software's invoices
 * (server/src/billing/services/billing/calculateInvoice.js):
 *   km × rate per km + days × daily vehicle charge + night halts × fee, then GST.
 * Tolls, parking and permits are actuals and not included.
 */

export interface VehicleFare {
  id: number;
  name: string;
  type: string;
  perKmRate: number;
  dailyCharge: number;
  nightHaltFee: number;
  gstPercent: number;
}

export type Journey = 'one-way' | 'round-trip';

export interface FareInput {
  /** One-way distance in km */
  distanceKm: number;
  journey: Journey;
  days: number;
  fare: VehicleFare;
  rules: { oneWayBillsReturn: boolean; minKmPerDay: number };
  /** Overnight stays to charge night halts for (default: days − 1 on round trips, else 0) */
  nights?: number;
}

export interface FareLine {
  label: string;
  amount: number;
}

export interface FareEstimate {
  km: number;
  days: number;
  nights: number;
  lines: FareLine[];
  subtotal: number;
  gstPercent: number;
  gst: number;
  total: number;
}

const n = (v: number) => v.toLocaleString('en-IN');
const round2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;

export function estimateFare({
  distanceKm,
  journey,
  days,
  fare,
  rules,
  nights: nightsOverride,
}: FareInput): FareEstimate {
  const legs = journey === 'round-trip' || rules.oneWayBillsReturn ? 2 : 1;
  const billDays = Math.max(1, Math.round(days));
  let km = Math.max(0, distanceKm) * legs;
  if (rules.minKmPerDay > 0) km = Math.max(km, rules.minKmPerDay * billDays);
  km = Math.round(km);

  const lines: FareLine[] = [
    {
      label: `Distance: ${n(km)} km × ₹${n(fare.perKmRate)}/km`,
      amount: round2(km * fare.perKmRate),
    },
  ];
  if (fare.dailyCharge > 0) {
    lines.push({
      label: `Vehicle charge: ${billDays} ${billDays === 1 ? 'day' : 'days'} × ₹${n(fare.dailyCharge)}`,
      amount: round2(billDays * fare.dailyCharge),
    });
  }
  // Overnight stays only happen on multi-day round trips
  const nights = Math.max(0, nightsOverride ?? (journey === 'round-trip' ? billDays - 1 : 0));
  if (nights > 0 && fare.nightHaltFee > 0) {
    lines.push({
      label: `Night halt: ${nights} ${nights === 1 ? 'night' : 'nights'} × ₹${n(fare.nightHaltFee)}`,
      amount: round2(nights * fare.nightHaltFee),
    });
  }

  const subtotal = round2(lines.reduce((sum, l) => sum + l.amount, 0));
  const gst = round2(subtotal * (fare.gstPercent / 100));
  return {
    km,
    days: billDays,
    nights,
    lines,
    subtotal,
    gstPercent: fare.gstPercent,
    gst,
    total: round2(subtotal + gst),
  };
}

/**
 * Lowest live rate per km among billing vehicles whose name contains any of `words`
 * (used by the Services page vehicle table). Null when none has a rate card.
 */
export function matchRate(fares: VehicleFare[], words: string[]): number | null {
  const needles = words.map((w) => w.toLowerCase());
  const rates = fares
    .filter((f) => needles.some((w) => f.name.toLowerCase().includes(w)))
    .map((f) => f.perKmRate);
  return rates.length ? Math.min(...rates) : null;
}
