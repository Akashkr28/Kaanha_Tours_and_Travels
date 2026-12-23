import { Router } from 'express';
import * as bookingController from '../controllers/bookingController.js';

const router = Router();
router.get('/', bookingController.listBookings);
router.patch('/:id', bookingController.updateBooking);
router.post('/:id/advance-received', bookingController.markAdvanceReceived);
router.post('/:id/refund', bookingController.refundAdvance);
router.delete('/:id', bookingController.deleteBooking);
export default router;
