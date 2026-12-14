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
