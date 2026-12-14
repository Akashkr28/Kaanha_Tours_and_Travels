import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import Seo from '../components/Seo';
import PageBanner from '../components/PageBanner';
import PackageCard from '../components/PackageCard';
import Reveal from '../components/Reveal';
import { packages, tripTypeLabels, tripTypes } from '../data/packages';
import type { TripType } from '../data/types';
import {
  applyFilters,
  BUDGET_STEP,
  budgetBounds,
  durationOptions,
  PAGE_SIZE,
  parseFilters,
  sortOptions,
  type DurationKey,
  type SortKey,
} from '../lib/packageFilters';
import { formatPrice } from '../lib/format';

const bounds = budgetBounds(packages);

export default function Packages() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);
  const results = useMemo(() => applyFilters(packages, filters), [filters]);
  const [showFilters, setShowFilters] = useState(false);

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const pageItems = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Bring the results back into view when the page number changes
  const resultsRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    resultsRef.current?.scrollIntoView({ block: 'start' });
  }, [page]);

  /** Update one or more params; any filter change resets to page 1. */
  const update = (changes: Record<string, string | null>, opts: { replace?: boolean } = {}) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    }
    if (!('page' in changes)) next.delete('page');
    setParams(next, { replace: opts.replace ?? false, preventScrollReset: true });
  };

  const toggleType = (t: TripType) => {
    const set = new Set(filters.types);
    if (set.has(t)) set.delete(t);
    else set.add(t);
    update({ type: set.size ? tripTypes.filter((x) => set.has(x)).join(',') : null });
  };

  const pageHref = (n: number) => {
    const next = new URLSearchParams(params);
    if (n <= 1) next.delete('page');
    else next.set('page', String(n));
    const qs = next.toString();
    return qs ? `?${qs}` : '?';
  };

  const activeCount =
    filters.types.length + (filters.duration !== 'any' ? 1 : 0) + (filters.budget !== null ? 1 : 0);
  const from = params.get('from');
  const date = params.get('date');
  const travellers = params.get('travellers');
  const trip = params.get('trip');
  const returnDate = params.get('return');
  const fmtDate = (d: string) =>
    new Date(`${d}T00:00`).toLocaleDateString('en-IN', { dateStyle: 'medium' });

  return (
    <>
      <Seo
        title="Tour packages from Jamshedpur"
        description="Browse pilgrimage, hill station, beach and family tour packages from Jamshedpur. Filter by trip type, duration and budget."
      />
      <PageBanner
        title="Tour packages"
        intro="Every package can be tailored. Pick a starting point and we will shape the dates, route and pace around your group. Every package includes a private car and driver; you book your own stays."
        crumbs={[{ label: 'Packages' }]}
      />

      <div className="container-site section">
        {(filters.q || from || date || travellers) && (
          <div className="mb-8 flex flex-wrap items-center gap-2 rounded-card border border-line bg-white p-4 text-[15px]">
            <span className="font-semibold">Your search:</span>
            {trip === 'one-way' && <SearchTag label="One way" />}
            {trip === 'round-trip' && <SearchTag label="Round trip" />}
            {from && <SearchTag label={`From ${from}`} />}
            {filters.q && <SearchTag label={`To ${filters.q}`} />}
            {date && (
              <SearchTag
                label={trip === 'round-trip' ? `Departs ${fmtDate(date)}` : fmtDate(date)}
              />
            )}
            {trip === 'round-trip' && returnDate && (
              <SearchTag label={`Returns ${fmtDate(returnDate)}`} />
            )}
            {travellers && (
              <SearchTag
                label={`${travellers} ${travellers === '1' ? 'traveller' : 'travellers'}`}
              />
            )}
            <button
              type="button"
              onClick={() =>
                update({
                  to: null,
                  from: null,
                  date: null,
                  return: null,
                  trip: null,
                  travellers: null,
                })
              }
              className="ml-auto inline-flex min-h-tap items-center gap-1 rounded-pill px-3 font-medium text-teal hover:text-saffron-deep"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Clear search
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          {/* Filters */}
          <aside aria-labelledby="filters-title">
            <button
              type="button"
              className="btn-outline w-full lg:hidden"
              aria-expanded={showFilters}
              aria-controls="filters-panel"
              onClick={() => setShowFilters((v) => !v)}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              {showFilters ? 'Hide filters' : 'Show filters'}
              {activeCount > 0 && ` (${activeCount})`}
            </button>

            <div
              id="filters-panel"
              className={`${showFilters ? 'block' : 'hidden'} mt-4 rounded-card border border-line bg-white p-6 lg:sticky lg:top-24 lg:mt-0 lg:block`}
            >
              <div className="flex items-center justify-between">
                <h2 id="filters-title" className="text-lg font-bold">
                  Filters
                </h2>
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={() => update({ type: null, duration: null, budget: null })}
                    className="inline-flex min-h-tap items-center px-2 text-sm font-medium text-teal underline underline-offset-4 hover:text-saffron-deep"
                  >
                    Reset
                  </button>
                )}
              </div>

              <fieldset className="mt-4">
                <legend className="text-sm font-semibold uppercase tracking-wider text-muted">
                  Trip type
                </legend>
                <div className="mt-2">
                  {tripTypes.map((t) => (
                    <label
                      key={t}
                      className="flex min-h-tap cursor-pointer items-center gap-3 text-[15px]"
                    >
                      <input
                        type="checkbox"
                        className="h-5 w-5 rounded border-line accent-teal"
                        checked={filters.types.includes(t)}
                        onChange={() => toggleType(t)}
                      />
                      {tripTypeLabels[t]}
                      <span className="ml-auto text-sm text-muted">
                        {packages.filter((p) => p.type.includes(t)).length}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-6 border-t border-line pt-5">
                <legend className="text-sm font-semibold uppercase tracking-wider text-muted">
                  Duration
                </legend>
                <div className="mt-2">
                  {durationOptions.map((d) => (
                    <label
                      key={d.value}
                      className="flex min-h-tap cursor-pointer items-center gap-3 text-[15px]"
                    >
                      <input
                        type="radio"
                        name="duration"
                        className="h-5 w-5 accent-teal"
                        checked={filters.duration === d.value}
                        onChange={() =>
                          update({ duration: d.value === 'any' ? null : (d.value as DurationKey) })
                        }
                      />
                      {d.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <BudgetSlider
                value={filters.budget}
                onChange={(v) =>
                  update({ budget: v === null ? null : String(v) }, { replace: true })
                }
              />
            </div>
          </aside>

          {/* Results */}
          <section aria-labelledby="results-title" ref={resultsRef} className="scroll-mt-24">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 id="results-title" className="text-lg font-semibold" aria-live="polite">
                {results.length} {results.length === 1 ? 'package' : 'packages'} found
              </h2>
              <div className="flex items-center gap-3">
                <label htmlFor="sort" className="shrink-0 text-[15px] font-medium">
                  Sort by
                </label>
                <select
                  id="sort"
                  className="field w-full sm:w-60"
                  value={filters.sort}
                  onChange={(e) =>
                    update({
                      sort: e.target.value === 'recommended' ? null : (e.target.value as SortKey),
                    })
                  }
                >
                  {sortOptions.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {pageItems.length > 0 ? (
              <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {pageItems.map((p, i) => (
                  <Reveal as="li" key={p.slug} delay={i * 0.04}>
                    <PackageCard pkg={p} priority={page === 1 && i === 0} />
                  </Reveal>
                ))}
              </ul>
            ) : (
              <div className="mt-6 rounded-card border border-dashed border-line bg-white p-10 text-center">
                <p className="font-heading text-xl font-bold">No packages match these filters</p>
                <p className="mt-2 text-muted">
                  Try removing a filter, or tell us where you want to go and we will plan it for
                  you.
                </p>
                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setParams(new URLSearchParams())}
                  >
                    Clear all filters
                  </button>
                  <Link to="/contact" className="btn-teal">
                    Ask for a custom trip
                  </Link>
                </div>
              </div>
            )}

            {pageCount > 1 && (
              <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
                <PageLink to={pageHref(page - 1)} disabled={page === 1} label="Previous page">
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </PageLink>
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                  <Link
                    key={n}
                    to={pageHref(n)}
                    aria-label={`Page ${n}`}
                    aria-current={n === page ? 'page' : undefined}
                    className={`inline-flex h-tap w-tap items-center justify-center rounded-pill font-semibold ${
                      n === page
                        ? 'bg-teal text-white'
                        : 'border border-line bg-white hover:border-teal'
                    }`}
                  >
                    {n}
                  </Link>
                ))}
                <PageLink to={pageHref(page + 1)} disabled={page === pageCount} label="Next page">
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </PageLink>
              </nav>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function SearchTag({ label }: { label: string }) {
  return <span className="rounded-pill bg-page px-3 py-1 text-sm">{label}</span>;
}

function PageLink({
  to,
  disabled,
  label,
  children,
}: {
  to: string;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  const cls =
    'inline-flex h-tap w-tap items-center justify-center rounded-pill border border-line bg-white';
  if (disabled) {
    return (
      <span className={`${cls} opacity-40`} aria-hidden="true">
        {children}
      </span>
    );
  }
  return (
    <Link to={to} aria-label={label} className={`${cls} hover:border-teal`}>
      {children}
    </Link>
  );
}

function BudgetSlider({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  const id = useId();
  const current = value === null ? bounds.max : Math.min(Math.max(value, bounds.min), bounds.max);
  const atMax = value === null || current >= bounds.max;
  return (
    <div className="mt-6 border-t border-line pt-5">
      <label
        htmlFor={id}
        className="block text-sm font-semibold uppercase tracking-wider text-muted"
      >
        Budget per car
      </label>
      <output htmlFor={id} className="mt-2 block font-heading text-lg font-bold">
        {atMax ? 'Any budget' : `Up to ${formatPrice(current)}`}
      </output>
      <input
        id={id}
        type="range"
        min={bounds.min}
        max={bounds.max}
        step={BUDGET_STEP}
        value={current}
        onChange={(e) => {
          const v = Number(e.target.value);
          onChange(v >= bounds.max ? null : v);
        }}
        aria-valuetext={atMax ? 'Any budget' : `Up to ${formatPrice(current)}`}
        className="mt-3 h-tap w-full cursor-pointer accent-teal"
      />
      <div className="flex justify-between text-sm text-muted" aria-hidden="true">
        <span>{formatPrice(bounds.min)}</span>
        <span>{formatPrice(bounds.max)}+</span>
      </div>
    </div>
  );
}
