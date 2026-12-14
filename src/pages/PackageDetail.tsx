import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  CalendarDays,
  Car,
  Check,
  ChevronRight,
  Clock,
  MapPin,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Seo from '../components/Seo';
import Img from '../components/Img';
import Reveal from '../components/Reveal';
import EnquiryBox from '../components/EnquiryBox';
import PackageCard from '../components/PackageCard';
import NotFound from './NotFound';
import { getPackage, packages, tripTypeLabels } from '../data/packages';
import { site } from '../data/site';
import { img } from '../data/images';
import { durationLabel } from '../lib/format';

export default function PackageDetail() {
  const { slug = '' } = useParams();
  const pkg = getPackage(slug);
  if (!pkg) return <NotFound />;

  const [main, ...rest] = pkg.gallery.length ? pkg.gallery : [pkg.image];
  const related = packages
    .filter((p) => p.slug !== pkg.slug && p.type.some((t) => pkg.type.includes(t)))
    .slice(0, 3);

  const facts: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: Clock, label: 'Duration', value: durationLabel(pkg.days, pkg.nights) },
    { icon: MapPin, label: 'Starts from', value: pkg.startPoint },
    { icon: Car, label: 'Vehicle', value: pkg.vehicle },
    { icon: CalendarDays, label: 'Best season', value: pkg.season },
  ];

  const tripSchema = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: pkg.name,
    description: pkg.intro,
    image: img(pkg.image.src, 1200, 630),
    url: `${site.url}/packages/${pkg.slug}`,
    itinerary: {
      '@type': 'ItemList',
      itemListElement: pkg.itinerary.map((d) => ({
        '@type': 'ListItem',
        position: d.day,
        name: `Day ${d.day}: ${d.title}`,
      })),
    },
    provider: { '@id': `${site.url}/#business` },
    ...(pkg.priceFrom !== null
      ? { offers: { '@type': 'Offer', price: pkg.priceFrom, priceCurrency: 'INR' } }
      : {}),
  };

  return (
    <>
      <Seo
        title={`${pkg.name} tour package (${durationLabel(pkg.days, pkg.nights)})`}
        description={pkg.intro.slice(0, 155)}
        image={pkg.image.src}
        type="article"
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(tripSchema)}</script>
      </Helmet>

      <div className="container-site pt-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
            <li>
              <Link to="/" className="inline-flex min-h-tap items-center hover:text-teal">
                Home
              </Link>
            </li>
            <li className="flex items-center gap-1">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              <Link to="/packages" className="inline-flex min-h-tap items-center hover:text-teal">
                Packages
              </Link>
            </li>
            <li className="flex items-center gap-1">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              <span aria-current="page" className="font-medium text-ink">
                {pkg.name}
              </span>
            </li>
          </ol>
        </nav>

        {/* Photo grid */}
        <div className="mt-3 grid gap-3 sm:grid-cols-3 sm:grid-rows-2">
          {main && (
            <Img
              photo={main}
              width={1080}
              ratio={4 / 3}
              priority
              sizes="(min-width: 640px) 66vw, 100vw"
              className="aspect-[4/3] w-full rounded-card-lg sm:col-span-2 sm:row-span-2 sm:aspect-auto sm:h-full"
            />
          )}
          {rest.slice(0, 2).map((p) => (
            <Img
              key={p.src}
              photo={p}
              width={640}
              ratio={3 / 2}
              sizes="(min-width: 640px) 33vw, 50vw"
              loading="eager"
              className="hidden aspect-[3/2] w-full rounded-card-lg sm:block"
            />
          ))}
        </div>
      </div>

      <div className="container-site grid gap-10 py-10 lg:grid-cols-[1fr_380px] lg:py-14">
        <article>
          <div className="flex flex-wrap gap-2">
            {pkg.type.map((t) => (
              <span
                key={t}
                className="rounded-pill bg-saffron/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal"
              >
                {tripTypeLabels[t]}
              </span>
            ))}
          </div>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">{pkg.name}</h1>
          <p className="mt-2 flex items-start gap-2 text-muted">
            <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
            {pkg.route}
          </p>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ink">{pkg.intro}</p>

          <dl className="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-card border border-line bg-white p-4">
                <Icon className="h-5 w-5 text-saffron-deep" aria-hidden="true" />
                <dt className="mt-3 text-sm text-muted">{label}</dt>
                <dd className="mt-0.5 break-words font-semibold leading-snug [hyphens:auto]">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <Link
            to={`/plan-trip?stops=${pkg.planStops.join(',')}&days=${pkg.days}`}
            className="mt-6 flex items-center justify-between gap-4 rounded-card border border-line bg-white p-4 transition-colors hover:border-teal"
          >
            <span className="flex items-center gap-3">
              <SlidersHorizontal
                className="h-5 w-5 shrink-0 text-saffron-deep"
                aria-hidden="true"
              />
              <span>
                <span className="block font-semibold text-ink">Customise this trip</span>
                <span className="text-sm text-muted">
                  Add or remove stops, change the days and see the new fare
                </span>
              </span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
          </Link>

          <section aria-labelledby="itinerary-title" className="mt-12">
            <h2 id="itinerary-title" className="text-2xl font-bold sm:text-3xl">
              Day-by-day itinerary
            </h2>
            <ol className="mt-6 space-y-0">
              {pkg.itinerary.map((d, i) => (
                <Reveal
                  as="li"
                  key={d.day}
                  delay={Math.min(i, 4) * 0.03}
                  className="relative flex gap-5 pb-7"
                >
                  {i < pkg.itinerary.length - 1 && (
                    <span
                      className="absolute left-[21px] top-12 h-[calc(100%-3rem)] w-px bg-line"
                      aria-hidden="true"
                    />
                  )}
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-teal font-heading text-sm font-bold text-saffron">
                    <span className="sr-only">Day </span>
                    {String(d.day).padStart(2, '0')}
                  </span>
                  <div className="pt-2">
                    <h3 className="text-lg font-bold">{d.title}</h3>
                    <p className="mt-1 leading-relaxed text-muted">{d.description}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </section>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <section
              aria-labelledby="inc-title"
              className="rounded-card border border-line bg-white p-6"
            >
              <h2 id="inc-title" className="text-xl font-bold">
                Included
              </h2>
              <ul className="mt-4 space-y-3">
                {pkg.included.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check
                      className="mt-0.5 h-5 w-5 shrink-0 text-whatsapp-deep"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
            <section
              aria-labelledby="exc-title"
              className="rounded-card border border-line bg-white p-6"
            >
              <h2 id="exc-title" className="text-xl font-bold">
                Not included
              </h2>
              <ul className="mt-4 space-y-3">
                {pkg.excluded.map((item) => (
                  <li key={item} className="flex gap-3">
                    <X className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </article>

        <aside
          aria-label="Enquire about this package"
          className="lg:sticky lg:top-24 lg:self-start"
        >
          <EnquiryBox pkg={pkg} />
        </aside>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="bg-white py-14">
          <div className="container-site">
            <h2 id="related-title" className="section-title">
              You may also like
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.slug}>
                  <PackageCard pkg={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
