-- ============================================================
-- Oday Lubbad portfolio: database setup for Supabase
-- Run once: Supabase dashboard > SQL Editor > New query > paste > Run.
-- It is safe to run again.
-- ============================================================

-- 1) Tables -------------------------------------------------
create table if not exists public.site_content (
  id int primary key default 1 check (id = 1),      -- one row only
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 200),
  message text not null check (char_length(message) between 1 and 4000),
  is_read boolean not null default false
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type text not null check (type in ('view','section','click')),
  label text check (char_length(label) <= 60),
  path text check (char_length(path) <= 120),
  referrer text check (char_length(referrer) <= 80),
  lang text check (char_length(lang) <= 8),
  device text check (device in ('mobile','tablet','desktop')),
  tz text check (char_length(tz) <= 60),
  screen text check (char_length(screen) <= 20),
  sid text check (char_length(sid) <= 40)
);
create index if not exists events_created_idx on public.events (created_at desc);
create index if not exists messages_created_idx on public.messages (created_at desc);

-- 2) Who is the admin? ---------------------------------------
-- Only this email (verified by Supabase login) can read messages/statistics and edit the site.
-- To change it later, edit the email below and run this block again.
create or replace function public.is_admin() returns boolean
language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('odaytareqlobad@gmail.com')
$$;

-- 3) Row Level Security --------------------------------------
alter table public.site_content enable row level security;
alter table public.messages     enable row level security;
alter table public.events       enable row level security;

-- site_content: everyone reads, only the admin writes
drop policy if exists "content read"   on public.site_content;
drop policy if exists "content insert" on public.site_content;
drop policy if exists "content update" on public.site_content;
create policy "content read"   on public.site_content for select to anon, authenticated using (true);
create policy "content insert" on public.site_content for insert to authenticated with check (public.is_admin());
create policy "content update" on public.site_content for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- messages: anyone can send one (size-limited), only the admin can read / update / delete
drop policy if exists "messages insert" on public.messages;
drop policy if exists "messages read"   on public.messages;
drop policy if exists "messages update" on public.messages;
drop policy if exists "messages delete" on public.messages;
create policy "messages insert" on public.messages for insert to anon, authenticated with check (is_read = false);
create policy "messages read"   on public.messages for select to authenticated using (public.is_admin());
create policy "messages update" on public.messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "messages delete" on public.messages for delete to authenticated using (public.is_admin());

-- events: anyone can record a visit event, only the admin can read or delete them
drop policy if exists "events insert" on public.events;
drop policy if exists "events read"   on public.events;
drop policy if exists "events delete" on public.events;
create policy "events insert" on public.events for insert to anon, authenticated with check (true);
create policy "events read"   on public.events for select to authenticated using (public.is_admin());
create policy "events delete" on public.events for delete to authenticated using (public.is_admin());

-- 4) Table permissions (RLS above still decides which rows) --
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
grant insert on public.events to anon, authenticated;
grant select, delete on public.events to authenticated;

-- 5) Photo storage -------------------------------------------
insert into storage.buckets (id, name, public) values ('site', 'site', true)
on conflict (id) do nothing;

drop policy if exists "site files read"   on storage.objects;
drop policy if exists "site files insert" on storage.objects;
drop policy if exists "site files update" on storage.objects;
drop policy if exists "site files delete" on storage.objects;
create policy "site files read"   on storage.objects for select using (bucket_id = 'site');
create policy "site files insert" on storage.objects for insert to authenticated with check (bucket_id = 'site' and public.is_admin());
create policy "site files update" on storage.objects for update to authenticated using (bucket_id = 'site' and public.is_admin());
create policy "site files delete" on storage.objects for delete to authenticated using (bucket_id = 'site' and public.is_admin());
