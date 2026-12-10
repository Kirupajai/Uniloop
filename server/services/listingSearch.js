// The one place that searches listings in the database.
// Used by the Browse filters (T-201) and by the AI search (T-302), so both
// always follow exactly the same rules.
import { supabase, LISTINGS_TABLE } from '../config/supabase.js';

// Columns sent back to the browser (never anything internal).
export const PUBLIC_COLUMNS =
  'id, item_name, category, photo_url, info_details, price_inr, available_from, available_to, contact_details, created_at';

// Most listings returned in one search (newest first).
const MAX_RESULTS = 100;

// Active listings whose time frame has not ended yet.
function activeListingsQuery() {
  return supabase
    .from(LISTINGS_TABLE)
    .select(PUBLIC_COLUMNS)
    .eq('status', 'active')
    .gt('available_to', new Date().toISOString());
}

async function run(query) {
  const { data, error } = await query.order('created_at', { ascending: false }).limit(MAX_RESULTS);
  if (error) throw new Error(`Loading listings failed: ${error.message}`);
  return data;
}

/**
 * Search with already-validated filters (see validateListingFilters).
 * @param {{category?: string, maxPrice?: number, neededFrom?: string, neededTo?: string}} filters
 */
export function searchListings(filters = {}) {
  let query = activeListingsQuery();

  if (filters.category) query = query.eq('category', filters.category);
  if (filters.maxPrice) query = query.lte('price_inr', filters.maxPrice);

  // Time window: the lender's time frame must cover the time the renter needs.
  if (filters.neededFrom) {
    query = query.lte('available_from', filters.neededFrom);
    if (!filters.neededTo) query = query.gt('available_to', filters.neededFrom);
  }
  if (filters.neededTo) {
    query = query.gte('available_to', filters.neededTo);
    if (!filters.neededFrom) query = query.lt('available_from', filters.neededTo);
  }

  return run(query);
}

/**
 * Standard keyword search, used when the AI is off or fails.
 * Matches any keyword in the item name, details or category.
 * @param {string[]} keywords  Letters/digits only (cleaned by the caller).
 */
export function keywordSearch(keywords = []) {
  let query = activeListingsQuery();
  if (keywords.length > 0) {
    const conditions = keywords.flatMap((word) => [
      `item_name.ilike.%${word}%`,
      `info_details.ilike.%${word}%`,
      `category.ilike.%${word}%`,
    ]);
    query = query.or(conditions.join(','));
  }
  return run(query);
}
