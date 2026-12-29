-- ============================================================
-- AJ Decoration (AJ Events) — Supabase Schema & RLS Setup
-- Project: AJ Decoration Website & Admin Portal
-- ============================================================

-- 1. Enable UUID extension
create extension if not exists "pgcrypto";

-- 2. Photos Table
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Wedding', 'Birthday', 'Baby Shower', 'Other')),
  image_url text not null,
  storage_path text not null default '',
  event_date date,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_photos_category on public.photos (category);
create index if not exists idx_photos_published on public.photos (is_published, is_featured desc, created_at desc);

-- 3. Reviews Table
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  event_type text not null,
  rating smallint not null check (rating between 1 and 5),
  message text not null,
  event_date date,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_approved on public.reviews (is_approved, created_at desc);

-- 4. Inquiries Table
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  event_type text not null,
  event_date date,
  venue text,
  message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'booked', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists idx_inquiries_created on public.inquiries (created_at desc);
create index if not exists idx_inquiries_status on public.inquiries (status);

-- ============================================================
-- 5. Grants for Supabase Data API (always paired with RLS)
-- ============================================================

grant usage on schema public to anon, authenticated;

grant select on public.photos to anon;
grant select, insert, update, delete on public.photos to authenticated;

grant select, insert on public.reviews to anon;
grant select, insert, update, delete on public.reviews to authenticated;

grant insert on public.inquiries to anon;
grant select, insert, update, delete on public.inquiries to authenticated;

-- ============================================================
-- 6. Row Level Security (RLS) Policies
-- ============================================================

alter table public.photos enable row level security;
alter table public.reviews enable row level security;
alter table public.inquiries enable row level security;

-- PHOTOS policies
drop policy if exists "Public can view published photos" on public.photos;
create policy "Public can view published photos"
  on public.photos for select
  to anon
  using (is_published = true);

drop policy if exists "Authenticated admin can read all photos" on public.photos;
create policy "Authenticated admin can read all photos"
  on public.photos for select
  to authenticated
  using ((select auth.uid()) is not null);

drop policy if exists "Authenticated admin can insert photos" on public.photos;
create policy "Authenticated admin can insert photos"
  on public.photos for insert
  to authenticated
  with check ((select auth.uid()) is not null);

drop policy if exists "Authenticated admin can update photos" on public.photos;
create policy "Authenticated admin can update photos"
  on public.photos for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

drop policy if exists "Authenticated admin can delete photos" on public.photos;
create policy "Authenticated admin can delete photos"
  on public.photos for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- REVIEWS policies
drop policy if exists "Public can view approved reviews" on public.reviews;
create policy "Public can view approved reviews"
  on public.reviews for select
  to anon
  using (is_approved = true);

drop policy if exists "Public can submit new reviews" on public.reviews;
create policy "Public can submit new reviews"
  on public.reviews for insert
  to anon
  with check (is_approved = false);

drop policy if exists "Authenticated admin can insert reviews" on public.reviews;
create policy "Authenticated admin can insert reviews"
  on public.reviews for insert
  to authenticated
  with check ((select auth.uid()) is not null);

drop policy if exists "Authenticated admin can read all reviews" on public.reviews;
create policy "Authenticated admin can read all reviews"
  on public.reviews for select
  to authenticated
  using ((select auth.uid()) is not null);

drop policy if exists "Authenticated admin can update reviews" on public.reviews;
create policy "Authenticated admin can update reviews"
  on public.reviews for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

drop policy if exists "Authenticated admin can delete reviews" on public.reviews;
create policy "Authenticated admin can delete reviews"
  on public.reviews for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- INQUIRIES policies
drop policy if exists "Public can submit inquiries" on public.inquiries;
create policy "Public can submit inquiries"
  on public.inquiries for insert
  to anon
  with check (status = 'new');

drop policy if exists "Authenticated admin can insert inquiries" on public.inquiries;
create policy "Authenticated admin can insert inquiries"
  on public.inquiries for insert
  to authenticated
  with check ((select auth.uid()) is not null);

drop policy if exists "Authenticated admin can read inquiries" on public.inquiries;
create policy "Authenticated admin can read inquiries"
  on public.inquiries for select
  to authenticated
  using ((select auth.uid()) is not null);

drop policy if exists "Authenticated admin can update inquiries" on public.inquiries;
create policy "Authenticated admin can update inquiries"
  on public.inquiries for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

drop policy if exists "Authenticated admin can delete inquiries" on public.inquiries;
create policy "Authenticated admin can delete inquiries"
  on public.inquiries for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- ============================================================
-- 7. Storage Bucket & Storage Policies
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'event-photos',
  'event-photos',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read event photos" on storage.objects;
create policy "Public can read event photos"
  on storage.objects for select
  to anon
  using (bucket_id = 'event-photos');

drop policy if exists "Authenticated admin can read event photos" on storage.objects;
create policy "Authenticated admin can read event photos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'event-photos' and (select auth.uid()) is not null);

drop policy if exists "Authenticated admin can upload event photos" on storage.objects;
create policy "Authenticated admin can upload event photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'event-photos' and (select auth.uid()) is not null);

drop policy if exists "Authenticated admin can update event photos" on storage.objects;
create policy "Authenticated admin can update event photos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'event-photos' and (select auth.uid()) is not null)
  with check (bucket_id = 'event-photos' and (select auth.uid()) is not null);

drop policy if exists "Authenticated admin can delete event photos" on storage.objects;
create policy "Authenticated admin can delete event photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'event-photos' and (select auth.uid()) is not null);

-- Important security reminder:
-- Disable public signups in Supabase Dashboard -> Authentication -> Providers -> Email
-- so only owner-created accounts can access authenticated admin policies.
-- For multi-user projects, further restrict policies to:
--   (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
