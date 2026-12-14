import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { PrismaClient } from '@prisma/client';
import type { Enquiry } from '../schema.js';

/**
 * Storage interface for enquiries. In production enquiries go to Postgres
 * (PrismaEnquiryStore); without DATABASE_URL (local development) they go to a JSON file.
 */
export interface EnquiryStore {
  save(enquiry: Enquiry): Promise<void>;
  list(): Promise<Enquiry[]>;
}

export class JsonFileEnquiryStore implements EnquiryStore {
  /** Serialises writes so concurrent requests never corrupt the file */
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly file: string) {}

  async list(): Promise<Enquiry[]> {
    try {
      const raw = await fs.readFile(this.file, 'utf8');
      const data = JSON.parse(raw) as unknown;
      return Array.isArray(data) ? (data as Enquiry[]) : [];
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw err;
    }
  }

  save(enquiry: Enquiry): Promise<void> {
    const run = async () => {
      await fs.mkdir(path.dirname(this.file), { recursive: true });
      const all = await this.list();
      all.push(enquiry);
      // Write to a temp file then rename, so a crash never leaves half-written JSON
      const tmp = `${this.file}.${process.pid}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(all, null, 2), 'utf8');
      await fs.rename(tmp, this.file);
    };
    const next = this.queue.then(run, run);
    this.queue = next.catch(() => undefined);
    return next;
  }
}

/** Postgres store (via Prisma). Hosts like Render wipe local files on every deploy. */
export class PrismaEnquiryStore implements EnquiryStore {
  constructor(private readonly db: PrismaClient) {}

  async save(e: Enquiry): Promise<void> {
    await this.db.enquiry.create({
      data: {
        id: e.id,
        createdAt: new Date(e.createdAt),
        name: e.name,
        phone: e.phone,
        destination: e.destination ?? null,
        need: e.need ?? null,
        date: e.date ?? null,
        travellers: e.travellers ?? null,
        message: e.message ?? null,
        packageSlug: e.packageSlug ?? null,
        source: e.source,
        ip: e.ip ?? null,
        userAgent: e.userAgent ?? null,
      },
    });
  }

  async list(): Promise<Enquiry[]> {
    const rows = await this.db.enquiry.findMany({ orderBy: { createdAt: 'desc' } });
    return rows.map((r) => ({
      id: r.id,
      createdAt: r.createdAt.toISOString(),
      name: r.name,
      phone: r.phone,
      destination: r.destination ?? undefined,
      need: (r.need ?? undefined) as Enquiry['need'],
      date: r.date ?? undefined,
      travellers: r.travellers ?? undefined,
      message: r.message ?? undefined,
      packageSlug: r.packageSlug ?? undefined,
      source: r.source,
      ip: r.ip ?? undefined,
      userAgent: r.userAgent ?? undefined,
    }));
  }
}
