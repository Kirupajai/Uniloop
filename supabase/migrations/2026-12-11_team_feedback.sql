-- Team feedback round (11 Dec 2026). Run once in Supabase → SQL Editor. Safe to run again.

-- 1) Peer-rental categories requested by the team.
--    Old categories are mapped first so no existing listing breaks.
alter table public.p2p_listings drop constraint if exists p2p_listings_category_check;
update public.p2p_listings set category = 'Electronics' where category in ('Laptops', 'Tripods', 'Tablets', 'Calculators', 'Cameras');
update public.p2p_listings set category = 'Stationery'  where category = 'Books & Gear';
alter table public.p2p_listings add constraint p2p_listings_category_check
  check (category in ('Vehicles', 'Electronics', 'Utensils & Cookware', 'Stationery', 'Gym & Workout', 'Health Aids', 'Other'));

-- 2) Booking a peer rental (Ashwin: "no option to book"). Same no-double-booking rule as facilities.
create table if not exists public.p2p_bookings (
  id          uuid primary key default gen_random_uuid(),
  listing_id  uuid not null references public.p2p_listings (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  note        text check (char_length(note) <= 120),
  created_at  timestamptz not null default now(),
  constraint p2p_bookings_order check (ends_at > starts_at),
  constraint p2p_bookings_no_overlap exclude using gist (listing_id with =, tstzrange(starts_at, ends_at) with &&)
);
create index if not exists p2p_bookings_user_idx on public.p2p_bookings (user_id, starts_at);
alter table public.p2p_bookings enable row level security;

-- 3) Seating counts asked at booking time for classrooms, seminar halls and the dining hall (Mridula).
alter table public.campus_assets add column if not exists needs_seating boolean not null default false;
update public.campus_assets set needs_seating = true
  where name like 'Classroom %' or name like 'Seminar Hall %' or name = 'Dining Hall';
alter table public.campus_bookings add column if not exists vip_chairs int check (vip_chairs between 0 and 1000);
alter table public.campus_bookings add column if not exists common_chairs int check (common_chairs between 0 and 1000);

-- 4) Event equipment in Campus Media (Mridula).
insert into public.campus_assets
  (name, category, photo_url, info_details, price_inr, available_from, available_to, contact_details, sort_order)
select n, 'Campus Media', '/facilities/media.svg', d, 0,
       timestamptz '2026-12-01 07:00+05:30', timestamptz '2027-05-31 22:00+05:30', 'Reception desk', o
from (values
  ('Speakers',     'Portable speakers for events and announcements.', 430),
  ('Microphones',  'Microphones for talks, seminars and events.',     431),
  ('Spot Lights',  'Spot lights for stage and events.',               432),
  ('Serial Lights','Decorative serial lights for festivals and events.', 433),
  ('Projector',    'Projector for presentations and screenings.',     434)
) v(n, d, o)
on conflict (name) do nothing;

-- 5) Shorter contact text and descriptions on every facility (Mridula: "admin office shown everywhere").
update public.campus_assets set contact_details = 'Reception desk';
-- The "Free" badge already says ₹0, so the descriptions don't repeat it.
update public.campus_assets set info_details =
  replace(replace(replace(replace(replace(replace(replace(info_details,
    'Free time-slot booking (₹0) for ', 'For '),
    'Free time-slot reservation (₹0) for ', 'For '),
    'Free slot reservation (₹0) for ', 'For '),
    'Free booking (₹0) for ', 'For '),
    'Free booking (₹0); priority', 'Priority'),
    'Free (₹0) 1-hour slots, only for ', '1-hour slots, only for '),
    'Free (₹0) for internal members.', 'For internal members.');

-- Check
select
  (select count(*) from public.campus_assets where not is_restricted) as bookable_facilities,
  (select count(*) from public.campus_assets where needs_seating)      as ask_for_chairs,
  (select string_agg(distinct category, ', ') from public.p2p_listings) as listing_categories_in_use;
