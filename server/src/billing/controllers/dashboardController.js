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
    // Car rent charged to drivers: rent is income; tolls only repay what you spent, so they're left out
    const [yearRentBills, pendingRentBills] = await Promise.all([
      prisma.driverRentBill.findMany({ where: { issuedAt: { gte: yearStart, lte: yearEnd } } }),
      prisma.driverRentBill.findMany({
        where: { paymentStatus: 'PENDING' },
        include: { driver: true },
        orderBy: { issuedAt: 'asc' },
      }),
    ]);
    const monthRentBills = yearRentBills.filter((b) => b.issuedAt >= monthStart && b.issuedAt <= monthEnd);
    const sumRent = (list) => list.reduce((s, b) => s + (b.rentAmount || 0), 0);

    const sumRevenue = (list) => list.reduce((s, inv) => s + (inv.totalDue || 0), 0);
    const sumRentalCost = (list) => list.reduce((s, inv) => s + tripRentalCost(inv.trip), 0);
    const sumExpenses = (list) => list.reduce((s, exp) => s + (exp.amount || 0), 0);

    const monthRevenue = sumRevenue(monthInvoices) + sumRent(monthRentBills);
    const monthCost = sumRentalCost(monthInvoices) + sumExpenses(monthExpenses);
    const yearRevenue = sumRevenue(yearInvoices) + sumRent(yearRentBills);
    const yearCost = sumRentalCost(yearInvoices) + sumExpenses(yearExpenses);

    const pendingAmount =
      allPendingInvoices.reduce((s, inv) => s + (inv.totalDue || 0), 0) +
      pendingRentBills.reduce((s, b) => s + (b.totalDue || 0), 0);

    // Monthly breakdown for chart
    const monthlyData = [];
    for (let m = 0; m < 12; m++) {
      const mInvoices = yearInvoices.filter((inv) => new Date(inv.issuedAt).getMonth() === m);
      const mExpenses = yearExpenses.filter((exp) => new Date(exp.date).getMonth() === m);
      const mRent = yearRentBills.filter((b) => new Date(b.issuedAt).getMonth() === m);
      const revenue = sumRevenue(mInvoices) + sumRent(mRent);
      const cost = sumRentalCost(mInvoices) + sumExpenses(mExpenses);
      monthlyData.push({ month: m, revenue, cost, profit: revenue - cost });
    }

    const todayMs = Date.now();
    const daysSince = (d) => Math.floor((todayMs - new Date(d).getTime()) / (1000 * 60 * 60 * 24));
    const pendingList = [
      ...allPendingInvoices.map((inv) => ({
        id: inv.id,
        kind: 'INVOICE',
        invoiceNumber: inv.invoiceNumber,
        customerName: inv.customer?.name || '-',
        totalDue: inv.totalDue,
        issuedAt: inv.issuedAt,
        daysPending: daysSince(inv.issuedAt),
      })),
      ...pendingRentBills.map((b) => ({
        id: b.id,
        kind: 'RENT',
        invoiceNumber: b.billNumber,
        customerName: `${b.driver?.name || 'Driver'} (car rent)`,
        totalDue: b.totalDue,
        issuedAt: b.issuedAt,
        daysPending: daysSince(b.issuedAt),
      })),
    ].sort((a, b) => new Date(a.issuedAt) - new Date(b.issuedAt));

    res.json({
      thisMonth: { revenue: monthRevenue, cost: monthCost, profit: monthRevenue - monthCost },
      thisYear: { revenue: yearRevenue, cost: yearCost, profit: yearRevenue - yearCost },
      pendingAmount,
      pendingCount: allPendingInvoices.length + pendingRentBills.length,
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

    const [invoices, expenses, rentBills] = await Promise.all([
      prisma.invoice.findMany({
        where: { issuedAt: { gte: yearStart, lte: yearEnd }, status: { in: ['FINAL', 'SENT', 'PAID'] } },
        include: { trip: { include: { vehicle: true } }, customer: true },
        orderBy: { issuedAt: 'asc' },
      }),
      prisma.expense.findMany({
        where: { date: { gte: yearStart, lte: yearEnd } },
        orderBy: { date: 'asc' },
      }),
      prisma.driverRentBill.findMany({ where: { issuedAt: { gte: yearStart, lte: yearEnd } } }),
    ]);

    const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    const rows = MONTHS.map((label, m) => {
      const mInvoices = invoices.filter((inv) => new Date(inv.issuedAt).getMonth() === m);
      const mExpenses = expenses.filter((exp) => new Date(exp.date).getMonth() === m);
      const mRent = rentBills.filter((b) => new Date(b.issuedAt).getMonth() === m);
      // Car rent from drivers is income; their toll repayments are not
      const rentRevenue = mRent.reduce((s, b) => s + (b.rentAmount || 0), 0);
      const revenue = mInvoices.reduce((s, inv) => s + (inv.totalDue || 0), 0) + rentRevenue;
      const rentalCost = mInvoices.reduce((s, inv) => s + tripRentalCost(inv.trip), 0);
      const expenseCost = mExpenses.reduce((s, exp) => s + (exp.amount || 0), 0);
      const cost = rentalCost + expenseCost;
      const received =
        mInvoices
          .filter((inv) => inv.paymentStatus === 'RECEIVED')
          .reduce((s, inv) => s + (inv.amountReceived || inv.totalDue || 0), 0) +
        mRent
          .filter((b) => b.paymentStatus === 'RECEIVED')
          .reduce((s, b) => s + (b.amountReceived || b.totalDue || 0), 0);
      return {
        month: label,
        invoiceCount: mInvoices.length,
        rentCount: mRent.length,
        rentRevenue,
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
        rentCount: acc.rentCount + r.rentCount,
        rentRevenue: acc.rentRevenue + r.rentRevenue,
        revenue: acc.revenue + r.revenue,
        rentalCost: acc.rentalCost + r.rentalCost,
        expenseCost: acc.expenseCost + r.expenseCost,
        cost: acc.cost + r.cost,
        profit: acc.profit + r.profit,
        received: acc.received + r.received,
      }),
      { invoiceCount: 0, rentCount: 0, rentRevenue: 0, revenue: 0, rentalCost: 0, expenseCost: 0, cost: 0, profit: 0, received: 0 }
    );

    // Category breakdown for the year
    const categoryTotals = {};
    for (const exp of expenses) {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    }

    const allInvoices = await prisma.invoice.findMany({ select: { issuedAt: true } });
    const expenseYears = await prisma.expense.findMany({ select: { date: true } });
    const rentYears = await prisma.driverRentBill.findMany({ select: { issuedAt: true } });
    const years = [...new Set([
      ...rentYears.map((b) => new Date(b.issuedAt).getFullYear()),
      ...allInvoices.map((inv) => new Date(inv.issuedAt).getFullYear()),
      ...expenseYears.map((e) => new Date(e.date).getFullYear()),
    ])].sort((a, b) => b - a);
    if (!years.includes(year)) years.unshift(year);

    res.json({ year, rows, totals, categoryTotals, years });
  } catch (err) {
    next(err);
  }
}
