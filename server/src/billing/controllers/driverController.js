import { prisma } from '../config/db.js';

export async function listDrivers(req, res, next) {
  try {
    const drivers = await prisma.driver.findMany({
      include: { _count: { select: { trips: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(drivers);
  } catch (err) {
    next(err);
  }
}

export async function getDriver(req, res, next) {
  try {
    const driver = await prisma.driver.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        trips: {
          include: { customer: true, vehicle: true, invoice: true },
          orderBy: { startDate: 'desc' },
          take: 20,
        },
      },
    });
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    res.json(driver);
  } catch (err) {
    next(err);
  }
}

export async function createDriver(req, res, next) {
  try {
    const { name, phone, licenseNo } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const driver = await prisma.driver.create({ data: { name, phone, licenseNo } });
    res.status(201).json(driver);
  } catch (err) {
    next(err);
  }
}

export async function updateDriver(req, res, next) {
  try {
    const { name, phone, licenseNo } = req.body;
    const driver = await prisma.driver.update({
      where: { id: Number(req.params.id) },
      data: { name, phone, licenseNo },
    });
    res.json(driver);
  } catch (err) {
    next(err);
  }
}

export async function deleteDriver(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [trips, rentBills] = await Promise.all([
      prisma.trip.count({ where: { driverId: id } }),
      prisma.driverRentBill.count({ where: { driverId: id } }),
    ]);
    if (trips || rentBills) {
      return res.status(409).json({
        error: `This driver has ${trips} trip(s) and ${rentBills} car rent bill(s), so they can't be deleted.`,
      });
    }
    await prisma.driver.delete({ where: { id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
