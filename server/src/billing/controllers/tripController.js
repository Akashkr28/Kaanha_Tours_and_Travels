import { prisma } from '../config/db.js';

export async function getTripOptions(req, res, next) {
  try {
    const [customers, drivers, vehicles] = await Promise.all([
      prisma.customer.findMany({ orderBy: { name: 'asc' } }),
      prisma.driver.findMany({ orderBy: { name: 'asc' } }),
      prisma.vehicle.findMany({ orderBy: { name: 'asc' } }),
    ]);
    res.json({ customers, drivers, vehicles });
  } catch (err) {
    next(err);
  }
}

export async function listTrips(req, res, next) {
  try {
    const trips = await prisma.trip.findMany({
      include: { customer: true, driver: true, vehicle: true, invoice: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(trips);
  } catch (err) {
    next(err);
  }
}

export async function getTrip(req, res, next) {
  try {
    const trip = await prisma.trip.findUnique({
      where: { id: Number(req.params.id) },
      include: { customer: true, driver: true, vehicle: true, invoice: true },
    });
    if (!trip) return res.status(404).json({ error: 'Trip not found' });
    res.json(trip);
  } catch (err) {
    next(err);
  }
}

export async function createTrip(req, res, next) {
  try {
    const {
      customerId,
      customerName,
      customerPhone,
      driverId,
      driverName,
      vehicleId,
      pickupLocation,
      dropLocation,
      route,
      tripType,
      startDate,
      endDate,
      totalKm,
      startKm,
      endKm,
      nightHalts,
      waitingHours,
      tollCharges,
      parkingCharges,
      permitCharges,
      notes,
    } = req.body;

    let resolvedCustomerId = customerId ? Number(customerId) : null;
    if (!resolvedCustomerId && customerName) {
      const customer = await prisma.customer.create({
        data: { name: customerName, phone: customerPhone },
      });
      resolvedCustomerId = customer.id;
    }
    if (!resolvedCustomerId) {
      return res.status(400).json({ error: 'customerId or customerName is required' });
    }

    let resolvedDriverId = driverId ? Number(driverId) : null;
    if (!resolvedDriverId && driverName) {
      const driver = await prisma.driver.create({ data: { name: driverName } });
      resolvedDriverId = driver.id;
    }

    if (!vehicleId) {
      return res.status(400).json({ error: 'vehicleId is required' });
    }

    const trip = await prisma.trip.create({
      data: {
        customerId: resolvedCustomerId,
        driverId: resolvedDriverId,
        vehicleId: Number(vehicleId),
        pickupLocation,
        dropLocation,
        route,
        tripType: tripType || 'ONE_WAY',
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        totalKm,
        startKm: startKm ?? 0,
        endKm: endKm ?? 0,
        nightHalts: nightHalts ?? 0,
        waitingHours: waitingHours ?? 0,
        tollCharges: tollCharges ?? 0,
        parkingCharges: parkingCharges ?? 0,
        permitCharges: permitCharges ?? 0,
        notes,
      },
      include: { customer: true, driver: true, vehicle: true },
    });

    res.status(201).json(trip);
  } catch (err) {
    next(err);
  }
}

export async function updateTrip(req, res, next) {
  try {
    const data = { ...req.body };
    delete data.customerName;
    delete data.customerPhone;
    delete data.driverName;

    if (data.customerId !== undefined) data.customerId = Number(data.customerId);
    if (data.vehicleId !== undefined) data.vehicleId = Number(data.vehicleId);
    if (data.driverId !== undefined) data.driverId = data.driverId ? Number(data.driverId) : null;
    if (data.startDate) data.startDate = new Date(data.startDate);
    if (data.endDate) data.endDate = new Date(data.endDate);

    const trip = await prisma.trip.update({
      where: { id: Number(req.params.id) },
      data,
      include: { customer: true, driver: true, vehicle: true },
    });
    res.json(trip);
  } catch (err) {
    next(err);
  }
}

export async function deleteTrip(req, res, next) {
  try {
    await prisma.trip.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
