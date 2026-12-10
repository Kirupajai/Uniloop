-- Adds the P2P categories listed in the domain model (Category 1):
-- Calculators, Cameras, Books & Gear. Safe to run once in the Supabase SQL Editor.
-- Existing listings are not changed.
alter table public.p2p_listings drop constraint if exists p2p_listings_category_check;
alter table public.p2p_listings add constraint p2p_listings_category_check
  check (category in ('Laptops', 'Tripods', 'Tablets', 'Vehicles', 'Calculators', 'Cameras', 'Books & Gear', 'Other'));
