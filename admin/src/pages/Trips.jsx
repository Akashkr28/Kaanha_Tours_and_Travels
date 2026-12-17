import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listTrips } from '../api/client.js';
import { Badge, EmptyRow, ErrorBanner, FilterTabs, PageHeader, SummaryStrip } from '../components/ui.jsx';

function fmt(n) {
  return `Rs. ${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export default function Trips() {
  const [trips, setTrips] = useState([]);
  const [filter, setFilter] = useState('ALL'); // ALL | INVOICED | PENDING
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    listTrips()
      .then(setTrips)
      .catch((err) => setError(err.response?.data?.error || err.message));
  }, []);

  const filtered = trips.filter((t) => {
    const matchSearch = !search ||
      t.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.pickupLocation?.toLowerCase().includes(search.toLowerCase()) ||
      t.dropLocation?.toLowerCase().includes(search.toLowerCase()) ||
      t.driver?.name?.toLowerCase().includes(search.toLowerCase());
    const hasInvoice = !!t.invoice;
    const matchFilter = filter === 'ALL' || (filter === 'INVOICED' ? hasInvoice : !hasInvoice);
    return matchSearch && matchFilter;
  });

  const totalKm = filtered.reduce((s, t) => s + Number(t.totalKm || 0), 0);
  const invoicedCount = filtered.filter((t) => t.invoice).length;
  const pendingCount = filtered.filter((t) => !t.invoice).length;

  return (
    <div>
      <PageHeader title="Trips" subtitle="All trips, with their invoices.">
        <Link to="/new-trip" className="btn-primary">+ New trip</Link>
      </PageHeader>

      <ErrorBanner>{error}</ErrorBanner>

      <SummaryStrip
        items={[
          { label: 'Total trips', value: trips.length },
          { label: 'Invoiced', value: trips.filter((t) => t.invoice).length, className: 'text-emerald-700' },
          { label: 'Waiting for invoice', value: trips.filter((t) => !t.invoice).length, className: trips.some((t) => !t.invoice) ? 'text-accent-700' : 'text-brand-900' },
        ]}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <FilterTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'ALL', label: 'All' },
            { value: 'INVOICED', label: 'Invoiced' },
            { value: 'PENDING', label: 'No invoice' },
          ]}
        />
        <input
          type="search"
          aria-label="Search trips"
          placeholder="Search customer, place or driver…"
          className="field-input min-w-0 basis-full sm:basis-auto sm:flex-1 sm:max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card overflow-x-auto !p-2">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr>
              <th className="px-3 py-2.5">Date</th>
              <th className="px-3 py-2.5">Customer & route</th>
              <th className="px-3 py-2.5">Car & driver</th>
              <th className="px-3 py-2.5 text-right">Km</th>
              <th className="px-3 py-2.5">Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((trip) => (
              <tr key={trip.id}>
                <td className="whitespace-nowrap px-3 py-3 align-top text-slate-600">
                  {new Date(trip.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-3 py-3 align-top">
                  <p className="font-medium text-slate-900">{trip.customer?.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {trip.pickupLocation} → {trip.dropLocation}
                    {trip.tripType === 'ROUND_TRIP' && <Badge tone="info" className="ml-1.5 !py-0">Round trip</Badge>}
                  </p>
                </td>
                <td className="px-3 py-3 align-top">
                  <p className="text-slate-700">{trip.vehicle?.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{trip.driver?.name || 'No driver'}</p>
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right align-top tabular-nums text-slate-700">{trip.totalKm}</td>
                <td className="whitespace-nowrap px-3 py-3 align-top">
                  {trip.invoice ? (
                    <Link to={`/invoices/${trip.invoice.id}`} className="font-mono text-xs font-medium text-brand-700 hover:underline">
                      {trip.invoice.invoiceNumber}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="rounded-md border border-accent-300/70 bg-accent-50 px-2 py-0.5 text-xs font-medium text-accent-700 hover:bg-accent-100"
                      onClick={() => navigate('/new-trip', { state: { prefillTripId: trip.id } })}
                    >
                      Create invoice
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <EmptyRow colSpan={5}>No trips found.</EmptyRow>}
          </tbody>
          {filtered.length > 0 && (
            <tfoot>
              <tr className="border-t border-slate-200 text-sm">
                <td colSpan={3} className="px-3 py-3 text-slate-500">
                  {filtered.length} trip{filtered.length !== 1 ? 's' : ''} · {invoicedCount} invoiced
                  {pendingCount > 0 ? ` · ${pendingCount} waiting` : ''}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums">{totalKm.toLocaleString('en-IN')} km</td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
