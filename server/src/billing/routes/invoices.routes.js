import { Router } from 'express';
import * as invoiceController from '../controllers/invoiceController.js';

const router = Router();

router.get('/', invoiceController.listInvoices);
router.get('/:id', invoiceController.getInvoice);
router.get('/:id/pdf', invoiceController.downloadInvoicePdf);
router.post('/', invoiceController.createInvoice);
router.put('/:id', invoiceController.updateInvoice);
router.put('/:id/status', invoiceController.updateInvoiceStatus);
router.put('/:id/payment', invoiceController.updatePaymentStatus);
router.delete('/:id', invoiceController.deleteInvoice);

export default router;
