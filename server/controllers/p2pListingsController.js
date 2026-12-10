// The work behind each listings address. Routes decide WHICH function runs;
// this file decides WHAT happens.
import { randomUUID } from 'node:crypto';
import { supabase, LISTINGS_TABLE, PHOTO_BUCKET } from '../config/supabase.js';
import { validateListing, validateListingFilters } from '../validation/listing.js';
import { ALLOWED_PHOTO_TYPES } from '../middleware/upload.js';
import { PUBLIC_COLUMNS, searchListings } from '../services/listingSearch.js';

/**
 * POST /api/p2p-listings  (T-102, US-01)
 * 1. Check all fields  → 400 with every problem named
 * 2. Upload the photo to Supabase Storage
 * 3. Save the listing  → 201 with the saved listing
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
    .insert({ ...value, photo_url: publicUrl.publicUrl })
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
