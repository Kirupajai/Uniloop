// Spec 005: campus facilities (Track B). Every route needs sign-in.
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../middleware/requireAuth.js';
import { listAssets, getAsset, bookAsset, myBookings, cancelBooking, cancelRentalBooking } from '../controllers/campusController.js';

export const campusAssetsRouter = Router();
export const bookingsRouter = Router();

const bookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many booking attempts. Please try again in 15 minutes.' },
});

campusAssetsRouter.use(requireAuth);
campusAssetsRouter.get('/', listAssets);
campusAssetsRouter.get('/:id', getAsset);
campusAssetsRouter.post('/:id/bookings', bookingLimiter, bookAsset);

bookingsRouter.use(requireAuth);
bookingsRouter.get('/mine', myBookings);
bookingsRouter.delete('/rentals/:id', cancelRentalBooking);
bookingsRouter.delete('/:id', cancelBooking);
