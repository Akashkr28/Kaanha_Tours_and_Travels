import { randomUUID } from 'node:crypto';
import type { Enquiry, EnquiryInput } from '../schema.js';
import type { EnquiryStore } from './enquiryStore.js';
import type { EnquiryNotifier } from './notifier.js';
import { logger } from '../lib/logger.js';

export class EnquiryService {
  constructor(
    private readonly store: EnquiryStore,
    private readonly notifiers: EnquiryNotifier[] = [],
  ) {}

  async create(
    input: EnquiryInput,
    meta: { ip?: string; userAgent?: string } = {},
  ): Promise<Enquiry> {
    // Drop the honeypot field before storing
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { website, ...data } = input;
    const enquiry: Enquiry = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      ...data,
      ...meta,
    };
    await this.store.save(enquiry);

    // Notifications must never make the request fail once the enquiry is saved
    await Promise.allSettled(
      this.notifiers.map((n) =>
        n.notify(enquiry).catch((err: unknown) => {
          logger.error('Notifier failed', { notifier: n.name, id: enquiry.id, err: String(err) });
        }),
      ),
    );
    return enquiry;
  }
}
