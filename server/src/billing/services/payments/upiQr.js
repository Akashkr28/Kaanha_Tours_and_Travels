import QRCode from 'qrcode';

/** UPI IDs look like name@bank (letters, digits, dot, dash, underscore before the @). */
export const UPI_ID_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,63}$/;

export function isValidUpiId(value) {
  return UPI_ID_PATTERN.test(String(value || '').trim());
}

/**
 * Standard UPI payment link (NPCI "upi://pay"). Any UPI app (GPay, PhonePe, Paytm, BHIM…)
 * opens it with the payee, amount and note already filled in.
 */
export function buildUpiLink({ upiId, payeeName, amount, note }) {
  const params = new URLSearchParams({ pa: upiId.trim(), pn: payeeName || 'Payee', cu: 'INR' });
  if (amount > 0) params.set('am', Number(amount).toFixed(2));
  if (note) params.set('tn', String(note).slice(0, 50));
  // UPI apps expect %20 for spaces (not "+") and a plain "@" in the UPI ID
  return `upi://pay?${params.toString().replace(/\+/g, '%20').replace(/%40/g, '@')}`;
}

const qrOptions = { errorCorrectionLevel: 'M', margin: 1, color: { dark: '#0f172a', light: '#ffffff' } };

export const upiQrPng = (link) => QRCode.toBuffer(link, { ...qrOptions, width: 360 });
export const upiQrSvg = (link) => QRCode.toString(link, { ...qrOptions, type: 'svg' });
