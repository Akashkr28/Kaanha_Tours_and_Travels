import { randomInt } from 'node:crypto';
import express, { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { bookingSchema } from '../schema.js';
import { logger } from '../lib/logger.js';
import {
  createOrder,
  isValidPaymentSignature,
  isValidWebhookSignature,
  razorpayEnabled,
  razorpayKeyId,
  razorpayTestMode,
} from '../services/razorpay.js';
import {
  advancePaise,
  markPaidByOrder,
  markRefundFailed,
  markRefundProcessed,
} from '../services/bookingPayments.js';
import { buildUpiLink, isValidUpiId, upiQrSvg } from '../billing/services/payments/upiQr.js';

// No 0/O or 1/I/L, so the code is easy to read out on a phone call
const REF_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const REF_PATTERN = /^KB-[2-9A-HJ-NP-Z]{6}$/;
const newRef = () =>
  'KB-' + Array.from({ length: 6 }, () => REF_ALPHABET[randomInt(REF_ALPHABET.length)]).join('');

const companyName = () => process.env.COMPANY_NAME || 'Kaanha Tours and Travels';
const db = async () => (await import('../lib/prisma.js')).prisma;

const limiter = (limit: number, error: string) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { ok: false, error },
  });

/** Payment options for the website, without any secret. */
async function paymentOptions() {
  const amount = advancePaise();
  if (!amount) return null;
  const profile = await (await db()).businessProfile.findFirst({ select: { upiId: true } });
  return {
    amount,
    online: razorpayEnabled(),
    testMode: razorpayEnabled() && razorpayTestMode(),
    upi: isValidUpiId(profile?.upiId),
  };
}

/**
 * Public booking API (the /book page):
 *   POST /api/bookings                   save the booking, say how the advance can be paid
 *   POST /api/bookings/:ref/order        start an online payment (Razorpay order)
 *   POST /api/bookings/:ref/verify       checkout finished: check Razorpay's signature
 *   GET  /api/bookings/:ref/upi          UPI QR for the advance (fallback, no gateway)
 *   POST /api/bookings/:ref/upi-ref      customer typed the UPI reference (UTR) of that payment
 * Staff manage bookings at /admin/bookings.
 */
export function bookingRouter(): Router {
  const router = Router();

  router.use('/bookings', (_req, res, next) => {
    if (!process.env.DATABASE_URL) {
      return res.status(503).json({
        ok: false,
        error: 'Online booking is not available right now. Please call or WhatsApp us.',
      });
    }
    next();
  });

  router.post(
    '/bookings',
    limiter(8, 'Too many bookings from this device. Please try again later or call us.'),
    async (req, res) => {
      const parsed = bookingSchema.safeParse(req.body);
      if (!parsed.success) {
        // Honeypot filled: pretend success so bots learn nothing
        if (parsed.error.issues.some((i) => i.path[0] === 'website')) {
          logger.warn('Booking rejected by honeypot', { ip: req.ip });
          return res.status(201).json({ ok: true, ref: newRef(), payment: null });
        }
        const fieldErrors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          fieldErrors[String(issue.path[0] ?? 'form')] ??= issue.message;
        }
        return res
          .status(400)
          .json({ ok: false, error: 'Please check the highlighted fields.', fieldErrors });
      }

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { website, ...data } = parsed.data;
      try {
        const prisma = await db();
        const payment = await paymentOptions();
        // A clash in 887 million codes is very unlikely, but retry rather than fail
        for (let attempt = 0; ; attempt++) {
          try {
            const booking = await prisma.booking.create({
              data: {
                ...data,
                ref: newRef(),
                advanceAmount: payment?.amount ?? 0,
                ip: req.ip ?? null,
                userAgent: req.get('user-agent')?.slice(0, 300) ?? null,
              },
            });
            logger.info('New booking received', {
              ref: booking.ref,
              tripType: booking.tripType,
              travelDate: booking.travelDate,
            });
            return res.status(201).json({ ok: true, ref: booking.ref, payment });
          } catch (err) {
            if ((err as { code?: string }).code === 'P2002' && attempt < 3) continue;
            throw err;
          }
        }
      } catch (err) {
        logger.error('Failed to save booking', { err: String(err) });
        return res.status(500).json({
          ok: false,
          error: 'We could not save your booking. Please call or WhatsApp us instead.',
        });
      }
    },
  );

  const payLimiter = limiter(20, 'Too many attempts. Please wait a few minutes or call us.');

  /** Loads an unpaid booking by its code, or answers the request with why not. */
  async function unpaidBooking(ref: string, res: express.Response) {
    if (!REF_PATTERN.test(ref)) {
      res.status(404).json({ ok: false, error: 'Booking not found.' });
      return null;
    }
    const booking = await (await db()).booking.findUnique({ where: { ref } });
    if (!booking) {
      res.status(404).json({ ok: false, error: 'Booking not found.' });
      return null;
    }
    if (booking.paymentStatus !== 'UNPAID' || !booking.advanceAmount) {
      res.status(409).json({
        ok: false,
        error:
          booking.paymentStatus === 'SUBMITTED'
            ? 'We already have your UPI reference. We will confirm once we see the payment.'
            : 'The advance for this booking is already paid.',
        paymentStatus: booking.paymentStatus,
      });
      return null;
    }
    return booking;
  }

  router.post('/bookings/:ref/order', payLimiter, async (req, res) => {
    if (!razorpayEnabled()) {
      return res.status(503).json({ ok: false, error: 'Online payment is not available.' });
    }
    try {
      const booking = await unpaidBooking(req.params.ref, res);
      if (!booking) return;
      // Reuse the order if the customer closed the checkout and tries again
      let orderId = booking.razorpayOrderId;
      if (!orderId) {
        const order = await createOrder(booking.advanceAmount, booking.ref, {
          booking: booking.ref,
          travelDate: booking.travelDate,
        });
        orderId = order.id;
        await (
          await db()
        ).booking.update({ where: { id: booking.id }, data: { razorpayOrderId: orderId } });
      }
      return res.json({
        ok: true,
        keyId: razorpayKeyId(),
        orderId,
        amount: booking.advanceAmount,
        currency: 'INR',
        name: companyName(),
        description: `Refundable advance for booking ${booking.ref}`,
        prefill: { name: booking.name, contact: booking.phone },
      });
    } catch (err) {
      logger.error('Could not start Razorpay payment', { ref: req.params.ref, err: String(err) });
      return res.status(502).json({
        ok: false,
        error: 'Online payment could not start. Please try UPI, or call us.',
      });
    }
  });

  const verifySchema = z.object({
    razorpay_order_id: z.string().min(1).max(64),
    razorpay_payment_id: z.string().min(1).max(64),
    razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
  });

  router.post('/bookings/:ref/verify', payLimiter, async (req, res) => {
    const parsed = verifySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, error: 'Invalid payment data.' });
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId } = parsed.data;
    if (!isValidPaymentSignature(orderId, paymentId, parsed.data.razorpay_signature)) {
      logger.warn('Bad Razorpay signature', { ref: req.params.ref, ip: req.ip });
      return res.status(400).json({ ok: false, error: 'We could not verify this payment.' });
    }
    try {
      const booking = await (
        await db()
      ).booking.findUnique({
        where: { ref: req.params.ref },
        select: { razorpayOrderId: true },
      });
      if (!booking || booking.razorpayOrderId !== orderId) {
        return res.status(400).json({ ok: false, error: 'This payment is for another booking.' });
      }
      // The webhook may already have marked it paid; that's fine
      await markPaidByOrder(orderId, paymentId, 'checkout');
      return res.json({ ok: true, paymentStatus: 'PAID' });
    } catch (err) {
      logger.error('Failed to record payment', { ref: req.params.ref, err: String(err) });
      return res.status(500).json({
        ok: false,
        error: 'Your payment went through but we could not record it. Please call us.',
      });
    }
  });

  router.get('/bookings/:ref/upi', payLimiter, async (req, res) => {
    try {
      const booking = await unpaidBooking(req.params.ref, res);
      if (!booking) return;
      const profile = await (await db()).businessProfile.findFirst({ select: { upiId: true } });
      if (!profile?.upiId || !isValidUpiId(profile.upiId)) {
        return res.status(503).json({ ok: false, error: 'UPI payment is not available.' });
      }
      const link = buildUpiLink({
        upiId: profile.upiId,
        payeeName: companyName(),
        amount: booking.advanceAmount / 100,
        note: `Advance ${booking.ref}`,
      });
      return res.json({
        ok: true,
        upiId: profile.upiId,
        amount: booking.advanceAmount,
        link,
        svg: await upiQrSvg(link),
      });
    } catch (err) {
      logger.error('UPI QR failed', { ref: req.params.ref, err: String(err) });
      return res.status(500).json({ ok: false, error: 'Could not load the UPI QR.' });
    }
  });

  const utrSchema = z.object({
    utr: z
      .string()
      .transform((v) => v.replace(/\s/g, ''))
      .refine(
        (v) => /^\d{12}$/.test(v),
        'The UPI reference is the 12-digit number in your UPI app',
      ),
  });

  router.post('/bookings/:ref/upi-ref', payLimiter, async (req, res) => {
    const parsed = utrSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        ok: false,
        error: parsed.error.issues[0]?.message ?? 'Check the UPI reference.',
        fieldErrors: { utr: parsed.error.issues[0]?.message ?? 'Check the UPI reference.' },
      });
    }
    try {
      const booking = await unpaidBooking(req.params.ref, res);
      if (!booking) return;
      await (
        await db()
      ).booking.updateMany({
        where: { id: booking.id, paymentStatus: 'UNPAID' },
        data: { paymentStatus: 'SUBMITTED', paymentMethod: 'UPI', upiRef: parsed.data.utr },
      });
      logger.info('UPI reference submitted', { ref: booking.ref });
      return res.json({ ok: true, paymentStatus: 'SUBMITTED' });
    } catch (err) {
      logger.error('Failed to save UPI reference', { ref: req.params.ref, err: String(err) });
      return res.status(500).json({ ok: false, error: 'Could not save it. Please call us.' });
    }
  });

  return router;
}

/**
 * POST /api/payments/razorpay/webhook. Razorpay calls this for every payment and refund, so a
 * booking is marked paid even if the customer closes the page right after paying.
 * Must be mounted before express.json(): the signature is over the exact raw body.
 */
export function razorpayWebhookHandler(): express.RequestHandler[] {
  return [
    express.raw({ type: 'application/json', limit: '200kb' }),
    async (req, res) => {
      const signature = req.get('x-razorpay-signature') ?? '';
      if (!Buffer.isBuffer(req.body) || !isValidWebhookSignature(req.body, signature)) {
        logger.warn('Rejected Razorpay webhook (bad signature)', { ip: req.ip });
        return res.status(400).json({ ok: false });
      }
      try {
        const event = JSON.parse(req.body.toString('utf8')) as {
          event: string;
          payload: {
            payment?: { entity: { id: string; order_id?: string } };
            refund?: { entity: { id: string; payment_id: string } };
          };
        };
        const payment = event.payload.payment?.entity;
        const refund = event.payload.refund?.entity;
        if ((event.event === 'payment.captured' || event.event === 'order.paid') && payment) {
          if (payment.order_id) await markPaidByOrder(payment.order_id, payment.id, 'webhook');
        } else if (event.event === 'refund.processed' && refund) {
          await markRefundProcessed(refund.payment_id, refund.id);
        } else if (event.event === 'refund.failed' && refund) {
          await markRefundFailed(refund.payment_id, refund.id);
        }
        // Always 200 for a valid signature, or Razorpay keeps retrying
        return res.json({ ok: true });
      } catch (err) {
        logger.error('Razorpay webhook failed', { err: String(err) });
        return res.status(500).json({ ok: false });
      }
    },
  ];
}
