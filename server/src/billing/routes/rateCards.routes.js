import { Router } from 'express';
import * as rateCardController from '../controllers/rateCardController.js';

const router = Router();

router.get('/vehicles', rateCardController.listVehicles);
router.post('/vehicles', rateCardController.createVehicle);
router.put('/vehicles/:id', rateCardController.updateVehicle);

router.get('/', rateCardController.listRateCards);
router.post('/', rateCardController.createRateCard);
router.put('/:id', rateCardController.updateRateCard);
router.delete('/:id', rateCardController.deleteRateCard);

export default router;
