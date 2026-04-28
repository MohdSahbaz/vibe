import { Router } from 'express';
import { getEventMessages } from '../controllers/message.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.use(requireAuth);

router.get('/:id/messages', getEventMessages);

export default router;
