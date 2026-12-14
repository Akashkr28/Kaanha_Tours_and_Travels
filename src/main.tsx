import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import Providers from './Providers';
import { preloadRoute } from './routes';
import './index.css';

const container = document.getElementById('root')!;

const app = (
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Providers>
          <App />
        </Providers>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
);

// Pages are prerendered at build time without query params. Hydrate the static HTML when the
// URL matches it exactly; otherwise (e.g. /packages?type=hills, or the dev server) render fresh.
const canHydrate = container.firstElementChild !== null && window.location.search === '';

preloadRoute(window.location.pathname)
  .catch(() => undefined)
  .then(() => {
    if (canHydrate) hydrateRoot(container, app);
    else createRoot(container).render(app);
  });
