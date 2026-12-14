import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, ChevronDown } from 'lucide-react';
import Seo from '../components/Seo';
import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';
import PackageCard from '../components/PackageCard';
import FilterChips from '../components/FilterChips';
import ContactCta from '../components/ContactCta';
import HeroSlideshow from '../components/HeroSlideshow';
import TripPlanner from '../components/TripPlanner';
import { heroSlides, heroSlideSeconds } from '../data/hero';
import { serviceIcons } from '../lib/serviceIcons';
import { packages, tripTypeLabels, tripTypes } from '../data/packages';
import { services } from '../data/services';
import { site } from '../data/site';
import type { TripType } from '../data/types';

type ChipValue = 'all' | TripType;

const chipOptions: { value: ChipValue; label: string }[] = [
  { value: 'all', label: 'All' },
  ...tripTypes.map((t) => ({ value: t, label: tripTypeLabels[t] })),
];

export default function Home() {
  return (
    <>
      <Seo
        title={`${site.name} | Cabs, outstation trips and tour packages from Jamshedpur`}
        description="Car hire in Jamshedpur: outstation cabs, local rides, airport transfers, tempo travellers and road-trip packages to pilgrim sites, hills and beaches."
      />
      <Hero />
      <TripPlanner />
      <PopularPackages />
      <ServicesPreview />
      <StatsStrip />
      <ContactCta />
    </>
  );
}

function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex min-h-[max(560px,calc(100svh-72px))] items-center overflow-hidden bg-teal-dark text-white"
    >
      <HeroSlideshow slides={heroSlides} seconds={heroSlideSeconds} />
      {/* Bottom padding keeps the text clear of the fade into the page */}
      <div className="container-site relative pb-52 pt-16 sm:pb-56 lg:pb-60 lg:pt-20">
        {/* Hero text is not animated, so it paints immediately (it is the LCP element). */}
        {/* Soft shadow keeps the text readable over bright parts of the photos */}
        <div className="max-w-2xl [text-shadow:0_1px_3px_rgba(10,46,47,0.7),0_2px_18px_rgba(10,46,47,0.55)]">
          <p className="eyebrow text-saffron" lang="hi-Latn">
            Chaliye, safar shuru karein
          </p>
          <h1
            id="hero-title"
            className="mt-4 text-[40px] font-extrabold leading-[1.02] text-white sm:text-6xl lg:text-[72px]"
          >
            Every journey, planned like family.
          </h1>
          <p className="mt-5 max-w-xl text-[17px] font-medium leading-relaxed text-white sm:text-lg">
            From a quick airport drop to a road trip to Puri or Darjeeling, we send a clean car and
            a trusted driver and plan the route with you. Based in Jamshedpur, driving all of India.
          </p>
          <div className="mt-8 flex flex-col gap-3 [text-shadow:none] sm:flex-row">
            <a href="#trip-planner" className="btn-primary">
              Build your own trip
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link to="/packages" className="btn-ghost-light backdrop-blur-sm">
              Explore packages
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll hint, sitting on the faded bottom edge */}
      <a
        href="#trip-planner"
        aria-label="Scroll to the trip planner"
        className="absolute bottom-6 left-1/2 flex h-tap w-tap -translate-x-1/2 animate-bounce items-center justify-center rounded-full text-teal hover:text-saffron-deep"
      >
        <ChevronDown className="h-7 w-7" aria-hidden="true" />
      </a>
    </section>
  );
}

function PopularPackages() {
  const [filter, setFilter] = useState<ChipValue>('all');
  const shown = useMemo(() => {
    const matching = packages.filter((p) => filter === 'all' || p.type.includes(filter));
    // Popular packages first, then the rest, keeping data order
    return [...matching].sort((a, b) => Number(!!b.popular) - Number(!!a.popular)).slice(0, 4);
  }, [filter]);

  return (
    <section aria-labelledby="popular-title" className="section">
      <div className="container-site">
        <SectionHeading
          id="popular-title"
          eyebrow="Popular packages"
          title="Trips our travellers love"
          action={
            <Link
              to="/packages"
              className="inline-flex min-h-tap items-center gap-2 font-semibold text-teal hover:text-saffron-deep"
            >
              View all packages
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
        <div className="mt-7">
          <FilterChips
            label="Filter packages by trip type"
            options={chipOptions}
            value={filter}
            onChange={setFilter}
          />
        </div>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
          {shown.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={i * 0.05}>
              <PackageCard pkg={p} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ServicesPreview() {
  const featured = services.filter((s) => s.featured).slice(0, 4);
  return (
    <section aria-labelledby="services-title" className="section bg-white">
      <div className="container-site">
        <SectionHeading
          id="services-title"
          eyebrow="What we do"
          title="Cars for every kind of trip"
          intro="Local rides, outstation trips, transfers and planned road trips, with drivers who treat you like family."
        />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((s, i) => {
            const Icon = serviceIcons[s.icon];
            return (
              <Reveal as="li" key={s.slug} delay={i * 0.05}>
                <div className="h-full rounded-card border border-line bg-page p-6">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-pill bg-teal text-saffron">
                    <Icon className="h-6 w-6" aria-hidden="true" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.description}</p>
                </div>
              </Reveal>
            );
          })}
        </ul>
        <div className="mt-8">
          <Link to="/services" className="btn-outline">
            See all services
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function StatsStrip() {
  const { namedClient, unnamedClient, others } = site.trustedBy;
  return (
    <section aria-label="Kaanha Tours in numbers" className="bg-teal-dark text-white">
      <div className="container-site py-12">
        <dl className="grid grid-cols-2 gap-y-8 lg:grid-cols-4">
          {site.stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse items-center text-center">
              <dt className="mt-1 text-sm text-white/75">{s.label}</dt>
              <dd className="font-heading text-3xl font-extrabold text-saffron sm:text-4xl">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mx-auto mt-10 flex max-w-3xl items-start justify-center gap-3 border-t border-white/10 pt-8 text-center text-[17px] leading-relaxed text-white/85">
          <BadgeCheck
            className="mt-1 hidden h-5 w-5 shrink-0 text-saffron sm:block"
            aria-hidden="true"
          />
          <span>
            <span className="font-semibold text-white">
              Regular cab partner for {namedClient || unnamedClient}
            </span>
            , and for {others}.
          </span>
        </p>
      </div>
    </section>
  );
}
