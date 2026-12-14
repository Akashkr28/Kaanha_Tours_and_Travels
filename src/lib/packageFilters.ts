import type { TourPackage, TripType } from '../data/types';
import { tripTypes } from '../data/packages';

export type DurationKey = 'any' | 'short' | 'medium' | 'long';
export type SortKey = 'recommended' | 'price-asc' | 'price-desc' | 'days-asc' | 'days-desc';

export const durationOptions: { value: DurationKey; label: string }[] = [
  { value: 'any', label: 'Any length' },
  { value: 'short', label: 'Up to 3 days' },
  { value: 'medium', label: '4 to 6 days' },
  { value: 'long', label: '7 days or more' },
];

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'days-asc', label: 'Duration: shortest first' },
  { value: 'days-desc', label: 'Duration: longest first' },
];

export const PAGE_SIZE = 6;
export const BUDGET_STEP = 1000;

export interface PackageFilters {
  types: TripType[];
  duration: DurationKey;
  /** Max budget per car, or null for no limit */
  budget: number | null;
  sort: SortKey;
  page: number;
  /** Free-text destination from the home search bar */
  q: string;
}

const isTripType = (v: string): v is TripType => (tripTypes as string[]).includes(v);

export function parseFilters(params: URLSearchParams): PackageFilters {
  const types = (params.get('type') ?? '').split(',').filter(isTripType);
  const durationRaw = params.get('duration');
  const duration = durationOptions.some((d) => d.value === durationRaw)
    ? (durationRaw as DurationKey)
    : 'any';
  const budgetNum = Number(params.get('budget'));
  const budget = Number.isFinite(budgetNum) && budgetNum > 0 ? budgetNum : null;
  const sortRaw = params.get('sort');
  const sort = sortOptions.some((s) => s.value === sortRaw) ? (sortRaw as SortKey) : 'recommended';
  const pageNum = Number.parseInt(params.get('page') ?? '1', 10);
  const page = Number.isFinite(pageNum) && pageNum > 0 ? pageNum : 1;
  const q = (params.get('to') ?? '').trim();
  return { types, duration, budget, sort, page, q };
}

function matchesDuration(p: TourPackage, d: DurationKey): boolean {
  switch (d) {
    case 'short':
      return p.days <= 3;
    case 'medium':
      return p.days >= 4 && p.days <= 6;
    case 'long':
      return p.days >= 7;
    default:
      return true;
  }
}

function normalise(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ');
}

function matchesQuery(p: TourPackage, q: string): boolean {
  if (!q) return true;
  const haystack = normalise(`${p.name} ${p.route} ${p.startPoint} ${p.type.join(' ')}`);
  return normalise(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

/** Packages without a confirmed price (priceFrom = null) are never hidden by the budget filter. */
function matchesBudget(p: TourPackage, budget: number | null): boolean {
  if (budget === null || p.priceFrom === null) return true;
  return p.priceFrom <= budget;
}

function comparePrice(a: TourPackage, b: TourPackage, dir: 1 | -1): number {
  // Unpriced packages always go last
  if (a.priceFrom === null && b.priceFrom === null) return 0;
  if (a.priceFrom === null) return 1;
  if (b.priceFrom === null) return -1;
  return (a.priceFrom - b.priceFrom) * dir;
}

export function applyFilters(all: TourPackage[], f: PackageFilters): TourPackage[] {
  const filtered = all.filter(
    (p) =>
      (f.types.length === 0 || f.types.some((t) => p.type.includes(t))) &&
      matchesDuration(p, f.duration) &&
      matchesBudget(p, f.budget) &&
      matchesQuery(p, f.q),
  );
  const sorted = [...filtered];
  switch (f.sort) {
    case 'price-asc':
      sorted.sort((a, b) => comparePrice(a, b, 1));
      break;
    case 'price-desc':
      sorted.sort((a, b) => comparePrice(a, b, -1));
      break;
    case 'days-asc':
      sorted.sort((a, b) => a.days - b.days);
      break;
    case 'days-desc':
      sorted.sort((a, b) => b.days - a.days);
      break;
  }
  return sorted;
}

/** Slider bounds derived from the data, with a sensible fallback while prices are placeholders. */
export function budgetBounds(all: TourPackage[]): { min: number; max: number; hasPrices: boolean } {
  const prices = all.map((p) => p.priceFrom).filter((v): v is number => v !== null);
  if (prices.length === 0) return { min: 5000, max: 100000, hasPrices: false };
  const round = (v: number, fn: (x: number) => number) => fn(v / BUDGET_STEP) * BUDGET_STEP;
  return {
    min: round(Math.min(...prices), Math.floor),
    max: round(Math.max(...prices), Math.ceil),
    hasPrices: true,
  };
}
