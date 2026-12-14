import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import Seo from '../components/Seo';
import PageBanner from '../components/PageBanner';
import FormStatus from '../components/FormStatus';
import FieldError from '../components/FieldError';
import { WhatsAppIcon } from '../components/Icons';
import { useEnquiry } from '../hooks/useEnquiry';
import { PHONE_PATTERN, type EnquiryNeed } from '../lib/api';
import { emailLink, fullAddress, phoneLink, site, whatsappLink } from '../data/site';

const needs: { value: EnquiryNeed; label: string }[] = [
  { value: 'package', label: 'Tour package by car' },
  { value: 'outstation', label: 'Outstation cab' },
  { value: 'local', label: 'Local city ride' },
  { value: 'transfer', label: 'Airport / station transfer' },
];

const isNeed = (v: string | null): v is EnquiryNeed => needs.some((n) => n.value === v);

export default function Contact() {
  const [params] = useSearchParams();
  const initialNeed = params.get('need');
  const vehicle = params.get('vehicle');

  const empty = {
    name: '',
    phone: '',
    destination: '',
    need: (isNeed(initialNeed) ? initialNeed : 'package') as EnquiryNeed,
    date: '',
    travellers: '2',
    message: params.get('message') || (vehicle ? `I would like to book a ${vehicle}.` : ''),
    website: '',
  };
  const [form, setForm] = useState(empty);
  const { status, error, fieldErrors, send } = useEnquiry();

  const set =
    (k: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((s) => ({ ...s, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await send({
      name: form.name,
      phone: form.phone,
      destination: form.destination || undefined,
      need: form.need,
      date: form.date || undefined,
      travellers: Number(form.travellers) || undefined,
      message: form.message || undefined,
      source: '/contact',
      website: form.website,
    });
    if (ok) setForm({ ...empty, message: '' });
  };

  const err = (k: string) =>
    fieldErrors[k] ? { 'aria-invalid': true, 'aria-describedby': `${k}-error` } : {};

  return (
    <>
      <Seo
        title="Contact us"
        description="Call, WhatsApp or send an enquiry to Kaanha Tours and Travels in Jamshedpur for cabs, outstation trips and tour packages by car."
      />
      <PageBanner
        title="Contact us"
        intro="Tell us a little about your trip and we will get back to you with options and a clear quote."
        crumbs={[{ label: 'Contact' }]}
      />

      <div className="container-site section grid gap-10 lg:grid-cols-[1fr_380px]">
        <section
          aria-labelledby="form-title"
          className="rounded-card-lg border border-line bg-white p-6 sm:p-8"
        >
          <h2 id="form-title" className="text-2xl font-bold">
            Send an enquiry
          </h2>
          <p className="mt-1 text-muted">
            Fields marked <span aria-hidden="true">*</span>
            <span className="sr-only">with an asterisk</span> are required.
          </p>

          <form onSubmit={onSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="field-label">
                Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="name"
                className="field"
                required
                autoComplete="name"
                value={form.name}
                onChange={set('name')}
                {...err('name')}
              />
              <FieldError id="name-error" message={fieldErrors.name} />
            </div>
            <div>
              <label htmlFor="phone" className="field-label">
                Phone <span aria-hidden="true">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                className="field"
                required
                pattern={PHONE_PATTERN}
                title="10-digit Indian mobile number"
                autoComplete="tel"
                placeholder="10-digit mobile"
                value={form.phone}
                onChange={set('phone')}
                {...err('phone')}
              />
              <FieldError id="phone-error" message={fieldErrors.phone} />
            </div>
            <div>
              <label htmlFor="destination" className="field-label">
                Destination
              </label>
              <input
                id="destination"
                className="field"
                placeholder="e.g. Puri, Deoghar"
                value={form.destination}
                onChange={set('destination')}
                {...err('destination')}
              />
              <FieldError id="destination-error" message={fieldErrors.destination} />
            </div>
            <div>
              <label htmlFor="need" className="field-label">
                I need
              </label>
              <select id="need" className="field" value={form.need} onChange={set('need')}>
                {needs.map((n) => (
                  <option key={n.value} value={n.value}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="date" className="field-label">
                Travel date
              </label>
              <input
                id="date"
                type="date"
                className="field"
                value={form.date}
                onChange={set('date')}
                {...err('date')}
              />
              <FieldError id="date-error" message={fieldErrors.date} />
            </div>
            <div>
              <label htmlFor="travellers" className="field-label">
                Travellers
              </label>
              <input
                id="travellers"
                type="number"
                inputMode="numeric"
                min={1}
                max={200}
                className="field"
                value={form.travellers}
                onChange={set('travellers')}
                {...err('travellers')}
              />
              <FieldError id="travellers-error" message={fieldErrors.travellers} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="message" className="field-label">
                Message
              </label>
              <textarea
                id="message"
                rows={5}
                maxLength={2000}
                className="field resize-y py-3"
                placeholder="Anything we should know: pick-up address, elders travelling, luggage, budget..."
                value={form.message}
                onChange={set('message')}
                {...err('message')}
              />
              <FieldError id="message-error" message={fieldErrors.message} />
            </div>
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={set('website')}
              />
            </div>

            <div className="sm:col-span-2">
              <FormStatus
                status={status}
                error={error}
                successText="Thank you! Your enquiry has been sent. We will call or WhatsApp you shortly."
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="btn-primary w-full sm:w-auto"
                disabled={status === 'loading'}
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send enquiry
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <aside aria-label="Other ways to reach us" className="space-y-5">
          <div className="rounded-card-lg bg-teal p-6 text-white">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-pill bg-whatsapp">
              <WhatsAppIcon className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-xl font-bold text-white">Quickest on WhatsApp</h2>
            <p className="mt-1 text-white/80">
              Send us a message and get a reply from a real person.
            </p>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp mt-5 w-full"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Chat on WhatsApp
            </a>
          </div>

          <div className="rounded-card-lg border border-line bg-white p-6">
            <ul className="space-y-2 text-[15px]">
              <li>
                <a href={phoneLink} className="flex min-h-tap items-center gap-3 hover:text-teal">
                  <Phone className="h-5 w-5 text-saffron-deep" aria-hidden="true" />
                  <span>
                    <span className="block text-sm text-muted">Phone</span>
                    <span className="font-semibold">{site.phone.display}</span>
                  </span>
                </a>
              </li>
              <li>
                <a href={emailLink} className="flex min-h-tap items-center gap-3 hover:text-teal">
                  <Mail className="h-5 w-5 text-saffron-deep" aria-hidden="true" />
                  <span>
                    <span className="block text-sm text-muted">Email</span>
                    <span className="font-semibold">{site.email}</span>
                  </span>
                </a>
              </li>
              <li className="flex gap-3 py-2">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-saffron-deep" aria-hidden="true" />
                <address className="not-italic">
                  <span className="block text-sm text-muted">Office</span>
                  <span className="font-semibold">{fullAddress}</span>
                </address>
              </li>
              <li className="flex gap-3 py-2">
                <Clock className="mt-1 h-5 w-5 shrink-0 text-saffron-deep" aria-hidden="true" />
                <div>
                  <span className="block text-sm text-muted">Office hours</span>
                  <dl>
                    {site.hours.map((h) => (
                      <div key={h.days} className="flex flex-wrap gap-x-2">
                        <dt className="font-semibold">{h.days}:</dt>
                        <dd>{h.time}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      <section aria-labelledby="map-title" className="pb-16 sm:pb-20">
        <div className="container-site">
          <h2 id="map-title" className="sr-only">
            Map
          </h2>
          <div className="overflow-hidden rounded-card-lg border border-line">
            <iframe
              title={`Map showing ${site.name}, ${site.mapQuery}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`}
              className="block h-[360px] w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </>
  );
}
