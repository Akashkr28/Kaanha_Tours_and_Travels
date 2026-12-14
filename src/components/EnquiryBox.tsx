import { useId, useState, type FormEvent } from 'react';
import { Loader2, Send } from 'lucide-react';
import { WhatsAppIcon } from './Icons';
import FormStatus from './FormStatus';
import FieldError from './FieldError';
import { useEnquiry } from '../hooks/useEnquiry';
import { PHONE_PATTERN } from '../lib/api';
import { formatPrice } from '../lib/format';
import { whatsappLink } from '../data/site';
import type { TourPackage } from '../data/types';

export default function EnquiryBox({ pkg }: { pkg: TourPackage }) {
  const uid = useId();
  const f = (name: string) => `${uid}-${name}`;
  const { status, error, fieldErrors, send } = useEnquiry();
  const [form, setForm] = useState({ name: '', phone: '', date: '', travellers: '2', website: '' });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((s) => ({ ...s, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await send({
      name: form.name,
      phone: form.phone,
      date: form.date || undefined,
      travellers: Number(form.travellers) || undefined,
      destination: pkg.name,
      need: 'package',
      packageSlug: pkg.slug,
      source: `/packages/${pkg.slug}`,
      website: form.website,
    });
    if (ok) setForm((s) => ({ ...s, name: '', phone: '', date: '' }));
  };

  const waMessage = `Namaste! I am interested in the ${pkg.name} package (${pkg.days}D/${pkg.nights}N).${
    form.date ? ` Departure: ${form.date}.` : ''
  }${form.travellers ? ` Travellers: ${form.travellers}.` : ''} Please share details.`;

  return (
    <div className="rounded-card-lg border border-line bg-white p-6 shadow-card">
      <p className="text-sm text-muted">Starting from</p>
      <p className="font-heading text-3xl font-extrabold text-ink">
        {formatPrice(pkg.priceFrom)}
        <span className="ml-1 font-sans text-sm font-normal text-muted">per car (up to 6)</span>
      </p>

      <form onSubmit={onSubmit} className="mt-5 space-y-4" aria-labelledby={f('title')}>
        <h2 id={f('title')} className="text-lg font-bold">
          Enquire about this trip
        </h2>
        <div>
          <label htmlFor={f('name')} className="field-label">
            Your name
          </label>
          <input
            id={f('name')}
            className="field"
            required
            autoComplete="name"
            value={form.name}
            onChange={set('name')}
            aria-invalid={!!fieldErrors.name}
            aria-describedby={fieldErrors.name ? f('name-err') : undefined}
          />
          <FieldError id={f('name-err')} message={fieldErrors.name} />
        </div>
        <div>
          <label htmlFor={f('phone')} className="field-label">
            Phone (WhatsApp preferred)
          </label>
          <input
            id={f('phone')}
            className="field"
            type="tel"
            inputMode="tel"
            required
            pattern={PHONE_PATTERN}
            title="10-digit Indian mobile number"
            autoComplete="tel"
            placeholder="10-digit mobile"
            value={form.phone}
            onChange={set('phone')}
            aria-invalid={!!fieldErrors.phone}
            aria-describedby={fieldErrors.phone ? f('phone-err') : undefined}
          />
          <FieldError id={f('phone-err')} message={fieldErrors.phone} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={f('date')} className="field-label">
              Departure
            </label>
            <input
              id={f('date')}
              type="date"
              className="field px-3"
              value={form.date}
              onChange={set('date')}
            />
          </div>
          <div>
            <label htmlFor={f('travellers')} className="field-label">
              Travellers
            </label>
            <select
              id={f('travellers')}
              className="field px-3"
              value={form.travellers}
              onChange={set('travellers')}
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
        {/* Honeypot for bots: hidden from people and assistive tech */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={f('website')}>Website</label>
          <input
            id={f('website')}
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={set('website')}
          />
        </div>

        <FormStatus
          status={status}
          error={error}
          successText="Thank you! We have your enquiry and will call you back shortly."
        />

        <button type="submit" className="btn-primary w-full" disabled={status === 'loading'}>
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
      </form>
      <a
        href={whatsappLink(waMessage)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn mt-3 w-full border border-whatsapp text-whatsapp-deep hover:bg-whatsapp/10"
      >
        <WhatsAppIcon className="h-5 w-5" />
        Ask on WhatsApp
      </a>
    </div>
  );
}
