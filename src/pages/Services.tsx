import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Seo from '../components/Seo';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';
import ContactCta from '../components/ContactCta';
import TripPlanner from '../components/TripPlanner';
import { serviceIcons } from '../lib/serviceIcons';
import { bookingSteps, services } from '../data/services';
import { fleet } from '../data/fleet';
import { matchRate } from '../lib/fare';
import { useFares } from '../hooks/useFares';

export default function Services() {
  // Live rates from billing Rate Cards (shared with the fare calculator on this page)
  const faresState = useFares();
  return (
    <>
      <Seo
        title="Services: cabs, outstation trips and tour packages by car"
        description="Car and tempo traveller hire from Jamshedpur: outstation cabs, local rides, airport and station transfers, road-trip packages, group and corporate travel."
      />
      <PageBanner
        title="Services"
        intro="Whether you need a planned road trip or just a reliable car to the airport, one team handles it from start to finish."
        crumbs={[{ label: 'Services' }]}
      />

      <section aria-labelledby="services-list-title" className="section">
        <div className="container-site">
          <h2 id="services-list-title" className="sr-only">
            What we offer
          </h2>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => {
              const Icon = serviceIcons[s.icon];
              return (
                <Reveal as="li" key={s.slug} delay={(i % 3) * 0.05}>
                  <div className="h-full rounded-card border border-line bg-white p-7">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-pill bg-teal text-saffron">
                        <Icon className="h-6 w-6" aria-hidden="true" strokeWidth={1.75} />
                      </span>
                      <span
                        className="font-heading text-3xl font-extrabold text-saffron-deep"
                        aria-hidden="true"
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted">{s.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>

      <section aria-labelledby="fleet-title" className="section bg-white">
        <div className="container-site">
          <SectionHeading
            id="fleet-title"
            eyebrow="Our fleet"
            title="Vehicles for every group size"
            intro="All vehicles come with an experienced driver. Per-km rates are our current tariff; a daily vehicle charge applies, and tolls, parking and permits are extra. Use the fare calculator below for a full estimate."
          />
          {/* Focusable so keyboard users can scroll the table sideways on small screens */}
          <div
            className="relative mt-8 overflow-x-auto rounded-card border border-line"
            role="region"
            aria-labelledby="fleet-title"
            tabIndex={0}
          >
            <table className="w-full min-w-[640px] border-collapse text-left text-[15px]">
              <thead className="bg-teal text-white">
                <tr>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Vehicle
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Seats
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Best for
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Rate per km
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    <span className="sr-only">Book</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {fleet.map((v) => (
                  <tr key={v.name} className="border-t border-line bg-white even:bg-page">
                    <th scope="row" className="px-5 py-3 font-semibold">
                      {v.name}
                    </th>
                    <td className="px-5 py-3">{v.seats}</td>
                    <td className="px-5 py-3 text-muted">{v.bestFor}</td>
                    <td className="px-5 py-3">
                      <RateCell
                        status={faresState.status}
                        rate={matchRate(faresState.fares, v.billingMatch)}
                      />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        to={`/contact?need=outstation&vehicle=${encodeURIComponent(v.name)}`}
                        className="inline-flex min-h-tap items-center gap-1 font-semibold text-teal hover:text-saffron-deep"
                        aria-label={`Book ${v.name}`}
                      >
                        Book
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted sm:hidden">
            Swipe the table sideways to see all columns.
          </p>
        </div>
      </section>

      <TripPlanner />

      <section aria-labelledby="steps-title" className="section">
        <div className="container-site">
          <SectionHeading id="steps-title" eyebrow="How booking works" title="Four simple steps" />
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bookingSteps.map((step, i) => (
              <Reveal as="li" key={step.title} delay={i * 0.05}>
                <div className="h-full rounded-card border border-line bg-white p-6">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-pill bg-saffron font-heading font-bold text-teal-dark">
                    <span className="sr-only">Step </span>
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <ContactCta />
    </>
  );
}

function RateCell({
  status,
  rate,
}: {
  status: 'loading' | 'ready' | 'unavailable';
  rate: number | null;
}) {
  if (status === 'loading') {
    return (
      <span className="text-muted">
        …<span className="sr-only">Loading rate</span>
      </span>
    );
  }
  if (rate === null) return <span className="text-muted">On request</span>;
  return <span className="font-semibold">₹{rate.toLocaleString('en-IN')}/km</span>;
}
