import fs from 'fs';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';

// Bundled logo (server/assets/billing-logo.jpeg); COMPANY_LOGO_PATH overrides it.
const DEFAULT_LOGO = fileURLToPath(new URL('../../../../assets/billing-logo.jpeg', import.meta.url));

const company = {
  name: process.env.COMPANY_NAME || 'Your Travels Pvt Ltd',
  address: process.env.COMPANY_ADDRESS || '',
  phone: process.env.COMPANY_PHONE || '',
  email: process.env.COMPANY_EMAIL || '',
  gstin: process.env.COMPANY_GSTIN || '',
  logoPath: process.env.COMPANY_LOGO_PATH || DEFAULT_LOGO,
};

const bank = {
  name: process.env.BANK_NAME || '',
  accountHolder: process.env.BANK_ACCOUNT_HOLDER || '',
  accountNumber: process.env.BANK_ACCOUNT_NUMBER || '',
  ifsc: process.env.BANK_IFSC || '',
  branch: process.env.BANK_BRANCH || '',
};

const BRAND_COLOR = '#1e3a5f';
const LIGHT_BG = '#f0f4f8';

const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
const formatCurrency = (value) => `Rs. ${Number(value).toFixed(2)}`;
const formatDate = (date) => new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const formatTripType = (tripType) => (tripType === 'ROUND_TRIP' ? 'Round Trip' : 'One Way');

export function generateInvoicePdf(invoice, profile = {}) {
  const doc = new PDFDocument({ size: 'A4', margin: 0, bufferPages: true });
  const { trip, customer, items = [] } = invoice;
  const W = 595;
  const MARGIN = 40;

  // ── Header banner ──────────────────────────────────────────────────────────
  doc.rect(0, 0, W, 90).fill(BRAND_COLOR);

  // Logo (white bg pill inside header)
  if (company.logoPath && fs.existsSync(company.logoPath)) {
    try {
      doc.save();
      doc.rect(MARGIN, 10, 70, 70).fill('#fff');
      doc.image(company.logoPath, MARGIN + 2, 12, { width: 66, height: 66, fit: [66, 66] });
      doc.restore();
    } catch {
      // A broken logo file should never stop the invoice from generating
    }
  }

  // Company name + contact in header
  doc.fillColor('#fff')
    .fontSize(16).font('Helvetica-Bold')
    .text(company.name, 125, 18, { width: W - 165, align: 'right' });

  const profileLine1 = profile?.name || '';
  const profileAddr = profile?.address || company.address || '';
  const profileContact = [profile?.contactNo || company.phone, profile?.email || company.email].filter(Boolean).join('  |  ');
  const effectiveGstin = profile?.gstin || company.gstin || '';

  let hY = 38;
  doc.font('Helvetica').fontSize(8).fillColor('#c8d8ea');
  if (profileLine1) { doc.text(profileLine1, 125, hY, { width: W - 165, align: 'right' }); hY += 11; }
  if (profileAddr) { doc.text(profileAddr, 125, hY, { width: W - 165, align: 'right' }); hY += 11; }
  if (profileContact) { doc.text(profileContact, 125, hY, { width: W - 165, align: 'right' }); hY += 11; }
  if (effectiveGstin) { doc.font('Helvetica-Bold').text(`GSTIN: ${effectiveGstin}`, 125, hY, { width: W - 165, align: 'right' }); }

  // ── Invoice title strip ────────────────────────────────────────────────────
  doc.rect(0, 90, W, 36).fill(LIGHT_BG);
  doc.fillColor(BRAND_COLOR).fontSize(13).font('Helvetica-Bold')
    .text('TAX INVOICE', MARGIN, 100);
  doc.fillColor('#334155').fontSize(9).font('Helvetica')
    .text(`Invoice No: ${invoice.invoiceNumber}`, W / 2, 97, { width: W / 2 - MARGIN, align: 'right' })
    .text(`Date: ${formatDate(invoice.issuedAt || new Date())}`, W / 2, 109, { width: W / 2 - MARGIN, align: 'right' });

  // ── Bill To + Trip Details ─────────────────────────────────────────────────
  const colW = (W - MARGIN * 2) / 2 - 8;
  let secY = 138;

  // Bill To box
  doc.rect(MARGIN, secY, colW, 7).fill(BRAND_COLOR);
  doc.fillColor('#fff').fontSize(8).font('Helvetica-Bold')
    .text('BILL TO', MARGIN + 4, secY + 1);

  const btY = secY + 12;
  doc.fillColor('#1e293b').fontSize(10).font('Helvetica-Bold')
    .text(customer?.name || '-', MARGIN, btY, { width: colW });

  let btCur = btY + 14;
  const btLines = [];
  if (customer?.aliasName) btLines.push(`(${customer.aliasName})`);
  if (customer?.gstin) btLines.push(`GSTIN: ${customer.gstin}`);
  const hasAddr = customer?.address1 || customer?.address2 || customer?.city || customer?.state;
  if (hasAddr) {
    if (customer?.address1) btLines.push(customer.address1);
    if (customer?.address2) btLines.push(customer.address2);
    const cityLine = [customer?.city, customer?.state, customer?.pincode].filter(Boolean).join(', ');
    if (cityLine) btLines.push(cityLine);
  } else if (customer?.address) {
    btLines.push(customer.address);
  }
  if (customer?.phone) btLines.push(`Ph: ${customer.phone}`);
  if (customer?.email) btLines.push(customer.email);

  doc.font('Helvetica').fontSize(9).fillColor('#334155');
  for (const line of btLines) {
    doc.text(line, MARGIN, btCur, { width: colW });
    btCur += 12;
  }

  // Trip Details box
  const tripX = MARGIN + colW + 16;
  doc.rect(tripX, secY, colW, 7).fill(BRAND_COLOR);
  doc.fillColor('#fff').fontSize(8).font('Helvetica-Bold')
    .text('TRIP DETAILS', tripX + 4, secY + 1);

  const defaultTripSummary = trip?.tripType === 'ROUND_TRIP'
    ? `${trip?.pickupLocation} - ${trip?.dropLocation} - ${trip?.pickupLocation}`
    : `${trip?.pickupLocation} - ${trip?.dropLocation}`;
  // Saved summaries may contain arrows, which the built-in PDF font cannot draw
  const tripSummaryText = (trip?.tripSummary || defaultTripSummary).replace(/\s*→\s*/g, ' - ');

  let tdCur = secY + 12;
  doc.fillColor('#1e293b').fontSize(9.5).font('Helvetica-Bold')
    .text(tripSummaryText, tripX, tdCur, { width: colW });
  tdCur += doc.heightOfString(tripSummaryText, { width: colW, fontSize: 9.5 }) + 4;

  const tripLines = [
    `Type: ${formatTripType(trip?.tripType)}`,
    `Dates: ${formatDate(trip?.startDate)} – ${formatDate(trip?.endDate)}`,
    `Vehicle: ${trip?.vehicle?.name || '-'} (${trip?.vehicle?.type || '-'})`,
    trip?.vehicle?.registration ? `Veh. No.: ${trip.vehicle.registration}` : null,
    `Driver: ${trip?.driver?.name || '-'}`,
    Number(trip?.endKm) > 0 ? `KM: ${trip.startKm ?? 0} to ${trip.endKm} (${trip.totalKm} km)` : `Total KM: ${trip?.totalKm ?? '-'} km`,
  ].filter(Boolean);

  doc.font('Helvetica').fontSize(9).fillColor('#334155');
  for (const tl of tripLines) {
    doc.text(tl, tripX, tdCur, { width: colW });
    tdCur += 12;
  }

  const sectionBottom = Math.max(btCur, tdCur) + 10;

  // ── SAC code banner ────────────────────────────────────────────────────────
  doc.rect(MARGIN, sectionBottom, W - MARGIN * 2, 14).fill('#e8f0f8');
  doc.fillColor('#475569').fontSize(7.5).font('Helvetica')
    .text('SAC Code: 998551 — Passenger Transportation Services', MARGIN + 4, sectionBottom + 3, { width: W - MARGIN * 2 - 8 });

  // ── Line items table ───────────────────────────────────────────────────────
  const tableY = sectionBottom + 20;
  const cols = { desc: MARGIN, qty: MARGIN + 265, rate: MARGIN + 325, amount: MARGIN + 400 };
  const colWidths = { desc: 260, qty: 55, rate: 70, amount: 75 };

  // Table header
  doc.rect(MARGIN, tableY, W - MARGIN * 2, 16).fill(BRAND_COLOR);
  doc.fillColor('#fff').fontSize(8.5).font('Helvetica-Bold');
  doc.text('DESCRIPTION', cols.desc + 4, tableY + 4, { width: colWidths.desc });
  doc.text('QTY', cols.qty, tableY + 4, { width: colWidths.qty, align: 'center' });
  doc.text('RATE', cols.rate, tableY + 4, { width: colWidths.rate, align: 'right' });
  doc.text('AMOUNT', cols.amount, tableY + 4, { width: colWidths.amount, align: 'right' });

  let rowY = tableY + 20;
  doc.font('Helvetica').fontSize(9).fillColor('#1e293b');

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (i % 2 === 1) {
      doc.rect(MARGIN, rowY - 2, W - MARGIN * 2, 18).fill('#f8fafc');
    }
    const descH = doc.heightOfString(item.description, { width: colWidths.desc - 4, fontSize: 9 });
    const rowH = Math.max(18, descH + 6);
    doc.fillColor('#1e293b').font('Helvetica').fontSize(9);
    doc.text(item.description, cols.desc + 4, rowY, { width: colWidths.desc - 4 });
    doc.text(String(item.quantity), cols.qty, rowY, { width: colWidths.qty, align: 'center' });
    doc.text(formatCurrency(item.rate), cols.rate, rowY, { width: colWidths.rate, align: 'right' });
    doc.text(formatCurrency(item.amount), cols.amount, rowY, { width: colWidths.amount, align: 'right' });
    rowY += rowH;
  }

  // Divider
  doc.rect(MARGIN, rowY, W - MARGIN * 2, 1).fill('#cbd5e1');
  rowY += 8;

  // ── Totals ─────────────────────────────────────────────────────────────────
  const totX = MARGIN + 260;
  const totW = W - totX - MARGIN;

  const totLine = (label, value, opts = {}) => {
    if (opts.stripe) doc.rect(totX - 4, rowY - 2, totW + 8, 16).fill(opts.stripe);
    doc.font(opts.bold ? 'Helvetica-Bold' : 'Helvetica')
      .fontSize(opts.bold ? 11 : 9)
      .fillColor(opts.color || '#334155');
    doc.text(label, totX, rowY, { width: totW * 0.6, align: 'right' });
    doc.text(value, totX + totW * 0.6 + 4, rowY, { width: totW * 0.4 - 4, align: 'right' });
    rowY += opts.bold ? 20 : 16;
  };

  totLine('Subtotal', formatCurrency(invoice.subtotal));

  if (Number(invoice.discountPerKm) > 0) {
    const perKmDiscount = round2(Number(invoice.discountPerKm) * Number(trip?.totalKm ?? 0));
    totLine(`Discount (${trip?.totalKm ?? 0} km × Rs.${invoice.discountPerKm}/km)`, `– ${formatCurrency(perKmDiscount)}`);
  }
  if (Number(invoice.additionalDiscount) > 0) {
    totLine('Additional discount', `– ${formatCurrency(invoice.additionalDiscount)}`);
  }

  // GST: show CGST + SGST (intra-state)
  if (Number(invoice.gstPercent) > 0) {
    const halfPct = Number(invoice.gstPercent) / 2;
    const halfAmt = round2(Number(invoice.taxAmount) / 2);
    totLine(`CGST @ ${halfPct}%`, formatCurrency(halfAmt));
    totLine(`SGST @ ${halfPct}%`, formatCurrency(halfAmt));
  }

  if (Number(invoice.advancePaid) > 0) {
    totLine('Advance paid', `– ${formatCurrency(invoice.advancePaid)}`);
  }

  totLine('TOTAL DUE', formatCurrency(invoice.totalDue), {
    bold: true, color: BRAND_COLOR, stripe: LIGHT_BG,
  });

  rowY += 4;

  // Amount in words
  doc.rect(MARGIN, rowY, W - MARGIN * 2, 14).fill('#f1f5f9');
  doc.fillColor('#475569').fontSize(8).font('Helvetica-Oblique')
    .text(`Amount in words: ${amountInWords(Number(invoice.totalDue))}`, MARGIN + 4, rowY + 3, { width: W - MARGIN * 2 - 8 });
  rowY += 20;

  // ── Payment terms ──────────────────────────────────────────────────────────
  if (invoice.paymentTerms) {
    doc.fillColor(BRAND_COLOR).fontSize(9).font('Helvetica-Bold')
      .text('Payment Terms', MARGIN, rowY);
    rowY += 13;
    doc.fillColor('#475569').fontSize(9).font('Helvetica')
      .text(invoice.paymentTerms, MARGIN, rowY, { width: (W - MARGIN * 2) * 0.6 });
    rowY += doc.heightOfString(invoice.paymentTerms, { width: (W - MARGIN * 2) * 0.6, fontSize: 9 }) + 10;
  }

  // ── Bank details ───────────────────────────────────────────────────────────
  if (bank.accountNumber) {
    const bankBoxW = (W - MARGIN * 2) * 0.56;
    doc.rect(MARGIN, rowY, bankBoxW, 8).fill(BRAND_COLOR);
    doc.fillColor('#fff').fontSize(8).font('Helvetica-Bold')
      .text('BANK DETAILS', MARGIN + 4, rowY + 1);
    rowY += 11;

    const bankLines = [
      bank.name ? `Bank Name: ${bank.name}` : null,
      bank.accountHolder ? `Account Holder: ${bank.accountHolder}` : null,
      `Account No.: ${bank.accountNumber}`,
      bank.ifsc ? `IFSC: ${bank.ifsc}` : null,
      bank.branch ? `Branch: ${bank.branch}` : null,
    ].filter(Boolean);

    doc.font('Helvetica').fontSize(9).fillColor('#334155');
    for (const bl of bankLines) {
      doc.text(bl, MARGIN, rowY, { width: bankBoxW });
      rowY += 13;
    }
  }

  // ── Signature block ────────────────────────────────────────────────────────
  const sigX = W - MARGIN - 150;
  const sigBaseY = rowY;
  doc.rect(sigX, sigBaseY, 150, 50).stroke('#cbd5e1');
  doc.fillColor('#94a3b8').fontSize(8).font('Helvetica')
    .text('Authorised Signatory', sigX + 4, sigBaseY + 36, { width: 142, align: 'center' });
  doc.fillColor('#334155').fontSize(7.5)
    .text(company.name, sigX + 4, sigBaseY + 4, { width: 142, align: 'center' });

  // ── Footer ─────────────────────────────────────────────────────────────────
  const pageH = doc.page.height;
  doc.rect(0, pageH - 24, W, 24).fill(BRAND_COLOR);
  doc.fillColor('#c8d8ea').fontSize(7.5).font('Helvetica')
    .text('This is a computer-generated invoice and does not require a physical signature.',
      MARGIN, pageH - 15, { width: W - MARGIN * 2, align: 'center' });

  return doc;
}

// ── Minimal amount-in-words (Indian number system) ─────────────────────────
export function amountInWords(amount) {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function below100(n) {
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
  }
  function below1000(n) {
    if (n < 100) return below100(n);
    return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + below100(n % 100) : '');
  }

  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);

  if (rupees === 0 && paise === 0) return 'Zero Rupees Only';

  let result = '';
  const cr = Math.floor(rupees / 10000000);
  const lakh = Math.floor((rupees % 10000000) / 100000);
  const thou = Math.floor((rupees % 100000) / 1000);
  const rem = rupees % 1000;

  if (cr) result += below100(cr) + ' Crore ';
  if (lakh) result += below100(lakh) + ' Lakh ';
  if (thou) result += below1000(thou) + ' Thousand ';
  if (rem) result += below1000(rem) + ' ';

  result = result.trim() + ' Rupees';
  if (paise) result += ' and ' + below100(paise) + ' Paise';
  result += ' Only';

  return result;
}

// Shared with the car rent bill PDF so both documents carry the same letterhead
export { company, bank, BRAND_COLOR, LIGHT_BG };
