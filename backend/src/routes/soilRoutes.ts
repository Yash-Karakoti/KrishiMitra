import { Router } from 'express';
import * as soilController from '../controllers/soilController.js';
import { validate } from '../middleware/validate.js';
import {
  soilAnalyzeSchema,
  soilFertilizerSchema,
  soilLocationQuerySchema,
} from '../validators/soilSchemas.js';

const router = Router();

router.post('/analyze', validate(soilAnalyzeSchema), soilController.analyzeSoil);
router.post('/fertilizer', validate(soilFertilizerSchema), soilController.recommendFertilizer);
router.get('/location', validate(soilLocationQuerySchema, 'query'), soilController.getLocationSoil);

export default router;