import { Router } from 'express';
import * as marketController from '../controllers/marketController.js';
import { validate } from '../middleware/validate.js';
import {
  marketAlertsQuerySchema,
  marketPricesQuerySchema,
  marketTrendsQuerySchema,
} from '../validators/marketSchemas.js';

const router = Router();

router.get('/prices', validate(marketPricesQuerySchema, 'query'), marketController.getPrices);
router.get('/trends', validate(marketTrendsQuerySchema, 'query'), marketController.getTrends);
router.get('/alerts', validate(marketAlertsQuerySchema, 'query'), marketController.getAlerts);

export default router;