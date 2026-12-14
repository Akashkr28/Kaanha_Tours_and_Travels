import type { Enquiry } from '../schema.js';
import { logger } from '../lib/logger.js';

/**
 * Notifiers run after an enquiry is saved (email, WhatsApp, Slack, CRM...).
 * Add an implementation (e.g. NodemailerNotifier) and register it in index.ts.
 */
export interface EnquiryNotifier {
  name: string;
  notify(enquiry: Enquiry): Promise<void>;
}

export const logNotifier: EnquiryNotifier = {
  name: 'log',
  async notify(enquiry) {
    logger.info('New enquiry received', {
      id: enquiry.id,
      name: enquiry.name,
      phone: enquiry.phone,
      need: enquiry.need,
      destination: enquiry.destination,
      packageSlug: enquiry.packageSlug,
      date: enquiry.date,
      travellers: enquiry.travellers,
      source: enquiry.source,
    });
  },
};
