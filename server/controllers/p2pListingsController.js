// The work behind each listings address. Routes decide WHICH function runs;
// this file decides WHAT happens.
import { randomUUID } from 'node:crypto';
import { supabase, LISTINGS_TABLE, PHOTO_BUCKET } from '../config/supabase.js';
import { validateListing, validateListingFilters } from '../validation/listing.js';
import { ALLOWED_PHOTO_TYPES } from '../middleware/upload.js';
import { PUBLIC_COLUMNS, searchListings } from '../services/listingSearch.js';
import { bookingsOnMyListings } from './rentalBookingsController.js';

/**
 * POST /api/p2p-listings  (T-102, US-01)
 * 1. Check all fields  → 400 with every problem named
 * 2. Upload the photo to Supabase Storage
 * 3. Save the listing, linked to the signed-in account (US-12) → 201
 */
export async function createListing(req, res) {
  // 1. Validate first, so no photo is uploaded for an invalid listing.
  const { errors, value } = validateListing(req.body, req.file);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Please fix the highlighted fields.', details: errors });
  }

  // 2. Upload the photo with a random file name (no user text in file names).
  const extension = ALLOWED_PHOTO_TYPES[req.file.mimetype];
  const photoPath = `listings/${randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(photoPath, req.file.buffer, { contentType: req.file.mimetype, upsert: false });

  if (uploadError) {
    throw new Error(`Photo upload failed: ${uploadError.message}`);
  }

  const { data: publicUrl } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(photoPath);

  // 3. Save the listing. status and created_at are set by the database.
  const { data: listing, error: insertError } = await supabase
    .from(LISTINGS_TABLE)
    .insert({ ...value, photo_url: publicUrl.publicUrl, owner_id: req.user.id })
    .select(PUBLIC_COLUMNS)
    .single();

  if (insertError) {
    // Don't leave an orphan photo behind if the save failed.
    await supabase.storage.from(PHOTO_BUCKET).remove([photoPath]);
    throw new Error(`Saving listing failed: ${insertError.message}`);
  }

  return res.status(201).json(listing);
}

/**
 * GET /api/p2p-listings  (T-201, US-02)
 * Returns active listings, newest first. Optional filters:
 *   category   – one of the five categories
 *   maxPrice   – price_inr must be this or lower
 *   neededFrom / neededTo – the item must be available for the WHOLE window
 * Listings whose time frame has already ended are not shown.
 */
export async function listListings(req, res) {
  const { errors, filters } = validateListingFilters(req.query);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Please check your filters.', details: errors });
  }

  const listings = await searchListings(filters);
  return res.json(listings);
}

/**
 * GET /api/p2p-listings/mine  (US-12)
 * All listings published by the signed-in account, newest first, including ended ones.
 */
export async function myListings(req, res) {
  const { data, error } = await supabase
    .from(LISTINGS_TABLE)
    .select(PUBLIC_COLUMNS)
    .eq('owner_id', req.user.id)
    .order('created_at', { ascending: false });
  if (error) throw new Error(`Loading my listings failed: ${error.message}`);
  const bookings = await bookingsOnMyListings(data.map((l) => l.id));
  return res.json(data.map((l) => ({ ...l, bookings: bookings[l.id] || [] })));
}

/**
 * DELETE /api/p2p-listings/:id  (US-12)
 * Removes a listing and its photo, only if it belongs to the signed-in account.
 */
export async function removeListing(req, res) {
  const { id } = req.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  const { data: listing, error } = await supabase
    .from(LISTINGS_TABLE)
    .select('id, owner_id, photo_url')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(`Loading listing failed: ${error.message}`);

  // Same answer for a missing listing and someone else's listing, so nothing leaks.
  if (!listing || listing.owner_id !== req.user.id) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  const { error: deleteError } = await supabase
    .from(LISTINGS_TABLE)
    .delete()
    .eq('id', id)
    .eq('owner_id', req.user.id);
  if (deleteError) throw new Error(`Removing listing failed: ${deleteError.message}`);

  const photoPath = listing.photo_url.split(`/${PHOTO_BUCKET}/`)[1];
  if (photoPath) await supabase.storage.from(PHOTO_BUCKET).remove([photoPath]);

  return res.status(204).end();
}
