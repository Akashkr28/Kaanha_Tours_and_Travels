import { isAiEnabled, complete } from './claudeClient.js';

const tripDays = (trip) => {
  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1);
};

const stubSuggestions = (trip) => {
  const suggestions = [];
  const days = tripDays(trip);
  const isOutstation = trip.pickupLocation?.toLowerCase() !== trip.dropLocation?.toLowerCase();

  if (days > 1 && Number(trip.permitCharges || 0) === 0) {
    suggestions.push({
      description: 'Outstation permit charges',
      reason: 'Multi-day trips often cross state/district lines and require a road permit fee.',
    });
  }

  if (isOutstation && Number(trip.nightHalts || 0) === 0 && days > 1) {
    suggestions.push({
      description: 'Night halt charges',
      reason: `Trip spans ${days} days but no night halt is recorded - confirm whether the driver stayed overnight.`,
    });
  }

  if (Number(trip.waitingHours || 0) === 0) {
    suggestions.push({
      description: 'Waiting charges',
      reason: 'No waiting time was logged - check whether the customer had stops/sightseeing beyond the free limit.',
    });
  }

  if (isOutstation && Number(trip.tollCharges || 0) === 0) {
    suggestions.push({
      description: 'Toll charges',
      reason: 'Outstation routes commonly involve toll roads - confirm none were incurred.',
    });
  }

  return suggestions;
};

/**
 * Suggest extra invoice line items the staff member may have forgotten,
 * based on the trip details. Returns suggestions only - nothing is
 * automatically added to the invoice.
 */
export async function suggestExtraCharges(trip) {
  if (!isAiEnabled) {
    return stubSuggestions(trip);
  }

  const prompt = [
    'You are helping a cab/tour operator avoid under-billing a trip.',
    'Given the trip details below, suggest any extra charges that are commonly',
    'missed (e.g. outstation allowance, permit fees, night halt, waiting charges, toll/parking).',
    'Only suggest items that plausibly apply and are not already covered by the given charges.',
    'Respond with ONLY valid JSON: an array of {"description": string, "reason": string}.',
    'If nothing seems missing, respond with [].',
    '',
    `Trip: ${JSON.stringify(trip)}`,
  ].join('\n');

  try {
    const text = await complete({ prompt, maxTokens: 400 });
    return JSON.parse(text);
  } catch (err) {
    console.error('suggestExtraCharges: falling back to stub', err);
    return stubSuggestions(trip);
  }
}
