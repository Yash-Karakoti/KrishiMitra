import { Router } from 'express';
import { getCalendar } from '../controllers/calendarController.js';
import { validate } from '../middleware/validate.js';
import { calendarQuerySchema } from '../validators/advisorySchemas.js';

const router = Router();

router.get('/', validate(calendarQuerySchema, 'query'), getCalendar);

export default router;