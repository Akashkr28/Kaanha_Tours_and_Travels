import { z } from 'zod';

const trimmed = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) =>
  trimmed(max)
    .optional()
    .transform((v) => (v ? v : undefined));

/** Indian mobile numbers, with optional +91 / 91 prefix, spaces or dashes. */
const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ''))
  .refine((v) => /^(\+?91)?[6-9]\d{9}$/.test(v), {
    message: 'Enter a valid 10-digit Indian mobile number',
  })
  .transform((v) => `+91${v.slice(-10)}`);

export const enquirySchema = z.object({
  name: trimmed(80).min(2, 'Please enter your name'),
  phone,
  destination: optionalText(120),
  need: z.enum(['package', 'outstation', 'local', 'transfer']).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid date')
    .optional()
    .or(z.literal('').transform(() => undefined)),
  travellers: z.coerce.number().int().min(1).max(200).optional(),
  message: optionalText(2000),
  packageSlug: optionalText(80),
  source: trimmed(200).default('unknown'),
  /** Honeypot: real users never fill this in */
  website: z.string().max(0).optional().or(z.literal('')),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export interface Enquiry extends Omit<EnquiryInput, 'website'> {
  id: string;
  createdAt: string;
  ip?: string;
  userAgent?: string;
}

/** Today's date in India (YYYY-MM-DD), whatever the server's own time zone is. */
export function todayInIndia(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
}

/** Adds whole days to a YYYY-MM-DD date. */
function addDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Furthest ahead a customer can pre-book. */
export const BOOKING_MAX_DAYS_AHEAD = 365;

const ymd = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date');
const optionalYmd = ymd.optional().or(z.literal('').transform(() => undefined));

export const bookingTripTypes = ['airport', 'outstation', 'local', 'package'] as const;

export const bookingSchema = z
  .object({
    name: trimmed(80).min(2, 'Please enter your name'),
    phone,
    tripType: z.enum(bookingTripTypes, { message: 'Choose the kind of trip' }),
    pickup: trimmed(160).min(2, 'Enter where we should pick you up'),
    drop: optionalText(160),
    travelDate: ymd,
    pickupTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a valid time')
      .optional()
      .or(z.literal('').transform(() => undefined)),
    returnDate: optionalYmd,
    car: optionalText(80),
    passengers: z.coerce.number().int().min(1, 'At least 1').max(60).optional(),
    notes: optionalText(1000),
    /** Honeypot: real users never fill this in */
    website: z.string().max(0).optional().or(z.literal('')),
  })
  .superRefine((b, ctx) => {
    const today = todayInIndia();
    if (b.travelDate < today) {
      ctx.addIssue({ code: 'custom', path: ['travelDate'], message: 'Pick today or a later date' });
    } else if (b.travelDate > addDays(today, BOOKING_MAX_DAYS_AHEAD)) {
      ctx.addIssue({
        code: 'custom',
        path: ['travelDate'],
        message: 'We take bookings up to one year ahead',
      });
    }
    if (b.returnDate && b.returnDate < b.travelDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['returnDate'],
        message: 'Return must be on or after the travel date',
      });
    }
    if (b.tripType !== 'local' && !b.drop) {
      ctx.addIssue({ code: 'custom', path: ['drop'], message: 'Enter where you are going' });
    }
  });

export type BookingInput = z.infer<typeof bookingSchema>;
