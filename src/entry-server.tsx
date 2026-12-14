import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import { Writable } from 'node:stream';
import App from './App';
import Providers from './Providers';

/** Render one route to HTML (used by scripts/prerender.ts at build time). */
export function render(url: string): Promise<{ html: string; head: string }> {
  const helmetContext: { helmet?: HelmetServerState } = {};
  return new Promise((resolve, reject) => {
    let html = '';
    const sink = new Writable({
      write(chunk, _enc, cb) {
        html += chunk.toString();
        cb();
      },
      final(cb) {
        const h = helmetContext.helmet;
        const head = h
          ? [h.title, h.meta, h.link, h.script].map((part) => part.toString()).join('\n    ')
          : '';
        resolve({ html, head });
        cb();
      },
    });
    const { pipe } = renderToPipeableStream(
      <StrictMode>
        <HelmetProvider context={helmetContext}>
          <StaticRouter
            location={url}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <Providers>
              <App />
            </Providers>
          </StaticRouter>
        </HelmetProvider>
      </StrictMode>,
      {
        // Wait for lazy pages so the full page is in the HTML
        onAllReady() {
          pipe(sink);
        },
        onError(err) {
          reject(err);
        },
      },
    );
  });
}
