-- ============================================================
-- Siranay Freight Management — Supabase schema
-- Run this ENTIRE file once in: Supabase Dashboard → SQL Editor → New query → Run
-- Safe to re-run. Upgrades the older setup.sql tables in place (no data loss).
--
-- Creates:
--   admin_users          → which Auth users may open /admin
--   carrier_inquiries    → /carrier-inquiry form
--   contact_messages     → /contact form
--   blog_posts           → blog CMS (drafts, scheduled, published)
--   blog-images bucket   → blog hero / body images
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- ADMINS
-- Only Auth users listed here get admin access. Signing up alone grants nothing.
-- ------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

-- role 'full'     → everything, including Blog Posts
-- role 'contacts' → Dashboard, Carrier Inquiries and Contact Messages only (no blog)
alter table public.admin_users add column if not exists role text not null default 'contacts';
alter table public.admin_users drop constraint if exists admin_users_role_check;
alter table public.admin_users add constraint admin_users_role_check check (role in ('full', 'contacts'));

create or replace function public.is_siranay_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin_users where user_id = (select auth.uid())); $$;
revoke all on function public.is_siranay_admin() from public;
grant execute on function public.is_siranay_admin() to authenticated;

create or replace function public.is_siranay_blog_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin_users where user_id = (select auth.uid()) and role = 'full'); $$;
revoke all on function public.is_siranay_blog_admin() from public;
grant execute on function public.is_siranay_blog_admin() to authenticated;

create or replace function public.siranay_admin_role()
returns text language sql stable security definer set search_path = ''
as $$ select role from public.admin_users where user_id = (select auth.uid()); $$;
revoke all on function public.siranay_admin_role() from public;
grant execute on function public.siranay_admin_role() to authenticated;

-- ------------------------------------------------------------
-- CARRIER INQUIRIES (/carrier-inquiry form + admin manual entry)
-- ------------------------------------------------------------
create table if not exists public.carrier_inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  company_name text,
  phone text,
  email text,
  operation_type text,
  equipment text[] not null default '{}',
  preferred_lanes text,
  needs text,
  consent boolean not null default false,
  status text not null default 'new',
  source text not null default 'website',
  admin_notes text not null default ''
);

-- ------------------------------------------------------------
-- CONTACT MESSAGES (/contact form + admin manual entry)
-- ------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  email text,
  phone text,
  subject text,
  message text,
  status text not null default 'new',
  source text not null default 'website',
  admin_notes text not null default ''
);

-- Upgrade tables created by the older setup.sql
alter table public.carrier_inquiries add column if not exists source text not null default 'website';
alter table public.contact_messages add column if not exists source text not null default 'website';
alter table public.carrier_inquiries alter column phone drop not null;
alter table public.carrier_inquiries alter column email drop not null;
alter table public.carrier_inquiries alter column operation_type drop not null;
alter table public.carrier_inquiries alter column preferred_lanes drop not null;
alter table public.carrier_inquiries alter column needs drop not null;
alter table public.carrier_inquiries alter column consent set default false;
alter table public.carrier_inquiries alter column equipment set default '{}';
alter table public.contact_messages alter column email drop not null;
alter table public.contact_messages alter column subject drop not null;
alter table public.contact_messages alter column message drop not null;

-- Replace old check constraints with the ones below
do $$
declare c record;
begin
  for c in
    select conname, conrelid::regclass as tbl from pg_constraint
    where contype = 'c' and conrelid in ('public.carrier_inquiries'::regclass, 'public.contact_messages'::regclass)
  loop
    execute format('alter table %s drop constraint %I', c.tbl, c.conname);
  end loop;
end $$;

-- Old statuses → admin panel statuses
update public.carrier_inquiries set status = case status when 'reviewing' then 'in_progress' when 'contacted' then 'in_progress' when 'closed' then 'resolved' else status end
  where status in ('reviewing', 'contacted', 'closed');
update public.contact_messages set status = case status when 'reviewing' then 'in_progress' when 'contacted' then 'in_progress' when 'closed' then 'resolved' else status end
  where status in ('reviewing', 'contacted', 'closed');

alter table public.carrier_inquiries
  add constraint carrier_inquiries_name_check check (length(trim(full_name)) between 1 and 200),
  add constraint carrier_inquiries_email_check check (email is null or email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  add constraint carrier_inquiries_status_check check (status in ('new', 'in_progress', 'resolved', 'archived')),
  add constraint carrier_inquiries_source_check check (source in ('website', 'admin_manual')),
  add constraint carrier_inquiries_size_check check (length(coalesce(needs, '')) <= 10000 and length(coalesce(preferred_lanes, '')) <= 2000 and cardinality(equipment) <= 10);

alter table public.contact_messages
  add constraint contact_messages_name_check check (length(trim(full_name)) between 1 and 200),
  add constraint contact_messages_email_check check (email is null or email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  add constraint contact_messages_status_check check (status in ('new', 'in_progress', 'resolved', 'archived')),
  add constraint contact_messages_source_check check (source in ('website', 'admin_manual')),
  add constraint contact_messages_size_check check (length(coalesce(message, '')) <= 10000 and length(coalesce(subject, '')) <= 500);

create index if not exists carrier_created_idx on public.carrier_inquiries (created_at desc);
create index if not exists contact_created_idx on public.contact_messages (created_at desc);

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY — submissions
-- Public website: INSERT only (cannot read anything back)
-- Admins: read, add, edit, delete
-- ------------------------------------------------------------
alter table public.carrier_inquiries enable row level security;
alter table public.contact_messages enable row level security;

revoke all on public.carrier_inquiries, public.contact_messages from anon, authenticated;
grant insert (full_name, company_name, phone, email, operation_type, equipment, preferred_lanes, needs, consent)
  on public.carrier_inquiries to anon;
grant insert (full_name, email, phone, subject, message) on public.contact_messages to anon;
grant select, insert, update, delete on public.carrier_inquiries, public.contact_messages to authenticated;

drop policy if exists carrier_submit on public.carrier_inquiries;
create policy carrier_submit on public.carrier_inquiries for insert to anon, authenticated
  with check (status = 'new' and source = 'website' and admin_notes = '' and consent);
drop policy if exists contact_submit on public.contact_messages;
create policy contact_submit on public.contact_messages for insert to anon, authenticated
  with check (status = 'new' and source = 'website' and admin_notes = '');

drop policy if exists carrier_admin_read on public.carrier_inquiries;
drop policy if exists carrier_admin_update on public.carrier_inquiries;
drop policy if exists carrier_admin_all on public.carrier_inquiries;
create policy carrier_admin_all on public.carrier_inquiries for all to authenticated
  using (public.is_siranay_admin()) with check (public.is_siranay_admin());

drop policy if exists contact_admin_read on public.contact_messages;
drop policy if exists contact_admin_update on public.contact_messages;
drop policy if exists contact_admin_all on public.contact_messages;
create policy contact_admin_all on public.contact_messages for all to authenticated
  using (public.is_siranay_admin()) with check (public.is_siranay_admin());

-- ------------------------------------------------------------
-- BLOG POSTS
-- status = 'draft'      → admins only
-- status = 'published'  → public once published_at <= now()
--   (a published row with a future published_at is a scheduled post;
--    RLS and the website hide it until then, so no cron job is needed)
-- ------------------------------------------------------------
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  category text not null default 'Dispatch Tips',
  author text not null default 'Siranay Freight Management',
  image text not null default '',
  image_alt text not null default '',
  og_image text,
  seo_title text,
  seo_description text,
  social_description text,
  primary_keyword text,
  secondary_keywords text[] not null default '{}',
  tags text[] not null default '{}',
  canonical_url text,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blog_posts_published_has_date check (status = 'draft' or published_at is not null)
);

create index if not exists blog_posts_public_idx on public.blog_posts (status, published_at desc);

create or replace function public.blog_posts_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists blog_posts_touch on public.blog_posts;
create trigger blog_posts_touch before update on public.blog_posts
  for each row execute function public.blog_posts_touch_updated_at();

alter table public.blog_posts enable row level security;
revoke all on public.blog_posts from anon, authenticated;
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;

drop policy if exists blog_public_read on public.blog_posts;
create policy blog_public_read on public.blog_posts for select to anon, authenticated
  using (status = 'published' and published_at <= now());

drop policy if exists blog_admin_all on public.blog_posts;
create policy blog_admin_all on public.blog_posts for all to authenticated
  using (public.is_siranay_blog_admin()) with check (public.is_siranay_blog_admin());

-- ------------------------------------------------------------
-- BLOG IMAGE BUCKET (public read, admin upload)
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog-images', 'blog-images', true, 5242880, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/webp', 'image/png', 'image/jpeg'];

drop policy if exists blog_images_admin_read on storage.objects;
create policy blog_images_admin_read on storage.objects for select to authenticated
  using (bucket_id = 'blog-images' and public.is_siranay_blog_admin());

drop policy if exists blog_images_admin_insert on storage.objects;
create policy blog_images_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'blog-images' and public.is_siranay_blog_admin());

drop policy if exists blog_images_admin_update on storage.objects;
create policy blog_images_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'blog-images' and public.is_siranay_blog_admin());

drop policy if exists blog_images_admin_delete on storage.objects;
create policy blog_images_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'blog-images' and public.is_siranay_blog_admin());

-- ------------------------------------------------------------
-- NEXT STEP: create the admin login in Authentication → Users,
-- then run supabase/register-admin.sql
-- ------------------------------------------------------------
