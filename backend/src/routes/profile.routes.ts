import { Router } from 'express';
import { updateProfile, updateInterests, updateLanguages, completeOnboarding, getProfileById } from '../controllers/profile.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// All profile routes require authentication
router.use(requireAuth);

router.get('/:id', getProfileById);
router.patch('/me', updateProfile);
router.post('/me/interests', updateInterests);
router.post('/me/languages', updateLanguages);
router.post('/me/complete', completeOnboarding);

export default router;
