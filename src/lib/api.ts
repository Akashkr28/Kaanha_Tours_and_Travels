export type EnquiryNeed = 'package' | 'outstation' | 'local' | 'transfer';

export interface EnquiryPayload {
  name: string;
  phone: string;
  destination?: string;
  need?: EnquiryNeed;
  date?: string;
  travellers?: number;
  message?: string;
  /** Package slug when sent from a package page */
  packageSlug?: string;
  /** Page the enquiry was sent from */
  source: string;
  /** Honeypot field: must stay empty */
  website?: string;
}

export interface EnquiryResult {
  ok: boolean;
  id?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export async function submitEnquiry(payload: EnquiryPayload): Promise<EnquiryResult> {
  try {
    const res = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as Partial<EnquiryResult>;
    if (!res.ok) {
      return {
        ok: false,
        error: data.error ?? 'Something went wrong. Please try again or call us.',
        fieldErrors: data.fieldErrors,
      };
    }
    return { ok: true, id: data.id };
  } catch {
    return {
      ok: false,
      error: 'Could not reach the server. Check your connection, or reach us on WhatsApp.',
    };
  }
}

/** Indian mobile number check used on the client (server validates again). */
export const PHONE_PATTERN = '^(\\+?91[\\s-]?)?[6-9]\\d{4}[\\s-]?\\d{5}$';
