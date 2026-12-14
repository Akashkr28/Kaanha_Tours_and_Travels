/**
 * Fare rules for the trip planner. Rates come live from the billing Rate Cards
 * (/admin → Rate Cards); places and road distances are in src/data/places.ts.
 */

export const fareRules = {
  /** Where every listed distance is measured from */
  origin: 'Jamshedpur',
  /**
   * One-way trips: also charge the car's empty return km? Set true if your invoices bill
   * both ways for one-way outstation drops. (false = matches billing as it is today)
   */
  oneWayBillsReturn: false,
  /** Minimum billable km per day, if you use one (0 = none) */
  minKmPerDay: 0,
  /** Shown under every estimate */
  extrasNote: 'Tolls, parking and state permits are extra, at actual cost.',
};
