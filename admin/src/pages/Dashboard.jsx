import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getDashboardSummary } from '../api/client.js';

const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function fmt(n) {
  return `Rs. ${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function KpiCard({ label, value, sub, color = 'text-slate-900' }) {
  return (
    <div className="card flex flex-col gap-1">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

function BarChart({ data }) {
  const maxVal = Math.max(...data.map((d) => Math.max(d.revenue, d.cost, 0.01)), 1);
  const BAR_H = 140;
  const now = new Date().getMonth();

  return (
    <div className="overflow-x-auto">
      <div className="flex items-end gap-1 pt-4" style={{ minWidth: 560 }}>
        {data.map((d, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex w-full items-end justify-center gap-0.5" style={{ height: BAR_H }}>
              <div
                title={`Revenue: ${fmt(d.revenue)}`}
                className={`w-4 rounded-t transition-all ${i === now ? 'bg-blue-500' : 'bg-blue-300'}`}
                style={{ height: `${(d.revenue / maxVal) * BAR_H}px` }}
              />
              <div
                title={`Cost: ${fmt(d.cost)}`}
                className={`w-4 rounded-t transition-all ${i === now ? 'bg-rose-500' : 'bg-rose-300'}`}
                style={{ height: `${(d.cost / maxVal) * BAR_H}px` }}
              />
              <div
                title={`Profit: ${fmt(d.profit)}`}
                className={`w-4 rounded-t transition-all ${d.profit >= 0 ? (i === now ? 'bg-emerald-500' : 'bg-emerald-300') : 'bg-orange-300'}`}
                style={{ height: `${(Math.abs(d.profit) / maxVal) * BAR_H}px` }}
              />
            </div>
            <span className={`text-xs ${i === now ? 'font-semibold text-slate-800' : 'text-slate-400'}`}>
              {MONTH_LABELS[d.month]}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-blue-400" /> Revenue</span>
        <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-rose-400" /> Cost</span>
        <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-400" /> Profit</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardSummary()
      .then(setData)
      .catch((err) => setError(err.response?.data?.error || err.message));
  }, []);

  if (error) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
    );
  }

  if (!data) {
    return <div className="text-slate-400 text-sm">Loading dashboard...</div>;
  }

  const { thisMonth, thisYear, pendingAmount, pendingCount, monthlyData, pendingList } = data;
  const year = new Date().getFullYear();

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-slate-900">Dashboard</h2>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <KpiCard
          label="This month revenue"
          value={fmt(thisMonth.revenue)}
          sub={`Cost: ${fmt(thisMonth.cost)}`}
          color="text-blue-700"
        />
        <KpiCard
          label="This month profit"
          value={fmt(thisMonth.profit)}
          color={thisMonth.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}
        />
        <KpiCard
          label={`${year} revenue`}
          value={fmt(thisYear.revenue)}
          sub={`Cost: ${fmt(thisYear.cost)}`}
          color="text-blue-700"
        />
        <KpiCard
          label={`${year} profit`}
          value={fmt(thisYear.profit)}
          color={thisYear.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}
        />
      </div>

      {/* Pending receivables summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <KpiCard
          label="Pending receivables"
          value={fmt(pendingAmount)}
          sub={`${pendingCount} invoice${pendingCount !== 1 ? 's' : ''} unpaid`}
          color="text-orange-600"
        />
      </div>

      {/* Monthly chart */}
      <div className="card">
        <h3 className="mb-3 text-base font-semibold text-slate-900">{year} — Monthly overview</h3>
        <BarChart data={monthlyData} />
      </div>

      {/* Pending receivables table */}
      {pendingList.length > 0 && (
        <div className="card">
          <h3 className="mb-3 text-base font-semibold text-slate-900">Pending payments</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-2 py-2 font-medium">Invoice #</th>
                <th className="px-2 py-2 font-medium">Customer</th>
                <th className="px-2 py-2 font-medium">Issued</th>
                <th className="px-2 py-2 font-medium text-right">Amount</th>
                <th className="px-2 py-2 font-medium text-right">Days pending</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pendingList.map((inv) => (
                <tr key={`${inv.kind}-${inv.id}`}>
                  <td className="px-2 py-2 font-mono text-xs">
                    <Link
                      to={inv.kind === 'RENT' ? `/driver-rent/${inv.id}` : `/invoices/${inv.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {inv.invoiceNumber}
                    </Link>
                  </td>
                  <td className="px-2 py-2">{inv.customerName}</td>
                  <td className="px-2 py-2">{new Date(inv.issuedAt).toLocaleDateString('en-IN')}</td>
                  <td className="px-2 py-2 text-right">{fmt(inv.totalDue)}</td>
                  <td className="px-2 py-2 text-right">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      inv.daysPending > 30 ? 'bg-rose-100 text-rose-700' :
                      inv.daysPending > 7  ? 'bg-orange-100 text-orange-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {inv.daysPending}d
                    </span>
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
