import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Minimal Razorpay client (REST API, no SDK) for the booking advance.
 *
 * Settings (server only, never sent to the browser except the public Key ID):
 *   RAZORPAY_KEY_ID          rzp_test_... while testing, rzp_live_... once KYC is approved
 *   RAZORPAY_KEY_SECRET      from Dashboard → Account & Settings → API Keys
 *   RAZORPAY_WEBHOOK_SECRET  the secret you type when adding the webhook in the Dashboard
 */
const API = 'https://api.razorpay.com/v1';

const keyId = () => process.env.RAZORPAY_KEY_ID?.trim() ?? '';
const keySecret = () => process.env.RAZORPAY_KEY_SECRET?.trim() ?? '';
const webhookSecret = () => process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? '';

/** Card / net banking / UPI checkout is offered only when both keys are set. */
export const razorpayEnabled = () => Boolean(keyId() && keySecret());
export const razorpayKeyId = keyId;
export const razorpayTestMode = () => keyId().startsWith('rzp_test_');

export class RazorpayError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

async function call<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
  const auth = Buffer.from(`${keyId()}:${keySecret()}`).toString('base64');
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await res.json().catch(() => ({}))) as {
    error?: { description?: string };
  } & T;
  if (!res.ok) {
    throw new RazorpayError(data.error?.description ?? `Razorpay HTTP ${res.status}`, res.status);
  }
  return data;
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

/** Amount in paise. `receipt` is our booking code, so payments are easy to match. */
export function createOrder(amount: number, receipt: string, notes: Record<string, string>) {
  return call<RazorpayOrder>('POST', '/orders', { amount, currency: 'INR', receipt, notes });
}

export interface RazorpayRefund {
  id: string;
  amount: number;
  status: 'pending' | 'processed' | 'failed';
}

export function refundPayment(paymentId: string, amount: number, notes: Record<string, string>) {
  return call<RazorpayRefund>('POST', `/payments/${encodeURIComponent(paymentId)}/refund`, {
    amount,
    speed: 'normal',
    notes,
  });
}

function safeEqualHex(expected: string, given: string): boolean {
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(given, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Checkout success: Razorpay signs "order_id|payment_id" with the Key Secret.
 * Without this check anyone could call our API and claim they had paid.
 */
export function isValidPaymentSignature(orderId: string, paymentId: string, signature: string) {
  if (!keySecret()) return false;
  const expected = createHmac('sha256', keySecret())
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return safeEqualHex(expected, signature);
}

/** Webhooks: Razorpay signs the exact raw request body with the webhook secret. */
export function isValidWebhookSignature(rawBody: Buffer, signature: string) {
  if (!webhookSecret()) return false;
  const expected = createHmac('sha256', webhookSecret()).update(rawBody).digest('hex');
  return safeEqualHex(expected, signature);
}

export const webhookEnabled = () => Boolean(webhookSecret());
