import { Router } from 'express';
import * as c from '../controllers/driverRentController.js';

const router = Router();
router.get('/', c.listRentBills);
router.get('/:id', c.getRentBill);
router.get('/:id/pdf', c.downloadRentBillPdf);
router.get('/:id/upi-qr', c.getRentBillUpiQr);
router.post('/', c.createRentBill);
router.put('/:id', c.updateRentBill);
router.put('/:id/payment', c.updateRentPayment);
router.delete('/:id', c.deleteRentBill);
export default router;
