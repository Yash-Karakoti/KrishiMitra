import { Router } from 'express';
import * as weatherController from '../controllers/weatherController.js';
import { validate } from '../middleware/validate.js';
import { latLngQuerySchema } from '../validators/weatherSchemas.js';

const router = Router();

router.get('/forecast', validate(latLngQuerySchema, 'query'), weatherController.getForecast);
router.get('/alerts', validate(latLngQuerySchema, 'query'), weatherController.getAlerts);

export default router;