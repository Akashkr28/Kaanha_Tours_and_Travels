/**
 * Generates public/qr-book.svg: a QR code that opens WhatsApp with a booking message
 * (number and message from src/data/site.ts). Runs before `npm run dev` and every build.
 */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { site, whatsappLink } from '../src/data/site';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public', 'qr-book.svg');
const url = whatsappLink(site.bookingWhatsAppMessage);

const svg = await QRCode.toString(url, {
  type: 'svg',
  errorCorrectionLevel: 'M',
  margin: 1,
  color: { dark: '#0A2E2F', light: '#FFFFFF' },
});
writeFileSync(out, svg);
console.log(`qr-book.svg written for ${url.slice(0, 40)}…`);
