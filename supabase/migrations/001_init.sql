-- Street Issues MVP schema. Run in the Supabase SQL editor.

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  report_number text not null unique,
  title text not null check (char_length(trim(title)) between 1 and 120),
  description text not null check (char_length(trim(description)) between 1 and 2000),
  category text not null check (category in (
    'pothole', 'garbage', 'water_leak', 'streetlight', 'drainage', 'road_damage', 'other'
  )),
  image_url text not null,
  latitude numeric not null check (latitude between -90 and 90),
  longitude numeric not null check (longitude between -180 and 180),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.report_updates (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  status text not null check (status in ('pending', 'in_progress', 'resolved')),
  comment text not null,
  evidence_url text,
  created_at timestamptz not null default now()
);

create index if not exists reports_status_idx on public.reports (status);
create index if not exists reports_category_idx on public.reports (category);
create index if not exists report_updates_report_id_idx on public.report_updates (report_id);

-- Row Level Security
alter table public.reports enable row level security;
alter table public.report_updates enable row level security;

-- Anonymous users: read and insert only. No delete anywhere.
-- Updates on reports are limited by column grants to status and updated_at.
revoke all on public.reports from anon, authenticated;
revoke all on public.report_updates from anon, authenticated;
grant select, insert on public.reports to anon, authenticated;
grant update (status, updated_at) on public.reports to anon, authenticated;
grant select, insert on public.report_updates to anon, authenticated;

drop policy if exists "reports are readable" on public.reports;
create policy "reports are readable" on public.reports
  for select to anon, authenticated using (true);

drop policy if exists "reports can be created as pending" on public.reports;
create policy "reports can be created as pending" on public.reports
  for insert to anon, authenticated with check (status = 'pending');

drop policy if exists "report status can be changed" on public.reports;
create policy "report status can be changed" on public.reports
  for update to anon, authenticated using (true) with check (true);

drop policy if exists "updates are readable" on public.report_updates;
create policy "updates are readable" on public.report_updates
  for select to anon, authenticated using (true);

drop policy if exists "updates can be added" on public.report_updates;
create policy "updates can be added" on public.report_updates
  for insert to anon, authenticated with check (true);

-- Storage bucket: public read, anonymous insert only, 5 MB, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-images', 'report-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "report images are public" on storage.objects;
create policy "report images are public" on storage.objects
  for select to anon, authenticated using (bucket_id = 'report-images');

drop policy if exists "anyone can upload report images" on storage.objects;
create policy "anyone can upload report images" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'report-images');
