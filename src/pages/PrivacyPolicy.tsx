import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import PageBanner from '../components/PageBanner';
import { emailLink, fullAddress, phoneLink, site } from '../data/site';

/** Last change to the policy below; update it whenever the wording changes. */
const UPDATED = '23 December 2026';

const A = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="text-teal underline">
    {children}
  </Link>
);

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-teal underline">
    {children}
  </a>
);

/**
 * /privacy-policy: what the website collects and why. Keep it in step with the code: the
 * enquiry form (server/src/routes/enquiry.ts), bookings and payments (server/src/routes/
 * booking.ts), third parties loaded by the pages (index.html fonts, Contact map, Razorpay).
 */
export default function PrivacyPolicy() {
  return (
    <>
      <Seo
        title="Privacy policy"
        description="What personal details Kaanha Tours and Travels collects on this website, why, who we share them with and how to ask us to correct or delete them."
      />
      <PageBanner
        title="Privacy policy"
        intro="What we collect when you contact or book with us, why we need it, and the choices you have."
        crumbs={[{ label: 'Privacy policy' }]}
      />

      <article className="container-site section max-w-3xl space-y-8 text-[16px] leading-relaxed text-ink">
        <p className="text-sm text-muted">Last updated: {UPDATED}</p>

        <section>
          <h2 className="text-xl font-bold">1. Who is responsible</h2>
          <p className="mt-2">
            {site.name}, a proprietorship of Abhay Kumar Singh, {fullAddress}, decides how your
            details are used. For any privacy question or request, contact Abhay Kumar Singh on{' '}
            <a href={phoneLink} className="text-teal underline">
              {site.phone.display}
            </a>{' '}
            or{' '}
            <a href={emailLink} className="text-teal underline">
              {site.email}
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">2. What we collect</h2>
          <ul className="mt-2 list-disc space-y-2 pl-6">
            <li>
              <strong>When you send an enquiry:</strong> your name and mobile number, and anything
              you choose to add: destination, travel date, number of travellers and your message.
            </li>
            <li>
              <strong>When you pre-book a ride:</strong> your name and mobile number, pickup and
              drop places, travel date and time, car, number of passengers and any note you add.
            </li>
            <li>
              <strong>When you pay the booking advance:</strong> if you pay online, Razorpay gives
              us a payment reference and whether the payment succeeded. We never receive your card
              number, UPI PIN or bank login. If you pay by our UPI QR, we keep the UPI reference
              number you type in.
            </li>
            <li>
              <strong>Technical details:</strong> when you send an enquiry or a booking we store
              your device’s IP address and browser type, only to stop spam and misuse. Our server
              also keeps short technical logs of requests.
            </li>
            <li>
              <strong>When you call or WhatsApp us:</strong> your number and the messages you send,
              in our phone and WhatsApp as usual.
            </li>
          </ul>
          <p className="mt-2">
            This website has no visitor tracking or advertising tools, and does not set its own
            cookies.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">3. Why we use it</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>To reply to your enquiry and give you a quote.</li>
            <li>To confirm, plan and carry out your trip, and to tell the driver where to go.</li>
            <li>To take the booking advance, and to refund it when our refund policy says so.</li>
            <li>To keep the bills and accounts the law requires.</li>
            <li>To protect the website from spam and misuse.</li>
          </ul>
          <p className="mt-2">
            We use your details only for these purposes. We do not sell them, and we do not send you
            marketing messages unless you ask us to.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">4. Who else sees your details</h2>
          <ul className="mt-2 list-disc space-y-2 pl-6">
            <li>
              <strong>Our driver for your trip</strong> gets your name, phone number and pickup
              details.
            </li>
            <li>
              <strong>Razorpay</strong> processes online payments under its own{' '}
              <Ext href="https://razorpay.com/privacy/">privacy policy</Ext>.
            </li>
            <li>
              <strong>Our hosting providers</strong> run the website and store its database (Render
              for the website and Neon for the database). They store the data for us and may not use
              it for anything else.
            </li>
            <li>
              <strong>Google</strong> supplies the fonts on this website and the map on the{' '}
              <A to="/contact">contact page</A>. Loading them means your browser connects to Google,
              which sees your IP address (
              <Ext href="https://policies.google.com/privacy">Google’s privacy policy</Ext>).
            </li>
            <li>
              <strong>WhatsApp</strong> handles messages you send us through it, under its own
              privacy policy.
            </li>
            <li>
              <strong>Government authorities</strong>, if the law requires us to share information.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold">5. How long we keep it</h2>
          <p className="mt-2">
            Enquiries and bookings are kept while they are useful for serving you and for our
            records. Bills and payment records are kept for as long as tax and accounting laws
            require. You can ask us to delete your details at any time; we delete everything we are
            not required by law to keep.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">6. Keeping it safe</h2>
          <p className="mt-2">
            The website only works over a secure (HTTPS) connection. Our booking and billing records
            can only be opened by our staff with a password, and payment checks happen on our
            server, not in your browser. No system is perfectly secure, but we take reasonable care
            and tell you if something goes wrong that affects your details.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">7. Your choices</h2>
          <p className="mt-2">
            Under Indian law, including the Digital Personal Data Protection Act, 2023, you can ask
            us what details we hold about you, ask us to correct or delete them, withdraw your
            consent, or raise a complaint. Contact us as shown in section 1 with your name and
            mobile number (and booking code, if you have one). We reply within 30 days. If you are
            not happy with our reply, you can complain to the Data Protection Board of India.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">8. Children</h2>
          <p className="mt-2">
            Bookings should be made by adults. Children may travel with us, but we only take their
            details from the adult who books.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">9. Changes</h2>
          <p className="mt-2">
            We may update this policy when our website or services change. The date at the top shows
            the latest version. See also our <A to="/terms">terms and conditions</A> and{' '}
            <A to="/refund-policy">refund policy</A>.
          </p>
        </section>
      </article>
    </>
  );
}
