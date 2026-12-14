import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { Enquiry } from '../schema.js';

/**
 * Storage interface for enquiries. The JSON file store is the default;
 * add a database-backed implementation (e.g. Postgres, MongoDB) with the same shape later.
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
