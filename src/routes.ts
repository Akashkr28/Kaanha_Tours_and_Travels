import { matchPath } from 'react-router-dom';

/** Page modules, shared by React.lazy (App.tsx) and the preloader in main.tsx. */
export const pageLoaders = {
  packages: () => import('./pages/Packages'),
  packageDetail: () => import('./pages/PackageDetail'),
  services: () => import('./pages/Services'),
  about: () => import('./pages/About'),
  gallery: () => import('./pages/Gallery'),
  contact: () => import('./pages/Contact'),
  planTrip: () => import('./pages/PlanTrip'),
  book: () => import('./pages/Book'),
  refundPolicy: () => import('./pages/RefundPolicy'),
  terms: () => import('./pages/Terms'),
  privacyPolicy: () => import('./pages/PrivacyPolicy'),
  notFound: () => import('./pages/NotFound'),
};

const table: [string, () => Promise<unknown>][] = [
  ['/', () => Promise.resolve()],
  ['/packages', pageLoaders.packages],
  ['/packages/:slug', pageLoaders.packageDetail],
  ['/services', pageLoaders.services],
  ['/about', pageLoaders.about],
  ['/gallery', pageLoaders.gallery],
  ['/contact', pageLoaders.contact],
  ['/plan-trip', pageLoaders.planTrip],
  ['/book', pageLoaders.book],
  ['/refund-policy', pageLoaders.refundPolicy],
  ['/terms', pageLoaders.terms],
  ['/privacy-policy', pageLoaders.privacyPolicy],
];

/** Load the code for the page at `pathname` before rendering, so there is no loading flash. */
export function preloadRoute(pathname: string): Promise<unknown> {
  const hit = table.find(([pattern]) => matchPath(pattern, pathname));
  return (hit ? hit[1] : pageLoaders.notFound)();
}
