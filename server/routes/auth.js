// US-12: sign-up / sign-in web addresses.
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../middleware/requireAuth.js';
import { signUp, logIn, refresh, me, logOut } from '../controllers/authController.js';

const router = Router();

// Stops password guessing: at most 10 sign-in / sign-up attempts per 15 minutes per device.
const attemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait 15 minutes and try again.' },
});

router.post('/signup', attemptLimiter, signUp);
router.post('/login', attemptLimiter, logIn);
router.post('/refresh', refresh);
router.get('/me', requireAuth, me);
router.post('/logout', requireAuth, logOut);

export default router;
