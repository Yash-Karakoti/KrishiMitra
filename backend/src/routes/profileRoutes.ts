import { Router } from 'express';
import * as profileController from '../controllers/profileController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { profileUpdateSchema } from '../validators/authSchemas.js';

const router = Router();

router.use(requireAuth);
router.get('/', profileController.getProfile);
router.put('/', validate(profileUpdateSchema), profileController.updateProfile);

export default router;