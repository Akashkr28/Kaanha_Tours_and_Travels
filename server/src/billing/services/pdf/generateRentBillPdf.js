import fs from 'fs';
import PDFDocument from 'pdfkit';
import { amountInWords, bank, BRAND_COLOR, company, LIGHT_BG } from './generateInvoicePdf.js';

const formatCurrency = (value) => `Rs. ${Number(value).toFixed(2)}`;
const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const formatDays = (d) => (Number.isInteger(Number(d)) ? String(d) : Number(d).toFixed(1));

/**
 * Car rent bill for a driver: same letterhead as customer invoices.
 * `upi` ({ link, upiId, png }) puts a "scan to pay" UPI QR in place of the bank details.
 */
export function generateRentBillPdf(bill, profile = {}, upi = null) {
  const doc = new PDFDocument({ size: 'A4', margin: 0, bufferPages: true });
  const { driver, vehicle, tolls = [] } = bill;
  const W = 595;
  const MARGIN = 40;

  // ── Header banner (same as invoices) ───────────────────────────────────────
  doc.rect(0, 0, W, 90).fill(BRAND_COLOR);
  if (company.logoPath && fs.existsSync(company.logoPath)) {
    try {
      doc.save();
      doc.rect(MARGIN, 10, 70, 70).fill('#fff');
      doc.image(company.logoPath, MARGIN + 2, 12, { width: 66, height: 66, fit: [66, 66] });
      doc.restore();
    } catch {
      // A broken logo file should never stop the bill from generating
    }
  }
  doc.fillColor('#fff').fontSize(16).font('Helvetica-Bold')
    .text(company.name, 125, 18, { width: W - 165, align: 'right' });

  const headerLines = [
    profile?.name || '',
    profile?.address || company.address || '',
    [profile?.contactNo || company.phone, profile?.email || company.email].filter(Boolean).join('  |  '),
  ].filter(Boolean);
  let hY = 38;
  doc.font('Helvetica').fontSize(8).fillColor('#c8d8ea');
  for (const line of headerLines) {
    doc.text(line, 125, hY, { width: W - 165, align: 'right' });
    hY += 11;
  }

  // ── Title strip ────────────────────────────────────────────────────────────
  doc.rect(0, 90, W, 36).fill(LIGHT_BG);
  doc.fillColor(BRAND_COLOR).fontSize(13).font('Helvetica-Bold').text('CAR RENT BILL', MARGIN, 100);
  doc.fillColor('#334155').fontSize(9).font('Helvetica')
    .text(`Bill No: ${bill.billNumber}`, W / 2, 97, { width: W / 2 - MARGIN, align: 'right' })
    .text(`Date: ${formatDate(bill.issuedAt || new Date())}`, W / 2, 109, { width: W / 2 - MARGIN, align: 'right' });

  // ── Driver + car boxes ─────────────────────────────────────────────────────
  const colW = (W - MARGIN * 2) / 2 - 8;
  const secY = 138;
  const box = (x, title, heading, lines) => {
    doc.rect(x, secY, colW, 7).fill(BRAND_COLOR);
    doc.fillColor('#fff').fontSize(8).font('Helvetica-Bold').text(title, x + 4, secY + 1);
    doc.fillColor('#1e293b').fontSize(10).font('Helvetica-Bold').text(heading || '-', x, secY + 12, { width: colW });
    let y = secY + 26;
    doc.font('Helvetica').fontSize(9).fillColor('#334155');
    for (const line of lines.filter(Boolean)) {
      doc.text(line, x, y, { width: colW });
      y += 12;
    }
    return y;
  };
  const leftEnd = box(MARGIN, 'BILL TO (DRIVER)', driver?.name, [
    driver?.phone ? `Ph: ${driver.phone}` : null,
    driver?.licenseNo ? `Licence No.: ${driver.licenseNo}` : null,
  ]);
  // Purpose / particulars: what the driver took the car for (may wrap over a few lines)
  let purposeEnd = leftEnd;
  if (bill.purpose) {
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#1e293b').text('Purpose:', MARGIN, leftEnd + 2, { width: colW });
    doc.font('Helvetica').fontSize(9).fillColor('#334155').text(bill.purpose, MARGIN, leftEnd + 14, { width: colW });
    purposeEnd = leftEnd + 14 + doc.heightOfString(bill.purpose, { width: colW });
  }
  const rightEnd = box(MARGIN + colW + 16, 'CAR GIVEN ON RENT', vehicle ? `${vehicle.name} (${vehicle.type})` : '-', [
    vehicle?.registration ? `Vehicle No.: ${vehicle.registration}` : null,
    `From: ${formatDate(bill.startDate)}`,
    `To: ${formatDate(bill.endDate)}`,
    `Days: ${formatDays(bill.days)}`,
  ]);

  // ── Charges table ──────────────────────────────────────────────────────────
  let rowY = Math.max(purposeEnd, rightEnd) + 14;
  const cols = { desc: MARGIN + 6, qty: MARGIN + 300, rate: MARGIN + 360, amount: MARGIN + 430 };
  const widths = { desc: 280, qty: 50, rate: 70, amount: W - MARGIN * 2 - 436 };
  doc.rect(MARGIN, rowY, W - MARGIN * 2, 20).fill(BRAND_COLOR);
  doc.fillColor('#fff').fontSize(9).font('Helvetica-Bold')
    .text('DESCRIPTION', cols.desc, rowY + 6, { width: widths.desc })
    .text('QTY', cols.qty, rowY + 6, { width: widths.qty, align: 'right' })
    .text('RATE', cols.rate, rowY + 6, { width: widths.rate, align: 'right' })
    .text('AMOUNT', cols.amount, rowY + 6, { width: widths.amount, align: 'right' });
  rowY += 24;

  const rows = [
    {
      description: `Car rent (${formatDays(bill.days)} day${Number(bill.days) === 1 ? '' : 's'} × Rs.${bill.ratePerDay}/day)`,
      qty: formatDays(bill.days),
      rate: formatCurrency(bill.ratePerDay),
      amount: bill.rentAmount,
    },
    ...tolls.map((t) => ({ description: `Toll: ${t.description}`, qty: '1', rate: formatCurrency(t.amount), amount: t.amount })),
  ];
  rows.forEach((r, i) => {
    if (i % 2 === 1) doc.rect(MARGIN, rowY - 3, W - MARGIN * 2, 18).fill('#f8fafc');
    doc.fillColor('#1e293b').fontSize(9).font('Helvetica')
      .text(r.description, cols.desc, rowY, { width: widths.desc })
      .text(r.qty, cols.qty, rowY, { width: widths.qty, align: 'right' })
      .text(r.rate, cols.rate, rowY, { width: widths.rate, align: 'right' })
      .text(formatCurrency(r.amount), cols.amount, rowY, { width: widths.amount, align: 'right' });
    rowY += 18;
  });
  doc.rect(MARGIN, rowY, W - MARGIN * 2, 1).fill('#cbd5e1');
  rowY += 8;

  // ── Totals ─────────────────────────────────────────────────────────────────
  const totX = MARGIN + 260;
  const totW = W - totX - MARGIN;
  const totLine = (label, value, opts = {}) => {
    if (opts.stripe) doc.rect(totX - 4, rowY - 2, totW + 8, 16).fill(opts.stripe);
    doc.font(opts.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(opts.bold ? 11 : 9).fillColor(opts.color || '#334155');
    doc.text(label, totX, rowY, { width: totW * 0.6, align: 'right' });
    doc.text(value, totX + totW * 0.6 + 4, rowY, { width: totW * 0.4 - 4, align: 'right' });
    rowY += opts.bold ? 20 : 16;
  };
  totLine('Car rent', formatCurrency(bill.rentAmount));
  if (Number(bill.tollTotal) > 0) totLine('Tolls', formatCurrency(bill.tollTotal));
  if (Number(bill.advancePaid) > 0) totLine('Advance paid', `– ${formatCurrency(bill.advancePaid)}`);
  totLine('TOTAL DUE', formatCurrency(bill.totalDue), { bold: true, color: BRAND_COLOR, stripe: LIGHT_BG });
  rowY += 4;

  doc.rect(MARGIN, rowY, W - MARGIN * 2, 14).fill('#f1f5f9');
  doc.fillColor('#475569').fontSize(8).font('Helvetica-Oblique')
    .text(`Amount in words: ${amountInWords(Number(bill.totalDue))}`, MARGIN + 4, rowY + 3, { width: W - MARGIN * 2 - 8 });
  rowY += 22;

  if (bill.notes) {
    doc.fillColor(BRAND_COLOR).fontSize(9).font('Helvetica-Bold').text('Notes', MARGIN, rowY);
    rowY += 13;
    doc.fillColor('#475569').fontSize(9).font('Helvetica').text(bill.notes, MARGIN, rowY, { width: (W - MARGIN * 2) * 0.6 });
    rowY += doc.heightOfString(bill.notes, { width: (W - MARGIN * 2) * 0.6 }) + 10;
  }

  // ── How to pay: paid note, UPI QR, or bank details ─────────────────────────
  if (bill.paymentStatus === 'RECEIVED') {
    doc.rect(MARGIN, rowY, (W - MARGIN * 2) * 0.56, 30).fill('#ecfdf5');
    doc.fillColor('#047857').fontSize(10).font('Helvetica-Bold')
      .text(`PAYMENT RECEIVED: ${formatCurrency(bill.amountReceived || bill.totalDue)}`, MARGIN + 8, rowY + 6);
    if (bill.paidAt) {
      doc.font('Helvetica').fontSize(8.5).text(`on ${formatDate(bill.paidAt)}`, MARGIN + 8, rowY + 18);
    }
    rowY += 40;
  } else if (upi?.png) {
    const boxW = (W - MARGIN * 2) * 0.56;
    doc.rect(MARGIN, rowY, boxW, 8).fill(BRAND_COLOR);
    doc.fillColor('#fff').fontSize(8).font('Helvetica-Bold').text('SCAN TO PAY (UPI)', MARGIN + 4, rowY + 1);
    const qrY = rowY + 14;
    const qrSize = 112;
    doc.rect(MARGIN, qrY, qrSize + 8, qrSize + 8).stroke('#cbd5e1');
    doc.image(upi.png, MARGIN + 4, qrY + 4, { width: qrSize, height: qrSize });
    const tx = MARGIN + qrSize + 20;
    const tw = boxW - qrSize - 20;
    doc.fillColor('#1e293b').fontSize(10).font('Helvetica-Bold').text(`Amount: ${formatCurrency(bill.totalDue)}`, tx, qrY + 8, { width: tw });
    doc.font('Helvetica').fontSize(9).fillColor('#334155')
      .text(`UPI ID: ${upi.upiId}`, tx, qrY + 26, { width: tw })
      .text(`Note: ${bill.billNumber}`, tx, qrY + 40, { width: tw })
      .fillColor('#64748b').fontSize(8)
      .text('Scan with any UPI app (GPay, PhonePe, Paytm, BHIM). The amount fills in automatically.', tx, qrY + 58, { width: tw });
    rowY = qrY + qrSize + 16;
  } else if (bank.accountNumber) {
    const bankBoxW = (W - MARGIN * 2) * 0.56;
    doc.rect(MARGIN, rowY, bankBoxW, 8).fill(BRAND_COLOR);
    doc.fillColor('#fff').fontSize(8).font('Helvetica-Bold').text('BANK DETAILS', MARGIN + 4, rowY + 1);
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

  // ── Signature + footer ─────────────────────────────────────────────────────
  const sigX = W - MARGIN - 150;
  doc.rect(sigX, rowY, 150, 50).stroke('#cbd5e1');
  doc.fillColor('#94a3b8').fontSize(8).font('Helvetica')
    .text('Authorised Signatory', sigX + 4, rowY + 36, { width: 142, align: 'center' });
  doc.fillColor('#334155').fontSize(7.5).text(company.name, sigX + 4, rowY + 4, { width: 142, align: 'center' });

  const pageH = doc.page.height;
  doc.rect(0, pageH - 24, W, 24).fill(BRAND_COLOR);
  doc.fillColor('#c8d8ea').fontSize(7.5).font('Helvetica')
    .text('This is a computer-generated bill and does not require a physical signature.', MARGIN, pageH - 15, {
      width: W - MARGIN * 2,
      align: 'center',
    });

  return doc;
}
