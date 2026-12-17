// Shared building blocks so every admin page looks and behaves the same

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold text-brand-900">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

// Segmented filter: options = [{ value, label, count? }]
export function FilterTabs({ value, onChange, options, label = 'Filter' }) {
  return (
    <div className="inline-flex rounded-lg bg-slate-200/60 p-0.5 text-sm font-medium" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors ${
            value === o.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {o.label}
          {o.count != null && (
            <span className={`rounded-full px-1.5 text-[11px] tabular-nums ${value === o.value ? 'bg-brand-50 text-brand-700' : 'bg-white/70 text-slate-500'}`}>
              {o.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

const badgeTones = {
  neutral: 'bg-slate-50 text-slate-600 ring-slate-200',
  info: 'bg-brand-50 text-brand-700 ring-brand-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  warning: 'bg-accent-50 text-accent-700 ring-accent-300/70',
  danger: 'bg-red-50 text-red-700 ring-red-200',
};

export function Badge({ tone = 'neutral', children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeTones[tone]} ${className}`}>
      {children}
    </span>
  );
}

// "Pending 12 days" style badge: older = stronger colour
export function PendingBadge({ days }) {
  const tone = days > 30 ? 'danger' : days > 7 ? 'warning' : 'neutral';
  return <Badge tone={tone}>Pending · {days === 0 ? 'today' : `${days}d`}</Badge>;
}

export function ErrorBanner({ children }) {
  if (!children) return null;
  return (
    <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
      {children}
    </div>
  );
}

export function SummaryStrip({ items }) {
  return (
    <div className="mb-5 grid grid-cols-3 gap-2 sm:gap-3">
      {items.map((it) => (
        <div key={it.label} className="min-w-0 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 sm:px-4 sm:py-3">
          <p className="text-[11px] leading-tight text-slate-500 sm:text-xs">{it.label}</p>
          <p className={`mt-1 truncate font-heading text-base font-bold tabular-nums sm:text-lg ${it.className || 'text-brand-900'}`}>{it.value}</p>
        </div>
      ))}
    </div>
  );
}

export function EmptyRow({ colSpan, children }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-slate-500">
        {children}
      </td>
    </tr>
  );
}

export const rupees = (n, { paise = false } = {}) => {
  const v = Number(n || 0);
  return `₹${v.toLocaleString('en-IN', paise ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 })}`;
};
