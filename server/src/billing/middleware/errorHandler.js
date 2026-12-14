import { logger } from '../../lib/logger.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  logger.error('Billing request failed', { path: req.originalUrl, status, err: String(err?.stack || err) });
  // Never send internal error details (database messages etc.) to the browser in production
  const expose = status < 500 || process.env.NODE_ENV !== 'production';
  res.status(status).json({ error: expose ? err.message || 'Request failed' : 'Something went wrong. Please try again.' });
}
