import { prisma } from '../config/db.js';

export const CATEGORIES = ['DRIVER_FEE', 'PETROL', 'MAINTENANCE', 'TOLL', 'PERMIT', 'OTHER'];

export async function listExpenses(req, res, next) {
  try {
    const { tripId, category, year, month } = req.query;
    const where = {};
    if (tripId) where.tripId = Number(tripId);
    if (category) where.category = category;
    if (year) {
      const y = Number(year);
      const m = month !== undefined ? Number(month) : null;
      where.date = m !== null
        ? { gte: new Date(y, m, 1), lte: new Date(y, m + 1, 0, 23, 59, 59, 999) }
        : { gte: new Date(y, 0, 1), lte: new Date(y, 11, 31, 23, 59, 59, 999) };
    }
    const expenses = await prisma.expense.findMany({
      where,
      include: { trip: { select: { id: true, pickupLocation: true, dropLocation: true, startDate: true } } },
      orderBy: { date: 'desc' },
    });
    res.json(expenses);
  } catch (err) {
    next(err);
  }
}

export async function createExpense(req, res, next) {
  try {
    const { date, category, description, amount, tripId } = req.body;
    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ error: `Invalid category. Must be one of: ${CATEGORIES.join(', ')}` });
    }
    const expense = await prisma.expense.create({
      data: {
        date: new Date(date),
        category,
        description,
        amount: Number(amount),
        tripId: tripId ? Number(tripId) : null,
      },
      include: { trip: { select: { id: true, pickupLocation: true, dropLocation: true, startDate: true } } },
    });
    res.status(201).json(expense);
  } catch (err) {
    next(err);
  }
}

export async function updateExpense(req, res, next) {
  try {
    const { date, category, description, amount, tripId } = req.body;
    if (category && !CATEGORIES.includes(category)) {
      return res.status(400).json({ error: `Invalid category.` });
    }
    const expense = await prisma.expense.update({
      where: { id: Number(req.params.id) },
      data: {
        ...(date && { date: new Date(date) }),
        ...(category && { category }),
        ...(description !== undefined && { description }),
        ...(amount !== undefined && { amount: Number(amount) }),
        tripId: tripId ? Number(tripId) : null,
      },
      include: { trip: { select: { id: true, pickupLocation: true, dropLocation: true, startDate: true } } },
    });
    res.json(expense);
  } catch (err) {
    next(err);
  }
}

export async function deleteExpense(req, res, next) {
  try {
    await prisma.expense.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
