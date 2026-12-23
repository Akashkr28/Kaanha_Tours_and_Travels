import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import { pageLoaders } from './routes';

// Home is eager for the fastest first paint; other pages are split into their own chunks.
const Packages = lazy(pageLoaders.packages);
const PackageDetail = lazy(pageLoaders.packageDetail);
const Services = lazy(pageLoaders.services);
const About = lazy(pageLoaders.about);
const Gallery = lazy(pageLoaders.gallery);
const Contact = lazy(pageLoaders.contact);
const PlanTrip = lazy(pageLoaders.planTrip);
const Book = lazy(pageLoaders.book);
const RefundPolicy = lazy(pageLoaders.refundPolicy);
const Terms = lazy(pageLoaders.terms);
const PrivacyPolicy = lazy(pageLoaders.privacyPolicy);
const NotFound = lazy(pageLoaders.notFound);

function PageFallback() {
  return (
    <div className="container-site flex min-h-[60vh] items-center justify-center" role="status">
      <span className="sr-only">Loading page</span>
      <span
        className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-teal"
        aria-hidden="true"
      />
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="packages" element={<Packages />} />
          <Route path="packages/:slug" element={<PackageDetail />} />
          <Route path="services" element={<Services />} />
          <Route path="about" element={<About />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="contact" element={<Contact />} />
          <Route path="plan-trip" element={<PlanTrip />} />
          <Route path="book" element={<Book />} />
          <Route path="refund-policy" element={<RefundPolicy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
