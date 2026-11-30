import { Router } from 'express';
import * as pestController from '../controllers/pestController.js';
import { requireAuth } from '../middleware/auth.js';
import { pestImageUpload } from '../middleware/upload.js';

const router = Router();

router.use(requireAuth);
router.post('/detect', pestImageUpload.single('image'), pestController.detectFromImage);
router.get('/history', pestController.getHistory);

export default router;