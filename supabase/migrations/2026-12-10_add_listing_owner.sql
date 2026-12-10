-- US-12: link each listing to the account that published it.
-- Existing listings keep owner_id = null. Deleting an account deletes its listings.
alter table public.p2p_listings
  add column if not exists owner_id uuid references auth.users (id) on delete cascade;
create index if not exists p2p_listings_owner_idx on public.p2p_listings (owner_id);
