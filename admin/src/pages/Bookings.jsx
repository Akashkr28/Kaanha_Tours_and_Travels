import { useEffect, useMemo, useState } from 'react';
import { deleteBooking, listBookings, markAdvanceReceived, refundAdvance, updateBooking } from '../api/client.js';
import { Badge, ErrorBanner, FilterTabs, PageHeader, SummaryStrip, rupees } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';

const TRIP = {
  airport: 'Airport / station',
  outstation: 'Outstation',
  local: 'Local ride',
  package: 'Tour package',
};

// Refundable advance, see /refund-policy on the website
const PAYMENT = {
  UNPAID: { label: 'Advance not paid', tone: 'neutral' },
  SUBMITTED: { label: 'UPI advance to check', tone: 'warning' },
  PAID: { label: 'Advance paid', tone: 'success' },
  REFUND_PENDING: { label: 'Refund in progress', tone: 'info' },
  REFUNDED: { label: 'Advance refunded', tone: 'neutral' },
};

const STATUS = {
  NEW: { label: 'New, call customer', tone: 'warning' },
  CONFIRMED: { label: 'Confirmed', tone: 'info' },
  COMPLETED: { label: 'Completed', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'neutral' },
};

// Today in India as YYYY-MM-DD (bookings store plain dates)
const todayInIndia = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const addDays = (ymd, n) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const asDate = (ymd) => new Date(`${ymd}T00:00:00`);
const prettyDate = (ymd) => asDate(ymd).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const prettyTime = (hm) => {
  if (!hm) return '';
  const [h, m] = hm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
const bookedOn = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

function daysAway(ymd, today) {
  const n = Math.round((asDate(ymd) - asDate(today)) / 86400000);
  if (n === 0) return { text: 'Today', tone: 'danger' };
  if (n === 1) return { text: 'Tomorrow', tone: 'warning' };
  if (n > 1) return { text: `In ${n} days`, tone: n <= 7 ? 'warning' : 'neutral' };
  return { text: `${-n} day${n === -1 ? '' : 's'} ago`, tone: 'neutral' };
}

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('UPCOMING');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const today = todayInIndia();

  useEffect(() => {
    listBookings()
      .then(setBookings)
      .catch((err) => setError(err.response?.data?.error || err.message))
      .finally(() => setLoading(false));
  }, []);

  const isOpen = (b) => b.status === 'NEW' || b.status === 'CONFIRMED';
  const groups = useMemo(() => {
    const upcoming = bookings.filter((b) => isOpen(b) && b.travelDate >= today);
    const past = bookings
      .filter((b) => !upcoming.includes(b))
      .sort((a, b) => (a.travelDate < b.travelDate ? 1 : -1)); // most recent first
    return {
      UPCOMING: upcoming,
      NEW: upcoming.filter((b) => b.status === 'NEW'),
      PAST: past,
      ALL: [...upcoming, ...past],
    };
  }, [bookings, today]);
  const shown = groups[filter];

  const newCount = groups.NEW.length;
  const weekCount = groups.UPCOMING.filter((b) => b.travelDate <= addDays(today, 7)).length;
  const missed = bookings.filter((b) => isOpen(b) && b.travelDate < today).length;
  const toCheck = bookings.filter((b) => b.paymentStatus === 'SUBMITTED').length;
  const replace = (updated) => setBookings((list) => list.map((b) => (b.id === updated.id ? updated : b)));

  const save = async (id, data) => {
    setError('');
    try {
      const updated = await updateBooking(id, data);
      setBookings((list) => list.map((b) => (b.id === id ? updated : b)));
      return true;
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      return false;
    }
  };

  const remove = async (b) => {
    if (!window.confirm(`Delete booking ${b.ref} for ${b.name}? This cannot be undone. To keep a record, mark it Cancelled instead.`)) return;
    try {
      await deleteBooking(b.id);
      setBookings((list) => list.filter((x) => x.id !== b.id));
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  return (
    <div>
      <PageHeader title="Website bookings" subtitle="Rides customers pre-booked on kaanhatravels.com/book, soonest first.">
        <a href="/book" target="_blank" rel="noreferrer" className="btn-secondary">
          <Icon name="external" className="h-4 w-4" />
          Open booking page
        </a>
      </PageHeader>

      <ErrorBanner>{error}</ErrorBanner>

      <SummaryStrip
        items={[
          { label: 'New, waiting for a call', value: newCount, className: newCount ? 'text-accent-700' : 'text-brand-900' },
          { label: 'Rides in the next 7 days', value: weekCount },
          { label: 'Upcoming in total', value: groups.UPCOMING.length },
        ]}
      />

      {toCheck > 0 && (
        <p className="mb-4 rounded-lg border border-accent-300/70 bg-accent-50 px-4 py-2.5 text-sm text-accent-700">
          {toCheck} UPI advance{toCheck === 1 ? '' : 's'} to check: find the UPI reference in the bank app, then press “Advance received”.
        </p>
      )}

      {missed > 0 && (
        <p className="mb-4 rounded-lg border border-accent-300/70 bg-accent-50 px-4 py-2.5 text-sm text-accent-700">
          {missed} past booking{missed === 1 ? ' is' : 's are'} still New or Confirmed. Mark {missed === 1 ? 'it' : 'them'} Completed or Cancelled under “Past”.
        </p>
      )}

      <div className="mb-4">
        <FilterTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'UPCOMING', label: 'Upcoming', count: groups.UPCOMING.length },
            { value: 'NEW', label: 'New', count: newCount },
            { value: 'PAST', label: 'Past & closed' },
            { value: 'ALL', label: 'All' },
          ]}
        />
      </div>

      <ul className="space-y-3">
        {shown.map((b) => (
          <BookingCard key={b.id} b={b} today={today} onSave={save} onReplace={replace} onError={setError} onDelete={() => remove(b)} />
        ))}
      </ul>

      {!loading && shown.length === 0 && (
        <div className="card py-10 text-center text-sm text-slate-500">
          {bookings.length === 0
            ? 'No bookings yet. When a customer pre-books on the website, it shows up here.'
            : 'No bookings in this view.'}
        </div>
      )}
    </div>
  );
}

function BookingCard({ b, today, onSave, onReplace, onError, onDelete }) {
  const [note, setNote] = useState(b.staffNote || '');
  const [savingNote, setSavingNote] = useState(false);
  const away = daysAway(b.travelDate, today);
  const status = STATUS[b.status] || STATUS.NEW;
  const digits = b.phone.replace(/\D/g, '');
  const waText = `Namaste ${b.name.split(' ')[0]}, this is Kaanha Tours and Travels about your booking ${b.ref} on ${prettyDate(b.travelDate)}.`;
  const noteChanged = note.trim() !== (b.staffNote || '');
  const date = asDate(b.travelDate);
  const closed = b.status === 'COMPLETED' || b.status === 'CANCELLED';

  return (
    <li className={`card !mb-0 !p-0 ${closed ? 'opacity-75' : ''}`}>
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
        {/* Date */}
        <div className="flex shrink-0 items-center gap-3 sm:w-24 sm:flex-col sm:items-start sm:gap-1">
          <div className="w-16 rounded-lg border border-slate-200 text-center">
            <p className="rounded-t-lg bg-brand-800 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
              {date.toLocaleDateString('en-IN', { month: 'short' })}
            </p>
            <p className="py-1 font-heading text-2xl font-bold leading-none text-brand-900">{date.getDate()}</p>
            <p className="pb-1 text-[11px] text-slate-500">{date.toLocaleDateString('en-IN', { weekday: 'short' })}</p>
          </div>
          {!closed && <Badge tone={away.tone}>{away.text}</Badge>}
        </div>

        {/* Details */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-slate-900">{b.name}</p>
            <Badge tone={status.tone}>{status.label}</Badge>
            {b.advanceAmount > 0 && <Badge tone={(PAYMENT[b.paymentStatus] || PAYMENT.UNPAID).tone}>{(PAYMENT[b.paymentStatus] || PAYMENT.UNPAID).label}</Badge>}
            <span className="font-mono text-xs text-slate-400">{b.ref}</span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            <span className="font-medium text-slate-800">{TRIP[b.tripType] || b.tripType}</span>
            {b.pickupTime && <> · pickup {prettyTime(b.pickupTime)}</>}
            {b.returnDate && <> · return {prettyDate(b.returnDate)}</>}
          </p>
          <p className="mt-1 text-sm text-slate-700">
            {b.pickup}
            {b.drop && (
              <>
                <span className="mx-1.5 text-slate-400" aria-label="to">→</span>
                {b.drop}
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {b.car || 'Car not chosen'}
            {b.passengers ? ` · ${b.passengers} passenger${b.passengers === 1 ? '' : 's'}` : ''} · booked {bookedOn(b.createdAt)}
          </p>
          {b.notes && (
            <p className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
              <span className="font-medium">Customer note: </span>
              {b.notes}
            </p>
          )}

          {b.advanceAmount > 0 && b.paymentStatus !== 'UNPAID' && <AdvancePanel b={b} onReplace={onReplace} onError={onError} />}

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor={`note-${b.id}`}>Staff note for {b.ref}</label>
            <input
              id={`note-${b.id}`}
              className="field-input"
              placeholder="Staff note, e.g. driver Ramesh, Ertiga JH05…, fare ₹4,500"
              maxLength={1000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            {noteChanged && (
              <button
                type="button"
                className="btn-secondary shrink-0"
                disabled={savingNote}
                onClick={async () => {
                  setSavingNote(true);
                  await onSave(b.id, { staffNote: note });
                  setSavingNote(false);
                }}
              >
                {savingNote ? 'Saving…' : 'Save note'}
              </button>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 flex-wrap items-start gap-2 sm:w-44 sm:flex-col sm:items-stretch">
          <a href={`tel:+${digits}`} className="btn-primary">
            Call {b.phone.replace(/^\+91/, '')}
          </a>
          <a href={`https://wa.me/${digits}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer" className="btn-secondary">
            WhatsApp
          </a>
          <label className="sr-only" htmlFor={`status-${b.id}`}>Status of {b.ref}</label>
          <select
            id={`status-${b.id}`}
            className="field-input w-auto sm:w-full"
            value={b.status}
            onChange={(e) => onSave(b.id, { status: e.target.value })}
          >
            <option value="NEW">New</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          {b.paymentStatus === 'UNPAID' && (
          <button type="button" onClick={onDelete} className="rounded px-2 py-1 text-left text-sm font-medium text-red-600 hover:bg-red-50">
            Delete
          </button>
          )}
        </div>
      </div>
    </li>
  );
}

// Advance payment: what came in, and the buttons to confirm a UPI payment or refund it
function AdvancePanel({ b, onReplace, onError }) {
  const [busy, setBusy] = useState(false);
  const amount = rupees(b.advanceAmount / 100);
  const run = async (fn) => {
    setBusy(true);
    onError('');
    try {
      onReplace(await fn());
    } catch (err) {
      onError(err.response?.data?.error || err.message);
    } finally {
      setBusy(false);
    }
  };

  const received = () => run(() => markAdvanceReceived(b.id));
  const refund = () => {
    if (b.paymentMethod === 'RAZORPAY') {
      const note = window.prompt(`Refund ${amount} to ${b.name} through Razorpay? It goes back to the card, bank or UPI they paid with.\n\nReason (optional):`, 'Cancelled by customer');
      if (note === null) return;
      run(() => refundAdvance(b.id, note));
    } else {
      const note = window.prompt(`First send ${amount} back to ${b.name} from your UPI app. Then type the UPI reference of that refund here:`);
      if (note === null) return;
      if (!note.trim()) return onError('Type the UPI reference of the refund you sent, so there is a record of it.');
      run(() => refundAdvance(b.id, `Sent back by UPI, ref ${note.trim()}`));
    }
  };

  const when = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
      <div className="min-w-0 flex-1 text-slate-700">
        <span className="font-semibold tabular-nums text-slate-900">{amount}</span>{' '}
        {b.paymentStatus === 'SUBMITTED' && <>by UPI, reference <span className="font-mono">{b.upiRef}</span>. Check it in the bank app.</>}
        {b.paymentStatus === 'PAID' && (
          <>paid {b.paymentMethod === 'RAZORPAY' ? 'online' : 'by UPI'}{b.paidAt && ` on ${when(b.paidAt)}`}{b.upiRef && <> · ref <span className="font-mono">{b.upiRef}</span></>}{b.razorpayPaymentId && <> · <span className="font-mono text-xs">{b.razorpayPaymentId}</span></>}</>
        )}
        {b.paymentStatus === 'REFUND_PENDING' && <>refund sent to Razorpay, usually done in 5–7 working days.</>}
        {b.paymentStatus === 'REFUNDED' && <>refunded{b.refundedAt && ` on ${when(b.refundedAt)}`}.</>}
        {b.refundNote && <span className="block text-xs text-slate-500">{b.refundNote}</span>}
      </div>
      {b.paymentStatus === 'SUBMITTED' && (
        <button type="button" className="btn-primary" disabled={busy} onClick={received}>
          {busy ? 'Saving…' : 'Advance received'}
        </button>
      )}
      {b.paymentStatus === 'PAID' && (
        <button type="button" className="btn-secondary" disabled={busy} onClick={refund}>
          {busy ? 'Refunding…' : 'Refund advance'}
        </button>
      )}
    </div>
  );
}
