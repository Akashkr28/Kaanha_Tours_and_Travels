import { prisma } from '../config/db.js';

export async function listCustomers(req, res, next) {
  try {
    const customers = await prisma.customer.findMany({
      include: { _count: { select: { invoices: true, trips: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(customers);
  } catch (err) {
    next(err);
  }
}

export async function getCustomer(req, res, next) {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        invoices: {
          include: { items: true, trip: { include: { vehicle: true } } },
          orderBy: { createdAt: 'desc' },
        },
        trips: {
          include: { vehicle: true, driver: true, invoice: true },
          orderBy: { startDate: 'desc' },
        },
      },
    });
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json(customer);
  } catch (err) {
    next(err);
  }
}

export async function createCustomer(req, res, next) {
  try {
    const { name, aliasName, phone, email, gstin, address1, address2, city, state, pincode } = req.body;
    const customer = await prisma.customer.create({
      data: { name, aliasName, phone, email, gstin, address1, address2, city, state, pincode },
    });
    res.status(201).json(customer);
  } catch (err) {
    next(err);
  }
}

export async function updateCustomer(req, res, next) {
  try {
    const { name, aliasName, phone, email, gstin, address1, address2, city, state, pincode } = req.body;
    const customer = await prisma.customer.update({
      where: { id: Number(req.params.id) },
      data: { name, aliasName, phone, email, gstin, address1, address2, city, state, pincode },
    });
    res.json(customer);
  } catch (err) {
    next(err);
  }
}

export async function deleteCustomer(req, res, next) {
  try {
    await prisma.customer.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
