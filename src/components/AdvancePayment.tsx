import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, Loader2, QrCode, ShieldCheck } from 'lucide-react';
import FieldError from './FieldError';
import {
  getUpiQr,
  startOnlinePayment,
  submitUpiRef,
  verifyOnlinePayment,
  type BookingPaymentOptions,
  type BookingPaymentStatus,
  type RazorpaySuccess,
  type UpiQrInfo,
} from '../lib/api';

/** Razorpay's checkout script exposes this constructor on window. */
interface RazorpayCheckout {
  open(): void;
  on(event: 'payment.failed', cb: (r: { error: { description?: string } }) => void): void;
}
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckout;
  }
}

let checkoutScript: Promise<void> | null = null;
/** Loads https://checkout.razorpay.com/v1/checkout.js once, only when the customer pays. */
function loadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  checkoutScript ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      checkoutScript = null;
      reject(new Error('Could not load the payment window. Check your connection.'));
    };
    document.head.appendChild(s);
  });
  return checkoutScript;
}

const rupees = (paise: number) =>
  `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

/**
 * Refundable advance after a booking is saved: pay online through Razorpay (UPI, cards,
 * net banking), or scan our UPI QR and type the payment's reference number.
 */
export default function AdvancePayment({
  bookingRef,
  options,
  status,
  onStatus,
}: {
  bookingRef: string;
  options: BookingPaymentOptions;
  status: BookingPaymentStatus;
  onStatus: (s: BookingPaymentStatus) => void;
}) {
  const uid = useId();
  const [busy, setBusy] = useState<'online' | 'upi' | 'utr' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [upi, setUpi] = useState<UpiQrInfo | null>(null);
  const [utr, setUtr] = useState('');
  const [utrError, setUtrError] = useState<string>();
  const amount = rupees(options.amount);

  if (status === 'PAID' || status === 'REFUND_PENDING' || status === 'REFUNDED') {
    return (
      <Notice>
        <strong>{amount} advance received.</strong> Your booking is confirmed. It will be taken off
        your fare on the day.
      </Notice>
    );
  }
  if (status === 'SUBMITTED') {
    return (
      <Notice>
        <strong>Thank you!</strong> We have your UPI reference. We confirm your booking as soon as
        we see the {amount} in our account.
      </Notice>
    );
  }
  if (!options.online && !options.upi) return null;

  const payOnline = async () => {
    setBusy('online');
    setError(null);
    try {
      const [order] = await Promise.all([startOnlinePayment(bookingRef), loadCheckout()]);
      if (!order.ok || !order.orderId || !window.Razorpay) {
        if (order.paymentStatus) onStatus(order.paymentStatus);
        setError(order.error ?? 'Online payment could not start.');
        setBusy(null);
        return;
      }
      const rzp = new window.Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: order.name,
        description: order.description,
        prefill: order.prefill,
        notes: { booking: bookingRef },
        theme: { color: '#0E3B3C' },
        handler: async (payment: RazorpaySuccess) => {
          const res = await verifyOnlinePayment(bookingRef, payment);
          setBusy(null);
          if (res.ok) onStatus('PAID');
          else setError(res.error ?? 'We could not confirm the payment. Please call us.');
        },
        modal: { ondismiss: () => setBusy(null) },
      });
      rzp.on('payment.failed', (r) =>
        setError(r.error.description ?? 'The payment failed. You can try again.'),
      );
      rzp.open();
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  };

  const showUpi = async () => {
    setBusy('upi');
    setError(null);
    const res = await getUpiQr(bookingRef);
    setBusy(null);
    if (res.ok && res.svg && res.link && res.upiId && res.amount) {
      setUpi({ svg: res.svg, link: res.link, upiId: res.upiId, amount: res.amount });
    } else {
      if (res.paymentStatus) onStatus(res.paymentStatus);
      setError(res.error ?? 'Could not load the UPI QR.');
    }
  };

  const sendUtr = async (e: FormEvent) => {
    e.preventDefault();
    setBusy('utr');
    setUtrError(undefined);
    const res = await submitUpiRef(bookingRef, utr);
    setBusy(null);
    if (res.ok) onStatus('SUBMITTED');
    else if (res.fieldErrors?.utr) setUtrError(res.fieldErrors.utr);
    else {
      if (res.paymentStatus) onStatus(res.paymentStatus);
      setError(res.error ?? 'Could not save it.');
    }
  };

  return (
    <div className="mt-6 rounded-input border-2 border-saffron bg-white p-5">
      <h3 className="flex items-center gap-2 text-lg font-bold">
        <ShieldCheck className="h-5 w-5 text-saffron-deep" aria-hidden="true" />
        Confirm with a {amount} refundable advance
      </h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
        <li>Taken off your fare on the day of travel.</li>
        <li>
          Full refund if you cancel at least 24 hours before pickup, or if we can't serve you.
        </li>
        <li>
          <Link to="/refund-policy" className="font-medium text-teal underline">
            Read the refund policy
          </Link>
        </li>
      </ul>
      {options.testMode && (
        <p className="mt-3 rounded-input bg-saffron/15 px-3 py-2 text-sm text-ink">
          <strong>Test mode:</strong> no real money is charged.
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        {options.online && (
          <button type="button" className="btn-primary" disabled={!!busy} onClick={payOnline}>
            {busy === 'online' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <CreditCard className="h-4 w-4" aria-hidden="true" />
            )}
            Pay {amount}: UPI, card or net banking
          </button>
        )}
        {options.upi && !upi && (
          <button
            type="button"
            className={options.online ? 'btn-outline' : 'btn-primary'}
            disabled={!!busy}
            onClick={showUpi}
          >
            {busy === 'upi' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <QrCode className="h-4 w-4" aria-hidden="true" />
            )}
            Pay by scanning a UPI QR
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      {upi && (
        <div className="mt-5 grid gap-5 border-t border-line pt-5 sm:grid-cols-[180px_1fr]">
          <div className="text-center">
            <img
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(upi.svg)}`}
              alt={`UPI QR code to pay ${amount} to ${upi.upiId}`}
              width={180}
              height={180}
              className="mx-auto rounded-input border border-line"
            />
            <a
              href={upi.link}
              className="mt-2 inline-block text-sm font-medium text-teal underline"
            >
              Open in UPI app
            </a>
          </div>
          <form onSubmit={sendUtr}>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-ink">
              <li>
                Scan with GPay, PhonePe, Paytm or any UPI app and pay <strong>{amount}</strong> to{' '}
                <span className="font-mono">{upi.upiId}</span>.
              </li>
              <li>Type the 12-digit UPI reference from the payment receipt below.</li>
            </ol>
            <label htmlFor={`${uid}-utr`} className="field-label mt-4">
              UPI reference number (UTR)
            </label>
            <input
              id={`${uid}-utr`}
              className="field font-mono"
              inputMode="numeric"
              autoComplete="off"
              required
              maxLength={16}
              placeholder="e.g. 412345678901"
              value={utr}
              onChange={(e) => setUtr(e.target.value)}
              aria-invalid={!!utrError || undefined}
              aria-describedby={utrError ? `${uid}-utr-error` : undefined}
            />
            <FieldError id={`${uid}-utr-error`} message={utrError} />
            <button type="submit" className="btn-teal mt-3" disabled={!!busy}>
              {busy === 'utr' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}I
              have paid
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="mt-6 flex gap-3 rounded-input border border-whatsapp/40 bg-whatsapp/10 p-4 text-[15px] text-ink"
    >
      <CheckCircle2 className="h-5 w-5 shrink-0 text-whatsapp-deep" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
