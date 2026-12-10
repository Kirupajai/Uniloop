// Spec 005: campus facilities & hostel laundry (Track B, free ₹0 booking).
// Rules R1–R7 from specs/005-campus-facilities/spec.md are enforced here and in the database.
import { supabase } from '../config/supabase.js';
import { myRentalBookings, cancelRentalBooking } from './rentalBookingsController.js';

export { cancelRentalBooking };

const ASSETS = 'campus_assets';
const BOOKINGS = 'campus_bookings';
export const FACILITY_CATEGORIES = ['Academic Spaces', 'Event & Seminar Venues', 'Offices, Cabins & Support', 'Sports & Recreation', 'Campus Media', 'Hostel Appliances'];
const PUBLIC_COLUMNS =
  'id, name, category, photo_url, info_details, price_inr, available_from, available_to, contact_details, hostel, needs_seating';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HOUR = 60 * 60 * 1000;
const MAX_UPCOMING = 10;

// R2 + R3: never restricted rooms; laundry only from the person's own hostel.
function visibleAssets(user, columns = PUBLIC_COLUMNS) {
  let query = supabase.from(ASSETS).select(columns).eq('is_restricted', false);
  query = user.hostel ? query.or(`hostel.is.null,hostel.eq."${user.hostel}"`) : query.is('hostel', null);
  return query;
}

async function findVisibleAsset(user, id) {
  if (!UUID.test(id)) return null;
  const { data, error } = await visibleAssets(user).eq('id', id).maybeSingle();
  if (error) throw new Error(`Loading facility failed: ${error.message}`);
  return data;
}

/** GET /api/campus-assets?category=  — the catalogue this person may see */
export async function listAssets(req, res) {
  const { category } = req.query;
  if (category && !FACILITY_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: `Category must be one of: ${FACILITY_CATEGORIES.join(', ')}.` });
  }
  let query = visibleAssets(req.user).order('sort_order').order('name');
  if (category) query = query.eq('category', category);
  const { data, error } = await query;
  if (error) throw new Error(`Loading facilities failed: ${error.message}`);
  return res.json(data);
}

/** GET /api/campus-assets/:id — one facility + its booked times for the next 14 days (no names, R6) */
export async function getAsset(req, res) {
  const asset = await findVisibleAsset(req.user, req.params.id);
  if (!asset) return res.status(404).json({ error: 'This facility is not available to you.' });

  const now = new Date();
  const { data, error } = await supabase
    .from(BOOKINGS)
    .select('id, starts_at, ends_at, user_id')
    .eq('asset_id', asset.id)
    .gt('ends_at', now.toISOString())
    .lt('starts_at', new Date(now.getTime() + 14 * 24 * HOUR).toISOString())
    .order('starts_at');
  if (error) throw new Error(`Loading bookings failed: ${error.message}`);

  const booked = data.map((b) => ({ starts_at: b.starts_at, ends_at: b.ends_at, mine: b.user_id === req.user.id }));
  return res.json({ ...asset, booked });
}

function validateBooking(body = {}, asset) {
  const errors = {};
  const start = new Date(body.starts_at);
  const end = new Date(body.ends_at);
  const purpose = typeof body.purpose === 'string' ? body.purpose.trim() : '';

  if (!body.starts_at || Number.isNaN(start.getTime())) errors.starts_at = 'Start time is required.';
  if (!body.ends_at || Number.isNaN(end.getTime())) errors.ends_at = 'End time is required.';
  if (purpose.length > 120) errors.purpose = 'Purpose must be 120 characters or fewer.';
  const chairs = {};
  if (asset.needs_seating) {
    for (const key of ['vip_chairs', 'common_chairs']) {
      const raw = body[key] === '' || body[key] === undefined || body[key] === null ? 0 : Number(body[key]);
      if (!Number.isInteger(raw) || raw < 0 || raw > 1000) errors[key] = 'Enter a whole number from 0 to 1000.';
      else chairs[key] = raw;
    }
  }
  if (Object.keys(errors).length) return { errors };

  const minutes = (end - start) / 60000;
  if (start.getTime() < Date.now() - 5 * 60000) errors.starts_at = 'Start time must be in the future.';
  else if (end <= start) errors.ends_at = 'End time must be later than start time.';
  else if (asset.category === 'Hostel Appliances' && minutes !== 60) errors.ends_at = 'Laundry slots are exactly 1 hour.';
  else if (minutes < 30) errors.ends_at = 'Bookings must be at least 30 minutes.';
  else if (minutes > 12 * 60) errors.ends_at = 'Bookings can be at most 12 hours.';
  else if (start < new Date(asset.available_from) || end > new Date(asset.available_to)) {
    errors.starts_at = 'This time is outside the facility\u2019s booking window.';
  }
  return { errors, value: { starts_at: start.toISOString(), ends_at: end.toISOString(), purpose: purpose || null, ...chairs } };
}

/** POST /api/campus-assets/:id/bookings  body: { starts_at, ends_at, purpose? } */
export async function bookAsset(req, res) {
  const asset = await findVisibleAsset(req.user, req.params.id);
  if (!asset) return res.status(404).json({ error: 'This facility is not available to you.' });

  const { errors, value } = validateBooking(req.body, asset);
  if (Object.keys(errors).length) {
    return res.status(400).json({ error: 'Please fix the highlighted fields.', details: errors });
  }

  // R7: fair use.
  const { count, error: countError } = await supabase
    .from(BOOKINGS)
    .select('id', { count: 'exact', head: true })
    .eq('user_id', req.user.id)
    .gt('ends_at', new Date().toISOString());
  if (countError) throw new Error(`Checking bookings failed: ${countError.message}`);
  if (count >= MAX_UPCOMING) {
    return res.status(400).json({ error: `You already have ${MAX_UPCOMING} upcoming bookings. Cancel one to book another.` });
  }

  const { data, error } = await supabase
    .from(BOOKINGS)
    .insert({ asset_id: asset.id, user_id: req.user.id, ...value })
    .select('id, starts_at, ends_at, purpose, vip_chairs, common_chairs')
    .single();

  // R1: the database refuses overlapping bookings (exclusion constraint 23P01).
  if (error?.code === '23P01') {
    return res.status(409).json({ error: 'Slot Already Booked', details: { starts_at: 'Someone has already booked part of this time. Please pick another slot.' } });
  }
  if (error) throw new Error(`Booking failed: ${error.message}`);
  return res.status(201).json({ ...data, asset: { id: asset.id, name: asset.name, category: asset.category }, price_inr: 0 });
}

/** GET /api/bookings/mine — my facility bookings and the peer rentals I booked */
export async function myBookings(req, res) {
  const { data, error } = await supabase
    .from(BOOKINGS)
    .select('id, starts_at, ends_at, purpose, vip_chairs, common_chairs, asset:campus_assets (id, name, category, photo_url, contact_details)')
    .eq('user_id', req.user.id)
    .gt('ends_at', new Date(Date.now() - 7 * 24 * HOUR).toISOString())
    .order('starts_at');
  if (error) throw new Error(`Loading bookings failed: ${error.message}`);
  return res.json({ facilities: data, rentals: await myRentalBookings(req.user.id) });
}

/** DELETE /api/bookings/:id — cancel my own booking */
export async function cancelBooking(req, res) {
  if (!UUID.test(req.params.id)) return res.status(404).json({ error: 'Booking not found.' });
  const { data, error } = await supabase
    .from(BOOKINGS)
    .delete()
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .select('id');
  if (error) throw new Error(`Cancelling booking failed: ${error.message}`);
  if (!data.length) return res.status(404).json({ error: 'Booking not found.' });
  return res.status(204).end();
}
