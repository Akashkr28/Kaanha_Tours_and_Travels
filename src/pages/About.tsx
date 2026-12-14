import { Quote } from 'lucide-react';
import Seo from '../components/Seo';
import PageBanner from '../components/PageBanner';
import Img from '../components/Img';
import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';
import ContactCta from '../components/ContactCta';
import { about } from '../data/about';
import { initials } from '../lib/format';

export default function About() {
  return (
    <>
      <Seo
        title="About us"
        description="Kaanha Tours and Travels is a Jamshedpur travel agency that plans every trip the way you would plan one for your own family."
      />
      <PageBanner
        title="About Kaanha Tours"
        intro="A Jamshedpur travel team that treats every booking like a family trip."
        crumbs={[{ label: 'About' }]}
      />

      <section aria-labelledby="story-title" className="section">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <Img
              photo={about.storyPhoto}
              width={800}
              ratio={4 / 3}
              sizes="(min-width: 1024px) 600px, 100vw"
              className="aspect-[4/3] w-full rounded-card-lg"
            />
          </Reveal>
          <div>
            <p className="eyebrow text-saffron-deep">Our story</p>
            <h2 id="story-title" className="section-title mt-2">
              Planned like family, since day one
            </h2>
            {about.story.map((p) => (
              <p key={p} className="mt-4 text-[17px] leading-relaxed text-muted">
                {p}
              </p>
            ))}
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
          <ul className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {about.team.map((t, i) => (
              <li key={i} className="rounded-card border border-line bg-white p-5 text-center">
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
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="reviews-title" className="section bg-white">
        <div className="container-site">
          <SectionHeading id="reviews-title" eyebrow="Reviews" title="What travellers say" />
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {about.reviews.map((r, i) => (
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
        </div>
      </section>

      <ContactCta />
    </>
  );
}
