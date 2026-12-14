import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listTrips } from '../api/client.js';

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
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Trips</h2>
        <Link to="/new-trip" className="btn-primary text-sm">+ New Trip</Link>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card py-3 text-center">
          <p className="text-2xl font-bold text-slate-900">{trips.length}</p>
          <p className="text-xs text-slate-500 uppercase tracking-wide">Total trips</p>
        </div>
        <div className="card py-3 text-center">
          <p className="text-2xl font-bold text-emerald-600">{trips.filter((t) => t.invoice).length}</p>
          <p className="text-xs text-slate-500 uppercase tracking-wide">Invoiced</p>
        </div>
        <div className="card py-3 text-center">
          <p className="text-2xl font-bold text-orange-500">{trips.filter((t) => !t.invoice).length}</p>
          <p className="text-xs text-slate-500 uppercase tracking-wide">Awaiting invoice</p>
        </div>
      </div>

      {/* Filters + search */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-2">
          {[['ALL', 'All'], ['INVOICED', 'Invoiced'], ['PENDING', 'No Invoice']].map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setFilter(val)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filter === val ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Search customer, route, driver…"
          className="field-input max-w-xs flex-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-2 py-2 font-medium">Date</th>
              <th className="px-2 py-2 font-medium">Customer</th>
              <th className="px-2 py-2 font-medium">Route</th>
              <th className="px-2 py-2 font-medium">Vehicle</th>
              <th className="px-2 py-2 font-medium">Driver</th>
              <th className="px-2 py-2 text-right font-medium">KM</th>
              <th className="px-2 py-2 font-medium">Invoice</th>
              <th className="px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((trip) => (
              <tr key={trip.id} className="hover:bg-slate-50">
                <td className="px-2 py-2 whitespace-nowrap text-slate-500 text-xs">
                  {new Date(trip.startDate).toLocaleDateString('en-IN')}
                </td>
                <td className="px-2 py-2 font-medium text-slate-900">{trip.customer?.name}</td>
                <td className="px-2 py-2 text-slate-600">
                  {trip.pickupLocation} → {trip.dropLocation}
                  {trip.tripType === 'ROUND_TRIP' && <span className="ml-1 rounded bg-indigo-50 px-1 py-0.5 text-xs text-indigo-600">RT</span>}
                </td>
                <td className="px-2 py-2 text-slate-600 text-xs">{trip.vehicle?.name}</td>
                <td className="px-2 py-2 text-slate-600 text-xs">{trip.driver?.name || '—'}</td>
                <td className="px-2 py-2 text-right text-slate-700">{trip.totalKm}</td>
                <td className="px-2 py-2">
                  {trip.invoice ? (
                    <Link
                      to={`/invoices/${trip.invoice.id}`}
                      className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 hover:underline"
                    >
                      {trip.invoice.invoiceNumber}
                    </Link>
                  ) : (
                    <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-600">
                      No invoice
                    </span>
                  )}
                </td>
                <td className="px-2 py-2 text-right whitespace-nowrap">
                  {!trip.invoice && (
                    <button
                      type="button"
                      className="text-xs text-blue-600 hover:underline"
                      onClick={() => navigate('/new-trip', { state: { prefillTripId: trip.id } })}
                    >
                      Invoice
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-6 text-center text-slate-400">No trips found</td>
              </tr>
            )}
          </tbody>
          {filtered.length > 0 && (
            <tfoot>
              <tr className="border-t-2 border-slate-300 bg-slate-50 text-sm font-semibold">
                <td colSpan={5} className="px-2 py-2 text-slate-500">
                  {filtered.length} trip{filtered.length !== 1 ? 's' : ''}
                  {' · '}
                  {invoicedCount} invoiced
                  {pendingCount > 0 ? ` · ${pendingCount} pending` : ''}
                </td>
                <td className="px-2 py-2 text-right">{totalKm.toLocaleString('en-IN')} km</td>
                <td colSpan={2}></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
