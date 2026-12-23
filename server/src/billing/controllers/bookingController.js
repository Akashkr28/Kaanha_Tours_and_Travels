import { prisma } from '../config/db.js';
import { razorpayEnabled, refundPayment } from '../../services/razorpay.js';

const STATUSES = ['NEW', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

// Everything except the visitor's IP and browser, which staff don't need
const fields = {
  id: true, ref: true, createdAt: true, updatedAt: true, name: true, phone: true,
  tripType: true, pickup: true, drop: true, travelDate: true, pickupTime: true,
  returnDate: true, car: true, passengers: true, notes: true, status: true, staffNote: true,
  advanceAmount: true, paymentStatus: true, paymentMethod: true, razorpayPaymentId: true,
  upiRef: true, paidAt: true, refundId: true, refundedAt: true, refundNote: true,
};

// Bookings customers made on the website (/book), soonest travel date first
export async function listBookings(req, res, next) {
  try {
    const bookings = await prisma.booking.findMany({
      orderBy: [{ travelDate: 'asc' }, { pickupTime: 'asc' }, { createdAt: 'asc' }],
      select: fields,
    });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
}

// Staff change the status or keep a private note (e.g. driver and car assigned)
export async function updateBooking(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { status, staffNote } = req.body;
    const data = {};
    if (status !== undefined) {
      if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Unknown status' });
      data.status = status;
    }
    if (staffNote !== undefined) {
      if (typeof staffNote !== 'string' || staffNote.length > 1000) {
        return res.status(400).json({ error: 'Note must be under 1000 characters' });
      }
      data.staffNote = staffNote.trim() || null;
    }
    const exists = await prisma.booking.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return res.status(404).json({ error: 'Booking not found' });
    const booking = await prisma.booking.update({
      where: { id },
      data,
      select: fields,
    });
    res.json(booking);
  } catch (err) {
    next(err);
  }
}

export async function deleteBooking(req, res, next) {
  try {
    const id = Number(req.params.id);
    const exists = await prisma.booking.findUnique({ where: { id }, select: { paymentStatus: true } });
    if (!exists) return res.status(404).json({ error: 'Booking not found' });
    // Keep the record of any money received
    if (exists.paymentStatus !== 'UNPAID') {
      return res.status(409).json({ error: 'This booking has an advance payment on record, so it can’t be deleted. Mark it Cancelled instead.' });
    }
    await prisma.booking.delete({ where: { id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

// Staff saw the customer's UPI advance in the bank app
export async function markAdvanceReceived(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { count } = await prisma.booking.updateMany({
      where: { id, paymentStatus: { in: ['UNPAID', 'SUBMITTED'] }, advanceAmount: { gt: 0 } },
      data: { paymentStatus: 'PAID', paymentMethod: 'UPI', paidAt: new Date() },
    });
    if (!count) return res.status(409).json({ error: 'This advance is already paid or refunded.' });
    res.json(await prisma.booking.findUnique({ where: { id }, select: fields }));
  } catch (err) {
    next(err);
  }
}

/**
 * Refund the advance. Online payments go back through Razorpay to the customer's card, bank
 * or UPI. UPI payments to our own UPI ID are sent back by hand from the UPI app; staff record
 * that here (note = the UPI reference of the refund).
 */
export async function refundAdvance(req, res, next) {
  try {
    const id = Number(req.params.id);
    const note = String(req.body?.note ?? '').trim().slice(0, 300) || null;
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.paymentStatus !== 'PAID') {
      return res.status(409).json({ error: 'Only a paid advance can be refunded.' });
    }

    if (booking.paymentMethod === 'RAZORPAY' && booking.razorpayPaymentId) {
      if (!razorpayEnabled()) return res.status(503).json({ error: 'Razorpay keys are not set on the server.' });
      // Claim the booking first, so two clicks can't send two refunds
      const { count } = await prisma.booking.updateMany({
        where: { id, paymentStatus: 'PAID' },
        data: { paymentStatus: 'REFUND_PENDING', refundNote: note },
      });
      if (!count) return res.status(409).json({ error: 'A refund is already in progress.' });
      try {
        const refund = await refundPayment(booking.razorpayPaymentId, booking.advanceAmount, {
          booking: booking.ref,
          reason: note || 'Booking advance refund',
        });
        await prisma.booking.update({
          where: { id },
          data:
            refund.status === 'processed'
              ? { paymentStatus: 'REFUNDED', refundId: refund.id, refundedAt: new Date() }
              : { refundId: refund.id },
        });
      } catch (err) {
        await prisma.booking.update({ where: { id }, data: { paymentStatus: 'PAID' } });
        return res.status(502).json({ error: `Razorpay refused the refund: ${err.message}` });
      }
    } else {
      await prisma.booking.update({
        where: { id },
        data: { paymentStatus: 'REFUNDED', refundedAt: new Date(), refundNote: note },
      });
    }
    res.json(await prisma.booking.findUnique({ where: { id }, select: fields }));
  } catch (err) {
    next(err);
  }
}
