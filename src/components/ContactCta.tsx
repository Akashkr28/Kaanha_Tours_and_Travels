import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { WhatsAppIcon } from './Icons';
import { phoneLink, site, whatsappLink } from '../data/site';

export default function ContactCta() {
  return (
    <section aria-labelledby="cta-title" className="section">
      <div className="container-site">
        <div className="relative overflow-hidden rounded-card-lg bg-teal px-6 py-12 text-white sm:px-12 sm:py-14">
          <svg
            className="pointer-events-none absolute -right-10 bottom-0 h-40 w-[420px] opacity-50"
            viewBox="0 0 420 160"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M0 160 120 50l60 45 90-75 150 140Z" fill="#134C4D" />
          </svg>
          <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <p className="eyebrow text-saffron">Plan with us</p>
              <h2 id="cta-title" className="section-title mt-2 text-white">
                Tell us where you want to go. We will handle the rest.
              </h2>
              <p className="mt-3 text-[17px] text-white/80">
                Share your route, dates and group size, and get a clear fare for the right car and
                an experienced driver.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link to="/contact" className="btn-primary">
                  Send an enquiry
                </Link>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  Chat on WhatsApp
                </a>
                <a href={phoneLink} className="btn-ghost-light">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {site.phone.display}
                </a>
              </div>
            </div>

            {/* Scan-to-book QR (desktop/tablet only: on a phone the WhatsApp button does the same) */}
            <figure className="hidden flex-col items-center rounded-card bg-white p-5 text-center text-ink shadow-float lg:flex">
              <img
                src="/qr-book.svg"
                alt={`QR code: scan to book a ride on WhatsApp with ${site.phone.display}`}
                width={176}
                height={176}
                loading="lazy"
                className="h-44 w-44"
              />
              <figcaption className="mt-3">
                <span className="flex items-center justify-center gap-1.5 font-heading text-base font-bold">
                  <WhatsAppIcon className="h-4 w-4 text-whatsapp-deep" />
                  Scan to book a ride
                </span>
                <span className="mt-0.5 block text-sm text-muted">
                  Opens WhatsApp on your phone
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
