import { prisma } from '../lib/prisma.js';
import { logger } from '../lib/logger.js';

/**
 * Booking advance: every state change goes through here, so the checkout callback and the
 * Razorpay webhook (which can both arrive, in any order, more than once) agree.
 *
 *   UNPAID ──pay online──▶ PAID ──refund──▶ REFUND_PENDING ──▶ REFUNDED
 *     └──UPI ref typed──▶ SUBMITTED ──staff checks bank──▶ PAID
 */

/** Advance in paise, from BOOKING_ADVANCE_RUPEES (default ₹100). 0 turns the advance off. */
export function advancePaise(): number {
  const raw = process.env.BOOKING_ADVANCE_RUPEES?.trim();
  const rupees = raw === undefined || raw === '' ? 100 : Number(raw);
  return Number.isFinite(rupees) && rupees > 0 ? Math.round(rupees * 100) : 0;
}

/**
 * Marks the booking for a Razorpay order as paid. Safe to call twice: only a booking that is
 * not yet paid changes, and the result says whether this call did it.
 */
export async function markPaidByOrder(orderId: string, paymentId: string, source: string) {
  const { count } = await prisma.booking.updateMany({
    where: { razorpayOrderId: orderId, paymentStatus: { in: ['UNPAID', 'SUBMITTED'] } },
    data: {
      paymentStatus: 'PAID',
      paymentMethod: 'RAZORPAY',
      razorpayPaymentId: paymentId,
      paidAt: new Date(),
    },
  });
  if (count) logger.info('Booking advance paid', { orderId, paymentId, source });
  return count > 0;
}

export async function markRefundProcessed(paymentId: string, refundId: string) {
  const { count } = await prisma.booking.updateMany({
    where: { razorpayPaymentId: paymentId, paymentStatus: { in: ['PAID', 'REFUND_PENDING'] } },
    data: { paymentStatus: 'REFUNDED', refundId, refundedAt: new Date() },
  });
  if (count) logger.info('Booking advance refunded', { paymentId, refundId });
  return count > 0;
}

export async function markRefundFailed(paymentId: string, refundId: string) {
  const { count } = await prisma.booking.updateMany({
    where: { razorpayPaymentId: paymentId, paymentStatus: 'REFUND_PENDING' },
    data: {
      paymentStatus: 'PAID',
      refundNote: `Refund ${refundId} failed at Razorpay. Try again.`,
    },
  });
  if (count) logger.warn('Booking refund failed', { paymentId, refundId });
  return count > 0;
}
