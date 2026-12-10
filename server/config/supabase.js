// Creates ONE Supabase client for the whole backend, using values from .env.
// The service-role key is secret: it stays on the server and is never sent to the browser.
import { createClient } from '@supabase/supabase-js';

const REQUIRED_ENV = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'];

const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
if (missing.length > 0) {
  // Stop immediately with a clear message instead of failing later in a confusing way.
  console.error(
    `Missing environment variable(s): ${missing.join(', ')}.\n` +
      'Copy server/.env.example to server/.env and fill in your Supabase values.'
  );
  process.exit(1);
}

export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

export const LISTINGS_TABLE = 'p2p_listings';
export const PHOTO_BUCKET = 'item-photos';
