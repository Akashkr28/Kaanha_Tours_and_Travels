import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listInvoices, deleteInvoice, updatePaymentStatus } from '../api/client.js';

const statusStyles = {
  DRAFT: 'bg-slate-100 text-slate-700',
  FINAL: 'bg-indigo-100 text-indigo-700',
  SENT: 'bg-blue-100 text-blue-700',
  PAID: 'bg-emerald-100 text-emerald-700',
};

function daysPending(issuedAt) {
  return Math.floor((Date.now() - new Date(issuedAt).getTime()) / (1000 * 60 * 60 * 24));
}

export default function InvoiceHistory() {
  const [invoices, setInvoices] = useState([]);
  const [filter, setFilter] = useState('ALL'); // ALL | PENDING | RECEIVED
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const load = () =>
    listInvoices()
      .then(setInvoices)
      .catch((err) => setError(err.response?.data?.error || err.message));

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this invoice? This cannot be undone.')) return;
    try {
      await deleteInvoice(id);
      setInvoices((items) => items.filter((inv) => inv.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleMarkReceived = async (inv) => {
    try {
      const updated = await updatePaymentStatus(inv.id, {
        paymentStatus: 'RECEIVED',
        amountReceived: inv.totalDue,
        paidAt: new Date().toISOString(),
      });
      setInvoices((items) => items.map((i) => (i.id === updated.id ? updated : i)));
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleMarkPending = async (inv) => {
    try {
      const updated = await updatePaymentStatus(inv.id, { paymentStatus: 'PENDING', amountReceived: 0 });
      setInvoices((items) => items.map((i) => (i.id === updated.id ? updated : i)));
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const filtered = invoices.filter((inv) => {
    const matchSearch = !search ||
      inv.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) ||
      inv.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
      inv.trip?.pickupLocation?.toLowerCase().includes(search.toLowerCase()) ||
      inv.trip?.dropLocation?.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filter === 'PENDING') return inv.paymentStatus === 'PENDING' && inv.status !== 'DRAFT';
    if (filter === 'RECEIVED') return inv.paymentStatus === 'RECEIVED';
    return true;
  });

  const totalPending = invoices
    .filter((inv) => inv.paymentStatus === 'PENDING' && inv.status !== 'DRAFT')
    .reduce((s, inv) => s + inv.totalDue, 0);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold text-slate-900">Invoice history</h2>
        <input
          type="text"
          placeholder="Search customer, invoice #, route…"
          className="field-input max-w-xs flex-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex gap-2">
          {['ALL', 'PENDING', 'RECEIVED'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filter === f ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f === 'ALL' ? 'All' : f === 'PENDING' ? 'Pending' : 'Received'}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      {totalPending > 0 && (
        <div className="mb-4 rounded-md border border-orange-200 bg-orange-50 px-3 py-2 text-sm text-orange-700">
          Pending receivables: <strong>Rs. {Number(totalPending).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
        </div>
      )}

      <div className="card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-2 py-2 font-medium">Invoice #</th>
              <th className="px-2 py-2 font-medium">Customer</th>
              <th className="px-2 py-2 font-medium">Trip</th>
              <th className="px-2 py-2 font-medium">Issued</th>
              <th className="px-2 py-2 font-medium text-right">Total due</th>
              <th className="px-2 py-2 font-medium">Status</th>
              <th className="px-2 py-2 font-medium">Payment</th>
              <th className="px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((inv) => {
              const isPending = inv.paymentStatus === 'PENDING' && inv.status !== 'DRAFT';
              const dp = daysPending(inv.issuedAt);
              return (
                <tr key={inv.id}>
                  <td className="px-2 py-2 font-mono text-xs">{inv.invoiceNumber}</td>
                  <td className="px-2 py-2">{inv.customer?.name}</td>
                  <td className="px-2 py-2">{inv.trip?.pickupLocation} → {inv.trip?.dropLocation}</td>
                  <td className="px-2 py-2">{new Date(inv.issuedAt).toLocaleDateString('en-IN')}</td>
                  <td className="px-2 py-2 text-right">Rs. {Number(inv.totalDue).toFixed(2)}</td>
                  <td className="px-2 py-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[inv.status] || statusStyles.DRAFT}`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-2 py-2">
                    {inv.status === 'DRAFT' ? (
                      <span className="text-xs text-slate-400">—</span>
                    ) : inv.paymentStatus === 'RECEIVED' ? (
                      <span className="flex items-center gap-1">
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">Received</span>
                        <button
                          type="button"
                          title="Mark as pending"
                          className="text-xs text-slate-400 hover:text-slate-600"
                          onClick={() => handleMarkPending(inv)}
                        >↩</button>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          dp > 30 ? 'bg-rose-100 text-rose-700' : dp > 7 ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {dp}d pending
                        </span>
                        <button
                          type="button"
                          className="text-xs text-emerald-600 hover:text-emerald-800 hover:underline"
                          onClick={() => handleMarkReceived(inv)}
                        >
                          ✓ Received
                        </button>
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right whitespace-nowrap">
                    <Link to={`/invoices/${inv.id}`} className="text-blue-600 hover:underline">View</Link>
                    {' · '}
                    <Link to={`/invoices/${inv.id}/edit`} className="text-blue-600 hover:underline">Edit</Link>
                    {' · '}
                    <button type="button" className="text-red-600 hover:underline" onClick={() => handleDelete(inv.id)}>Delete</button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-4 text-center text-slate-400">No invoices</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
