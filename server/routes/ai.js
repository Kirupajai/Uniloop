// Web address for the "Ask UniLoop" AI search (T-302).
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { aiSearch, suggestPrice } from '../controllers/aiController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

// G6: at most 10 AI searches per minute per device (protects cost and stops abuse).
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many AI requests. Please wait a minute and try again.' },
});

// POST /api/ai/search
router.post('/search', aiLimiter, aiSearch);

// POST /api/ai/suggest-price  (US-11) — sign-in required; shares the 10-per-minute limit
router.post('/suggest-price', requireAuth, aiLimiter, suggestPrice);

export default router;
