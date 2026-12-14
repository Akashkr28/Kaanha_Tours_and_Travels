import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Calculator,
  Home,
  MapPin,
  Minus,
  Phone,
  Plus,
  Route,
  Users,
  X,
} from 'lucide-react';
import { WhatsAppIcon } from './Icons';
import { getPlace, ORIGIN_ID, places, regions } from '../data/places';
import { fareRules } from '../data/fares';
import { fleet } from '../data/fleet';
import { phoneLink, site, whatsappLink } from '../data/site';
import { useFares } from '../hooks/useFares';
import { planTrip, quoteTrip } from '../lib/tripPlan';

const MAX_STOPS = 8;
const MAX_DAYS = 30;

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const km = (v: number) => `${Math.round(v).toLocaleString('en-IN')} km`;

const pickable = places.filter((p) => p.id !== ORIGIN_ID);

export interface TripPlannerInitial {
  stops?: string[];
  days?: number;
  returnHome?: boolean;
  /** Travel date, YYYY-MM-DD */
  date?: string;
  travellers?: number;
}

const MAX_TRAVELLERS = 50;

function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

/** Seats in the website fleet row that matches this billing vehicle (e.g. "Ertiga" → 6) */
function seatsFor(vehicleName: string): number | null {
  const name = vehicleName.toLowerCase();
  const row = fleet.find((v) => v.billingMatch.some((w) => name.includes(w.toLowerCase())));
  if (!row) return null;
  const nums = row.seats.match(/\d+/g)?.map(Number) ?? [];
  return nums.length ? Math.max(...nums) : null;
}

/**
 * "Build your own trip": the customer picks stops from Jamshedpur, the planner works out an
 * approximate distance, suggests days and prices it with the live billing Rate Cards.
 */
export default function TripPlanner({
  initial,
  headingLevel = 2,
  showIntro = true,
}: {
  initial?: TripPlannerInitial;
  headingLevel?: 2 | 3;
  showIntro?: boolean;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const Heading = `h${headingLevel}` as const;

  const { status, fares } = useFares();
  const [chosenVehicle, setVehicleId] = useState<number | null>(null);
  const vehicleId = chosenVehicle ?? fares[0]?.id ?? null;
  const fare = fares.find((f) => f.id === vehicleId) ?? null;

  const [stops, setStops] = useState<string[]>(() => {
    const valid = (initial?.stops ?? []).filter((s) => getPlace(s) && s !== ORIGIN_ID);
    return valid.length ? valid.slice(0, MAX_STOPS) : ['deoghar'];
  });
  const [returnHome, setReturnHome] = useState(initial?.returnHome ?? true);
  // null = follow the suggestion as stops change
  const [chosenDays, setDays] = useState<number | null>(initial?.days ?? null);
  const [date, setDate] = useState(
    initial?.date && /^\d{4}-\d{2}-\d{2}$/.test(initial.date) ? initial.date : '',
  );
  const [travellers, setTravellers] = useState(
    Math.min(MAX_TRAVELLERS, Math.max(1, initial?.travellers ?? 2)),
  );
  // Set after mount so prerendered HTML never carries a stale build-time date
  const [minDate, setMinDate] = useState<string>();
  useEffect(() => setMinDate(todayISO()), []);
  const seats = fare ? seatsFor(fare.name) : null;

  const plan = useMemo(() => planTrip(stops, returnHome), [stops, returnHome]);
  // If one-way drops are billed with the empty return, price the return leg too
  const pricedPlan = useMemo(
    () => (!returnHome && fareRules.oneWayBillsReturn ? planTrip(stops, true) : plan),
    [plan, stops, returnHome],
  );
  const suggested = plan?.suggestedDays ?? 1;
  const days = chosenDays ?? suggested;
  const quote = pricedPlan && fare ? quoteTrip(pricedPlan, days, fare) : null;

  const routeText = [
    'Jamshedpur',
    ...stops.map((s) => getPlace(s)?.name ?? s),
    ...(returnHome ? ['Jamshedpur'] : []),
  ].join(' → ');
  const summary =
    plan && quote
      ? `Custom trip: ${routeText}.${date ? ` Starting ${new Date(`${date}T00:00`).toLocaleDateString('en-IN', { dateStyle: 'medium' })},` : ''} ${days} ${days === 1 ? 'day' : 'days'}, ${travellers} ${travellers === 1 ? 'traveller' : 'travellers'}, ${fare?.name}, about ${km(plan.totalKm)}. Website estimate: ${inr.format(quote.low)} – ${inr.format(quote.high)}.`
      : '';

  const updateStop = (i: number, value: string) =>
    setStops((s) => s.map((v, j) => (j === i ? value : v)));
  const moveStop = (i: number, dir: -1 | 1) =>
    setStops((s) => {
      const next = [...s];
      const j = i + dir;
      if (j < 0 || j >= next.length) return s;
      [next[i], next[j]] = [next[j]!, next[i]!];
      return next;
    });
  const removeStop = (i: number) =>
    setStops((s) => (s.length > 1 ? s.filter((_, j) => j !== i) : s));
  const addStop = () =>
    setStops((s) => {
      if (s.length >= MAX_STOPS) return s;
      const last = s[s.length - 1];
      const next = pickable.find((p) => p.id !== last && !s.includes(p.id))?.id ?? pickable[0]!.id;
      return [...s, next];
    });

  return (
    <section aria-labelledby={id('title')} className="section scroll-mt-16" id="trip-planner">
      <div className="container-site">
        {showIntro && (
          <div className="max-w-2xl">
            <p className="eyebrow text-saffron-deep">Build your own trip</p>
            <Heading id={id('title')} className="section-title mt-2">
              Plan your route, see the fare
            </Heading>
            <p className="mt-3 text-[17px] leading-relaxed text-muted">
              Add the places you want to visit from Jamshedpur. We work out the approximate
              distance, suggest the number of days and estimate the fare with our current rates.
            </p>
          </div>
        )}
        {!showIntro && (
          <Heading id={id('title')} className="sr-only">
            Trip planner
          </Heading>
        )}

        <div
          className={`grid overflow-hidden rounded-card-lg border border-line bg-white shadow-card lg:grid-cols-[1.35fr_1fr] ${showIntro ? 'mt-8' : ''}`}
        >
          {/* ── Route builder ───────────────────────────────────────── */}
          <form className="p-6 sm:p-8" onSubmit={(e) => e.preventDefault()}>
            <fieldset>
              <legend className="field-label flex items-center gap-2">
                <Route className="h-4 w-4 text-saffron-deep" aria-hidden="true" />
                Your route
              </legend>

              <ol className="mt-2 space-y-2">
                <li className="flex min-h-tap items-center gap-3 rounded-input bg-page px-4 py-2 text-[15px] font-semibold">
                  <Home className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                  Start: your home in Jamshedpur
                </li>

                {stops.map((stopId, i) => {
                  const selectId = id(`stop-${i}`);
                  return (
                    <li key={`${i}-${stopId}`} className="flex items-center gap-2">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal text-sm font-bold text-saffron"
                        aria-hidden="true"
                      >
                        {i + 1}
                      </span>
                      <label htmlFor={selectId} className="sr-only">
                        Stop {i + 1}
                      </label>
                      <select
                        id={selectId}
                        className="field min-w-0 flex-1"
                        value={stopId}
                        onChange={(e) => updateStop(i, e.target.value)}
                      >
                        {regions.map((region) => {
                          const opts = pickable.filter((p) => p.region === region);
                          return opts.length ? (
                            <optgroup key={region} label={region}>
                              {opts.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name}
                                </option>
                              ))}
                            </optgroup>
                          ) : null;
                        })}
                      </select>
                      <div className="flex shrink-0">
                        <IconButton
                          label={`Move stop ${i + 1} up`}
                          // Phones reorder by changing a stop's place; this keeps the picker wide
                          className="hidden sm:flex"
                          onClick={() => moveStop(i, -1)}
                          disabled={i === 0}
                        >
                          <ArrowUp className="h-4 w-4" aria-hidden="true" />
                        </IconButton>
                        <IconButton
                          label={`Move stop ${i + 1} down`}
                          // Phones reorder by changing a stop's place; this keeps the picker wide
                          className="hidden sm:flex"
                          onClick={() => moveStop(i, 1)}
                          disabled={i === stops.length - 1}
                        >
                          <ArrowDown className="h-4 w-4" aria-hidden="true" />
                        </IconButton>
                        <IconButton
                          label={`Remove stop ${i + 1}`}
                          onClick={() => removeStop(i)}
                          disabled={stops.length === 1}
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </IconButton>
                      </div>
                    </li>
                  );
                })}

                {returnHome && (
                  <li className="flex min-h-tap items-center gap-3 rounded-input bg-page px-4 py-2 text-[15px] font-semibold">
                    <Home className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                    End: back home to Jamshedpur
                  </li>
                )}
              </ol>

              <button
                type="button"
                onClick={addStop}
                disabled={stops.length >= MAX_STOPS}
                className="btn-outline mt-3 w-full sm:w-auto"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add a stop
              </button>
              <p className="mt-2 text-sm text-muted">
                Can&apos;t find your place?{' '}
                <a
                  href={whatsappLink(`Namaste! I want to plan a trip from Jamshedpur to: `)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-teal underline underline-offset-4"
                >
                  Tell us on WhatsApp
                </a>
                .
              </p>
            </fieldset>

            <div className="mt-6 grid gap-5 border-t border-line pt-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="flex min-h-tap cursor-pointer items-center gap-3 text-[15px]">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-teal"
                    checked={returnHome}
                    onChange={(e) => setReturnHome(e.target.checked)}
                  />
                  Return to Jamshedpur at the end
                  <span className="text-sm text-muted">(untick for a one-way drop)</span>
                </label>
              </div>

              <div>
                <label htmlFor={id('vehicle')} className="field-label">
                  Vehicle
                </label>
                <select
                  id={id('vehicle')}
                  className="field"
                  value={vehicleId ?? ''}
                  onChange={(e) => setVehicleId(Number(e.target.value))}
                  disabled={status !== 'ready'}
                >
                  {status === 'loading' && <option>Loading vehicles…</option>}
                  {status === 'unavailable' && <option>Not available right now</option>}
                  {fares.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span id={id('days-label')} className="field-label">
                  Number of days
                </span>
                <div
                  className="flex items-center gap-3"
                  role="group"
                  aria-labelledby={id('days-label')}
                >
                  <IconButton
                    label="One day fewer"
                    onClick={() => setDays((d) => Math.max(1, (d ?? suggested) - 1))}
                    disabled={days <= 1}
                    bordered
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                  <output
                    aria-live="polite"
                    className="min-w-[3rem] text-center text-lg font-semibold"
                  >
                    {days}
                    <span className="sr-only"> {days === 1 ? 'day' : 'days'}</span>
                  </output>
                  <IconButton
                    label="One day more"
                    onClick={() => setDays((d) => Math.min(MAX_DAYS, (d ?? suggested) + 1))}
                    disabled={days >= MAX_DAYS}
                    bordered
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                </div>
                <p className="mt-1.5 text-sm text-muted">
                  Suggested: {suggested} {suggested === 1 ? 'day' : 'days'}
                  {chosenDays !== null && chosenDays !== suggested && (
                    <>
                      {' · '}
                      <button
                        type="button"
                        onClick={() => setDays(null)}
                        className="font-medium text-teal underline underline-offset-4"
                      >
                        use suggestion
                      </button>
                    </>
                  )}
                </p>
              </div>

              <div>
                <label htmlFor={id('date')} className="field-label">
                  Travel date
                </label>
                <input
                  id={id('date')}
                  type="date"
                  className="field"
                  min={minDate}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div>
                <span id={id('travellers-label')} className="field-label">
                  Travellers
                </span>
                <div
                  className="flex items-center gap-3"
                  role="group"
                  aria-labelledby={id('travellers-label')}
                >
                  <IconButton
                    label="Remove a traveller"
                    onClick={() => setTravellers((t) => Math.max(1, t - 1))}
                    disabled={travellers <= 1}
                    bordered
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                  <output
                    aria-live="polite"
                    className="min-w-[3rem] text-center text-lg font-semibold"
                  >
                    {travellers}
                    <span className="sr-only">
                      {' '}
                      {travellers === 1 ? 'traveller' : 'travellers'}
                    </span>
                  </output>
                  <IconButton
                    label="Add a traveller"
                    onClick={() => setTravellers((t) => Math.min(MAX_TRAVELLERS, t + 1))}
                    disabled={travellers >= MAX_TRAVELLERS}
                    bordered
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                </div>
              </div>
            </div>

            {seats !== null && travellers > seats && (
              <p className="mt-4 flex gap-2 rounded-input bg-saffron/15 p-3 text-sm text-ink">
                <Users className="h-4 w-4 shrink-0 text-saffron-deep" aria-hidden="true" />
                {fare?.name} seats up to {seats}. For {travellers} travellers we&apos;ll suggest a
                bigger vehicle such as a tempo traveller. Send the request and we&apos;ll quote for
                it.
              </p>
            )}

            {days < suggested && (
              <p className="mt-4 flex gap-2 rounded-input bg-saffron/15 p-3 text-sm text-ink">
                <AlertTriangle className="h-4 w-4 shrink-0 text-saffron-deep" aria-hidden="true" />
                That&apos;s a tight plan for this route. We suggest {suggested} days so the driving
                stays safe and you have time to sightsee.
              </p>
            )}
          </form>

          {/* ── Estimate ─────────────────────────────────────────────── */}
          <div className="flex flex-col bg-teal p-6 text-white sm:p-8" aria-live="polite">
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-saffron">
              <Calculator className="h-4 w-4" aria-hidden="true" />
              Estimated fare
            </p>

            {status === 'loading' && <p className="mt-4 text-white/80">Loading current rates…</p>}

            {status === 'unavailable' && (
              <div className="mt-4">
                <p className="text-white/85">
                  Online fares aren&apos;t available right now. Call or WhatsApp us with your route
                  for a quick quote.
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  <a href={phoneLink} className="btn-primary">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Call {site.phone.display}
                  </a>
                  <a
                    href={whatsappLink(
                      `Namaste! I'd like a quote for: ${routeText}, ${days} days.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    Send route on WhatsApp
                  </a>
                </div>
              </div>
            )}

            {status === 'ready' && plan && quote && (
              <>
                <p className="mt-3 font-heading text-4xl font-extrabold leading-tight text-white sm:text-[44px]">
                  {inr.format(quote.low)} – {inr.format(quote.high)}
                </p>
                <p className="mt-1 text-sm text-white/75">
                  About {km(plan.totalKm)} · {days} {days === 1 ? 'day' : 'days'} · {fare?.name}
                </p>

                <ol className="mt-5 space-y-1.5 border-t border-white/15 pt-4 text-[15px]">
                  {plan.legs.map((l, i) => (
                    <li key={i} className="flex justify-between gap-3">
                      <span className="flex min-w-0 items-start gap-1.5 text-white/85">
                        <MapPin
                          className="mt-1 h-3.5 w-3.5 shrink-0 text-saffron"
                          aria-hidden="true"
                        />
                        <span>
                          {l.from.name} → {l.to.name}
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold">
                        {l.approx && <span title="Worked out from the map">≈ </span>}
                        {km(l.km)}
                      </span>
                    </li>
                  ))}
                  {plan.totalKm > plan.legs.reduce((s, l) => s + l.km, 0) && (
                    <li className="flex justify-between gap-3 text-white/85">
                      <span className="pl-5">Local sightseeing</span>
                      <span className="shrink-0 font-semibold">
                        {km(plan.totalKm - plan.legs.reduce((s, l) => s + l.km, 0))}
                      </span>
                    </li>
                  )}
                </ol>

                <dl className="mt-4 space-y-1.5 border-t border-white/15 pt-4 text-[15px]">
                  {quote.estimate.lines.map((l) => (
                    <div key={l.label} className="flex justify-between gap-4">
                      <dt className="text-white/80">{l.label}</dt>
                      <dd className="shrink-0 font-semibold">{inr.format(l.amount)}</dd>
                    </div>
                  ))}
                  {quote.estimate.gstPercent > 0 && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-white/80">GST ({quote.estimate.gstPercent}%)</dt>
                      <dd className="shrink-0 font-semibold">{inr.format(quote.estimate.gst)}</dd>
                    </div>
                  )}
                </dl>

                <p className="mt-4 rounded-input bg-white/10 p-3 text-sm leading-relaxed text-white/85">
                  <strong className="text-white">Estimate only.</strong> Your final bill is based on
                  the actual km on the odometer and the days used, plus tolls, parking and permits
                  at actual cost. Route changes, extra stops or waiting time can change the total.
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                  <Link
                    to={`/contact?need=package&vehicle=${encodeURIComponent(fare?.name ?? '')}&message=${encodeURIComponent(summary)}`}
                    className="btn-primary flex-1"
                  >
                    Request this trip
                  </Link>
                  <a
                    href={whatsappLink(`Namaste! ${summary} Please confirm.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp flex-1"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    Ask on WhatsApp
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  bordered,
  className = '',
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  bordered?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`flex h-tap w-tap items-center justify-center rounded-full text-ink transition-colors hover:bg-page disabled:cursor-not-allowed disabled:opacity-30 ${
        bordered ? 'border border-line hover:border-teal' : ''
      } ${className}`}
    >
      {children}
    </button>
  );
}
