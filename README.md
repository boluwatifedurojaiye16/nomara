# NOMARA – GitHub Pages

This repository is prepared as a static storefront for GitHub Pages with live Supabase authentication and dynamic catalog & order sync.

## Files
- `NOMARA – Adorn Your Essence (1).html` — canonical storefront file
- `index.html` — GitHub Pages entry point that redirects to the canonical storefront
- `admin.html` — private administration dashboard (products, orders, customers, coupons, banners, reviews)
- `admin-login.html` — secure admin login portal with Supabase Auth
- `supabase-config.js` — Supabase client configuration
- `.nojekyll` — prevents GitHub Pages from processing the site with Jekyll

## Publish to GitHub Pages
1. Push this folder to a GitHub repository.
2. In GitHub, open the repository.
3. Go to **Settings** → **Pages**.
4. Set Source to `Deploy from a branch` (or use GitHub Actions with `.github/workflows/pages.yml`).
5. Choose the `main` branch and the `/ (root)` folder.
6. Save.

## Supabase Setup
The storefront and admin dashboard are wired to use Supabase Auth and database sync.

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Go to **Project Settings** → **API** and copy:
   - Project URL
   - **`anon` `public`** key (not the secret key)
3. Open `supabase-config.js` and set:
   - `url: 'https://YOUR_PROJECT_ID.supabase.co'`
   - `anonKey: 'YOUR_SUPABASE_ANON_KEY'`
4. Create your Admin user in Supabase:
   - In Supabase Dashboard → **Authentication** → **Users** → **Add user**
   - Email: `admin@nomara.ng` (matching `adminEmails` in `supabase-config.js`)
   - Set a password and enable Auto Confirm.

### Cloud Data Persistence Table
To sync products, orders, and catalog data between the storefront and `admin.html` across all browsers, run this script in the Supabase **SQL Editor**:

```sql
-- 1. Create table for persistent store & admin state
create table if not exists public.admin_state (
  id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable Row Level Security (RLS)
alter table public.admin_state enable row level security;

-- 3. Policy: Authenticated admin users full access
create policy "Allow authenticated admin full access"
on public.admin_state
for all
to authenticated
using (true)
with check (true);

-- 4. Policy: Public storefront can read catalog (products, banners, reviews)
create policy "Allow public read admin_state"
on public.admin_state
for select
to anon
using (true);

-- 5. Policy: Public storefront can update state when customer places an order
create policy "Allow public update admin_state"
on public.admin_state
for update
to anon
using (true)
with check (true);

-- 6. Policy: Public storefront can insert initial row if not present
create policy "Allow public insert admin_state"
on public.admin_state
for insert
to anon
with check (true);
```

## Custom Domain
Add a `CNAME` file with your domain name after purchase, for example:

`nomara.com`

Then set the custom domain in GitHub Pages settings and configure your DNS provider.
