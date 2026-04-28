import { Router } from 'express';
import { getNotifications } from '../controllers/notification.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.use(requireAuth);
router.get('/', getNotifications);

export default router;
