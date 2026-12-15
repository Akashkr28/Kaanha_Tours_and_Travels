import { prisma } from '../config/db.js';
import { calculateRentBill, rentDays } from '../services/billing/calculateRentBill.js';
import { generateRentBillPdf } from '../services/pdf/generateRentBillPdf.js';
import { buildUpiLink, upiQrPng, upiQrSvg } from '../services/payments/upiQr.js';
import { company } from '../services/pdf/generateInvoicePdf.js';

/** UPI payment link for a bill, or null when no UPI ID is set or nothing is due. */
function upiLinkFor(bill, profile) {
  if (!profile?.upiId || !(bill.totalDue > 0)) return null;
  return buildUpiLink({
    upiId: profile.upiId,
    payeeName: company.name,
    amount: bill.totalDue,
    note: `${bill.billNumber} car rent`,
  });
}

const include = {
  driver: true,
  vehicle: true,
  tolls: { orderBy: { id: 'asc' } },
};

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

async function nextBillNumber() {
  const prefix = `RENT-${new Date().getFullYear()}-`;
  // Continue from the highest number this year, so a deleted bill never causes a repeat
  const last = await prisma.driverRentBill.findFirst({
    where: { billNumber: { startsWith: prefix } },
    orderBy: { billNumber: 'desc' },
    select: { billNumber: true },
  });
  const lastSeq = last ? Number.parseInt(last.billNumber.slice(prefix.length), 10) || 0 : 0;
  return `${prefix}${String(lastSeq + 1).padStart(4, '0')}`;
}

/** Validates the form and works out the amounts. Throws a 400 error with a clear message. */
async function buildBillData(body) {
  const driverId = Number(body.driverId);
  if (!driverId) throw badRequest('Please choose the driver.');
  const driver = await prisma.driver.findUnique({ where: { id: driverId } });
  if (!driver) throw badRequest('That driver no longer exists.');

  let vehicleId = null;
  if (body.vehicleId) {
    vehicleId = Number(body.vehicleId);
    const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle) throw badRequest('That vehicle no longer exists.');
  }

  const startDate = new Date(body.startDate);
  const endDate = new Date(body.endDate);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    throw badRequest('Please enter the start and end dates.');
  }
  if (endDate < startDate) throw badRequest('The end date cannot be before the start date.');

  const days =
    body.days === undefined || body.days === null || body.days === ''
      ? rentDays(startDate, endDate)
      : Number(body.days);
  if (!(days > 0) || days > 366) throw badRequest('Days must be more than 0.');

  const ratePerDay = Number(body.ratePerDay);
  if (!(ratePerDay >= 0)) throw badRequest('Please enter the rent per day.');

  const tolls = (Array.isArray(body.tolls) ? body.tolls : [])
    .map((t) => ({ description: String(t.description || '').trim() || 'Toll', amount: Number(t.amount) }))
    .filter((t) => t.amount !== 0 || t.description !== 'Toll');
  if (tolls.some((t) => !(t.amount > 0))) throw badRequest('Each toll needs an amount above 0.');

  const purpose = body.purpose ? String(body.purpose).trim() : '';
  if (purpose.length > 200) throw badRequest('Purpose is too long (200 characters at most).');

  const advancePaid = Number(body.advancePaid || 0);
  if (advancePaid < 0) throw badRequest('Advance cannot be negative.');

  const totals = calculateRentBill({ days, ratePerDay, tolls, advancePaid });
  return {
    data: {
      driverId,
      vehicleId,
      startDate,
      endDate,
      days,
      ratePerDay,
      purpose: purpose || null,
      notes: body.notes ? String(body.notes).trim() || null : null,
      ...totals,
    },
    tolls,
  };
}

export async function listRentBills(req, res, next) {
  try {
    const where = {};
    if (req.query.driverId) where.driverId = Number(req.query.driverId);
    if (req.query.paymentStatus) where.paymentStatus = String(req.query.paymentStatus);
    const bills = await prisma.driverRentBill.findMany({ where, include, orderBy: { issuedAt: 'desc' } });
    res.json(bills);
  } catch (err) {
    next(err);
  }
}

export async function getRentBill(req, res, next) {
  try {
    const bill = await prisma.driverRentBill.findUnique({ where: { id: Number(req.params.id) }, include });
    if (!bill) return res.status(404).json({ error: 'Car rent bill not found' });
    res.json(bill);
  } catch (err) {
    next(err);
  }
}

export async function createRentBill(req, res, next) {
  try {
    const { data, tolls } = await buildBillData(req.body);
    const bill = await prisma.driverRentBill.create({
      data: { ...data, billNumber: await nextBillNumber(), tolls: { create: tolls } },
      include,
    });
    res.status(201).json(bill);
  } catch (err) {
    next(err);
  }
}

export async function updateRentBill(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.driverRentBill.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Car rent bill not found' });
    const { data, tolls } = await buildBillData(req.body);
    const bill = await prisma.$transaction(async (tx) => {
      await tx.driverRentToll.deleteMany({ where: { billId: id } });
      return tx.driverRentBill.update({
        where: { id },
        data: { ...data, tolls: { create: tolls } },
        include,
      });
    });
    res.json(bill);
  } catch (err) {
    next(err);
  }
}

export async function updateRentPayment(req, res, next) {
  try {
    const { paymentStatus, amountReceived, paidAt } = req.body;
    if (!['PENDING', 'RECEIVED'].includes(paymentStatus)) {
      return res.status(400).json({ error: 'paymentStatus must be PENDING or RECEIVED.' });
    }
    const bill = await prisma.driverRentBill.update({
      where: { id: Number(req.params.id) },
      data: {
        paymentStatus,
        amountReceived: paymentStatus === 'RECEIVED' ? Number(amountReceived ?? 0) : 0,
        paidAt: paymentStatus === 'RECEIVED' ? (paidAt ? new Date(paidAt) : new Date()) : null,
      },
      include,
    });
    res.json(bill);
  } catch (err) {
    next(err);
  }
}

export async function deleteRentBill(req, res, next) {
  try {
    await prisma.driverRentBill.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

export async function downloadRentBillPdf(req, res, next) {
  try {
    const bill = await prisma.driverRentBill.findUnique({ where: { id: Number(req.params.id) }, include });
    if (!bill) return res.status(404).json({ error: 'Car rent bill not found' });
    const profile = await prisma.businessProfile.findFirst();
    // Unpaid bills get a UPI QR (with the amount filled in) in place of the bank details
    const upiLink = bill.paymentStatus === 'PENDING' ? upiLinkFor(bill, profile) : null;
    const upi = upiLink ? { link: upiLink, upiId: profile.upiId, png: await upiQrPng(upiLink) } : null;
    const doc = generateRentBillPdf(bill, profile, upi);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${bill.billNumber}.pdf"`);
    doc.pipe(res);
    doc.end();
  } catch (err) {
    next(err);
  }
}

/** QR for the bill page in the admin, so a driver can scan it off the screen. */
export async function getRentBillUpiQr(req, res, next) {
  try {
    const bill = await prisma.driverRentBill.findUnique({ where: { id: Number(req.params.id) } });
    if (!bill) return res.status(404).json({ error: 'Car rent bill not found' });
    if (bill.paymentStatus !== 'PENDING') return res.json({ available: false, reason: 'paid' });
    const profile = await prisma.businessProfile.findFirst();
    const link = upiLinkFor(bill, profile);
    if (!link) return res.json({ available: false, reason: profile?.upiId ? 'nothing-due' : 'no-upi-id' });
    res.json({ available: true, upiId: profile.upiId, amount: bill.totalDue, svg: await upiQrSvg(link) });
  } catch (err) {
    next(err);
  }
}
