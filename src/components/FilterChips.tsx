interface Option<T extends string> {
  value: T;
  label: string;
}

/** Single-select chip group, exposed as a group of toggle buttons. */
export default function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
  tone = 'light',
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  tone?: 'light' | 'dark';
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = o.value === value;
        const base =
          'inline-flex min-h-tap items-center rounded-pill border px-5 text-[15px] font-medium transition-colors';
        const styles =
          tone === 'light'
            ? active
              ? 'border-teal bg-teal text-white'
              : 'border-line bg-white text-ink hover:border-teal'
            : active
              ? 'border-saffron bg-saffron text-teal-dark'
              : 'border-white/30 text-white hover:border-white';
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`${base} ${styles}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
