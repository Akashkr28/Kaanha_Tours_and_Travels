import { prisma } from '../config/db.js';

export async function listVehicles(req, res, next) {
  try {
    const vehicles = await prisma.vehicle.findMany({ orderBy: { name: 'asc' } });
    res.json(vehicles);
  } catch (err) {
    next(err);
  }
}

export async function createVehicle(req, res, next) {
  try {
    const { name, type, registration, ownershipType = 'OWN', rentalCostPerKm = 0, rentalCostPerDay = 0 } = req.body;
    const vehicle = await prisma.vehicle.create({
      data: {
        name, type,
        registration: registration?.trim() ? registration.trim() : null,
        ownershipType,
        rentalCostPerKm: Number(rentalCostPerKm),
        rentalCostPerDay: Number(rentalCostPerDay),
      },
    });
    res.status(201).json(vehicle);
  } catch (err) {
    next(err);
  }
}

export async function updateVehicle(req, res, next) {
  try {
    const { name, type, registration, ownershipType, rentalCostPerKm, rentalCostPerDay } = req.body;
    const vehicle = await prisma.vehicle.update({
      where: { id: Number(req.params.id) },
      data: {
        name, type,
        registration: registration?.trim() ? registration.trim() : null,
        ...(ownershipType !== undefined && { ownershipType }),
        ...(rentalCostPerKm !== undefined && { rentalCostPerKm: Number(rentalCostPerKm) }),
        ...(rentalCostPerDay !== undefined && { rentalCostPerDay: Number(rentalCostPerDay) }),
      },
    });
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
}

export async function listRateCards(req, res, next) {
  try {
    const { vehicleId } = req.query;
    const rateCards = await prisma.rateCard.findMany({
      where: vehicleId ? { vehicleId: Number(vehicleId) } : undefined,
      include: { vehicle: true },
      orderBy: [{ vehicleId: 'asc' }, { effectiveFrom: 'desc' }],
    });
    res.json(rateCards);
  } catch (err) {
    next(err);
  }
}

export async function createRateCard(req, res, next) {
  try {
    const {
      vehicleId,
      perKmRate,
      driverAllowance,
      nightHaltFee,
      waitingFeePerHr,
      gstPercent,
      effectiveFrom,
    } = req.body;

    const rateCard = await prisma.rateCard.create({
      data: {
        vehicleId: Number(vehicleId),
        perKmRate,
        driverAllowance,
        nightHaltFee,
        waitingFeePerHr,
        gstPercent,
        effectiveFrom: effectiveFrom ? new Date(effectiveFrom) : new Date(),
      },
      include: { vehicle: true },
    });
    res.status(201).json(rateCard);
  } catch (err) {
    next(err);
  }
}

export async function updateRateCard(req, res, next) {
  try {
    const data = { ...req.body };
    if (data.vehicleId !== undefined) data.vehicleId = Number(data.vehicleId);
    if (data.effectiveFrom) data.effectiveFrom = new Date(data.effectiveFrom);

    const rateCard = await prisma.rateCard.update({
      where: { id: Number(req.params.id) },
      data,
      include: { vehicle: true },
    });
    res.json(rateCard);
  } catch (err) {
    next(err);
  }
}

export async function deleteRateCard(req, res, next) {
  try {
    await prisma.rateCard.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
