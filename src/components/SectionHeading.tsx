import type { ReactNode } from 'react';

export default function SectionHeading({
  eyebrow,
  title,
  intro,
  id,
  tone = 'light',
  action,
}: {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  id?: string;
  tone?: 'light' | 'dark';
  action?: ReactNode;
}) {
  const dark = tone === 'dark';
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className={`eyebrow ${dark ? 'text-saffron' : 'text-saffron-deep'}`}>{eyebrow}</p>
        )}
        <h2 id={id} className={`section-title mt-2 ${dark ? 'text-white' : ''}`}>
          {title}
        </h2>
        {intro && (
          <p
            className={`mt-3 text-[17px] leading-relaxed ${dark ? 'text-white/80' : 'text-muted'}`}
          >
            {intro}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
