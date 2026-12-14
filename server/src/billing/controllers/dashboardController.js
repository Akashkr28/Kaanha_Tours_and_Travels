import { prisma } from '../config/db.js';

function startOfMonth(year, month) {
  return new Date(year, month, 1);
}
function endOfMonth(year, month) {
  return new Date(year, month + 1, 0, 23, 59, 59, 999);
}

function tripRentalCost(trip) {
  const v = trip?.vehicle;
  if (!v || v.ownershipType !== 'RENTED') return 0;
  if (v.rentalCostPerKm > 0) return v.rentalCostPerKm * (trip.totalKm || 0);
  if (v.rentalCostPerDay > 0) {
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);
    return v.rentalCostPerDay * days;
  }
  return 0;
}

export async function getSummary(req, res, next) {
  try {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const monthStart = startOfMonth(year, month);
    const monthEnd = endOfMonth(year, month);
    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31, 23, 59, 59, 999);

    const [monthInvoices, yearInvoices, allPendingInvoices, monthExpenses, yearExpenses] = await Promise.all([
      prisma.invoice.findMany({
        where: { issuedAt: { gte: monthStart, lte: monthEnd }, status: { in: ['FINAL', 'SENT', 'PAID'] } },
        include: { trip: { include: { vehicle: true } } },
      }),
      prisma.invoice.findMany({
        where: { issuedAt: { gte: yearStart, lte: yearEnd }, status: { in: ['FINAL', 'SENT', 'PAID'] } },
        include: { trip: { include: { vehicle: true } }, customer: true },
      }),
      prisma.invoice.findMany({
        where: { paymentStatus: 'PENDING', status: { in: ['FINAL', 'SENT', 'PAID'] } },
        include: { customer: true },
        orderBy: { issuedAt: 'asc' },
      }),
      prisma.expense.findMany({ where: { date: { gte: monthStart, lte: monthEnd } } }),
      prisma.expense.findMany({ where: { date: { gte: yearStart, lte: yearEnd } } }),
    ]);

    const sumRevenue = (list) => list.reduce((s, inv) => s + (inv.totalDue || 0), 0);
    const sumRentalCost = (list) => list.reduce((s, inv) => s + tripRentalCost(inv.trip), 0);
    const sumExpenses = (list) => list.reduce((s, exp) => s + (exp.amount || 0), 0);

    const monthRevenue = sumRevenue(monthInvoices);
    const monthCost = sumRentalCost(monthInvoices) + sumExpenses(monthExpenses);
    const yearRevenue = sumRevenue(yearInvoices);
    const yearCost = sumRentalCost(yearInvoices) + sumExpenses(yearExpenses);

    const pendingAmount = allPendingInvoices.reduce((s, inv) => s + (inv.totalDue || 0), 0);

    // Monthly breakdown for chart
    const monthlyData = [];
    for (let m = 0; m < 12; m++) {
      const mInvoices = yearInvoices.filter((inv) => new Date(inv.issuedAt).getMonth() === m);
      const mExpenses = yearExpenses.filter((exp) => new Date(exp.date).getMonth() === m);
      const revenue = sumRevenue(mInvoices);
      const cost = sumRentalCost(mInvoices) + sumExpenses(mExpenses);
      monthlyData.push({ month: m, revenue, cost, profit: revenue - cost });
    }

    const todayMs = Date.now();
    const pendingList = allPendingInvoices.map((inv) => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      customerName: inv.customer?.name || '-',
      totalDue: inv.totalDue,
      issuedAt: inv.issuedAt,
      daysPending: Math.floor((todayMs - new Date(inv.issuedAt).getTime()) / (1000 * 60 * 60 * 24)),
    }));

    res.json({
      thisMonth: { revenue: monthRevenue, cost: monthCost, profit: monthRevenue - monthCost },
      thisYear: { revenue: yearRevenue, cost: yearCost, profit: yearRevenue - yearCost },
      pendingAmount,
      pendingCount: allPendingInvoices.length,
      monthlyData,
      pendingList,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPnl(req, res, next) {
  try {
    const year = Number(req.query.year) || new Date().getFullYear();
    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31, 23, 59, 59, 999);

    const [invoices, expenses] = await Promise.all([
      prisma.invoice.findMany({
        where: { issuedAt: { gte: yearStart, lte: yearEnd }, status: { in: ['FINAL', 'SENT', 'PAID'] } },
        include: { trip: { include: { vehicle: true } }, customer: true },
        orderBy: { issuedAt: 'asc' },
      }),
      prisma.expense.findMany({
        where: { date: { gte: yearStart, lte: yearEnd } },
        orderBy: { date: 'asc' },
      }),
    ]);

    const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    const rows = MONTHS.map((label, m) => {
      const mInvoices = invoices.filter((inv) => new Date(inv.issuedAt).getMonth() === m);
      const mExpenses = expenses.filter((exp) => new Date(exp.date).getMonth() === m);
      const revenue = mInvoices.reduce((s, inv) => s + (inv.totalDue || 0), 0);
      const rentalCost = mInvoices.reduce((s, inv) => s + tripRentalCost(inv.trip), 0);
      const expenseCost = mExpenses.reduce((s, exp) => s + (exp.amount || 0), 0);
      const cost = rentalCost + expenseCost;
      const received = mInvoices
        .filter((inv) => inv.paymentStatus === 'RECEIVED')
        .reduce((s, inv) => s + (inv.amountReceived || inv.totalDue || 0), 0);
      return {
        month: label,
        invoiceCount: mInvoices.length,
        revenue,
        rentalCost,
        expenseCost,
        cost,
        profit: revenue - cost,
        received,
      };
    });

    const totals = rows.reduce(
      (acc, r) => ({
        invoiceCount: acc.invoiceCount + r.invoiceCount,
        revenue: acc.revenue + r.revenue,
        rentalCost: acc.rentalCost + r.rentalCost,
        expenseCost: acc.expenseCost + r.expenseCost,
        cost: acc.cost + r.cost,
        profit: acc.profit + r.profit,
        received: acc.received + r.received,
      }),
      { invoiceCount: 0, revenue: 0, rentalCost: 0, expenseCost: 0, cost: 0, profit: 0, received: 0 }
    );

    // Category breakdown for the year
    const categoryTotals = {};
    for (const exp of expenses) {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    }

    const allInvoices = await prisma.invoice.findMany({ select: { issuedAt: true } });
    const expenseYears = await prisma.expense.findMany({ select: { date: true } });
    const years = [...new Set([
      ...allInvoices.map((inv) => new Date(inv.issuedAt).getFullYear()),
      ...expenseYears.map((e) => new Date(e.date).getFullYear()),
    ])].sort((a, b) => b - a);
    if (!years.includes(year)) years.unshift(year);

    res.json({ year, rows, totals, categoryTotals, years });
  } catch (err) {
    next(err);
  }
}
