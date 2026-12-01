-- ============================================
-- eco-k.world Portfolio Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- Artworks table
create table if not exists artworks (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text default '',
  image_path text not null,
  tags text[] default '{}',
  collection text default '',
  medium text default '',
  year int,
  is_featured boolean default false,
  display_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Collections table
create table if not exists collections (
  id uuid default gen_random_uuid() primary key,
  name text not null unique,
  description text default '',
  display_order int default 0,
  created_at timestamptz default now()
);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger artworks_updated_at
  before update on artworks
  for each row execute function update_updated_at();

-- Row Level Security
alter table artworks enable row level security;
alter table collections enable row level security;

-- Everyone can view
create policy "Anyone can view artworks"
  on artworks for select using (true);

create policy "Anyone can view collections"
  on collections for select using (true);

-- Only authenticated users can write
create policy "Auth users can insert artworks"
  on artworks for insert with check (auth.role() = 'authenticated');

create policy "Auth users can update artworks"
  on artworks for update using (auth.role() = 'authenticated');

create policy "Auth users can delete artworks"
  on artworks for delete using (auth.role() = 'authenticated');

create policy "Auth users can insert collections"
  on collections for insert with check (auth.role() = 'authenticated');

create policy "Auth users can update collections"
  on collections for update using (auth.role() = 'authenticated');

create policy "Auth users can delete collections"
  on collections for delete using (auth.role() = 'authenticated');

-- Site settings (single row for homepage content)
create table if not exists site_settings (
  id int primary key default 1 check (id = 1),
  banner_path text default '',
  description text default 'Welcome to my portfolio.',
  bottom_text text default '',
  social_email text default '',
  social_instagram text default '',
  social_twitter text default '',
  background_color text default '#0a0a0a',
  background_image text default '',
  updated_at timestamptz default now()
);

alter table site_settings enable row level security;

create policy "Anyone can view site settings"
  on site_settings for select using (true);

create policy "Auth users can update site settings"
  on site_settings for update using (auth.role() = 'authenticated');

create policy "Auth users can insert site settings"
  on site_settings for insert with check (auth.role() = 'authenticated');

insert into site_settings (id) values (1) on conflict do nothing;

-- Tags table (managed tags with colors)
create table if not exists tags (
  id uuid default gen_random_uuid() primary key,
  name text not null unique,
  color text default '#888888',
  created_at timestamptz default now()
);

alter table tags enable row level security;

create policy "Anyone can view tags"
  on tags for select using (true);

create policy "Auth users can insert tags"
  on tags for insert with check (auth.role() = 'authenticated');

create policy "Auth users can update tags"
  on tags for update using (auth.role() = 'authenticated');

create policy "Auth users can delete tags"
  on tags for delete using (auth.role() = 'authenticated');

-- ============================================
-- Storage bucket for artwork images
-- ============================================

insert into storage.buckets (id, name, public)
values ('artworks', 'artworks', true)
on conflict (id) do nothing;

create policy "Anyone can view artwork images"
  on storage.objects for select
  using (bucket_id = 'artworks');

create policy "Auth users can upload artwork images"
  on storage.objects for insert
  with check (bucket_id = 'artworks' and auth.role() = 'authenticated');

create policy "Auth users can update artwork images"
  on storage.objects for update
  using (bucket_id = 'artworks' and auth.role() = 'authenticated');

create policy "Auth users can delete artwork images"
  on storage.objects for delete
  using (bucket_id = 'artworks' and auth.role() = 'authenticated');
