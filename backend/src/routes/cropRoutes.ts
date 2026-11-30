import { Router } from 'express';
import { recommendCrops } from '../controllers/cropController.js';
import { validate } from '../middleware/validate.js';
import { cropRecommendSchema } from '../validators/cropSchemas.js';

const router = Router();

router.post('/recommend', validate(cropRecommendSchema), recommendCrops);

export default router;