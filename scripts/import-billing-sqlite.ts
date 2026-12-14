/**
 * One-time copy of the old desktop "Trip Billing" data (SQLite file) into the Postgres
 * billing database. Keeps every id, invoice number and the admin login (same password).
 *
 *   DATABASE_URL=postgres://... npm run billing:import-sqlite -- \
 *     --from "$HOME/Library/Application Support/trip-billing-app/trip-billing.db"
 *
 * That is where the installed desktop app keeps its data (~/Billing_Software/prisma/dev.db is
 * only an old development copy).
 *
 * Needs the `sqlite3` command (pre-installed on macOS). Refuses to run if the Postgres
 * database already has billing data, so it can never duplicate or overwrite records.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { PrismaClient } from '@prisma/client';

type Row = Record<string, unknown>;

// Order matters: parents before children (foreign keys)
const TABLES: { table: string; model: string; dates: string[] }[] = [
  { table: 'User', model: 'user', dates: ['createdAt'] },
  { table: 'Customer', model: 'customer', dates: ['createdAt'] },
  { table: 'Driver', model: 'driver', dates: ['createdAt'] },
  { table: 'Vehicle', model: 'vehicle', dates: ['createdAt'] },
  { table: 'RateCard', model: 'rateCard', dates: ['effectiveFrom', 'createdAt'] },
  { table: 'Trip', model: 'trip', dates: ['startDate', 'endDate', 'createdAt'] },
  { table: 'Invoice', model: 'invoice', dates: ['paidAt', 'issuedAt', 'createdAt'] },
  { table: 'InvoiceItem', model: 'invoiceItem', dates: [] },
  { table: 'Expense', model: 'expense', dates: ['date', 'createdAt'] },
  { table: 'BusinessProfile', model: 'businessProfile', dates: ['updatedAt'] },
];

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

/** Prisma's SQLite stores dates as epoch milliseconds, or as text for SQL defaults. */
function toDate(v: unknown): Date | null {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return new Date(v);
  const s = String(v);
  if (/^\d+$/.test(s)) return new Date(Number(s));
  return new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s.replace(' ', 'T')}Z`);
}

function readTable(file: string, table: string): Row[] {
  const out = execFileSync('sqlite3', ['-json', '-readonly', file, `SELECT * FROM "${table}"`], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  }).trim();
  return out ? (JSON.parse(out) as Row[]) : [];
}

async function main() {
  const fromArg = arg('--from');
  if (!fromArg) throw new Error('Pass the SQLite file: --from /path/to/dev.db');
  const file = path.resolve(fromArg.replace(/^~(?=$|\/)/, os.homedir()));
  if (!existsSync(file)) throw new Error(`File not found: ${file}`);
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');

  const prisma = new PrismaClient();
  try {
    const existing = await Promise.all([
      prisma.user.count(),
      prisma.customer.count(),
      prisma.invoice.count(),
      prisma.trip.count(),
    ]);
    if (existing.some((n) => n > 0)) {
      throw new Error(
        'The Postgres billing database already has data. Import only into an empty database.',
      );
    }

    const data = TABLES.map((t) => {
      const rows = readTable(file, t.table).map((row) => {
        const copy: Row = { ...row };
        for (const d of t.dates) if (d in copy) copy[d] = toDate(copy[d]);
        return copy;
      });
      return { ...t, rows };
    });

    await prisma.$transaction(async (tx) => {
      for (const t of data) {
        if (!t.rows.length) continue;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (tx as any)[t.model].createMany({ data: t.rows });
      }
      // Ids were copied explicitly, so move each id sequence past the highest id
      for (const t of data) {
        await tx.$executeRawUnsafe(
          `SELECT setval(pg_get_serial_sequence('"${t.table}"', 'id'), COALESCE((SELECT MAX(id) FROM "${t.table}"), 1), (SELECT MAX(id) FROM "${t.table}") IS NOT NULL)`,
        );
      }
    });

    for (const t of data) console.log(`${t.table.padEnd(16)} ${t.rows.length}`);
    console.log('Import finished.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
