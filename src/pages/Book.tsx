import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type Ref } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarCheck,
  Car,
  CheckCircle2,
  Loader2,
  MapPinned,
  Phone,
  PhoneCall,
  Plane,
  Route,
} from 'lucide-react';
import Seo from '../components/Seo';
import PageBanner from '../components/PageBanner';
import FormStatus from '../components/FormStatus';
import FieldError from '../components/FieldError';
import AdvancePayment from '../components/AdvancePayment';
import { WhatsAppIcon } from '../components/Icons';
import { fleet } from '../data/fleet';
import { phoneLink, site, whatsappLink } from '../data/site';
import {
  PHONE_PATTERN,
  submitBooking,
  todayInIndia,
  type BookingPayload,
  type BookingPaymentOptions,
  type BookingPaymentStatus,
  type BookingTripType,
} from '../lib/api';
import type { Status } from '../hooks/useEnquiry';

const tripTypes: { value: BookingTripType; label: string; hint: string; icon: typeof Plane }[] = [
  { value: 'airport', label: 'Airport / station', hint: 'Drop or pickup', icon: Plane },
  { value: 'outstation', label: 'Outstation', hint: 'One-way or round trip', icon: Route },
  { value: 'local', label: 'Local ride', hint: 'Within Jamshedpur', icon: Car },
  { value: 'package', label: 'Tour package', hint: 'Puri, Deoghar & more', icon: MapPinned },
];

const isTripType = (v: string | null): v is BookingTripType => tripTypes.some((t) => t.value === v);

const dropLabel: Record<BookingTripType, string> = {
  airport: 'Airport / station or drop address',
  outstation: 'Destination',
  local: 'Drop location (optional)',
  package: 'Places you want to visit',
};

/** 2026-12-24 → Thu, 24 Dec 2026 */
const prettyDate = (ymd: string) =>
  new Date(`${ymd}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

/** 18:30 → 6:30 pm */
const prettyTime = (hm: string) => {
  const [h = 0, m = 0] = hm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};

/**
 * /book: customers pre-book a car for a future date. Saved to the Booking table and shown
 * to staff at /admin/bookings. Accepts ?type=outstation&car=SUV%20(Ertiga)&date=2027-01-05
 */
export default function Book() {
  const [params] = useSearchParams();
  const typeParam = params.get('type');
  const carParam = params.get('car');
  const empty = {
    tripType: (isTripType(typeParam) ? typeParam : 'outstation') as BookingTripType,
    pickup: '',
    drop: '',
    travelDate: params.get('date') ?? '',
    pickupTime: '',
    returnDate: '',
    car: carParam && fleet.some((v) => v.name === carParam) ? carParam : '',
    passengers: '2',
    name: '',
    phone: '',
    notes: '',
    website: '',
  };
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [booked, setBooked] = useState<{
    ref: string;
    details: BookingPayload;
    payment: BookingPaymentOptions | null;
  } | null>(null);
  // Set after load (not during prerender), so the earliest date is today, not the build day
  const [today, setToday] = useState<string>();
  useEffect(() => setToday(todayInIndia()), []);

  const doneRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (booked) doneRef.current?.focus();
  }, [booked]);

  const set =
    (k: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((s) => ({ ...s, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const details: BookingPayload = {
      name: form.name,
      phone: form.phone,
      tripType: form.tripType,
      pickup: form.pickup,
      drop: form.drop || undefined,
      travelDate: form.travelDate,
      pickupTime: form.pickupTime || undefined,
      returnDate: (form.tripType === 'outstation' && form.returnDate) || undefined,
      car: form.car || undefined,
      passengers: Number(form.passengers) || undefined,
      notes: form.notes || undefined,
      website: form.website,
    };
    setStatus('loading');
    setError(null);
    setFieldErrors({});
    const res = await submitBooking(details);
    if (res.ok && res.ref) {
      setStatus('success');
      setBooked({ ref: res.ref, details, payment: res.payment ?? null });
      window.scrollTo({ top: 0 });
      return;
    }
    setStatus('error');
    setError(res.error ?? 'Something went wrong.');
    setFieldErrors(res.fieldErrors ?? {});
  };

  const err = (k: string) =>
    fieldErrors[k] ? { 'aria-invalid': true, 'aria-describedby': `${k}-error` } : {};

  return (
    <>
      <Seo
        title="Pre-book a car with driver"
        description="Book your Kaanha car in advance for any date: airport and station transfers, outstation trips, local rides and tour packages from Jamshedpur."
      />
      <PageBanner
        title="Pre-book your ride"
        intro="Travelling on a later date? Book your car now. A small refundable advance confirms it, and we call you to confirm the car and the fare."
        crumbs={[{ label: 'Book a ride' }]}
      />

      <div className="container-site section grid gap-10 lg:grid-cols-[1fr_340px]">
        {booked ? (
          <BookingDone
            headingRef={doneRef}
            bookingRef={booked.ref}
            details={booked.details}
            payment={booked.payment}
            onAgain={() => {
              setBooked(null);
              setStatus('idle');
              setForm({ ...empty, name: form.name, phone: form.phone });
            }}
          />
        ) : (
          <section
            aria-labelledby="book-title"
            className="rounded-card-lg border border-line bg-white p-6 sm:p-8"
          >
            <h2 id="book-title" className="text-2xl font-bold">
              Booking details
            </h2>
            <p className="mt-1 text-muted">
              Fields marked <span aria-hidden="true">*</span>
              <span className="sr-only">with an asterisk</span> are required.
            </p>

            <form onSubmit={onSubmit} className="mt-6 space-y-8">
              {/* Trip */}
              <fieldset>
                <legend className="field-label">
                  Kind of trip <span aria-hidden="true">*</span>
                </legend>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {tripTypes.map((t) => (
                    <label key={t.value} className="relative cursor-pointer">
                      <input
                        aria-label={`${t.label}: ${t.hint}`}
                        type="radio"
                        name="tripType"
                        value={t.value}
                        checked={form.tripType === t.value}
                        onChange={set('tripType')}
                        className="peer sr-only"
                      />
                      <span className="flex h-full flex-col gap-1 rounded-input border border-line p-3 transition-colors hover:border-teal peer-checked:border-teal peer-checked:bg-teal/5 peer-checked:shadow-[inset_0_0_0_1px_theme(colors.teal.DEFAULT)] peer-focus-visible:ring-2 peer-focus-visible:ring-teal">
                        <t.icon className="h-5 w-5 text-saffron-deep" aria-hidden="true" />
                        <span className="text-[15px] font-semibold text-ink">{t.label}</span>
                        <span className="text-xs text-muted">{t.hint}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="pickup" className="field-label">
                    Pickup location <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pickup"
                    className="field"
                    required
                    maxLength={160}
                    placeholder="e.g. Sakchi, Jamshedpur or your full address"
                    value={form.pickup}
                    onChange={set('pickup')}
                    {...err('pickup')}
                  />
                  <FieldError id="pickup-error" message={fieldErrors.pickup} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="drop" className="field-label">
                    {dropLabel[form.tripType]}{' '}
                    {form.tripType !== 'local' && <span aria-hidden="true">*</span>}
                  </label>
                  <input
                    id="drop"
                    className="field"
                    required={form.tripType !== 'local'}
                    maxLength={160}
                    placeholder={
                      form.tripType === 'airport'
                        ? 'e.g. Birsa Munda Airport, Ranchi or Tatanagar station'
                        : form.tripType === 'package'
                          ? 'e.g. Puri and Konark'
                          : form.tripType === 'local'
                            ? 'e.g. Bistupur'
                            : 'e.g. Ranchi, Deoghar, Kolkata'
                    }
                    value={form.drop}
                    onChange={set('drop')}
                    {...err('drop')}
                  />
                  <FieldError id="drop-error" message={fieldErrors.drop} />
                </div>
                <div>
                  <label htmlFor="travelDate" className="field-label">
                    Travel date <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="travelDate"
                    type="date"
                    className="field"
                    required
                    min={today}
                    value={form.travelDate}
                    onChange={set('travelDate')}
                    {...err('travelDate')}
                  />
                  <FieldError id="travelDate-error" message={fieldErrors.travelDate} />
                </div>
                <div>
                  <label htmlFor="pickupTime" className="field-label">
                    Pickup time
                  </label>
                  <input
                    id="pickupTime"
                    type="time"
                    className="field"
                    value={form.pickupTime}
                    onChange={set('pickupTime')}
                    {...err('pickupTime')}
                  />
                  <FieldError id="pickupTime-error" message={fieldErrors.pickupTime} />
                </div>
                {form.tripType === 'outstation' && (
                  <div>
                    <label htmlFor="returnDate" className="field-label">
                      Return date <span className="font-normal text-muted">(round trip)</span>
                    </label>
                    <input
                      id="returnDate"
                      type="date"
                      className="field"
                      min={form.travelDate || today}
                      value={form.returnDate}
                      onChange={set('returnDate')}
                      aria-describedby={
                        fieldErrors.returnDate ? 'returnDate-error' : 'returnDate-hint'
                      }
                      aria-invalid={!!fieldErrors.returnDate || undefined}
                    />
                    {fieldErrors.returnDate ? (
                      <FieldError id="returnDate-error" message={fieldErrors.returnDate} />
                    ) : (
                      <p id="returnDate-hint" className="mt-1 text-xs text-muted">
                        Leave empty for a one-way trip.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Car */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="car" className="field-label">
                    Car
                  </label>
                  <select id="car" className="field" value={form.car} onChange={set('car')}>
                    <option value="">Not sure, suggest one</option>
                    {fleet.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name}, {v.seats} seats
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="passengers" className="field-label">
                    Passengers
                  </label>
                  <input
                    id="passengers"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={60}
                    className="field"
                    value={form.passengers}
                    onChange={set('passengers')}
                    {...err('passengers')}
                  />
                  <FieldError id="passengers-error" message={fieldErrors.passengers} />
                </div>
              </div>

              {/* Contact */}
              <div className="grid gap-5 border-t border-line pt-8 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="field-label">
                    Your name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="name"
                    className="field"
                    required
                    maxLength={80}
                    autoComplete="name"
                    value={form.name}
                    onChange={set('name')}
                    {...err('name')}
                  />
                  <FieldError id="name-error" message={fieldErrors.name} />
                </div>
                <div>
                  <label htmlFor="phone" className="field-label">
                    Mobile number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    className="field"
                    required
                    pattern={PHONE_PATTERN}
                    title="10-digit Indian mobile number"
                    autoComplete="tel"
                    placeholder="10-digit mobile (WhatsApp preferred)"
                    value={form.phone}
                    onChange={set('phone')}
                    {...err('phone')}
                  />
                  <FieldError id="phone-error" message={fieldErrors.phone} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="notes" className="field-label">
                    Anything else?
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    maxLength={1000}
                    className="field resize-y py-3"
                    placeholder="Flight or train number, luggage, elders travelling, stops on the way..."
                    value={form.notes}
                    onChange={set('notes')}
                    {...err('notes')}
                  />
                  <FieldError id="notes-error" message={fieldErrors.notes} />
                </div>
              </div>

              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={set('website')}
                />
              </div>

              {status === 'error' && <FormStatus status={status} error={error} successText="" />}

              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <button
                  type="submit"
                  className="btn-primary w-full sm:w-auto"
                  disabled={status === 'loading'}
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Booking...
                    </>
                  ) : (
                    <>
                      <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                      Pre-book my ride
                    </>
                  )}
                </button>
                <p className="text-sm text-muted">
                  Next: a small refundable advance to confirm. By booking you agree to our{' '}
                  <Link to="/terms" className="text-teal underline">
                    terms
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy-policy" className="text-teal underline">
                    privacy policy
                  </Link>
                  .
                </p>
              </div>
            </form>
          </section>
        )}

        <aside aria-label="How pre-booking works" className="space-y-5">
          <div className="rounded-card-lg border border-line bg-white p-6">
            <h2 className="text-lg font-bold">How it works</h2>
            <ol className="mt-4 space-y-4">
              {[
                ['Book', 'Tell us the date, pickup and where you are going.'],
                ['We call you', 'We confirm the car and give you a clear fare.'],
                ['Ride day', 'Your driver reaches the pickup on time.'],
              ].map(([title, text], i) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-saffron/20 font-heading text-sm font-bold text-saffron-deep">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-semibold text-ink">{title}</span>
                    <span className="text-sm text-muted">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-card-lg bg-teal p-6 text-white">
            <h2 className="text-lg font-bold text-white">Travelling today?</h2>
            <p className="mt-1 text-white/80">
              For a ride in the next few hours, call us directly.
            </p>
            <a href={phoneLink} className="btn-primary mt-4 w-full">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {site.phone.display}
            </a>
            <a
              href={whatsappLink(site.bookingWhatsAppMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost-light mt-3 w-full"
            >
              <WhatsAppIcon className="h-5 w-5" />
              WhatsApp us
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}

function BookingDone({
  headingRef,
  bookingRef,
  details: d,
  payment,
  onAgain,
}: {
  headingRef: Ref<HTMLHeadingElement>;
  bookingRef: string;
  details: BookingPayload;
  payment: BookingPaymentOptions | null;
  onAgain: () => void;
}) {
  const [paymentStatus, setPaymentStatus] = useState<BookingPaymentStatus>('UNPAID');
  const needsAdvance = !!payment && (payment.online || payment.upi);
  const confirmed = paymentStatus === 'PAID';
  const trip = tripTypes.find((t) => t.value === d.tripType)?.label ?? d.tripType;
  const when = `${prettyDate(d.travelDate)}${d.pickupTime ? `, ${prettyTime(d.pickupTime)}` : ''}`;
  const rows: [string, string | undefined][] = [
    ['Trip', trip],
    ['Date', when],
    ['Return', d.returnDate ? prettyDate(d.returnDate) : undefined],
    ['Pickup', d.pickup],
    ['Going to', d.drop],
    ['Car', d.car ?? 'You suggest'],
    ['Passengers', d.passengers ? String(d.passengers) : undefined],
  ];
  const waText = [
    `Namaste! I have pre-booked a ride on your website. Booking code: ${bookingRef}`,
    `${trip} on ${when}`,
    `From: ${d.pickup}${d.drop ? `\nTo: ${d.drop}` : ''}`,
    `Name: ${d.name}`,
  ].join('\n');

  return (
    <section
      aria-labelledby="done-title"
      className="rounded-card-lg border border-line bg-white p-6 sm:p-8"
    >
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-pill bg-whatsapp/15">
        <CheckCircle2 className="h-8 w-8 text-whatsapp-deep" aria-hidden="true" />
      </span>
      <h2
        id="done-title"
        ref={headingRef}
        tabIndex={-1}
        className="mt-4 text-2xl font-bold outline-none"
        role="status"
      >
        {`Thank you, ${d.name.split(' ')[0]}! `}
        {confirmed
          ? 'Your ride is booked.'
          : !needsAdvance
            ? 'Your ride is pre-booked.'
            : paymentStatus === 'SUBMITTED'
              ? 'Your booking is saved.'
              : 'Your booking is saved. One step left.'}
      </h2>
      <p className="mt-2 text-muted">
        We will call you on <span className="font-medium text-ink">{d.phone}</span> to confirm the
        car and the fare.
      </p>

      {needsAdvance && payment && (
        <AdvancePayment
          bookingRef={bookingRef}
          options={payment}
          status={paymentStatus}
          onStatus={setPaymentStatus}
        />
      )}

      <div className="mt-6 rounded-input border border-dashed border-saffron bg-saffron/10 px-5 py-4">
        <p className="text-sm text-muted">Your booking code</p>
        <p className="font-mono text-3xl font-bold tracking-wider text-teal-dark">{bookingRef}</p>
        <p className="mt-1 text-xs text-muted">Keep it handy when you call us.</p>
      </div>

      <dl className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {rows
          .filter((r): r is [string, string] => !!r[1])
          .map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{k}</dt>
              <dd className="text-ink">{v}</dd>
            </div>
          ))}
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={whatsappLink(waText)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-whatsapp"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Send details on WhatsApp
        </a>
        <a href={phoneLink} className="btn-outline">
          <PhoneCall className="h-4 w-4" aria-hidden="true" />
          Call us
        </a>
        <button type="button" onClick={onAgain} className="btn-outline">
          Book another ride
        </button>
      </div>
    </section>
  );
}
