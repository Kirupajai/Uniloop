// UniLoop API — entry point.
// Loads settings, sets up security basics, and starts listening for requests.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { supabase, LISTINGS_TABLE } from './config/supabase.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// Only the websites listed in CLIENT_ORIGIN may call this API from a browser.
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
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

// Listing routes are added in T-102 (POST) and T-201 (GET).

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`UniLoop API running on http://localhost:${PORT}`);
});
