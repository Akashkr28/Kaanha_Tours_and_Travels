import { useEffect, useState } from 'react';
import { getPnl } from '../api/client.js';

function fmt(n) {
  return `Rs. ${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function profitColor(n) {
  if (n > 0) return 'text-emerald-600 font-semibold';
  if (n < 0) return 'text-rose-600 font-semibold';
  return 'text-slate-400';
}

export default function ProfitLoss() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    getPnl(year)
      .then(setData)
      .catch((err) => setError(err.response?.data?.error || err.message));
  }, [year]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-brand-900">Profit & Loss</h2>
        {data && (
          <select
            className="field-input w-32"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {data.years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        )}
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      {!data && !error && <div className="text-slate-400 text-sm">Loading...</div>}

      {data && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="card">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total revenue</p>
              <p className="mt-1 text-xl font-bold text-brand-700">{fmt(data.totals.revenue)}</p>
            </div>
            <div className="card">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total cost</p>
              <p className="mt-1 text-xl font-bold text-rose-600">{fmt(data.totals.cost)}</p>
            </div>
            <div className="card">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Net profit</p>
              <p className={`mt-1 text-xl font-bold ${data.totals.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {fmt(data.totals.profit)}
              </p>
            </div>
            <div className="card">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Cash received</p>
              <p className="mt-1 text-xl font-bold text-slate-700">{fmt(data.totals.received)}</p>
              <p className="text-xs text-slate-400">
                Pending: {fmt(data.totals.revenue - data.totals.received)}
              </p>
            </div>
          </div>

          {/* Monthly table */}
          <div className="card overflow-x-auto">
            <h3 className="mb-3 text-base font-semibold text-slate-900">{year} — Month by month</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-2 py-2 text-left font-medium">Month</th>
                  <th className="px-2 py-2 text-center font-medium">Invoices</th>
                  <th className="px-2 py-2 text-right font-medium">Revenue</th>
                  <th className="px-2 py-2 text-right font-medium">of which car rent</th>
                  <th className="px-2 py-2 text-right font-medium">Vehicle cost</th>
                  <th className="px-2 py-2 text-right font-medium">Profit</th>
                  <th className="px-2 py-2 text-right font-medium">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.rows.map((row) => (
                  <tr key={row.month} className={row.invoiceCount + (row.rentCount || 0) === 0 ? 'opacity-40' : ''}>
                    <td className="px-2 py-2 font-medium">{row.month}</td>
                    <td className="px-2 py-2 text-center text-slate-500">{row.invoiceCount}</td>
                    <td className="px-2 py-2 text-right">{row.revenue > 0 ? fmt(row.revenue) : '—'}</td>
                    <td className="px-2 py-2 text-right text-slate-500">{row.rentRevenue > 0 ? fmt(row.rentRevenue) : '—'}</td>
                    <td className="px-2 py-2 text-right text-rose-600">{row.cost > 0 ? fmt(row.cost) : '—'}</td>
                    <td className={`px-2 py-2 text-right ${profitColor(row.profit)}`}>
                      {row.invoiceCount + (row.rentCount || 0) > 0 ? fmt(row.profit) : '—'}
                    </td>
                    <td className="px-2 py-2 text-right text-emerald-600">
                      {row.received > 0 ? fmt(row.received) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-300 bg-slate-50 font-semibold">
                  <td className="px-2 py-2">Total</td>
                  <td className="px-2 py-2 text-center">{data.totals.invoiceCount}</td>
                  <td className="px-2 py-2 text-right text-brand-700">{fmt(data.totals.revenue)}</td>
                  <td className="px-2 py-2 text-right text-slate-600">{fmt(data.totals.rentRevenue || 0)}</td>
                  <td className="px-2 py-2 text-right text-rose-600">{fmt(data.totals.cost)}</td>
                  <td className={`px-2 py-2 text-right ${profitColor(data.totals.profit)}`}>
                    {fmt(data.totals.profit)}
                  </td>
                  <td className="px-2 py-2 text-right text-emerald-600">{fmt(data.totals.received)}</td>
                </tr>
              </tfoot>
            </table>

            {data.totals.cost === 0 && (
              <p className="mt-3 text-xs text-slate-400">
                No costs recorded yet. Add expenses in the Expenses page, or mark vehicles as "Rented" in Rate Cards to track rental costs.
              </p>
            )}
          </div>

          {/* Expense category breakdown */}
          {data.categoryTotals && Object.keys(data.categoryTotals).length > 0 && (
            <div className="card">
              <h3 className="mb-3 text-base font-semibold text-slate-900">{year} — Expense breakdown by category</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="px-2 py-2 font-medium">Category</th>
                    <th className="px-2 py-2 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Object.entries(data.categoryTotals).map(([cat, amt]) => (
                    <tr key={cat}>
                      <td className="px-2 py-2">{cat.split('_').join(' ')}</td>
                      <td className="px-2 py-2 text-right text-rose-600">{fmt(amt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
