import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listInvoices, deleteInvoice, updatePaymentStatus } from '../api/client.js';
import { Badge, EmptyRow, ErrorBanner, FilterTabs, PageHeader, PendingBadge, SummaryStrip, rupees } from '../components/ui.jsx';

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

  const issued = invoices.filter((inv) => inv.status !== 'DRAFT');
  const pendingInvoices = issued.filter((inv) => inv.paymentStatus === 'PENDING');
  const totalPending = pendingInvoices.reduce((s, inv) => s + inv.totalDue, 0);
  const totalReceived = issued.filter((inv) => inv.paymentStatus === 'RECEIVED').reduce((s, inv) => s + inv.totalDue, 0);

  return (
    <div>
      <PageHeader title="Invoices" subtitle="Every customer invoice, newest first.">
        <Link to="/new-trip" className="btn-primary">+ New trip</Link>
      </PageHeader>

      <ErrorBanner>{error}</ErrorBanner>

      <SummaryStrip
        items={[
          { label: 'Invoices issued', value: issued.length },
          { label: 'Received', value: rupees(totalReceived), className: 'text-emerald-700' },
          { label: `Pending (${pendingInvoices.length})`, value: rupees(totalPending), className: totalPending > 0 ? 'text-accent-700' : 'text-brand-900' },
        ]}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <FilterTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'ALL', label: 'All', count: invoices.length },
            { value: 'PENDING', label: 'Pending', count: pendingInvoices.length },
            { value: 'RECEIVED', label: 'Received' },
          ]}
        />
        <input
          type="search"
          aria-label="Search invoices"
          placeholder="Search customer, invoice no. or place…"
          className="field-input min-w-0 basis-full sm:basis-auto sm:flex-1 sm:max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card overflow-x-auto !p-2">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr>
              <th className="px-3 py-2.5">Invoice</th>
              <th className="px-3 py-2.5">Customer & trip</th>
              <th className="px-3 py-2.5 text-right">Amount</th>
              <th className="px-3 py-2.5">Payment</th>
              <th className="px-3 py-2.5"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((inv) => {
              const dp = daysPending(inv.issuedAt);
              return (
                <tr key={inv.id}>
                  <td className="whitespace-nowrap px-3 py-3 align-top">
                    <Link to={`/invoices/${inv.id}`} className="font-mono text-xs font-medium text-brand-700 hover:underline">
                      {inv.invoiceNumber}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {new Date(inv.issuedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <p className="font-medium text-slate-900">{inv.customer?.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {inv.trip?.pickupLocation} → {inv.trip?.dropLocation}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right align-top font-semibold tabular-nums text-slate-900">
                    {rupees(inv.totalDue, { paise: true })}
                  </td>
                  <td className="px-3 py-3 align-top">
                    {inv.status === 'DRAFT' ? (
                      <Badge>Draft</Badge>
                    ) : inv.paymentStatus === 'RECEIVED' ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="success">✓ Received</Badge>
                        <button
                          type="button"
                          className="text-xs text-slate-500 hover:text-slate-800 hover:underline"
                          onClick={() => handleMarkPending(inv)}
                        >
                          Undo
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <PendingBadge days={dp} />
                        <button
                          type="button"
                          className="rounded-md border border-emerald-200 bg-white px-2 py-0.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                          onClick={() => handleMarkReceived(inv)}
                        >
                          Mark received
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right align-top text-sm">
                    <Link to={`/invoices/${inv.id}`} className="rounded px-1.5 py-1 font-medium text-brand-700 hover:bg-brand-50">View</Link>
                    <Link to={`/invoices/${inv.id}/edit`} className="rounded px-1.5 py-1 font-medium text-brand-700 hover:bg-brand-50">Edit</Link>
                    <button type="button" className="rounded px-1.5 py-1 font-medium text-red-600 hover:bg-red-50" onClick={() => handleDelete(inv.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <EmptyRow colSpan={5}>{search || filter !== 'ALL' ? 'No invoices match.' : 'No invoices yet. Create a trip to make your first one.'}</EmptyRow>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
