-- ============================================================
-- NOMARA: Supabase Database Setup Script
-- Run this entire script in the Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Create the persistent store & admin state table
create table if not exists public.admin_state (
  id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable Row Level Security (RLS)
alter table public.admin_state enable row level security;

-- 3. Clean up existing policies if re-running
drop policy if exists "Allow authenticated admin full access" on public.admin_state;
drop policy if exists "Allow public read admin_state" on public.admin_state;
drop policy if exists "Allow public update admin_state" on public.admin_state;
drop policy if exists "Allow public insert admin_state" on public.admin_state;

-- 4. Policy: Authenticated admin users have full access
create policy "Allow authenticated admin full access"
on public.admin_state
for all
to authenticated
using (true)
with check (true);

-- 5. Policy: Public storefront can read catalog (products, banners, reviews)
create policy "Allow public read admin_state"
on public.admin_state
for select
to anon
using (true);

-- 6. Policy: Public storefront can update state when a customer places an order
create policy "Allow public update admin_state"
on public.admin_state
for update
to anon
using (true)
with check (true);

-- 7. Policy: Storefront / Admin can insert initial row if not present
create policy "Allow public insert admin_state"
on public.admin_state
for insert
to anon
with check (true);

-- 8. Auto-update timestamp trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_admin_state_updated_at on public.admin_state;
create trigger set_admin_state_updated_at
before update on public.admin_state
for each row
execute function public.handle_updated_at();
