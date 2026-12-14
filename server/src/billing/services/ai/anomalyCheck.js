import { isAiEnabled, complete } from './claudeClient.js';

// Anything this far above the historical average gets flagged.
const ANOMALY_THRESHOLD = 1.3;

const pctAbove = (value, avg) => Math.round((value / avg - 1) * 100);

const stubAnomalyCheck = (trip, historicalStats = {}) => {
  const flags = [];
  const { avgKm, avgTotalCharges } = historicalStats;

  const totalKm = Number(trip.totalKm);
  if (avgKm && totalKm > avgKm * ANOMALY_THRESHOLD) {
    flags.push({
      field: 'totalKm',
      message: `Total distance (${totalKm} km) is ${pctAbove(totalKm, avgKm)}% above the average (${avgKm} km) for similar trips.`,
    });
  }

  const otherCharges = ['tollCharges', 'parkingCharges', 'permitCharges', 'waitingHours']
    .reduce((sum, key) => sum + Number(trip[key] || 0), 0);
  if (avgTotalCharges && otherCharges > avgTotalCharges * ANOMALY_THRESHOLD) {
    flags.push({
      field: 'extraCharges',
      message: `Extra charges (tolls/parking/permit/waiting = ${otherCharges}) are ${pctAbove(otherCharges, avgTotalCharges)}% above the average (${avgTotalCharges}) for similar trips.`,
    });
  }

  return { hasAnomalies: flags.length > 0, flags };
};

/**
 * Compare a trip's KM/charges against historical averages and flag outliers.
 * @param {object} trip
 * @param {object} historicalStats - e.g. { avgKm, avgTotalCharges, sampleSize }
 */
export async function checkAnomalies(trip, historicalStats = {}) {
  if (!isAiEnabled) {
    return stubAnomalyCheck(trip, historicalStats);
  }

  const prompt = [
    'You are reviewing a cab/tour trip for unusually high charges before invoicing.',
    'Compare the current trip against the historical averages for similar trips.',
    'Respond with ONLY valid JSON in this shape:',
    '{"hasAnomalies": boolean, "flags": [{"field": string, "message": string}]}',
    '',
    `Current trip: ${JSON.stringify(trip)}`,
    `Historical averages: ${JSON.stringify(historicalStats)}`,
  ].join('\n');

  try {
    const text = await complete({ prompt, maxTokens: 400 });
    return JSON.parse(text);
  } catch (err) {
    console.error('checkAnomalies: falling back to stub', err);
    return stubAnomalyCheck(trip, historicalStats);
  }
}
