import { Router } from 'express';
import * as aiController from '../controllers/aiController.js';

const router = Router();

router.post('/trip-summary', aiController.tripSummary);
router.post('/anomaly-check', aiController.anomalyCheck);
router.post('/extra-charges', aiController.extraCharges);

export default router;
