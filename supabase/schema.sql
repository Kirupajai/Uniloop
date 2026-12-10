-- =====================================================================
-- UniLoop — Sprint 1 database setup (T-101)
-- Run this ONCE in Supabase: Dashboard → SQL Editor → New query → Run.
-- It is safe to run again: every statement checks before creating.
-- Matches specs/001-campus-p2p/plan.md §3.
-- =====================================================================

-- 1. The listings table -------------------------------------------------
create table if not exists public.p2p_listings (
  id              uuid        primary key default gen_random_uuid(),

  -- Mandatory Field 1: Item Name
  item_name       text        not null check (length(trim(item_name)) > 0),

  -- Category used by the Browse filter
  category        text        not null
                  check (category in ('Laptops', 'Tripods', 'Tablets', 'Vehicles', 'Calculators', 'Cameras', 'Books & Gear', 'Other')),

  -- Mandatory Field 2: Photo (public URL in the item-photos bucket)
  photo_url       text        not null check (length(trim(photo_url)) > 0),

  -- Mandatory Field 3: Information Details (specs / condition)
  info_details    text        not null check (length(trim(info_details)) > 0),

  -- Mandatory Field 4: Rental Price in rupees, must be more than 0
  price_inr       numeric     not null check (price_inr > 0),

  -- Mandatory Field 5: Available Time Frame (end must be after start)
  available_from  timestamptz not null,
  available_to    timestamptz not null,
  constraint p2p_listings_time_frame_valid check (available_to > available_from),

  -- Mandatory Field 6: Lender Contact Details (name + phone / hostel room)
  contact_details text        not null check (length(trim(contact_details)) > 0),

  status          text        not null default 'active',

  -- Account that published the listing (US-12, Sprint 2)
  owner_id        uuid        references auth.users (id) on delete cascade,
  created_at      timestamptz not null default now()
);

-- 2. Indexes that make Browse + filters fast ------------------------------
create index if not exists p2p_listings_status_created_idx
  on public.p2p_listings (status, created_at desc);
create index if not exists p2p_listings_category_idx
  on public.p2p_listings (category);
create index if not exists p2p_listings_owner_idx
  on public.p2p_listings (owner_id);

-- 3. Security: Row Level Security ON, no public policies ------------------
-- Nobody can read or write this table directly from a browser.
-- Only our Express backend (using the secret service-role key) can.
alter table public.p2p_listings enable row level security;

-- 4. Photo storage bucket -------------------------------------------------
-- Public = anyone with the link can VIEW a photo (needed for the cards).
-- Uploads only happen through our backend. Only JPG/PNG/WebP up to 5 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('item-photos', 'item-photos', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Campus facilities & hostel laundry (Spec 005): see supabase/migrations/2026-12-10_campus_facilities.sql
-- (tables campus_assets + campus_bookings, no-overlap rule, and the college catalogue).
