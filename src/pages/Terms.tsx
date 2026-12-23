import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import PageBanner from '../components/PageBanner';
import { emailLink, fullAddress, phoneLink, site } from '../data/site';

/** Last change to the terms below; update it whenever the wording changes. */
const UPDATED = '23 December 2026';

const A = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="text-teal underline">
    {children}
  </Link>
);

/**
 * /terms: terms for booking a car with driver. Payment gateways (Razorpay etc.) check for this
 * page before they activate live payments. Plain language on purpose; have it reviewed by the
 * proprietor (and a lawyer if possible) before relying on it.
 */
export default function Terms() {
  return (
    <>
      <Seo
        title="Terms and conditions"
        description="Terms for booking a car with driver from Kaanha Tours and Travels, Jamshedpur: bookings, fares, the refundable advance, cancellations and travel rules."
      />
      <PageBanner
        title="Terms and conditions"
        intro="The rules that apply when you book a car with driver from us. We have kept them short and in plain language."
        crumbs={[{ label: 'Terms and conditions' }]}
      />

      <article className="container-site section max-w-3xl space-y-8 text-[16px] leading-relaxed text-ink">
        <p className="text-sm text-muted">Last updated: {UPDATED}</p>

        <section>
          <h2 className="text-xl font-bold">1. Who we are</h2>
          <p className="mt-2">
            {site.name} (“we”, “us”) is a proprietorship business run by Abhay Kumar Singh from{' '}
            {fullAddress}. We provide cars with drivers for airport and station transfers, local
            rides, outstation trips and tour packages. You can reach us on{' '}
            <a href={phoneLink} className="text-teal underline">
              {site.phone.display}
            </a>{' '}
            or{' '}
            <a href={emailLink} className="text-teal underline">
              {site.email}
            </a>
            . By booking with us, on this website, by phone or on WhatsApp, you agree to these
            terms.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">2. Bookings</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>
              A booking made on this website is a request until we confirm it. We confirm by phone
              or WhatsApp, together with the car and the fare.
            </li>
            <li>
              Please give correct details: your name, a mobile number we can reach, the pickup
              address, date and time. We are not responsible for delays caused by wrong or
              incomplete details.
            </li>
            <li>
              We may decline a booking, for example if no suitable car or driver is free. If you
              have paid an advance, it is then refunded in full.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold">3. Fares and payment</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>
              Fares shown on this website, including the trip planner, are estimates. The fare we
              confirm on call or WhatsApp is the one that applies.
            </li>
            <li>
              Unless your quote or package says otherwise, tolls, parking and state permits are
              extra, at actual cost.
            </li>
            <li>
              The final amount can change if the trip changes: extra distance, extra days, a night
              halt, waiting time or stops you add on the way are charged at the rates we told you.
            </li>
            <li>
              The balance is paid to us or the driver as agreed, by cash, UPI or bank transfer. Ask
              us for a bill if you need one.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold">4. Booking advance, cancellations and refunds</h2>
          <p className="mt-2">
            To confirm a booking made on this website we ask for a small refundable advance, which
            is taken off your fare. When you can cancel, when the advance is refunded and how long a
            refund takes are explained in our{' '}
            <A to="/refund-policy">cancellation and refund policy</A>, which is part of these terms.
          </p>
          <p className="mt-2">
            Online payments are processed by Razorpay, a licensed payment gateway. We never see or
            store your card or bank login details.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">5. On the trip</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>
              Please be ready at the pickup point on time. If you are late, waiting time may be
              charged, and on a long delay we may have to treat the booking as a no-show.
            </li>
            <li>
              Carry only as many passengers and as much luggage as the car is meant for. The driver
              may refuse extra passengers for safety.
            </li>
            <li>
              Smoking, alcohol and illegal items are not allowed in the car. The driver may stop the
              trip if anyone behaves in an unsafe or abusive way; the fare until then is still
              payable.
            </li>
            <li>
              You pay for any damage to the car caused by you or your group, beyond normal use.
            </li>
            <li>
              Drivers follow traffic rules and rest rules. For long trips the driver needs proper
              rest at night, and you agree to plan the day so the car is not driven unsafely.
            </li>
            <li>
              Please look after your belongings. Tell us quickly if you leave something behind.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold">6. Delays and things outside our control</h2>
          <p className="mt-2">
            Travel times are estimates. We are not responsible for delays or changes caused by
            traffic, weather, road closures, breakdowns, strikes, government orders or similar
            events outside our control. If the car breaks down, we arrange another car as soon as we
            can, or refund the part of the trip we could not complete.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">7. Our responsibility</h2>
          <p className="mt-2">
            We take care to send a clean, checked car and a careful driver. Our responsibility for
            any claim about a trip is limited to the amount you paid us for that trip, except where
            the law does not allow such a limit. We are not responsible for missed flights, trains
            or appointments caused by delays outside our control, so please leave extra time.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">8. This website</h2>
          <p className="mt-2">
            We try to keep the information on this website correct, but photos, routes, timings and
            prices are a guide and can change. The text and photos on this website belong to us or
            are used with permission. How we handle your details is explained in our{' '}
            <A to="/privacy-policy">privacy policy</A>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">9. Law and disputes</h2>
          <p className="mt-2">
            These terms are governed by the laws of India. If something goes wrong, please contact
            us first and we will try to sort it out. Any dispute is subject to the courts at
            Jamshedpur, Jharkhand.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">10. Changes to these terms</h2>
          <p className="mt-2">
            We may update these terms. The date at the top shows the latest version. The terms in
            force when you booked apply to that booking.
          </p>
        </section>
      </article>
    </>
  );
}
