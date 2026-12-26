import { MessageCircle, Quote, Star } from 'lucide-react';
import Seo from '../components/Seo';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';
import ContactCta from '../components/ContactCta';
import { about } from '../data/about';
import { initials } from '../lib/format';
import { site, whatsappLink } from '../data/site';

function GoogleReviewButton() {
  return (
    <a
      href={site.googleReviewUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-primary"
    >
      <Star className="h-5 w-5" aria-hidden="true" />
      Review us on Google
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function About() {
  const { proprietor } = about;
  // Placeholder entries (text in [SQUARE BRACKETS]) are never shown to visitors
  const team = about.team.filter((t) => !t.name.trim().startsWith('['));
  const reviews = about.reviews.filter((r) => !r.quote.trim().startsWith('['));
  return (
    <>
      <Seo
        title="About us"
        description="The story of Kaanha Tours and Travels: a family car hire business in Jamshedpur started by Abhay Kumar Singh, who plans every trip the way you would plan one for your own family."
      />
      <PageBanner
        title="About Kaanha Tours"
        intro="A Jamshedpur travel team that treats every booking like a family trip."
        crumbs={[{ label: 'About' }]}
      />

      <section aria-labelledby="story-title" className="section">
        <div className="container-site grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <Reveal>
            <figure className="mx-auto max-w-sm lg:sticky lg:top-28 lg:max-w-none">
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -bottom-3 -left-3 h-full w-full rounded-card-lg bg-saffron/25"
                />
                {proprietor.photo ? (
                  <img
                    src={proprietor.photo}
                    alt={`Portrait of ${proprietor.name}, ${proprietor.role.toLowerCase()} of Kaanha Tours and Travels`}
                    width={640}
                    height={800}
                    loading="lazy"
                    decoding="async"
                    className="relative aspect-[4/5] w-full rounded-card-lg bg-line/60 object-cover"
                  />
                ) : (
                  <div className="relative flex aspect-[4/5] w-full flex-col items-center justify-center rounded-card-lg bg-teal pb-8 text-center">
                    <span
                      aria-hidden="true"
                      className="flex h-32 w-32 items-center justify-center rounded-full border-2 border-saffron/60 font-heading text-5xl font-bold text-saffron"
                    >
                      {initials(proprietor.name)}
                    </span>
                    <span className="mt-5 text-sm font-semibold uppercase tracking-widest text-white/70">
                      Since 2026
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="relative mx-4 -mt-8 rounded-card bg-white p-4 text-center shadow-lg sm:mx-8">
                <span className="block font-heading text-lg font-bold">{proprietor.name}</span>
                <span className="text-sm text-muted">
                  {proprietor.role}, Kaanha Tours and Travels
                </span>
              </figcaption>
            </figure>
          </Reveal>
          <div>
            <p className="eyebrow text-saffron-deep">Our story</p>
            <h2 id="story-title" className="section-title mt-2">
              From a small dream to the open road
            </h2>
            {about.story.map((p) => (
              <p key={p} className="mt-4 text-[17px] leading-relaxed text-muted">
                {p}
              </p>
            ))}
            <figure className="mt-8 rounded-card border-l-4 border-saffron bg-saffron/10 p-6">
              <Quote className="h-6 w-6 text-saffron-deep" aria-hidden="true" />
              <blockquote className="mt-3 font-heading text-xl font-semibold leading-snug sm:text-2xl">
                “{proprietor.quote}”
              </blockquote>
              <figcaption className="mt-3 text-sm font-semibold text-muted">
                — {proprietor.name}, {proprietor.role}
              </figcaption>
            </figure>
            <ol aria-label="Our journey so far" className="mt-10 grid gap-6 sm:grid-cols-2">
              {about.milestones.map((m, i) => (
                <li key={m.label} className="relative border-l-2 border-line pl-5">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[7px] top-1 h-3 w-3 rounded-full ${
                      i === about.milestones.length - 1 ? 'bg-saffron' : 'bg-teal'
                    }`}
                  />
                  <span className="block text-sm font-bold uppercase tracking-wide text-saffron-deep">
                    {m.label}
                  </span>
                  <span className="mt-1 block leading-relaxed">{m.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section aria-labelledby="promise-title" className="section bg-teal text-white">
        <div className="container-site">
          <SectionHeading
            id="promise-title"
            tone="dark"
            eyebrow="Our promise"
            title="What you can count on"
          />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {about.promises.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 0.05}>
                <div className="h-full rounded-card bg-teal-panel p-6">
                  <span className="font-heading text-sm font-bold text-saffron" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-white">{p.title}</h3>
                  <p className="mt-2 leading-relaxed text-white/80">{p.description}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="team-title" className="section">
        <div className="container-site">
          <SectionHeading
            id="team-title"
            eyebrow="Our team"
            title="The people who plan your trip"
          />
          <ul className="mt-10 flex flex-wrap justify-center gap-5">
            {team.map((t, i) => (
              <li
                key={i}
                className="w-[calc(50%-10px)] rounded-card border border-line bg-white p-5 text-center lg:w-[calc(25%-15px)]"
              >
                {t.photo ? (
                  <img
                    src={t.photo}
                    alt={`Portrait of ${t.name}`}
                    loading="lazy"
                    width={160}
                    height={160}
                    className="mx-auto h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-teal font-heading text-2xl font-bold text-saffron sm:h-28 sm:w-28"
                  >
                    {initials(t.name)}
                  </span>
                )}
                <h3 className="mt-4 break-words text-base font-bold sm:text-lg">{t.name}</h3>
                <p className="mt-1 break-words text-sm text-muted">{t.role}</p>
                {'qualification' in t && t.qualification && (
                  <p className="mt-3 inline-block rounded-full bg-saffron/15 px-3 py-1 text-xs font-semibold text-saffron-deep">
                    {t.qualification}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="reviews-title" className="section bg-white">
        <div className="container-site">
          <SectionHeading id="reviews-title" eyebrow="Reviews" title="What travellers say" />
          {reviews.length > 0 ? (
            <>
              <ul className="mt-10 grid gap-6 md:grid-cols-3">
                {reviews.map((r, i) => (
                  <li key={i}>
                    <figure className="flex h-full flex-col rounded-card border border-line bg-page p-6">
                      <Quote className="h-7 w-7 text-saffron-deep" aria-hidden="true" />
                      <blockquote className="mt-4 flex-1 text-[17px] leading-relaxed">
                        {r.quote}
                      </blockquote>
                      <figcaption className="mt-5 border-t border-line pt-4">
                        <span className="block font-semibold">{r.name}</span>
                        <span className="text-sm text-muted">{r.trip}</span>
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
              <div className="mt-8 text-center">
                <GoogleReviewButton />
              </div>
            </>
          ) : (
            <Reveal>
              <div className="relative mx-auto mt-10 max-w-3xl overflow-hidden rounded-card-lg border border-line bg-page px-6 py-12 text-center sm:px-12">
                <Quote
                  aria-hidden="true"
                  className="absolute -left-4 -top-4 h-32 w-32 rotate-180 text-saffron/15"
                />
                <Quote
                  aria-hidden="true"
                  className="absolute -bottom-4 -right-4 h-32 w-32 text-saffron/15"
                />
                <div className="relative">
                  <div className="flex justify-center gap-1" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} className="h-6 w-6 text-saffron" strokeWidth={1.8} />
                    ))}
                  </div>
                  <p className="mt-5 font-heading text-3xl font-bold sm:text-4xl">
                    Reviews coming soon<span className="text-saffron-deep">…</span>
                  </p>
                  <p className="mx-auto mt-3 max-w-xl text-[17px] leading-relaxed text-muted">
                    We are a young business and our first travellers&rsquo; stories are on their
                    way. Travelled with Kaanha? We would love to hear how your trip went.
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <GoogleReviewButton />
                    <a
                      href={whatsappLink(
                        'Namaste! I travelled with Kaanha Tours and Travels and would like to share my experience: ',
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline"
                    >
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                      Tell us on WhatsApp
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <ContactCta />
    </>
  );
}
