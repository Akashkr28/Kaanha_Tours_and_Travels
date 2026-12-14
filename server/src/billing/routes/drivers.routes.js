import { Router } from 'express';
import * as driverController from '../controllers/driverController.js';

const router = Router();
router.get('/', driverController.listDrivers);
router.get('/:id', driverController.getDriver);
router.post('/', driverController.createDriver);
router.put('/:id', driverController.updateDriver);
router.delete('/:id', driverController.deleteDriver);
export default router;
