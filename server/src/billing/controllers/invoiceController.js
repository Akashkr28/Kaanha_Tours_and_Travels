import { prisma } from '../config/db.js';
import { calculateInvoice } from '../services/billing/calculateInvoice.js';
import { generateInvoicePdf } from '../services/pdf/generateInvoicePdf.js';

const invoiceInclude = {
  customer: true,
  items: true,
  trip: { include: { vehicle: true, driver: true } },
};

async function nextInvoiceNumber() {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;
  // Continue from the highest number used this year (not a count), so deleting an
  // invoice never makes the next number collide with an existing one.
  const last = await prisma.invoice.findFirst({
    where: { invoiceNumber: { startsWith: prefix } },
    orderBy: { invoiceNumber: 'desc' },
    select: { invoiceNumber: true },
  });
  const lastSeq = last ? Number.parseInt(last.invoiceNumber.slice(prefix.length), 10) || 0 : 0;
  return `${prefix}${String(lastSeq + 1).padStart(4, '0')}`;
}

export async function listInvoices(req, res, next) {
  try {
    const invoices = await prisma.invoice.findMany({
      include: invoiceInclude,
      orderBy: { createdAt: 'desc' },
    });
    res.json(invoices);
  } catch (err) {
    next(err);
  }
}

export async function getInvoice(req, res, next) {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: Number(req.params.id) },
      include: invoiceInclude,
    });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (err) {
    next(err);
  }
}

export async function createInvoice(req, res, next) {
  try {
    const { tripId, extraItems = [], discountPerKm = 0, additionalDiscount = 0, advancePaid = 0, paymentTerms, nightHaltRate } = req.body;

    const trip = await prisma.trip.findUnique({
      where: { id: Number(tripId) },
      include: { customer: true, vehicle: true, driver: true },
    });
    if (!trip) return res.status(404).json({ error: 'Trip not found' });

    const existing = await prisma.invoice.findUnique({ where: { tripId: trip.id } });
    if (existing) return res.status(409).json({ error: 'An invoice already exists for this trip' });

    const rateCard = await prisma.rateCard.findFirst({
      where: { vehicleId: trip.vehicleId, effectiveFrom: { lte: new Date() } },
      orderBy: { effectiveFrom: 'desc' },
    });
    if (!rateCard) {
      return res.status(400).json({ error: 'No rate card configured for this vehicle' });
    }

    const result = calculateInvoice(trip, rateCard, { extraItems, discountPerKm, additionalDiscount, advancePaid, nightHaltRate });
    const invoiceNumber = await nextInvoiceNumber();

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        customerId: trip.customerId,
        tripId: trip.id,
        subtotal: result.subtotal,
        gstPercent: result.gstPercent,
        taxAmount: result.taxAmount,
        discountPerKm: result.discountPerKm,
        additionalDiscount: result.additionalDiscount,
        discount: result.discount,
        advancePaid: result.advancePaid,
        totalDue: result.totalDue,
        paymentTerms,
        items: {
          create: result.lineItems.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            rate: item.rate,
            amount: item.amount,
          })),
        },
      },
      include: invoiceInclude,
    });

    res.status(201).json(invoice);
  } catch (err) {
    next(err);
  }
}

export async function updateInvoice(req, res, next) {
  try {
    const { extraItems = [], discountPerKm = 0, additionalDiscount = 0, advancePaid = 0, paymentTerms, nightHaltRate } = req.body;

    const existing = await prisma.invoice.findUnique({
      where: { id: Number(req.params.id) },
      include: { trip: { include: { vehicle: true } } },
    });
    if (!existing) return res.status(404).json({ error: 'Invoice not found' });

    const trip = existing.trip;
    const rateCard = await prisma.rateCard.findFirst({
      where: { vehicleId: trip.vehicleId, effectiveFrom: { lte: new Date() } },
      orderBy: { effectiveFrom: 'desc' },
    });
    if (!rateCard) {
      return res.status(400).json({ error: 'No rate card configured for this vehicle' });
    }

    const result = calculateInvoice(trip, rateCard, { extraItems, discountPerKm, additionalDiscount, advancePaid, nightHaltRate });

    const invoice = await prisma.$transaction(async (tx) => {
      await tx.invoiceItem.deleteMany({ where: { invoiceId: existing.id } });
      return tx.invoice.update({
        where: { id: existing.id },
        data: {
          subtotal: result.subtotal,
          gstPercent: result.gstPercent,
          taxAmount: result.taxAmount,
          discountPerKm: result.discountPerKm,
          additionalDiscount: result.additionalDiscount,
          discount: result.discount,
          advancePaid: result.advancePaid,
          totalDue: result.totalDue,
          paymentTerms,
          items: {
            create: result.lineItems.map((item) => ({
              description: item.description,
              quantity: item.quantity,
              rate: item.rate,
              amount: item.amount,
            })),
          },
        },
        include: invoiceInclude,
      });
    });

    res.json(invoice);
  } catch (err) {
    next(err);
  }
}

export async function deleteInvoice(req, res, next) {
  try {
    await prisma.invoice.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

export async function updateInvoiceStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['DRAFT', 'FINAL', 'SENT', 'PAID'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be DRAFT, FINAL, SENT, or PAID.' });
    }

    const invoice = await prisma.invoice.update({
      where: { id: Number(req.params.id) },
      data: { status },
      include: invoiceInclude,
    });
    res.json(invoice);
  } catch (err) {
    next(err);
  }
}

export async function updatePaymentStatus(req, res, next) {
  try {
    const { paymentStatus, amountReceived, paidAt } = req.body;
    if (!['PENDING', 'RECEIVED'].includes(paymentStatus)) {
      return res.status(400).json({ error: 'paymentStatus must be PENDING or RECEIVED.' });
    }

    const invoice = await prisma.invoice.update({
      where: { id: Number(req.params.id) },
      data: {
        paymentStatus,
        amountReceived: Number(amountReceived ?? 0),
        paidAt: paymentStatus === 'RECEIVED' ? (paidAt ? new Date(paidAt) : new Date()) : null,
      },
      include: invoiceInclude,
    });
    res.json(invoice);
  } catch (err) {
    next(err);
  }
}

export async function downloadInvoicePdf(req, res, next) {
  try {
    let invoice = await prisma.invoice.findUnique({
      where: { id: Number(req.params.id) },
      include: invoiceInclude,
    });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    if (invoice.status === 'DRAFT') {
      invoice = await prisma.invoice.update({
        where: { id: invoice.id },
        data: { status: 'FINAL' },
        include: invoiceInclude,
      });
    }

    const profile = await prisma.businessProfile.findFirst();
    const doc = generateInvoicePdf(invoice, profile);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
    doc.pipe(res);
    doc.end();
  } catch (err) {
    next(err);
  }
}
