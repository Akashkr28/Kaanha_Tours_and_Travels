import { Router } from 'express';
import * as tripController from '../controllers/tripController.js';

const router = Router();

router.get('/options', tripController.getTripOptions);
router.get('/', tripController.listTrips);
router.get('/:id', tripController.getTrip);
router.post('/', tripController.createTrip);
router.put('/:id', tripController.updateTrip);
router.delete('/:id', tripController.deleteTrip);

export default router;
