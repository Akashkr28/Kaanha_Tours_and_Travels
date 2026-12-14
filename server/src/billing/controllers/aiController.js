import { prisma } from '../config/db.js';
import { generateTripSummary } from '../services/ai/tripSummary.js';
import { checkAnomalies } from '../services/ai/anomalyCheck.js';
import { suggestExtraCharges } from '../services/ai/extraChargeSuggester.js';

async function getHistoricalStats(trip) {
  if (!trip.vehicleId) return {};

  const trips = await prisma.trip.findMany({
    where: { vehicleId: Number(trip.vehicleId) },
    take: 50,
    orderBy: { createdAt: 'desc' },
  });
  if (trips.length === 0) return {};

  const avgKm = trips.reduce((sum, t) => sum + Number(t.totalKm), 0) / trips.length;
  const avgTotalCharges =
    trips.reduce(
      (sum, t) =>
        sum +
        Number(t.tollCharges) +
        Number(t.parkingCharges) +
        Number(t.permitCharges) +
        Number(t.waitingHours),
      0
    ) / trips.length;

  return {
    avgKm: Math.round(avgKm),
    avgTotalCharges: Math.round(avgTotalCharges),
    sampleSize: trips.length,
  };
}

export async function tripSummary(req, res, next) {
  try {
    const summary = await generateTripSummary(req.body);
    res.json({ summary });
  } catch (err) {
    next(err);
  }
}

export async function anomalyCheck(req, res, next) {
  try {
    const trip = req.body;
    const historicalStats = await getHistoricalStats(trip);
    const result = await checkAnomalies(trip, historicalStats);
    res.json({ ...result, historicalStats });
  } catch (err) {
    next(err);
  }
}

export async function extraCharges(req, res, next) {
  try {
    const suggestions = await suggestExtraCharges(req.body);
    res.json({ suggestions });
  } catch (err) {
    next(err);
  }
}
