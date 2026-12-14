const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatPrice(value: number | null): string {
  return value === null ? '[PRICE]' : inr.format(value);
}

export function durationLabel(days: number, nights: number): string {
  if (nights === 0) return `${days} ${days === 1 ? 'day' : 'days'}`;
  return `${days}D / ${nights}N`;
}

export function initials(name: string): string {
  const clean = name.replace(/[[\]]/g, '').trim();
  if (!clean || clean.toUpperCase() === clean) return 'K';
  return clean
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
