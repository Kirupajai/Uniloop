// Web address for the "Ask UniLoop" AI search (T-302).
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { aiSearch } from '../controllers/aiController.js';

const router = Router();

// G6: at most 10 AI searches per minute per device (protects cost and stops abuse).
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many searches. Please wait a minute and try again.' },
});

// POST /api/ai/search
router.post('/search', aiLimiter, aiSearch);

export default router;
