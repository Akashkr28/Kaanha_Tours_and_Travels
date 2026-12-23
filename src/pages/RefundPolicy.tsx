import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import PageBanner from '../components/PageBanner';
import { emailLink, phoneLink, site, whatsappLink } from '../data/site';

/** Last change to the policy below; update it whenever the wording changes. */
const UPDATED = '23 December 2026';

/**
 * /refund-policy: rules for the refundable booking advance (taken on /book).
 * Payment gateways (Razorpay etc.) check for this page before they activate live payments.
 */
export default function RefundPolicy() {
  return (
    <>
      <Seo
        title="Cancellation and refund policy"
        description="How the refundable booking advance works at Kaanha Tours and Travels: when it is refunded, how long it takes and how to cancel."
      />
      <PageBanner
        title="Cancellation and refund policy"
        intro="How the small advance you pay when you pre-book a ride works, and when you get it back."
        crumbs={[{ label: 'Refund policy' }]}
      />

      <article className="container-site section max-w-3xl space-y-8 text-[16px] leading-relaxed text-ink">
        <p className="text-sm text-muted">Last updated: {UPDATED}</p>

        <section>
          <h2 className="text-xl font-bold">1. The booking advance</h2>
          <p className="mt-2">
            When you{' '}
            <Link to="/book" className="text-teal underline">
              pre-book a ride
            </Link>{' '}
            on this website, we ask for a small advance (₹100 unless the booking page shows
            otherwise) to confirm that the booking is genuine. It is not an extra charge: the
            advance is taken off your fare on the day of travel.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">2. When you get a full refund</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>You cancel at least 24 hours before your pickup time.</li>
            <li>We cancel the booking, or cannot provide a car for it.</li>
            <li>You paid twice for the same booking (the extra payment is refunded).</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold">3. When the advance is not refunded</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>You cancel less than 24 hours before your pickup time.</li>
            <li>You are not at the pickup point and cannot be reached when the car arrives.</li>
          </ul>
          <p className="mt-2">
            If you need to change the date or time instead of cancelling, tell us as early as you
            can. We move the advance to the new date when a car is available.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">4. How to cancel</h2>
          <p className="mt-2">
            Call us on{' '}
            <a href={phoneLink} className="text-teal underline">
              {site.phone.display}
            </a>{' '}
            or send a{' '}
            <a
              href={whatsappLink('Namaste! I want to cancel my booking. Booking code: ')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal underline"
            >
              WhatsApp message
            </a>{' '}
            with your booking code (it starts with KB-). The time we receive your message counts as
            the time of cancellation.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">5. How refunds reach you</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>
              <strong>Paid online</strong> (UPI, card or net banking through the payment page): the
              refund goes back to the same card, bank account or UPI ID. We start it within 2
              working days of the cancellation; your bank usually shows it within 5–7 working days
              after that.
            </li>
            <li>
              <strong>Paid by scanning our UPI QR:</strong> we send the money back to the UPI ID you
              paid from within 2 working days of the cancellation.
            </li>
          </ul>
          <p className="mt-2">Refunds are always for the full advance, with no deductions.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold">6. Questions</h2>
          <p className="mt-2">
            If a refund has not reached you in the time above, contact us on{' '}
            <a href={phoneLink} className="text-teal underline">
              {site.phone.display}
            </a>{' '}
            or{' '}
            <a href={emailLink} className="text-teal underline">
              {site.email}
            </a>{' '}
            with your booking code, and we will sort it out.
          </p>
        </section>
      </article>
    </>
  );
}
