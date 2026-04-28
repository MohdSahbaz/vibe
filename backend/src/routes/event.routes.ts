import { Router } from 'express';
import { getEvents, createEvent, joinEvent, getEventById, approveJoin, rejectJoin } from '../controllers/event.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', getEvents);
router.get('/:id', getEventById);
router.post('/', createEvent);
router.post('/:id/join', joinEvent);
router.put('/:id/participants/:userId/approve', approveJoin);
router.delete('/:id/participants/:userId/reject', rejectJoin);

export default router;
