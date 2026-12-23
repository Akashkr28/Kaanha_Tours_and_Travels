import express, { type ErrorRequestHandler } from 'express';
import compression from 'compression';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { config } from './config.js';
import { enquiryRouter } from './routes/enquiry.js';
import { bookingRouter, razorpayWebhookHandler } from './routes/booking.js';
import type { EnquiryService } from './services/enquiryService.js';
import { logger } from './lib/logger.js';
import { createBillingRouter, createFaresRouter } from './billing/index.js';

export function createApp(service: EnquiryService) {
  const app = express();
  app.disable('x-powered-by');
  // Behind one proxy (e.g. Nginx, Render, Railway) so req.ip is the real client IP
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  });

  app.use(compression());

  // Admin billing (login + invoices). Mounted before the small public JSON limit below,
  // and kept out of search engines.
  const billing = createBillingRouter();
  if (billing.problems.length) {
    logger.warn('Billing is disabled', { problems: billing.problems });
  }
  app.use(['/api/admin', '/admin'], (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
  });
  app.use('/api/admin', billing.router);
  // Public rates for the fare estimator, read from the billing Rate Cards
  app.use('/api/fares', createFaresRouter());

  // Razorpay webhook needs the raw body to check its signature, so it comes before express.json
  app.post('/api/payments/razorpay/webhook', ...razorpayWebhookHandler());

  app.use(express.json({ limit: '20kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });
  app.use('/api', enquiryRouter(service));
  app.use('/api', bookingRouter());
  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'Not found' });
  });

  // In production, serve the prerendered site from dist/ (see scripts/prerender.ts)
  if (config.isProd && existsSync(config.staticDir)) {
    const dist = config.staticDir;
    // Hashed build assets never change: cache for a year
    app.use(
      '/assets',
      express.static(path.join(dist, 'assets'), {
        immutable: true,
        maxAge: '1y',
        fallthrough: false,
      }),
    );
    app.use(
      '/admin/assets',
      express.static(path.join(dist, 'admin', 'assets'), {
        immutable: true,
        maxAge: '1y',
        fallthrough: false,
      }),
    );
    // Other files (favicon, robots.txt, sitemap.xml). Directories are handled below.
    app.use(express.static(dist, { index: false, redirect: false, maxAge: '1h' }));

    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      const clean = req.path.replace(/\/+$/, '') || '/';
      const file = path.resolve(dist, clean === '/' ? 'index.html' : `.${clean}/index.html`);
      if (file.startsWith(dist + path.sep) && existsSync(file)) {
        res.sendFile(file);
        return;
      }
      const notFound = path.join(dist, '404.html');
      if (existsSync(notFound)) res.status(404).sendFile(notFound);
      else res.sendFile(path.join(dist, 'spa.html'));
    });
  }

  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    void _next;
    if ((err as { type?: string }).type === 'entity.parse.failed') {
      res.status(400).json({ ok: false, error: 'Invalid request body.' });
      return;
    }
    if ((err as { type?: string }).type === 'entity.too.large') {
      res.status(413).json({ ok: false, error: 'Request is too large.' });
      return;
    }
    logger.error('Unhandled error', { err: String(err) });
    res.status(500).json({ ok: false, error: 'Something went wrong.' });
  };
  app.use(onError);

  return app;
}
