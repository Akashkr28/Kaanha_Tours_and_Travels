import type { Vehicle } from './types';

/**
 * Vehicles shown in the Services page table.
 * Rates are live from the billing Rate Cards (/admin → Rate Cards): each row shows the rate of
 * any billing vehicle whose name contains one of its `billingMatch` words (case doesn't
 * matter). Rows without a matching rate card show "On request".
 */
export const fleet: Vehicle[] = [
  {
    name: 'Hatchback (Swift / similar)',
    seats: '4',
    bestFor: 'City runs and airport transfers',
    billingMatch: ['swift', 'wagon', 'alto', 'celerio', 'i10', 'hatchback'],
  },
  {
    name: 'Sedan (Dzire / Etios)',
    seats: '4',
    bestFor: 'Outstation trips for small families',
    billingMatch: ['dzire', 'etios', 'amaze', 'aura'],
  },
  {
    name: 'SUV (Ertiga)',
    seats: '6',
    bestFor: 'Families with luggage',
    billingMatch: ['ertiga'],
  },
  {
    name: 'SUV (Innova Crysta)',
    seats: '7',
    bestFor: 'Long trips and hill roads',
    billingMatch: ['innova'],
  },
  {
    name: 'Tempo Traveller',
    seats: '12 – 17',
    bestFor: 'Group tours and pilgrimages',
    billingMatch: ['tempo', 'traveller'],
  },
  {
    name: 'Mini bus',
    seats: '20 – 26',
    bestFor: 'Weddings, schools and large groups',
    billingMatch: ['mini bus', 'minibus', 'bus'],
  },
];
