import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

interface Crumb {
  label: string;
  to?: string;
}

export default function PageBanner({
  title,
  intro,
  crumbs,
  children,
}: {
  title: string;
  intro?: ReactNode;
  crumbs: Crumb[];
  children?: ReactNode;
}) {
  const all: Crumb[] = [{ label: 'Home', to: '/' }, ...crumbs];
  return (
    <section className="relative overflow-hidden bg-teal pb-14 pt-8 text-white sm:pb-16">
      <BannerHills />
      <div className="container-site relative">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-white/75">
            {all.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-4 w-4" aria-hidden="true" />}
                {c.to && i < all.length - 1 ? (
                  <Link to={c.to} className="inline-flex min-h-tap items-center hover:text-saffron">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-saffron">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-[1.05] text-white sm:text-5xl">
          {title}
        </h1>
        {intro && (
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-white/80">{intro}</p>
        )}
        {children}
      </div>
    </section>
  );
}

function BannerHills() {
  return (
    <svg
      className="pointer-events-none absolute bottom-0 right-0 h-32 w-[620px] max-w-none opacity-40 sm:h-40"
      viewBox="0 0 620 160"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMaxYMax slice"
    >
      <path d="M0 160 140 60l70 50 110-90 130 100 60-40 110 80Z" fill="#134C4D" />
      <path d="M120 160 260 90l90 50 120-70 150 90Z" fill="#0A2E2F" />
    </svg>
  );
}
