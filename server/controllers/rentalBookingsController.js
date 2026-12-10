// Booking a peer rental (team feedback, 11 Dec): pick a time inside the lender's window,
// pay the lender directly. Same no-double-booking rule as facilities (database constraint).
import { supabase, LISTINGS_TABLE } from '../config/supabase.js';
import { PUBLIC_COLUMNS } from '../services/listingSearch.js';

const BOOKINGS = 'p2p_bookings';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_UPCOMING = 10;

async function findActiveListing(id) {
  if (!UUID.test(id)) return null;
  const { data, error } = await supabase
    .from(LISTINGS_TABLE)
    .select(`${PUBLIC_COLUMNS}, owner_id`)
    .eq('id', id)
    .eq('status', 'active')
    .gt('available_to', new Date().toISOString())
    .maybeSingle();
  if (error) throw new Error(`Loading listing failed: ${error.message}`);
  return data;
}

/** GET /api/p2p-listings/:id — one active listing + its booked times (no renter names) */
export async function getListing(req, res) {
  const listing = await findActiveListing(req.params.id);
  if (!listing) return res.status(404).json({ error: 'This item is no longer available.' });
  const { data, error } = await supabase
    .from(BOOKINGS)
    .select('starts_at, ends_at, user_id')
    .eq('listing_id', listing.id)
    .gt('ends_at', new Date().toISOString())
    .order('starts_at');
  if (error) throw new Error(`Loading bookings failed: ${error.message}`);
  const { owner_id: ownerId, ...publicListing } = listing;
  return res.json({
    ...publicListing,
    is_mine: ownerId === req.user.id,
    booked: data.map((b) => ({ starts_at: b.starts_at, ends_at: b.ends_at, mine: b.user_id === req.user.id })),
  });
}

/** POST /api/p2p-listings/:id/bookings  body: { starts_at, ends_at, note? } */
export async function bookListing(req, res) {
  const listing = await findActiveListing(req.params.id);
  if (!listing) return res.status(404).json({ error: 'This item is no longer available.' });
  if (listing.owner_id === req.user.id) return res.status(400).json({ error: 'You can’t book your own item.' });

  const errors = {};
  const start = new Date(req.body?.starts_at);
  const end = new Date(req.body?.ends_at);
  const note = typeof req.body?.note === 'string' ? req.body.note.trim() : '';
  if (Number.isNaN(start.getTime())) errors.starts_at = 'Start time is required.';
  else if (Number.isNaN(end.getTime())) errors.ends_at = 'End time is required.';
  else if (start.getTime() < Date.now() - 5 * 60000) errors.starts_at = 'Start time must be in the future.';
  else if (end <= start) errors.ends_at = 'End time must be later than start time.';
  else if ((end - start) / 60000 < 30) errors.ends_at = 'Bookings must be at least 30 minutes.';
  else if (start < new Date(listing.available_from) || end > new Date(listing.available_to)) {
    errors.starts_at = 'Choose a time inside the lender’s available time frame.';
  }
  if (note.length > 120) errors.note = 'Note must be 120 characters or fewer.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please fix the highlighted fields.', details: errors });

  const { count, error: countError } = await supabase
    .from(BOOKINGS)
    .select('id', { count: 'exact', head: true })
    .eq('user_id', req.user.id)
    .gt('ends_at', new Date().toISOString());
  if (countError) throw new Error(`Checking bookings failed: ${countError.message}`);
  if (count >= MAX_UPCOMING) {
    return res.status(400).json({ error: `You already have ${MAX_UPCOMING} upcoming rentals. Cancel one to book another.` });
  }

  const { data, error } = await supabase
    .from(BOOKINGS)
    .insert({ listing_id: listing.id, user_id: req.user.id, starts_at: start.toISOString(), ends_at: end.toISOString(), note: note || null })
    .select('id, starts_at, ends_at, note')
    .single();
  if (error?.code === '23P01') {
    return res.status(409).json({ error: 'Slot Already Booked', details: { starts_at: 'Someone has already booked part of this time. Please pick another slot.' } });
  }
  if (error) throw new Error(`Booking failed: ${error.message}`);
  return res.status(201).json({ ...data, listing: { id: listing.id, item_name: listing.item_name }, price_inr: listing.price_inr });
}

/** Rentals I booked (shown under My bookings). */
export async function myRentalBookings(userId) {
  const { data, error } = await supabase
    .from(BOOKINGS)
    .select(`id, starts_at, ends_at, note, listing:${LISTINGS_TABLE} (id, item_name, category, photo_url, price_inr, contact_details)`)
    .eq('user_id', userId)
    .gt('ends_at', new Date(Date.now() - 7 * 864e5).toISOString())
    .order('starts_at');
  if (error) throw new Error(`Loading rentals failed: ${error.message}`);
  return data;
}

/** Bookings other people made on my listings, with the renter's name and email so we can settle. */
export async function bookingsOnMyListings(listingIds) {
  if (!listingIds.length) return {};
  const { data, error } = await supabase
    .from(BOOKINGS)
    .select('id, listing_id, starts_at, ends_at, note, user_id')
    .in('listing_id', listingIds)
    .gt('ends_at', new Date().toISOString())
    .order('starts_at');
  if (error) throw new Error(`Loading bookings failed: ${error.message}`);

  const renters = {};
  for (const id of [...new Set(data.map((b) => b.user_id))]) {
    const { data: u } = await supabase.auth.admin.getUserById(id);
    renters[id] = u?.user ? { name: u.user.user_metadata?.full_name || 'Campus member', email: u.user.email } : { name: 'Campus member', email: '' };
  }
  const byListing = {};
  data.forEach(({ user_id: uid, ...b }) => {
    (byListing[b.listing_id] ||= []).push({ ...b, renter: renters[uid] });
  });
  return byListing;
}

/** DELETE /api/bookings/rentals/:id — cancel a rental I booked */
export async function cancelRentalBooking(req, res) {
  if (!UUID.test(req.params.id)) return res.status(404).json({ error: 'Booking not found.' });
  const { data, error } = await supabase.from(BOOKINGS).delete().eq('id', req.params.id).eq('user_id', req.user.id).select('id');
  if (error) throw new Error(`Cancelling booking failed: ${error.message}`);
  if (!data.length) return res.status(404).json({ error: 'Booking not found.' });
  return res.status(204).end();
}
