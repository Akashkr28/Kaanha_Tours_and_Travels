import { useEffect, useState } from 'react';
import { listExpenses, createExpense, deleteExpense, listTrips } from '../api/client.js';

const CATEGORIES = [
  { value: 'DRIVER_FEE', label: 'Driver Fee' },
  { value: 'PETROL', label: 'Petrol / Fuel' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
  { value: 'TOLL', label: 'Toll' },
  { value: 'PERMIT', label: 'Permit' },
  { value: 'OTHER', label: 'Other' },
];

const CATEGORY_COLORS = {
  DRIVER_FEE:  'bg-purple-100 text-purple-700',
  PETROL:      'bg-amber-100 text-amber-700',
  MAINTENANCE: 'bg-rose-100 text-rose-700',
  TOLL:        'bg-brand-100 text-brand-700',
  PERMIT:      'bg-teal-100 text-teal-700',
  OTHER:       'bg-slate-100 text-slate-600',
};

function fmt(n) {
  return `Rs. ${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const today = new Date().toISOString().slice(0, 10);
const emptyForm = { date: today, category: 'DRIVER_FEE', description: '', amount: '', tripId: '' };

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [trips, setTrips] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [filterCat, setFilterCat] = useState('ALL');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const [e, t] = await Promise.all([listExpenses(), listTrips()]);
      setExpenses(e);
      setTrips(t);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createExpense({
        ...form,
        amount: Number(form.amount),
        tripId: form.tripId ? Number(form.tripId) : null,
      });
      setForm(emptyForm);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await deleteExpense(id);
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const filtered = filterCat === 'ALL' ? expenses : expenses.filter((e) => e.category === filterCat);
  const total = filtered.reduce((s, e) => s + e.amount, 0);

  // Category totals for summary
  const catTotals = {};
  for (const exp of expenses) {
    catTotals[exp.category] = (catTotals[exp.category] || 0) + exp.amount;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-brand-900">Expenses</h2>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      {/* Category summary chips */}
      {expenses.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.filter((c) => catTotals[c.value]).map((c) => (
            <div key={c.value} className={`rounded-full px-3 py-1 text-xs font-medium ${CATEGORY_COLORS[c.value]}`}>
              {c.label}: {fmt(catTotals[c.value])}
            </div>
          ))}
        </div>
      )}

      {/* Add expense form */}
      <div className="card">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Add expense</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="field-label">Date</label>
            <input
              type="date" className="field-input"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="field-label">Category</label>
            <select
              className="field-input"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label">Amount (Rs.)</label>
            <input
              type="number" min="0" step="0.01" className="field-input"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="0.00"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label">Description</label>
            <input
              className="field-input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="e.g. Raja driver salary for June, Petrol JSR-RNC trip"
              required
            />
          </div>
          <div>
            <label className="field-label">Link to trip (optional)</label>
            <select
              className="field-input"
              value={form.tripId}
              onChange={(e) => setForm({ ...form, tripId: e.target.value })}
            >
              <option value="">None</option>
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  #{t.id} — {t.pickupLocation} → {t.dropLocation} ({new Date(t.startDate).toLocaleDateString('en-IN')})
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add expense'}
            </button>
          </div>
        </form>
      </div>

      {/* Expense list */}
      <div className="card">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            All expenses
            {filtered.length > 0 && <span className="ml-2 text-sm font-normal text-slate-500">— Total: {fmt(total)}</span>}
          </h3>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setFilterCat('ALL')}
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${filterCat === 'ALL' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >All</button>
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setFilterCat(c.value)}
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${filterCat === c.value ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >{c.label}</button>
            ))}
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-2 py-2 font-medium">Date</th>
              <th className="px-2 py-2 font-medium">Category</th>
              <th className="px-2 py-2 font-medium">Description</th>
              <th className="px-2 py-2 font-medium">Trip</th>
              <th className="px-2 py-2 font-medium text-right">Amount</th>
              <th className="px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((exp) => (
              <tr key={exp.id}>
                <td className="px-2 py-2 whitespace-nowrap">{new Date(exp.date).toLocaleDateString('en-IN')}</td>
                <td className="px-2 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${CATEGORY_COLORS[exp.category] || CATEGORY_COLORS.OTHER}`}>
                    {CATEGORIES.find((c) => c.value === exp.category)?.label || exp.category}
                  </span>
                </td>
                <td className="px-2 py-2">{exp.description}</td>
                <td className="px-2 py-2 text-xs text-slate-500">
                  {exp.trip ? `#${exp.trip.id} ${exp.trip.pickupLocation} → ${exp.trip.dropLocation}` : '—'}
                </td>
                <td className="px-2 py-2 text-right font-medium">{fmt(exp.amount)}</td>
                <td className="px-2 py-2 text-right">
                  <button
                    type="button"
                    className="text-red-600 hover:underline text-xs"
                    onClick={() => handleDelete(exp.id)}
                  >Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-400">No expenses yet — add your first one above</td>
              </tr>
            )}
          </tbody>
          {filtered.length > 0 && (
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold">
                <td colSpan={4} className="px-2 py-2 text-right text-slate-500">Total</td>
                <td className="px-2 py-2 text-right text-rose-600">{fmt(total)}</td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
