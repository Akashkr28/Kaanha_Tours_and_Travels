// Car rent charged to a driver who takes one of your cars for his own order.
//
// rentAmount = days × ratePerDay
// tollTotal  = sum of the toll lines (added separately, at actual cost)
// totalDue   = rentAmount + tollTotal − advancePaid

const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

/** Calendar days from start to end, counting both days (same day = 1). */
export function rentDays(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const dayMs = 24 * 60 * 60 * 1000;
  const startDay = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const endDay = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.max(1, Math.round((endDay - startDay) / dayMs) + 1);
}

export function calculateRentBill({ days, ratePerDay, tolls = [], advancePaid = 0 }) {
  const rentAmount = round2(Number(days) * Number(ratePerDay));
  const tollTotal = round2(tolls.reduce((sum, t) => sum + Number(t.amount || 0), 0));
  const advance = round2(Number(advancePaid) || 0);
  return {
    rentAmount,
    tollTotal,
    advancePaid: advance,
    totalDue: round2(rentAmount + tollTotal - advance),
  };
}
