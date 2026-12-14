# Kaanha Tours and Travels website

Website for Kaanha Tours and Travels, a car hire and travel service in Jamshedpur, Jharkhand.

Kaanha currently offers **car services only**: outstation cabs, local rides, airport/station transfers, tempo travellers, and tour packages by road (car + driver + route plan). Hotels, meals and train/flight tickets are booked by the traveller, and the package pages say so.

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, React Router v6, Framer Motion
- **Backend:** Node + Express (`/server`), one endpoint `POST /api/enquiry`, validated with zod
- **Pages:** Home, Packages (with filters), Package detail, Services, About, Gallery, Contact, 404
- Every page is prerendered to static HTML at build time, so it loads fast and link previews (WhatsApp, Facebook) show the right title and image.

---

## Before going live: fill in the placeholders

Real business details are shown as **`[PLACEHOLDERS]`** in square brackets. Search the `src/data` folder for `[` to find them all.

| What                                                                                      | File                                                          |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Phone, WhatsApp number, email, address, office hours, website URL, social links           | `src/data/site.ts`                                            |
| Start date, trips completed (update as it grows) and the "Trusted by" client name         | `src/data/site.ts` → `founded`, `tripsCompleted`, `trustedBy` |
| Package prices (`priceFrom`, per car; set Dec 2026, review each season)                   | `src/data/packages.ts`                                        |
| Fleet table rates: live from `/admin` → Rate Cards (row matching words in `billingMatch`) | `src/data/fleet.ts`                                           |
| Founding story, team names and roles, customer reviews                                    | `src/data/about.ts`                                           |

Please **only add real reviews, ratings and numbers**. The placeholders are there so nothing is made up.

Also check:

- The **included / not included** lists and the itineraries in `src/data/packages.ts` match what you actually offer.
- `site.url` in `src/data/site.ts` is set to your real domain. The sitemap, robots.txt, canonical links and social previews all use it.
- `mapQuery` in `src/data/site.ts` points to your office (an exact address or business name works best).

---

## Setup

Requirements: **Node.js 22.9 or newer**.

```bash
npm install
```

Optionally copy the environment file and adjust it:

```bash
cp .env.example .env
```

| Variable       | Default                      | Purpose                                                                         |
| -------------- | ---------------------------- | ------------------------------------------------------------------------------- |
| `API_PORT`     | `3001`                       | Port of the Express server. In development the Vite proxy forwards `/api` here. |
| `PORT`         |                              | Used in production when `API_PORT` is not set (most hosts set this for you).    |
| `ENQUIRY_FILE` | `server/data/enquiries.json` | Where enquiries are saved.                                                      |

## Scripts

| Command                         | What it does                                                                                                                  |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                   | Runs the website (http://localhost:5173), the API (port 3001) and the billing admin (http://localhost:5173/admin/) together.  |
| `npm run dev:web`               | Frontend only.                                                                                                                |
| `npm run dev:api`               | API only, restarts on changes.                                                                                                |
| `npm run build`                 | Production build: sitemap, type-check, client bundle, prerendered HTML in `dist/`, and the compiled server in `server/dist/`. |
| `npm start`                     | Runs the production server: serves the site from `dist/` and the API, with gzip. Run `npm run build` first.                   |
| `npm run lint`                  | ESLint (including accessibility rules from `jsx-a11y`).                                                                       |
| `npm run format`                | Formats everything with Prettier.                                                                                             |
| `npm run typecheck`             | Type-checks the frontend and the server.                                                                                      |
| `npm run sitemap`               | Regenerates `public/sitemap.xml` and `public/robots.txt` from the data files (also runs on every build).                      |
| `npm run db:migrate`            | Applies database migrations to `DATABASE_URL` (run once per deploy).                                                          |
| `npm run billing:create-admin`  | Creates the admin login, or resets its password (see below).                                                                  |
| `npm run billing:import-sqlite` | One-time copy of the old desktop app's data into Postgres.                                                                    |

---

## Editing content

All text, packages and photos live in **`src/data/`**. You never need to touch the components to change content.

| File          | Contents                                                                             |
| ------------- | ------------------------------------------------------------------------------------ |
| `site.ts`     | Business name, phone, WhatsApp, email, address, hours, social links, home page stats |
| `packages.ts` | Tour packages: name, type, days/nights, route, price, photos, itinerary, inclusions  |
| `services.ts` | Service cards and the "How booking works" steps                                      |
| `fleet.ts`    | Vehicles table on the Services page                                                  |
| `gallery.ts`  | Gallery photos and their categories                                                  |
| `about.ts`    | Story, promises, team and reviews on the About page                                  |
| `images.ts`   | Photo catalogue (Unsplash URLs and alt text)                                         |
| `nav.ts`      | Header and footer links                                                              |

### Add a package

Copy one of the objects in `src/data/packages.ts` and change the fields:

```ts
{
  slug: 'rajasthan-forts',             // becomes /packages/rajasthan-forts
  name: 'Rajasthan Forts',
  type: ['family'],                    // any of: 'pilgrimage', 'hills', 'beach', 'family'
  days: 7,
  nights: 6,
  route: 'Jaipur – Udaipur – Jodhpur',
  priceFrom: 18500,                    // per person in INR, or null to show [PRICE]
  image: photos.someImage,             // card and hero image
  gallery: [photos.a, photos.b, photos.c],
  intro: 'Short description...',
  startPoint: 'Jaipur',
  vehicle: 'Car or tempo traveller',
  season: 'October – March',
  popular: true,                       // show on the home page (up to 4)
  itinerary: [{ day: 1, title: 'Arrive in Jaipur', description: '...' }],
  included: carIncluded('Jaipur'),   // standard car + driver inclusions, with the pick-up point
  excluded: ['Hotel stays and meals (booked by you)', 'Train or flight to Jaipur'],
}
```

The new package automatically shows up in the listing, filters, search, sitemap and its own detail page.

### Change or add photos

Add an entry to `src/data/images.ts` and use it from `packages.ts`, `gallery.ts` or `about.ts`:

```ts
myPhoto: {
  src: 'https://images.unsplash.com/photo-XXXXXXXX', // no ?params, sizes are added automatically
  alt: 'Describe what is in the photo for people who cannot see it',
},
```

To use your own photos, put them in `public/images/` and set `src: '/images/your-photo.jpg'`. Note: the automatic resizing only works for Unsplash URLs, so resize your own photos to about 1600px wide before adding them.

The current photos are free Unsplash images (unsplash.com/license). Replace them with photos from your own trips when you can.

---

## Enquiries (backend)

`POST /api/enquiry` accepts:

```json
{
  "name": "Asha",
  "phone": "98765 43210",
  "destination": "Puri",
  "need": "package",
  "date": "2026-12-20",
  "travellers": 4,
  "message": "Two elders travelling",
  "packageSlug": "puri-konark-bhubaneswar",
  "source": "/contact"
}
```

- `need` is one of `package`, `outstation`, `local` or `transfer`.
- Validated with zod (`server/src/schema.ts`). Phone numbers must be Indian mobile numbers and are stored as `+91XXXXXXXXXX`.
- Saved to `server/data/enquiries.json` and logged to the console as JSON.
- Rate limited to 10 enquiries per device every 15 minutes. A hidden "honeypot" field quietly drops bot submissions.
- Returns `201 { ok: true, id }` on success, or `400 { ok: false, error, fieldErrors }`, which the forms show next to the fields.

`server/data/enquiries.json` holds customers' personal details. It is git-ignored; keep it out of version control and back it up.

### Adding email or a database later

The backend is split so each piece can be swapped on its own:

- `server/src/services/enquiryStore.ts`: the `EnquiryStore` interface. `JsonFileEnquiryStore` is the default. Write a `PostgresEnquiryStore` (or MongoDB, Supabase...) with the same `save` and `list` methods.
- `server/src/services/notifier.ts`: the `EnquiryNotifier` interface. `logNotifier` is the default. Add, for example, an email notifier using Nodemailer or Resend.
- `server/src/index.ts`: where the store and notifiers are connected:

```ts
const store = new JsonFileEnquiryStore(config.enquiryFile);
const service = new EnquiryService(store, [logNotifier /*, emailNotifier */]);
```

If a notifier fails, the error is logged but the enquiry is still saved and the customer still sees "Thank you".

---

## Build your own trip (trip planner)

Customers pick stops from Jamshedpur (in order, up to 8), choose return home or a one-way drop, a vehicle and the number of days, and get an **estimated price range** with a clear note that the final bill depends on actual km, days, tolls, parking and permits. "Request this trip" and "Ask on WhatsApp" send you the full route and estimate.

- **Where:** right under the home page hero (the hero's **Build your own trip** button scrolls to it), the Services page, and its own page at `/plan-trip`. Each package page has **Customise this trip**, which opens the planner with that package's stops and days (`/plan-trip?stops=deoghar,basukinath&days=3`). The page also accepts `return=0`, `date=YYYY-MM-DD` and `travellers=N`.
- **Prices** use the same formula as your invoices, with live rates from `/admin` → **Rate Cards**. The range is the estimate at −5% / +10% km.
- **Places and distances:** `src/data/places.ts`. Each place has map coordinates, sightseeing hours (used to suggest days) and local km. Known road distances between pairs are listed in `ROAD_KM`; any other pair uses the straight-line distance × 1.35 and is marked "≈". Add places or road distances there.
- **Rules** (charge empty return on one-way drops, minimum km per day): `src/data/fares.ts`.
- If rates can't load, the planner shows Call and "Send route on WhatsApp" buttons instead.

## Billing admin (/admin)

The old **Trip Billing** desktop app now lives inside this website, so you can log in and create, edit and download invoices from any browser, including your phone.

- **Open it:** `https://your-site/admin/` (also linked as "Staff login" in the footer). It is hidden from search engines (`robots.txt`, `noindex`).
- **Screens:** the same as the desktop app: dashboard, new trip, trips, invoices (create, edit, mark sent or paid, PDF), profit and loss, expenses, customers, drivers, rate cards and settings. On phones the sidebar becomes a Menu button.
- **Code:** screens in `admin/` (its own package, built to `dist/admin/`); API in `server/src/billing/`, mounted at `/api/admin`; database schema in `prisma/schema.prisma`.
- **Data:** a Postgres database (`DATABASE_URL`). Without `DATABASE_URL` and `JWT_SECRET` the public website still works and `/admin` reports that billing is not configured.
- **Security:** passwords stored as bcrypt hashes, 12-hour login tokens, 10 failed logins per 15 minutes per IP, admin responses never cached, internal errors hidden in production. Always serve the site over **HTTPS** (all the hosts below do).

### Going live with billing (one time)

1. **Create a Postgres database** on [Neon](https://neon.tech) or [Supabase](https://supabase.com) (free tiers are enough). Copy its connection string (with `?sslmode=require`).
2. **Set environment variables on your host** (see `.env.example`): `DATABASE_URL`, `JWT_SECRET` (`openssl rand -base64 48`), the `COMPANY_*` letterhead and `BANK_*` details, and optionally `ANTHROPIC_API_KEY` for the AI helpers.
3. **Create the tables** (from your computer, pointing at the new database):

   ```bash
   DATABASE_URL="postgres://..." npm run db:migrate
   ```

4. **Copy your existing records** from the desktop app. This keeps the same invoice numbers and your current admin username and password:

   ```bash
   DATABASE_URL="postgres://..." npm run billing:import-sqlite -- --from "$HOME/Library/Application Support/trip-billing-app/trip-billing.db"
   ```

   That file is where the installed Trip Billing desktop app keeps its data (not `~/Billing_Software/prisma/dev.db`, which is an old development copy). **Do this last, right before you switch over**, and stop using the desktop app afterwards, so no invoice is left behind.

   It refuses to run if the database already has data, so it can't create duplicates. Starting fresh instead? Create a login with `ADMIN_USERNAME=... ADMIN_PASSWORD=... npm run billing:create-admin` (at least 10 characters). The same command resets a forgotten password.

5. **Deploy** (below) and open `/admin/`.

After that, stop using the desktop app, so all invoices stay in one place. `~/Billing_Software` has not been changed and can stay as a backup.

**Backups:** Neon and Supabase keep automatic backups. For your own copy, run `pg_dump "$DATABASE_URL" > billing-backup.sql` now and then.

---

## Deployment (Render + Neon)

The site runs on **Render** (one always-on web service in Singapore, the closest region to Jamshedpur) with a free **Neon** Postgres database, also in Singapore. `render.yaml` holds the Render setup; `.node-version` pins Node 22.

Your private settings (letterhead, bank details, AI key) are in **`deploy/render.env`** on your computer. It is git-ignored, so it never goes to GitHub.

### 1. Create the database (Neon, free)

1. Sign up at [neon.tech](https://neon.tech) → **New project**. Region: **AWS Asia Pacific (Singapore)**.
2. On the project dashboard, click **Connect**, turn on **Connection pooling**, and copy the connection string (it ends with `?sslmode=require`).
3. Paste it into `deploy/render.env`, replacing `PASTE_YOUR_NEON_CONNECTION_STRING_HERE`.
4. Set `DIRECT_URL` in the same file to the same string **without `-pooler`** in the host name. Migrations need this direct connection; the site itself uses the pooled one.

### 2. Copy your billing records into it

Do this when you are ready to stop using the desktop app (it copies whatever is there at that moment):

```bash
npm run neon:migrate
npm run neon:import
```

Both read the connection strings from `deploy/render.env`. The import copies from the desktop app's data file and refuses to run if Neon already has billing data.

### 3. Create the Render service

1. Push the code to GitHub (`main`).
2. Sign up at [render.com](https://render.com) with your GitHub account → **New** → **Blueprint** → choose the `Kaanha_Tours_and_Travels` repository.
3. Render reads `render.yaml` and asks for the values marked secret. Copy each one from `deploy/render.env` (`DATABASE_URL`, `DIRECT_URL`, `COMPANY_*`, `BANK_*`, `ANTHROPIC_API_KEY`). `JWT_SECRET` is generated for you.
4. Click **Apply** and add a payment card (Starter plan). The first build takes a few minutes; database tables are created automatically before each release.
5. Open the address Render gives you (e.g. `https://kaanha-tours-and-travels.onrender.com`), try the site and log in at `/admin/` with your usual billing username and password.

### 4. After the first deploy

- Set `url` in `src/data/site.ts` to the live address (or your own domain) and push. Sitemap, robots.txt, share previews and search-engine data use it.
- **Own domain:** in Render → your service → **Settings → Custom Domains**, add it and follow the DNS steps. For extra speed in India, you can put the domain on free **Cloudflare** first.
- Every push to `main` deploys automatically. Logs are under **Logs** in Render.
- Enquiries are saved in the database (table `Enquiry`); you can browse them in the Neon console's **Tables** view.

## Project structure

```
src/
  data/          content (edit these)
  components/    layout and shared UI (Header, Footer, PackageCard, Lightbox, ...)
  pages/         one file per route
  lib/           helpers: filters, formatting, API client
  hooks/         useEnquiry (form submit state)
  entry-server.tsx  render entry used to prerender pages at build time
server/src/
  app.ts         Express app (security headers, gzip, static files, routes)
  routes/        POST /api/enquiry
  services/      enquiry store, notifiers, service
  schema.ts      zod validation
  billing/       billing API (auth, trips, invoices, PDF, ...), mounted at /api/admin
admin/           billing admin screens (React, Tailwind v4), served at /admin
prisma/          billing database schema and migrations (Postgres)
scripts/
  generate-sitemap.ts
  prerender.ts
  import-billing-sqlite.ts   one-time copy from the old desktop app
  create-admin.ts            create admin login / reset password
```

## Quality notes

- Accessibility: semantic landmarks, a skip link, a label on every input, keyboard-friendly menu (Escape closes it and focus stays inside while open) and lightbox (arrow keys, Escape, focus returns to the photo you opened), visible focus rings, and colours that meet WCAG AA contrast. Animations respect "reduce motion".
- SEO: a title and description on every page, Open Graph and Twitter tags, canonical URLs, `sitemap.xml`, `robots.txt`, `TravelAgency` (LocalBusiness) JSON-LD on every page, and `TouristTrip` JSON-LD on package pages.
- Performance: prerendered HTML, code-split pages, animation code loaded after first paint, non-blocking fonts, responsive lazy-loaded images with reserved space (no layout shift), gzip.
