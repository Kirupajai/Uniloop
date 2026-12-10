// The work behind each listings address. Routes decide WHICH function runs;
// this file decides WHAT happens.
import { randomUUID } from 'node:crypto';
import { supabase, LISTINGS_TABLE, PHOTO_BUCKET } from '../config/supabase.js';
import { validateListing } from '../validation/listing.js';
import { ALLOWED_PHOTO_TYPES } from '../middleware/upload.js';

// Columns sent back to the browser (never anything internal).
const PUBLIC_COLUMNS =
  'id, item_name, category, photo_url, info_details, price_inr, available_from, available_to, contact_details, created_at';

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
