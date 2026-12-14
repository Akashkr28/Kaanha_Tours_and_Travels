// Core billing math for a trip invoice.
//
// subtotal   = sum of all line items (km charge, driver allowance, night
//              halts, waiting time, tolls/parking/permits, extras)
// taxable    = subtotal - discount
// taxAmount  = taxable * (gstPercent / 100)
// totalDue   = taxable + taxAmount - advancePaid

const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

/**
 * @param {object} trip - trip record (totalKm, nightHalts, waitingHours,
 *   tollCharges, parkingCharges, permitCharges, route/pickup/drop info)
 * @param {object} rateCard - perKmRate, driverAllowance, nightHaltFee,
 *   waitingFeePerHr, gstPercent
 * @param {object} [options]
 * @param {Array<{description: string, quantity?: number, rate: number}>} [options.extraItems]
 *   Additional line items (e.g. AI-suggested outstation allowance, permit fee)
 * @param {number} [options.discountPerKm=0] - discount rate per km, applied
 *   against the trip's total km (mirrors how the distance charge is billed)
 * @param {number} [options.additionalDiscount=0] - flat additional discount
 *   amount, added on top of the per-km discount
 * @param {number} [options.advancePaid=0]
 */
export function calculateInvoice(trip, rateCard, options = {}) {
  const { extraItems = [], discountPerKm = 0, additionalDiscount = 0, advancePaid = 0, nightHaltRate } = options;

  const lineItems = [];

  const totalKm = Number(trip.totalKm);
  const perKmRate = Number(rateCard.perKmRate);
  const startKm = Number(trip.startKm || 0);
  const endKm = Number(trip.endKm || 0);
  const kmRange = endKm > 0 ? `${startKm} km to ${endKm} km, ` : '';
  lineItems.push({
    description: `Distance charge (${kmRange}${totalKm} km x Rs.${perKmRate}/km)`,
    quantity: totalKm,
    rate: perKmRate,
    amount: round2(totalKm * perKmRate),
  });

  const driverAllowance = Number(rateCard.driverAllowance);
  if (driverAllowance > 0) {
    const tripDays = trip.startDate && trip.endDate
      ? Math.max(1, Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24)) + 1)
      : 1;
    lineItems.push({
      description: tripDays > 1 ? `Vehicle Charge (${tripDays} days)` : 'Vehicle Charge',
      quantity: tripDays,
      rate: driverAllowance,
      amount: round2(tripDays * driverAllowance),
    });
  }

  const nightHalts = Number(trip.nightHalts || 0);
  const nightHaltFee = nightHaltRate !== undefined && nightHaltRate !== null && nightHaltRate !== ''
    ? Number(nightHaltRate)
    : Number(rateCard.nightHaltFee);
  if (nightHalts > 0) {
    lineItems.push({
      description: `Night halt charges (${nightHalts} night(s))`,
      quantity: nightHalts,
      rate: nightHaltFee,
      amount: round2(nightHalts * nightHaltFee),
    });
  }

  const waitingHours = Number(trip.waitingHours || 0);
  const waitingFeePerHr = Number(rateCard.waitingFeePerHr);
  if (waitingHours > 0) {
    lineItems.push({
      description: `Waiting charges (${waitingHours} hr beyond free limit)`,
      quantity: waitingHours,
      rate: waitingFeePerHr,
      amount: round2(waitingHours * waitingFeePerHr),
    });
  }

  const tollCharges = Number(trip.tollCharges || 0);
  if (tollCharges > 0) {
    lineItems.push({ description: 'Toll charges', quantity: 1, rate: tollCharges, amount: round2(tollCharges) });
  }

  const parkingCharges = Number(trip.parkingCharges || 0);
  if (parkingCharges > 0) {
    lineItems.push({ description: 'Parking charges', quantity: 1, rate: parkingCharges, amount: round2(parkingCharges) });
  }

  const permitCharges = Number(trip.permitCharges || 0);
  if (permitCharges > 0) {
    lineItems.push({ description: 'Permit charges', quantity: 1, rate: permitCharges, amount: round2(permitCharges) });
  }

  for (const extra of extraItems) {
    const quantity = extra.quantity ?? 1;
    const rate = Number(extra.rate);
    lineItems.push({
      description: extra.description,
      quantity,
      rate,
      amount: round2(quantity * rate),
    });
  }

  const subtotal = round2(lineItems.reduce((sum, item) => sum + item.amount, 0));
  const discount = round2(Number(discountPerKm) * totalKm + Number(additionalDiscount));
  const taxable = round2(subtotal - discount);
  const gstPercent = Number(rateCard.gstPercent);
  const taxAmount = round2(taxable * (gstPercent / 100));
  const totalDue = round2(taxable + taxAmount - Number(advancePaid));

  return {
    lineItems,
    subtotal,
    discountPerKm: round2(discountPerKm),
    additionalDiscount: round2(additionalDiscount),
    discount,
    gstPercent,
    taxAmount,
    advancePaid: round2(advancePaid),
    totalDue,
  };
}
