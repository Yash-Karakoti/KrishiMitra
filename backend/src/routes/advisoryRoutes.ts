import { Router } from 'express';
import { postChat } from '../controllers/advisoryController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { advisoryChatSchema } from '../validators/advisorySchemas.js';

const router = Router();

router.post('/chat', requireAuth, validate(advisoryChatSchema), postChat);

export default router;