// UniLoop API — entry point.
// Loads settings, sets up security basics, and starts listening for requests.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { supabase, LISTINGS_TABLE } from './config/supabase.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import p2pListingsRouter from './routes/p2pListings.js';
import aiRouter from './routes/ai.js';
import authRouter from './routes/auth.js';
import { campusAssetsRouter, bookingsRouter } from './routes/campus.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// Only the websites listed in CLIENT_ORIGIN may call this API from a browser.
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
// When hosted (e.g. Render), requests pass through one proxy; this lets the
// spam limiter see each visitor's real address instead of the proxy's.
app.set('trust proxy', 1);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '100kb' }));

// Setup check (T-101): is the API running, and can it reach the listings table?
app.get('/api/health', async (req, res) => {
  const { error } = await supabase
    .from(LISTINGS_TABLE)
    .select('id', { count: 'exact', head: true });

  if (error) {
    console.error('Health check: database not reachable —', error.message);
    return res.status(503).json({ status: 'error', database: 'not reachable' });
  }
  return res.json({ status: 'ok', database: 'connected' });
});

// Accounts: sign-up / sign-in (US-12, Sprint 2).
app.use('/api/auth', authRouter);

// P2P listings: POST added in T-102, GET added in T-201.
app.use('/api/p2p-listings', p2pListingsRouter);

// Campus facilities & hostel laundry, free booking (Spec 005).
app.use('/api/campus-assets', campusAssetsRouter);
app.use('/api/bookings', bookingsRouter);

// "Ask UniLoop" AI search: added in T-302 (Sprint 2).
app.use('/api/ai', aiRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`UniLoop API running on http://localhost:${PORT}`);
});
