import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';
import { navLinks } from '../data/nav';
import { emailLink, fullAddress, phoneLink, site } from '../data/site';

const legalLinks = [
  { to: '/terms', label: 'Terms' },
  { to: '/privacy-policy', label: 'Privacy' },
  { to: '/refund-policy', label: 'Refund policy' },
];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-teal-dark text-white/80">
      <div className="container-site grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed">
            Cabs, outstation trips and road-trip packages from Jamshedpur. {site.tagline}
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="font-heading text-base font-bold text-white">Explore</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4">
            {navLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="inline-flex min-h-tap items-center hover:text-saffron">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <address className="not-italic">
          <h2 className="font-heading text-base font-bold text-white">Get in touch</h2>
          <ul className="mt-3 space-y-1 text-[15px]">
            <li className="flex gap-3 py-2">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-saffron" aria-hidden="true" />
              <span>{fullAddress}</span>
            </li>
            <li>
              <a href={emailLink} className="flex min-h-tap items-center gap-3 hover:text-saffron">
                <Mail className="h-5 w-5 shrink-0 text-saffron" aria-hidden="true" />
                {site.email}
              </a>
            </li>
            <li>
              <a href={phoneLink} className="flex min-h-tap items-center gap-3 hover:text-saffron">
                <Phone className="h-5 w-5 shrink-0 text-saffron" aria-hidden="true" />
                {site.phone.display}
              </a>
            </li>
          </ul>
        </address>
      </div>
      <div className="border-t border-white/10">
        <p className="container-site py-5 text-sm" suppressHydrationWarning>
          &copy; {year} {site.name}. All rights reserved.
          {legalLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="ml-4 inline-flex min-h-tap items-center underline-offset-4 hover:text-saffron hover:underline"
            >
              {l.label}
            </Link>
          ))}
          <a
            href="/admin/"
            rel="nofollow"
            className="ml-4 inline-flex min-h-tap items-center underline-offset-4 hover:text-saffron hover:underline"
          >
            Staff login
          </a>
        </p>
      </div>
    </footer>
  );
}
