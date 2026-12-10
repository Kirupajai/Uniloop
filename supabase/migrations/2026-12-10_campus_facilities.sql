-- Spec 005: Campus facilities & hostel laundry (Track B, free ₹0 booking).
-- Run once in Supabase → SQL Editor. Safe to run again (it skips what already exists).
-- Catalogue = the institution's own asset list from the domain model (not user data).

create extension if not exists btree_gist;   -- needed for the "no double-booking" rule

create table if not exists public.campus_assets (
  id               uuid primary key default gen_random_uuid(),
  name             text not null unique check (char_length(name) between 1 and 80),
  category         text not null check (category in
                     ('Academic Spaces', 'Event & Seminar Venues', 'Offices, Cabins & Support', 'Sports & Recreation', 'Campus Media', 'Hostel Appliances')),
  photo_url        text not null,
  info_details     text not null,
  price_inr        numeric(10,2) not null default 0 check (price_inr = 0),   -- Track B is always free
  available_from   timestamptz not null,
  available_to     timestamptz not null,
  contact_details  text not null,
  hostel           text check (hostel in ('Boys Hostel', 'Girls Hostel', 'Guest House')),  -- laundry only
  is_restricted    boolean not null default false,   -- Reception, Medical Room, Junk Storage: never bookable
  sort_order       int not null default 0,
  created_at       timestamptz not null default now(),
  constraint campus_assets_window check (available_to > available_from)
);

create table if not exists public.campus_bookings (
  id          uuid primary key default gen_random_uuid(),
  asset_id    uuid not null references public.campus_assets (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  purpose     text check (char_length(purpose) <= 120),
  created_at  timestamptz not null default now(),
  constraint campus_bookings_order check (ends_at > starts_at),
  -- No double-booking: two bookings of the same asset can never overlap in time.
  constraint campus_bookings_no_overlap exclude using gist (asset_id with =, tstzrange(starts_at, ends_at) with &&)
);
create index if not exists campus_bookings_user_idx on public.campus_bookings (user_id, starts_at);

-- Only the server (service key) can read or write. The browser never talks to the database.
alter table public.campus_assets enable row level security;
alter table public.campus_bookings enable row level security;

-- Category names follow Deliverable 1 §3. (Re-running updates older category names.)
alter table public.campus_assets drop constraint if exists campus_assets_category_check;

-- ---------- Catalogue seed ----------
-- Booking window for this term; the admin office can change it later.
with w as (select timestamptz '2026-12-01 07:00+05:30' as f, timestamptz '2027-05-31 22:00+05:30' as t),
c as (select 'Admin Office — Reception desk (Supporting & Administrative Staff)'::text as admin),
rows (name, category, photo, details, hostel, restricted, ord) as (
  select 'Classroom ' || n, 'Academic Spaces', '/facilities/academic.svg',
         'Lecture classroom. Free booking (₹0) for faculty, staff and student clubs on college days.', null, false, 100 + n
    from generate_series(1, 8) n
  union all select 'Computer Lab ' || n, 'Academic Spaces', '/facilities/academic.svg',
         'Computer lab. Free booking (₹0) for faculty, staff and students on college days.', null, false, 110 + n
    from generate_series(1, 2) n
  union all select 'Library', 'Academic Spaces', '/facilities/academic.svg',
         'Library slot / space access. Free (₹0) for internal members. Not available for external rental.', null, false, 120
  union all select 'Auditorium', 'Event & Seminar Venues', '/facilities/venues.svg',
         'Main auditorium. Free booking (₹0) for campus events.', null, false, 200
  union all select 'Seminar Hall ' || n, 'Event & Seminar Venues', '/facilities/venues.svg',
         'Seminar hall. Free booking (₹0) for seminars and clubs.', null, false, 200 + n
    from generate_series(1, 2) n
  union all select 'Board Room ' || n, 'Event & Seminar Venues', '/facilities/venues.svg',
         'Board room. Free booking (₹0) for faculty, admin and club meetings.', null, false, 210 + n
    from generate_series(1, 2) n
  union all select 'Open Hall', 'Event & Seminar Venues', '/facilities/venues.svg',
         'Open hall. Free booking (₹0) for student and faculty gatherings.', null, false, 220
  union all select 'Amphitheatre', 'Event & Seminar Venues', '/facilities/venues.svg',
         'Amphitheatre. Free booking (₹0) for cultural and club events.', null, false, 221
  union all select 'Open Lawn ' || n, 'Event & Seminar Venues', '/facilities/venues.svg',
         'Open lawn. Free booking (₹0) for outdoor campus activities.', null, false, 230 + n
    from generate_series(1, 2) n
  union all select 'Cabineted Room ' || n, 'Offices, Cabins & Support', '/facilities/cabins.svg',
         'Cabineted room. Free booking (₹0) for faculty, staff and project teams.', null, false, 300 + n
    from generate_series(1, 4) n
  union all select 'Individual Cabin Room ' || n, 'Offices, Cabins & Support', '/facilities/cabins.svg',
         'Individual cabin. Free booking (₹0) for regular and visiting faculty.', null, false, 310 + n
    from generate_series(1, 2) n
  union all select 'Solo Cabin ' || n, 'Offices, Cabins & Support', '/facilities/cabins.svg',
         'Solo cabin for focused work. Free booking (₹0); priority for visiting faculty and preparation.', null, false, 320 + n
    from generate_series(1, 2) n
  union all select 'Dining Hall', 'Offices, Cabins & Support', '/facilities/cabins.svg',
         'Dining hall. Free booking (₹0) for approved campus functions.', null, false, 330
  union all select 'Basketball Court', 'Sports & Recreation', '/facilities/sports.svg',
         'Basketball court. Free time-slot booking (₹0) for students and staff.', null, false, 400
  union all select 'Volleyball Court', 'Sports & Recreation', '/facilities/sports.svg',
         'Volleyball court. Free time-slot booking (₹0) for students and staff.', null, false, 401
  union all select 'Indoor Games Room', 'Sports & Recreation', '/facilities/sports.svg',
         'Indoor games room. Free time-slot booking (₹0) for students and staff.', null, false, 402
  union all select 'Common TV ' || n, 'Campus Media', '/facilities/media.svg',
         'Common TV screen. Free time-slot reservation (₹0) for announcements and events.', null, false, 410 + n
    from generate_series(1, 2) n
  union all select 'Common Notice Board ' || n, 'Campus Media', '/facilities/media.svg',
         'Common notice board. Free slot reservation (₹0) for clubs, faculty and admin.', null, false, 420 + n
    from generate_series(1, 6) n
  union all select h.short || ' Washing Machine ' || n, 'Hostel Appliances', '/facilities/laundry.svg',
         'Washing machine in the ' || h.hostel || '. Free (₹0) 1-hour slots, only for ' || h.hostel || ' residents.', h.hostel, false, 500 + h.o * 10 + n
    from (values ('Boys', 'Boys Hostel', 0), ('Girls', 'Girls Hostel', 1), ('Guest House', 'Guest House', 2)) h(short, hostel, o),
         generate_series(1, 3) n
  union all select h.short || ' Drying Rack ' || n, 'Hostel Appliances', '/facilities/laundry.svg',
         'Drying rack in the ' || h.hostel || '. Free (₹0) 1-hour slots, only for ' || h.hostel || ' residents.', h.hostel, false, 505 + h.o * 10 + n
    from (values ('Boys', 'Boys Hostel', 0), ('Girls', 'Girls Hostel', 1), ('Guest House', 'Guest House', 2)) h(short, hostel, o),
         generate_series(1, 3) n
  union all select r, 'Offices, Cabins & Support', '/facilities/cabins.svg', 'Restricted — admin only. Never bookable.', null, true, 900
    from unnest(array['Reception', 'Medical Room', 'Junk Storage Room']) r
)
insert into public.campus_assets
  (name, category, photo_url, info_details, price_inr, available_from, available_to, contact_details, hostel, is_restricted, sort_order)
select r.name, r.category, r.photo, r.details, 0, w.f, w.t, c.admin, r.hostel, r.restricted, r.ord
from rows r, w, c
on conflict (name) do update
  set category = excluded.category, photo_url = excluded.photo_url, info_details = excluded.info_details,
      hostel = excluded.hostel, is_restricted = excluded.is_restricted, sort_order = excluded.sort_order;

-- Remove assets from an earlier draft whose names changed (none have bookings yet).
delete from public.campus_assets a
where not exists (select 1 from public.campus_bookings b where b.asset_id = a.id)
  and a.category not in ('Academic Spaces', 'Event & Seminar Venues', 'Offices, Cabins & Support', 'Sports & Recreation', 'Campus Media', 'Hostel Appliances');

alter table public.campus_assets add constraint campus_assets_category_check check (category in ('Academic Spaces', 'Event & Seminar Venues', 'Offices, Cabins & Support', 'Sports & Recreation', 'Campus Media', 'Hostel Appliances'));

-- Check: should show 58 bookable and 3 restricted.
select count(*) filter (where not is_restricted) as bookable, count(*) filter (where is_restricted) as restricted
from public.campus_assets;
