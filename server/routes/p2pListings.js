// Web addresses for P2P listings. Each line: address → checks → work.
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { uploadPhoto } from '../middleware/upload.js';
import { createListing, listListings } from '../controllers/p2pListingsController.js';

const router = Router();

// There is no login in Sprint 1, so limit how many listings one device
// can publish, to stop spam: at most 20 every 15 minutes.
const publishLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many listings published from this device. Please try again in 15 minutes.' },
});

// POST /api/p2p-listings — publish a new listing (T-102)
router.post('/', publishLimiter, uploadPhoto, createListing);

// GET /api/p2p-listings — browse & filter (T-201)
router.get('/', listListings);

export default router;
