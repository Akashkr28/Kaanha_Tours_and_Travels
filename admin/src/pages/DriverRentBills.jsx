import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteRentBill, listRentBills } from '../api/client.js';

const fmt = (v) => `Rs. ${Number(v || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const date = (d) => new Date(d).toLocaleDateString('en-IN');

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

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Driver car rent</h2>
          <p className="text-sm text-slate-500">Bills for drivers who take your car for their own orders.</p>
        </div>
        <Link to="/driver-rent/new" className="btn-primary">+ New car rent bill</Link>
      </div>

      {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[
          ['ALL', 'All'],
          ['PENDING', 'Pending'],
          ['RECEIVED', 'Received'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`rounded-full px-3 py-1 text-sm ${filter === value ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            {label}
          </button>
        ))}
        <span className="ml-auto rounded-md bg-orange-50 px-3 py-1 text-sm text-orange-700">
          Pending from drivers: <strong>{fmt(pending)}</strong>
        </span>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-2 py-2 font-medium">Bill #</th>
              <th className="px-2 py-2 font-medium">Driver</th>
              <th className="px-2 py-2 font-medium">Car</th>
              <th className="px-2 py-2 font-medium">Purpose</th>
              <th className="px-2 py-2 font-medium">Period</th>
              <th className="px-2 py-2 text-right font-medium">Days</th>
              <th className="px-2 py-2 text-right font-medium">Total due</th>
              <th className="px-2 py-2 font-medium">Payment</th>
              <th className="px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shown.map((b) => (
              <tr key={b.id} className="hover:bg-slate-50">
                <td className="px-2 py-2 font-mono text-xs">
                  <Link to={`/driver-rent/${b.id}`} className="text-blue-600 hover:underline">{b.billNumber}</Link>
                </td>
                <td className="px-2 py-2 font-medium text-slate-900">{b.driver?.name}</td>
                <td className="px-2 py-2 text-slate-600">{b.vehicle?.name || '—'}</td>
                <td className="max-w-[220px] px-2 py-2 text-slate-600">
                  <span className="line-clamp-2" title={b.purpose || ''}>{b.purpose || '—'}</span>
                </td>
                <td className="px-2 py-2 text-slate-600">{date(b.startDate)} – {date(b.endDate)}</td>
                <td className="px-2 py-2 text-right">{b.days}</td>
                <td className="px-2 py-2 text-right font-medium">{fmt(b.totalDue)}</td>
                <td className="px-2 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${b.paymentStatus === 'RECEIVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {b.paymentStatus === 'RECEIVED' ? 'Received' : 'Pending'}
                  </span>
                </td>
                <td className="whitespace-nowrap px-2 py-2 text-right">
                  <Link to={`/driver-rent/${b.id}`} className="text-blue-600 hover:underline">View</Link>
                  {' · '}
                  <Link to={`/driver-rent/${b.id}/edit`} className="text-blue-600 hover:underline">Edit</Link>
                  {' · '}
                  <button type="button" className="text-red-600 hover:underline" onClick={() => handleDelete(b.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {!loading && shown.length === 0 && (
              <tr>
                <td colSpan={9} className="py-6 text-center text-slate-400">
                  No car rent bills {filter !== 'ALL' ? 'in this view' : 'yet'}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
