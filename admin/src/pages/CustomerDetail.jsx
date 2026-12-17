import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getCustomer } from '../api/client.js';

function fmt(n) {
  return `Rs. ${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getCustomer(id)
      .then(setCustomer)
      .catch((err) => setError(err.response?.data?.error || err.message));
  }, [id]);

  if (error) return <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>;
  if (!customer) return <p className="text-slate-400 text-sm">Loading…</p>;

  const totalBilled = customer.invoices.reduce((s, inv) => s + Number(inv.totalDue || 0), 0);
  const totalReceived = customer.invoices.reduce((s, inv) => s + (inv.paymentStatus === 'RECEIVED' ? Number(inv.amountReceived || inv.totalDue || 0) : 0), 0);
  const outstanding = totalBilled - totalReceived;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate(-1)} className="text-sm text-slate-500 hover:text-slate-900">← Back</button>
        <h2 className="text-2xl font-semibold text-brand-900">{customer.name}</h2>
        {customer.aliasName && <span className="text-sm text-slate-500">({customer.aliasName})</span>}
        <Link to={`/customers`} className="ml-auto text-xs text-brand-600 hover:underline">All customers</Link>
      </div>

      {/* Customer info */}
      <div className="card grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 mb-1">Contact</p>
          {customer.phone && <p className="text-sm text-slate-700">{customer.phone}</p>}
          {customer.email && <p className="text-sm text-slate-700">{customer.email}</p>}
          {customer.gstin && <p className="text-sm font-mono text-slate-700">GSTIN: {customer.gstin}</p>}
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 mb-1">Address</p>
          {(customer.address1 || customer.address2 || customer.city) ? (
            <>
              {customer.address1 && <p className="text-sm text-slate-700">{customer.address1}</p>}
              {customer.address2 && <p className="text-sm text-slate-700">{customer.address2}</p>}
              <p className="text-sm text-slate-700">{[customer.city, customer.state, customer.pincode].filter(Boolean).join(', ')}</p>
            </>
          ) : (
            customer.address && <p className="text-sm text-slate-700">{customer.address}</p>
          )}
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card py-3 text-center">
          <p className="text-2xl font-bold text-brand-700">{fmt(totalBilled)}</p>
          <p className="text-xs text-slate-500 uppercase tracking-wide">Total billed</p>
        </div>
        <div className="card py-3 text-center">
          <p className="text-2xl font-bold text-emerald-600">{fmt(totalReceived)}</p>
          <p className="text-xs text-slate-500 uppercase tracking-wide">Received</p>
        </div>
        <div className="card py-3 text-center">
          <p className={`text-2xl font-bold ${outstanding > 0 ? 'text-orange-500' : 'text-slate-400'}`}>{fmt(outstanding)}</p>
          <p className="text-xs text-slate-500 uppercase tracking-wide">Outstanding</p>
        </div>
      </div>

      {/* Invoice ledger */}
      {customer.invoices.length > 0 && (
        <div className="card overflow-x-auto">
          <h3 className="mb-3 text-base font-semibold text-slate-900">Invoice ledger</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-2 py-2 font-medium">Invoice #</th>
                <th className="px-2 py-2 font-medium">Date</th>
                <th className="px-2 py-2 font-medium">Route</th>
                <th className="px-2 py-2 text-right font-medium">Amount</th>
                <th className="px-2 py-2 font-medium">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customer.invoices.map((inv) => {
                const dp = Math.floor((Date.now() - new Date(inv.issuedAt).getTime()) / 86400000);
                return (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-2 py-2 font-mono text-xs">
                      <Link to={`/invoices/${inv.id}`} className="text-brand-600 hover:underline">{inv.invoiceNumber}</Link>
                    </td>
                    <td className="px-2 py-2 text-slate-500">{new Date(inv.issuedAt).toLocaleDateString('en-IN')}</td>
                    <td className="px-2 py-2 text-slate-600">
                      {inv.trip ? `${inv.trip.pickupLocation} → ${inv.trip.dropLocation}` : '—'}
                    </td>
                    <td className="px-2 py-2 text-right font-medium">{fmt(inv.totalDue)}</td>
                    <td className="px-2 py-2">
                      {inv.paymentStatus === 'RECEIVED' ? (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">Received</span>
                      ) : inv.status === 'DRAFT' ? (
                        <span className="text-xs text-slate-400">Draft</span>
                      ) : (
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          dp > 30 ? 'bg-rose-100 text-rose-700' : dp > 7 ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {dp}d pending
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-300 bg-slate-50 font-semibold">
                <td colSpan={3} className="px-2 py-2 text-slate-600">{customer.invoices.length} invoice{customer.invoices.length !== 1 ? 's' : ''}</td>
                <td className="px-2 py-2 text-right text-brand-700">{fmt(totalBilled)}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Trip history */}
      {customer.trips.length > 0 && (
        <div className="card overflow-x-auto">
          <h3 className="mb-3 text-base font-semibold text-slate-900">Trip history</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-2 py-2 font-medium">Date</th>
                <th className="px-2 py-2 font-medium">Route</th>
                <th className="px-2 py-2 font-medium">Vehicle</th>
                <th className="px-2 py-2 font-medium">Driver</th>
                <th className="px-2 py-2 text-right font-medium">KM</th>
                <th className="px-2 py-2 font-medium">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customer.trips.map((trip) => (
                <tr key={trip.id} className="hover:bg-slate-50">
                  <td className="px-2 py-2 text-slate-500 text-xs">{new Date(trip.startDate).toLocaleDateString('en-IN')}</td>
                  <td className="px-2 py-2">{trip.pickupLocation} → {trip.dropLocation}</td>
                  <td className="px-2 py-2 text-xs text-slate-600">{trip.vehicle?.name}</td>
                  <td className="px-2 py-2 text-xs text-slate-600">{trip.driver?.name || '—'}</td>
                  <td className="px-2 py-2 text-right">{trip.totalKm}</td>
                  <td className="px-2 py-2">
                    {trip.invoice ? (
                      <Link to={`/invoices/${trip.invoice.id}`} className="text-xs text-brand-600 hover:underline">
                        {trip.invoice.invoiceNumber}
                      </Link>
                    ) : (
                      <span className="text-xs text-orange-500">No invoice</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
