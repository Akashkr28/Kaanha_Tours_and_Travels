import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getDashboardSummary } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Icon from '../components/Icon.jsx';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const INCOME = 'var(--color-series-income)';
const COST = 'var(--color-series-cost)';

// ₹ amounts: whole rupees on cards (exact paise are on the invoices themselves)
function rupees(n) {
  const v = Math.round(Number(n || 0));
  return `${v < 0 ? '−' : ''}₹${Math.abs(v).toLocaleString('en-IN')}`;
}

function compact(n) {
  if (n >= 100000) return `${+(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `${+(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return String(n);
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function niceMax(v) {
  if (v <= 0) return 1000;
  // Four gridline steps, each a round number (1, 2, 2.5 or 5 × a power of ten)
  const raw = v / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= raw) * pow;
  return step * 4;
}

function StatCard({ icon, label, value, sub, tone = 'neutral' }) {
  const valueColor = tone === 'loss' ? 'text-red-700' : 'text-brand-900';
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-slate-500">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
          <Icon name={icon} className="h-4 w-4" />
        </span>
        <span className="text-xs font-medium leading-tight sm:text-[13px]">{label}</span>
      </div>
      <p className={`font-heading text-xl font-bold tabular-nums tracking-tight sm:text-[26px] ${valueColor}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

// Grouped column chart: income vs costs per month, one shared ₹ axis, hover tooltip per month
function MonthlyChart({ data }) {
  const [hover, setHover] = useState(null);
  const W = 720;
  const H = 240;
  const pad = { top: 12, right: 8, bottom: 28, left: 44 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const max = niceMax(Math.max(...data.map((d) => Math.max(d.revenue, d.cost)), 0));
  const ticks = [0, 1, 2, 3, 4].map((i) => (max / 4) * i);
  const band = plotW / data.length;
  const barW = Math.min(18, (band - 10) / 2);
  const y = (v) => pad.top + plotH - (v / max) * plotH;
  const nowMonth = new Date().getMonth();

  const bar = (x, v, fill) => {
    const h = Math.max((v / max) * plotH, v > 0 ? 2 : 0);
    if (!h) return null;
    const r = Math.min(4, h, barW / 2);
    const top = pad.top + plotH - h;
    const base = pad.top + plotH;
    return (
      <path
        d={`M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${base} Z`}
        fill={fill}
      />
    );
  };

  const hovered = hover != null ? data[hover] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[560px]" role="img" aria-label="Monthly income and costs">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth="1" />
            <text x={pad.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-slate-400 text-[11px] tabular-nums">
              {t === 0 ? '0' : `₹${compact(t)}`}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x0 = pad.left + i * band;
          const cx = x0 + band / 2;
          return (
            <g key={d.month}>
              {hover === i && <rect x={x0 + 2} y={pad.top} width={band - 4} height={plotH} rx="6" fill="#0e3b3c" opacity="0.05" />}
              {bar(cx - barW - 1, d.revenue, INCOME)}
              {bar(cx + 1, d.cost, COST)}
              <text
                x={cx}
                y={H - 8}
                textAnchor="middle"
                className={`text-[11px] ${i === nowMonth ? 'fill-brand-900 font-semibold' : 'fill-slate-400'}`}
              >
                {MONTH_LABELS[d.month]}
              </text>
              <rect
                x={x0}
                y={pad.top}
                width={band}
                height={plotH + pad.bottom}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onClick={() => setHover(i)}
              />
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div
          className="pointer-events-none absolute top-0 z-10 w-44 -translate-x-1/2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg"
          style={{ left: `${((pad.left + (hover + 0.5) * band) / W) * 100}%` }}
        >
          <p className="mb-1 font-semibold text-slate-900">{MONTH_LABELS[hovered.month]}</p>
          <p className="flex justify-between gap-2 text-slate-600">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ background: INCOME }} />Income</span>
            <span className="tabular-nums text-slate-900">{rupees(hovered.revenue)}</span>
          </p>
          <p className="flex justify-between gap-2 text-slate-600">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ background: COST }} />Costs</span>
            <span className="tabular-nums text-slate-900">{rupees(hovered.cost)}</span>
          </p>
          <p className="mt-1 flex justify-between gap-2 border-t border-slate-100 pt-1 font-medium text-slate-600">
            <span>Profit</span>
            <span className={`tabular-nums ${hovered.profit < 0 ? 'text-red-700' : 'text-slate-900'}`}>{rupees(hovered.profit)}</span>
          </p>
        </div>
      )}
    </div>
  );
}

function MonthlyTable({ data }) {
  return (
    <table className="w-full min-w-[420px] text-sm">
      <thead>
        <tr>
          <th className="px-3 py-2">Month</th>
          <th className="px-3 py-2 text-right">Income</th>
          <th className="px-3 py-2 text-right">Costs</th>
          <th className="px-3 py-2 text-right">Profit</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {data.map((d) => (
          <tr key={d.month}>
            <td className="px-3 py-2">{MONTH_LABELS[d.month]}</td>
            <td className="px-3 py-2 text-right tabular-nums">{rupees(d.revenue)}</td>
            <td className="px-3 py-2 text-right tabular-nums">{rupees(d.cost)}</td>
            <td className={`px-3 py-2 text-right font-medium tabular-nums ${d.profit < 0 ? 'text-red-700' : ''}`}>{rupees(d.profit)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function AgeBadge({ days }) {
  const style =
    days > 30 ? 'bg-red-50 text-red-700 ring-red-200' : days > 7 ? 'bg-accent-50 text-accent-700 ring-accent-300/60' : 'bg-slate-50 text-slate-600 ring-slate-200';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}>
      <Icon name="clock" className="h-3 w-3" />
      {days === 0 ? 'Today' : `${days} day${days === 1 ? '' : 's'}`}
    </span>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Loading dashboard">
      <div className="h-9 w-64 rounded-lg bg-slate-200/70" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-32 rounded-xl bg-slate-200/60" />)}
      </div>
      <div className="h-72 rounded-xl bg-slate-200/60" />
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [view, setView] = useState('chart');

  useEffect(() => {
    getDashboardSummary()
      .then(setData)
      .catch((err) => setError(err.response?.data?.error || err.message));
  }, []);

  if (error) {
    return <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>;
  }
  if (!data) return <Skeleton />;

  const { thisMonth, thisYear, pendingAmount, pendingCount, monthlyData, pendingList } = data;
  const today = new Date();
  const year = today.getFullYear();
  const monthName = today.toLocaleString('en-IN', { month: 'long' });
  const margin = (p) => (p.revenue > 0 ? `${Math.round((p.profit / p.revenue) * 100)}% margin` : 'No income yet');
  const name = user?.name || user?.username || '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            {today.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <h2 className="mt-0.5 text-2xl font-semibold text-brand-900 sm:text-[28px]">
            {greeting()}{name ? `, ${name.split(' ')[0]}` : ''}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/driver-rent/new" className="btn-secondary">
            <Icon name="car" className="h-4 w-4" /> Bill car rent
          </Link>
          <Link to="/new-trip" className="btn-primary">
            <Icon name="plus" className="h-4 w-4" /> New trip
          </Link>
        </div>
      </div>

      {/* Numbers */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon="rupee" label={`Income · ${monthName}`} value={rupees(thisMonth.revenue)} sub={`Costs ${rupees(thisMonth.cost)}`} />
        <StatCard
          icon={thisMonth.profit < 0 ? 'trendDown' : 'trendUp'}
          label={`Profit · ${monthName}`}
          value={rupees(thisMonth.profit)}
          sub={margin(thisMonth)}
          tone={thisMonth.profit < 0 ? 'loss' : 'neutral'}
        />
        <StatCard icon="calendar" label={`Income · ${year}`} value={rupees(thisYear.revenue)} sub={`Costs ${rupees(thisYear.cost)}`} />
        <StatCard
          icon={thisYear.profit < 0 ? 'trendDown' : 'trendUp'}
          label={`Profit · ${year}`}
          value={rupees(thisYear.profit)}
          sub={margin(thisYear)}
          tone={thisYear.profit < 0 ? 'loss' : 'neutral'}
        />
      </div>

      {/* Money waiting to be collected */}
      {pendingCount > 0 ? (
        <a
          href="#pending"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-300/70 bg-accent-50 px-5 py-4 transition-colors hover:bg-accent-100/60"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-400 text-brand-900">
              <Icon name="clock" />
            </span>
            <div>
              <p className="text-sm text-accent-700">Waiting to be collected</p>
              <p className="font-heading text-2xl font-bold tabular-nums text-brand-900">{rupees(pendingAmount)}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-800">
            {pendingCount} unpaid bill{pendingCount === 1 ? '' : 's'} <Icon name="arrowRight" className="h-4 w-4" />
          </span>
        </a>
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-800">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Icon name="check" className="h-4 w-4" />
          </span>
          All payments collected. Nothing pending.
        </div>
      )}

      {/* Monthly overview */}
      <section className="card !mb-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-brand-900">{year} month by month</h3>
            <div className="mt-1 flex gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: INCOME }} />Income</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: COST }} />Costs</span>
            </div>
          </div>
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium" role="group" aria-label="Show as">
            {['chart', 'table'].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                aria-pressed={view === v}
                className={`rounded-md px-3 py-1.5 capitalize transition-colors ${view === v ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          {view === 'chart' ? <MonthlyChart data={monthlyData} /> : <MonthlyTable data={monthlyData} />}
        </div>
      </section>

      {/* Pending payments */}
      {pendingList.length > 0 && (
        <section id="pending" className="card !mb-0 scroll-mt-6 !p-0">
          <div className="flex items-center justify-between px-5 pb-3 pt-5">
            <h3 className="text-base font-semibold text-brand-900">Pending payments</h3>
            <span className="text-xs text-slate-500">Oldest first</span>
          </div>
          <ul className="divide-y divide-slate-100">
            {[...pendingList]
              .sort((a, b) => b.daysPending - a.daysPending)
              .map((inv) => (
                <li key={`${inv.kind}-${inv.id}`}>
                  <Link
                    to={inv.kind === 'RENT' ? `/driver-rent/${inv.id}` : `/invoices/${inv.id}`}
                    className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-brand-50/50"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${inv.kind === 'RENT' ? 'bg-accent-50 text-accent-700' : 'bg-brand-50 text-brand-700'}`}
                      title={inv.kind === 'RENT' ? 'Driver car rent' : 'Invoice'}
                    >
                      <Icon name={inv.kind === 'RENT' ? 'car' : 'invoice'} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-900">{inv.customerName}</span>
                      <span className="block font-mono text-xs text-slate-500">
                        {inv.invoiceNumber} · {new Date(inv.issuedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1">
                      <span className="text-sm font-semibold tabular-nums text-slate-900">{rupees(inv.totalDue)}</span>
                      <AgeBadge days={inv.daysPending} />
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}
