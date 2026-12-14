// Placeholder for sending the generated invoice PDF to the customer via
// email/WhatsApp. Wire up a real provider (e.g. Nodemailer, WhatsApp
// Business API) here when ready.
export async function sendInvoice(invoice, pdfBuffer, { channel = 'email' } = {}) {
  console.log(
    `[sendInvoice] (stub) would send invoice ${invoice.invoiceNumber} ` +
      `to ${invoice.customer?.email || invoice.customer?.phone || 'unknown recipient'} via ${channel}`
  );

  return { sent: false, reason: 'sendInvoice is not configured yet' };
}
