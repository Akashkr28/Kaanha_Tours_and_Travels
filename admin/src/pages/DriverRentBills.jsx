import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteRentBill, listRentBills } from '../api/client.js';
import { Badge, EmptyRow, ErrorBanner, FilterTabs, PageHeader, SummaryStrip, rupees } from '../components/ui.jsx';

const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function DriverRentBills() {
  const [bills, setBills] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setBills(await listRentBills());
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const shown = useMemo(
    () => (filter === 'ALL' ? bills : bills.filter((b) => b.paymentStatus === filter)),
    [bills, filter],
  );
  const pending = bills.filter((b) => b.paymentStatus === 'PENDING').reduce((s, b) => s + b.totalDue, 0);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this car rent bill? This cannot be undone.')) return;
    try {
      await deleteRentBill(id);
      setBills((list) => list.filter((b) => b.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const pendingCount = bills.filter((b) => b.paymentStatus === 'PENDING').length;
  const received = bills.filter((b) => b.paymentStatus === 'RECEIVED').reduce((s, b) => s + b.totalDue, 0);

  return (
    <div>
      <PageHeader title="Driver car rent" subtitle="Bills for drivers who take your car for their own orders.">
        <Link to="/driver-rent/new" className="btn-primary">+ New car rent bill</Link>
      </PageHeader>

      <ErrorBanner>{error}</ErrorBanner>

      <SummaryStrip
        items={[
          { label: 'Bills', value: bills.length },
          { label: 'Received', value: rupees(received), className: 'text-emerald-700' },
          { label: `Pending from drivers (${pendingCount})`, value: rupees(pending), className: pending > 0 ? 'text-accent-700' : 'text-brand-900' },
        ]}
      />

      <div className="mb-4">
        <FilterTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'ALL', label: 'All', count: bills.length },
            { value: 'PENDING', label: 'Pending', count: pendingCount },
            { value: 'RECEIVED', label: 'Received' },
          ]}
        />
      </div>

      <div className="card overflow-x-auto !p-2">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr>
              <th className="px-3 py-2.5">Bill</th>
              <th className="px-3 py-2.5">Driver & purpose</th>
              <th className="px-3 py-2.5">Car</th>
              <th className="px-3 py-2.5 text-right">Amount</th>
              <th className="px-3 py-2.5">Payment</th>
              <th className="px-3 py-2.5"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shown.map((b) => (
              <tr key={b.id}>
                <td className="whitespace-nowrap px-3 py-3 align-top">
                  <Link to={`/driver-rent/${b.id}`} className="font-mono text-xs font-medium text-brand-700 hover:underline">{b.billNumber}</Link>
                  <p className="mt-0.5 text-xs text-slate-500">{date(b.startDate)} – {date(b.endDate)}</p>
                </td>
                <td className="max-w-[260px] px-3 py-3 align-top">
                  <p className="font-medium text-slate-900">{b.driver?.name}</p>
                  {b.purpose && <p className="mt-0.5 line-clamp-2 text-xs text-slate-500" title={b.purpose}>{b.purpose}</p>}
                </td>
                <td className="px-3 py-3 align-top">
                  <p className="text-slate-700">{b.vehicle?.name || '—'}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{b.days} day{b.days === 1 ? '' : 's'}</p>
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right align-top font-semibold tabular-nums text-slate-900">{rupees(b.totalDue, { paise: true })}</td>
                <td className="px-3 py-3 align-top">
                  {b.paymentStatus === 'RECEIVED' ? <Badge tone="success">✓ Received</Badge> : <Badge tone="warning">Pending</Badge>}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right align-top">
                  <Link to={`/driver-rent/${b.id}`} className="rounded px-1.5 py-1 font-medium text-brand-700 hover:bg-brand-50">View</Link>
                  <Link to={`/driver-rent/${b.id}/edit`} className="rounded px-1.5 py-1 font-medium text-brand-700 hover:bg-brand-50">Edit</Link>
                  <button type="button" className="rounded px-1.5 py-1 font-medium text-red-600 hover:bg-red-50" onClick={() => handleDelete(b.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {!loading && shown.length === 0 && (
              <EmptyRow colSpan={6}>
                {filter !== 'ALL' ? 'No car rent bills in this view.' : (
                  <>No car rent bills yet. <Link to="/driver-rent/new" className="font-medium text-brand-700 hover:underline">Create the first one</Link>.</>
                )}
              </EmptyRow>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
