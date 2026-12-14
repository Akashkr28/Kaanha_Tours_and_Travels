import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { enquirySchema } from '../schema.js';
import type { EnquiryService } from '../services/enquiryService.js';
import { logger } from '../lib/logger.js';

export function enquiryRouter(service: EnquiryService): Router {
  const router = Router();

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      ok: false,
      error: 'Too many enquiries from this device. Please try again later or call us.',
    },
  });

  router.post('/enquiry', limiter, async (req, res) => {
    const parsed = enquirySchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (key === 'website') continue;
        fieldErrors[key] ??= issue.message;
      }
      // Honeypot filled: pretend success so bots learn nothing
      if (parsed.error.issues.some((i) => i.path[0] === 'website')) {
        logger.warn('Enquiry rejected by honeypot', { ip: req.ip });
        return res.status(201).json({ ok: true });
      }
      return res
        .status(400)
        .json({ ok: false, error: 'Please check the highlighted fields.', fieldErrors });
    }

    try {
      const enquiry = await service.create(parsed.data, {
        ip: req.ip,
        userAgent: req.get('user-agent')?.slice(0, 300),
      });
      return res.status(201).json({ ok: true, id: enquiry.id });
    } catch (err) {
      logger.error('Failed to save enquiry', { err: String(err) });
      return res.status(500).json({
        ok: false,
        error: 'We could not save your enquiry. Please call or WhatsApp us instead.',
      });
    }
  });

  return router;
}
