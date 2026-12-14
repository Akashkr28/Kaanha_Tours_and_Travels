import { isAiEnabled, complete } from './claudeClient.js';

const tripDays = (trip) => {
  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1);
};

const stubSummary = (trip) => {
  const route = trip.route || (
    trip.tripType === 'ROUND_TRIP'
      ? `${trip.pickupLocation} to ${trip.dropLocation} and ${trip.dropLocation} to ${trip.pickupLocation}`
      : `${trip.pickupLocation} to ${trip.dropLocation}`
  );
  const days = tripDays(trip);
  const nights = trip.nightHalts ?? Math.max(0, days - 1);
  return `${route}, ${days}D/${nights}N (${trip.totalKm} km)`;
};

/**
 * Produce a one-line trip description for the invoice header.
 * e.g. "Jaipur to Udaipur via Pushkar, 2D/1N (420 km)"
 */
export async function generateTripSummary(trip) {
  if (!isAiEnabled) {
    return stubSummary(trip);
  }

  const days = tripDays(trip);
  const prompt = [
    'Write a single short line describing this cab/tour trip for an invoice header.',
    'Keep it under 15 words. Do not add quotes or extra commentary.',
    '',
    `Pickup: ${trip.pickupLocation}`,
    `Drop: ${trip.dropLocation}`,
    `Route/via: ${trip.route || 'N/A'}`,
    `Duration: ${days} day(s), ${trip.nightHalts ?? 0} night(s)`,
    `Total distance: ${trip.totalKm} km`,
  ].join('\n');

  try {
    const text = await complete({ prompt, maxTokens: 60 });
    return text || stubSummary(trip);
  } catch (err) {
    console.error('generateTripSummary: falling back to stub', err);
    return stubSummary(trip);
  }
}
