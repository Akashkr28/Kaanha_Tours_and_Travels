/**
 * Kaanha billing (formerly the "Trip Billing" desktop app), mounted inside the website
 * server at /api/admin. The admin screens are served from /admin (see the admin/ folder).
 *
 * Needs DATABASE_URL (Postgres) and JWT_SECRET. Without them the website still runs and
 * these routes answer 503, so a missing setting can never take the public site down.
 */
import express, { Router } from 'express';
import rateLimit from 'express-rate-limit';

import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRouter from './routes/auth.routes.js';
import tripsRouter from './routes/trips.routes.js';
import invoicesRouter from './routes/invoices.routes.js';
import rateCardsRouter from './routes/rateCards.routes.js';
import customersRouter from './routes/customers.routes.js';
import settingsRouter from './routes/settings.routes.js';
import aiRouter from './routes/ai.routes.js';
import dashboardRouter from './routes/dashboard.routes.js';
import expensesRouter from './routes/expenses.routes.js';
import driversRouter from './routes/drivers.routes.js';
import driverRentRouter from './routes/driverRent.routes.js';
import bookingsRouter from './routes/bookings.routes.js';

const WEAK_SECRETS = new Set(['', 'change-this-to-a-long-random-string', 'change-me', 'secret']);

/** Returns a list of problems that stop billing from starting safely. */
export function billingConfigProblems() {
  const problems = [];
  if (!process.env.DATABASE_URL) problems.push('DATABASE_URL is not set');
  const secret = process.env.JWT_SECRET ?? '';
  if (WEAK_SECRETS.has(secret) || secret.length < 32) {
    problems.push('JWT_SECRET must be a random string of at least 32 characters');
  }
  return problems;
}

export function createBillingRouter() {
  const router = Router();
  const problems = billingConfigProblems();

  // Admin data must never be cached by browsers or proxies
  router.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  if (problems.length) {
    router.use((_req, res) => {
      res.status(503).json({ error: 'Billing is not configured on this server.' });
    });
    return { router, problems };
  }

  router.use(express.json({ limit: '1mb' }));

  router.get('/config', (_req, res) => {
    res.json({ companyName: process.env.COMPANY_NAME || 'Kaanha Tours and Travels' });
  });

  // Slow down password guessing: 10 failed attempts per 15 minutes per IP
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' },
  });
  router.use('/auth/login', loginLimiter);
  router.use('/auth', authRouter);

  router.use(requireAuth);
  router.use('/trips', tripsRouter);
  router.use('/invoices', invoicesRouter);
  router.use('/rate-cards', rateCardsRouter);
  router.use('/customers', customersRouter);
  router.use('/settings', settingsRouter);
  router.use('/ai', aiRouter);
  router.use('/dashboard', dashboardRouter);
  router.use('/expenses', expensesRouter);
  router.use('/drivers', driversRouter);
  router.use('/driver-rent', driverRentRouter);
  router.use('/bookings', bookingsRouter);

  router.use(notFoundHandler);
  router.use(errorHandler);
  return { router, problems };
}

/**
 * Public, read-only fares for the website's fare estimator (GET /api/fares).
 * Uses the latest effective Rate Card of each vehicle, so the estimate always matches
 * how invoices are calculated. Only customer-facing rates are exposed (no costs, no
 * registration numbers).
 */
export function createFaresRouter() {
  const router = Router();
  if (billingConfigProblems().length) {
    router.get('/', (_req, res) => {
      res.status(503).json({ error: 'Fares are not available right now.' });
    });
    return router;
  }

  router.get('/', async (_req, res, next) => {
    try {
      const { prisma } = await import('./config/db.js');
      const vehicles = await prisma.vehicle.findMany({
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          type: true,
          rateCards: {
            where: { effectiveFrom: { lte: new Date() } },
            orderBy: { effectiveFrom: 'desc' },
            take: 1,
            select: { perKmRate: true, driverAllowance: true, nightHaltFee: true, gstPercent: true },
          },
        },
      });
      const fares = vehicles
        .filter((v) => v.rateCards.length > 0)
        .map((v) => {
          const rc = v.rateCards[0];
          return {
            id: v.id,
            name: v.name,
            type: v.type,
            perKmRate: rc.perKmRate,
            dailyCharge: rc.driverAllowance,
            nightHaltFee: rc.nightHaltFee,
            gstPercent: rc.gstPercent,
          };
        });
      // Rates change rarely; let browsers and CDNs reuse them for 5 minutes
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.json({ fares });
    } catch (err) {
      next(err);
    }
  });
  router.use(errorHandler);
  return router;
}
