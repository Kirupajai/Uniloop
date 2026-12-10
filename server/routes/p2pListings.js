// Web addresses for P2P listings. Each line: address → checks → work.
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { uploadPhoto } from '../middleware/upload.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { createListing, listListings, myListings, removeListing } from '../controllers/p2pListingsController.js';
import { getListing, bookListing } from '../controllers/rentalBookingsController.js';

const router = Router();

// Spam limit: at most 20 listings every 15 minutes from one device.
const publishLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many listings published from this device. Please try again in 15 minutes.' },
});

// POST /api/p2p-listings — publish a new listing (T-102); sign-in required (US-12)
router.post('/', requireAuth, publishLimiter, uploadPhoto, createListing);

// GET /api/p2p-listings — browse & filter (T-201); sign-in required (Spec 005: nothing is shown before sign-in)
router.get('/', requireAuth, listListings);

// GET /api/p2p-listings/mine — my listings (US-12)
router.get('/mine', requireAuth, myListings);

// GET /api/p2p-listings/:id and POST /:id/bookings — book a peer rental (team feedback)
router.get('/:id', requireAuth, getListing);
router.post('/:id/bookings', requireAuth, bookListing);

// DELETE /api/p2p-listings/:id — remove my listing (US-12)
router.delete('/:id', requireAuth, removeListing);

export default router;
