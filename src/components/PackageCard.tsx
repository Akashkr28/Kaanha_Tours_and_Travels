import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import Img from './Img';
import type { TourPackage } from '../data/types';
import { tripTypeLabels } from '../data/packages';
import { durationLabel, formatPrice } from '../lib/format';

export default function PackageCard({
  pkg,
  headingLevel = 3,
  priority = false,
}: {
  pkg: TourPackage;
  headingLevel?: 2 | 3;
  /** Load the image eagerly (use for cards visible on first paint) */
  priority?: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  const mainType = pkg.type[0];
  return (
    <m.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-card"
    >
      <div className="relative">
        <Img
          photo={pkg.image}
          width={640}
          ratio={4 / 3}
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="aspect-[4/3] w-full"
        />
        {mainType && (
          <span className="absolute left-3 top-3 rounded-pill bg-white/95 px-3 py-1 text-xs font-semibold text-teal">
            {tripTypeLabels[mainType]}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <Heading className="text-xl font-bold leading-snug">
          <Link
            to={`/packages/${pkg.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:ring-0 after:focus-visible:rounded-card after:focus-visible:ring-2 after:focus-visible:ring-saffron"
          >
            {pkg.name}
          </Link>
        </Heading>
        <p className="mt-2 flex items-start gap-1.5 text-sm text-muted">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {pkg.route}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="flex items-center gap-1.5 text-sm text-muted">
              <Clock className="h-4 w-4" aria-hidden="true" />
              {durationLabel(pkg.days, pkg.nights)}
            </p>
            <p className="mt-1 text-sm text-muted">
              From{' '}
              <span className="font-heading text-lg font-bold text-ink">
                {formatPrice(pkg.priceFrom)}
              </span>
              {pkg.priceFrom !== null && <span className="text-muted"> /car</span>}
            </p>
          </div>
          <span
            className="inline-flex h-tap w-tap items-center justify-center rounded-pill bg-page text-teal transition-colors group-hover:bg-saffron group-hover:text-teal-dark"
            aria-hidden="true"
          >
            <ArrowRight className="h-5 w-5" />
          </span>
        </div>
      </div>
    </m.article>
  );
}
