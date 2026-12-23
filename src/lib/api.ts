export type EnquiryNeed = 'package' | 'outstation' | 'local' | 'transfer';

export interface EnquiryPayload {
  name: string;
  phone: string;
  destination?: string;
  need?: EnquiryNeed;
  date?: string;
  travellers?: number;
  message?: string;
  /** Package slug when sent from a package page */
  packageSlug?: string;
  /** Page the enquiry was sent from */
  source: string;
  /** Honeypot field: must stay empty */
  website?: string;
}

export interface EnquiryResult {
  ok: boolean;
  id?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export async function submitEnquiry(payload: EnquiryPayload): Promise<EnquiryResult> {
  try {
    const res = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as Partial<EnquiryResult>;
    if (!res.ok) {
      return {
        ok: false,
        error: data.error ?? 'Something went wrong. Please try again or call us.',
        fieldErrors: data.fieldErrors,
      };
    }
    return { ok: true, id: data.id };
  } catch {
    return {
      ok: false,
      error: 'Could not reach the server. Check your connection, or reach us on WhatsApp.',
    };
  }
}

/** Indian mobile number check used on the client (server validates again). */
export const PHONE_PATTERN = '^(\\+?91[\\s\\-]?)?[6-9]\\d{4}[\\s\\-]?\\d{5}$';

export type BookingTripType = 'airport' | 'outstation' | 'local' | 'package';

export interface BookingPayload {
  name: string;
  phone: string;
  tripType: BookingTripType;
  pickup: string;
  drop?: string;
  /** YYYY-MM-DD */
  travelDate: string;
  /** HH:MM, 24-hour */
  pickupTime?: string;
  returnDate?: string;
  car?: string;
  passengers?: number;
  notes?: string;
  /** Honeypot field: must stay empty */
  website?: string;
}

/** How the refundable advance can be paid (from the server; null = no advance). */
export interface BookingPaymentOptions {
  /** In paise: 10000 = ₹100 */
  amount: number;
  /** Razorpay checkout (UPI, cards, net banking) is set up */
  online: boolean;
  /** Razorpay test keys: no real money moves */
  testMode: boolean;
  /** Pay to our UPI ID by QR, then type the UPI reference */
  upi: boolean;
}

export type BookingPaymentStatus = 'UNPAID' | 'SUBMITTED' | 'PAID' | 'REFUND_PENDING' | 'REFUNDED';

export interface BookingResult extends Omit<EnquiryResult, 'id'> {
  /** Booking code shown to the customer, e.g. KB-7Q4M2X */
  ref?: string;
  payment?: BookingPaymentOptions | null;
}

export async function submitBooking(payload: BookingPayload): Promise<BookingResult> {
  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as Partial<BookingResult>;
    if (!res.ok) {
      return {
        ok: false,
        error: data.error ?? 'Something went wrong. Please try again or call us.',
        fieldErrors: data.fieldErrors,
      };
    }
    return { ok: true, ref: data.ref, payment: data.payment ?? null };
  } catch {
    return {
      ok: false,
      error: 'Could not reach the server. Check your connection, or book on WhatsApp.',
    };
  }
}

/** Today's date in India as YYYY-MM-DD (the booking form's earliest date). */
export function todayInIndia(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
}

interface ApiReply {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  paymentStatus?: BookingPaymentStatus;
}

/** Small JSON helper for the payment calls: never throws, always returns { ok, error? }. */
async function bookingApi<T extends object>(
  path: string,
  body?: unknown,
): Promise<ApiReply & Partial<T>> {
  try {
    const res = await fetch(`/api/bookings/${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as ApiReply & Partial<T>;
    if (!res.ok) return { ...data, ok: false, error: data.error ?? 'Something went wrong.' };
    return { ...data, ok: true };
  } catch {
    const offline: ApiReply = {
      ok: false,
      error: 'Could not reach the server. Check your connection.',
    };
    return offline as ApiReply & Partial<T>;
  }
}

export interface RazorpayOrderInfo {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { name: string; contact: string };
}

export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export const startOnlinePayment = (ref: string) =>
  bookingApi<RazorpayOrderInfo>(`${encodeURIComponent(ref)}/order`, {});

export const verifyOnlinePayment = (ref: string, payment: RazorpaySuccess) =>
  bookingApi(`${encodeURIComponent(ref)}/verify`, payment);

export interface UpiQrInfo {
  upiId: string;
  amount: number;
  link: string;
  svg: string;
}

export const getUpiQr = (ref: string) => bookingApi<UpiQrInfo>(`${encodeURIComponent(ref)}/upi`);

export const submitUpiRef = (ref: string, utr: string) =>
  bookingApi(`${encodeURIComponent(ref)}/upi-ref`, { utr });
