import { Router } from 'express';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import weatherRoutes from './weatherRoutes.js';
import soilRoutes from './soilRoutes.js';
import cropRoutes from './cropRoutes.js';
import marketRoutes from './marketRoutes.js';
import pestRoutes from './pestRoutes.js';
import advisoryRoutes from './advisoryRoutes.js';
import calendarRoutes from './calendarRoutes.js';
import schemeRoutes from './schemeRoutes.js';
import { getHealth } from '../controllers/healthController.js';

const router = Router();

router.get('/health', getHealth);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/weather', weatherRoutes);
router.use('/soil', soilRoutes);
router.use('/crops', cropRoutes);
router.use('/market', marketRoutes);
router.use('/pest', pestRoutes);
router.use('/advisory', advisoryRoutes);
router.use('/calendar', calendarRoutes);
router.use('/schemes', schemeRoutes);

export default router;