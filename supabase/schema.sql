-- Enable extensions
create extension if not exists "uuid-ossp";

-- Products table
create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text unique not null,
  summary text,
  affiliate_url text,
  image_url text,
  category text,
  headline text,
  price text,
  specs jsonb default '{}'::jsonb,
  source_url text,
  source_kind text default 'rss',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_created_at on public.products (created_at desc);

-- Subscribers table (optional, used for digest)
create table if not exists public.subscribers (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  created_at timestamptz default now()
);

-- Digest log
create table if not exists public.digests (
  id uuid primary key default uuid_generate_v4(),
  sent_at timestamptz default now(),
  subject text,
  product_ids uuid[] default '{}'
);

-- Row Level Security
alter table public.products enable row level security;
alter table public.subscribers enable row level security;
alter table public.digests enable row level security;

-- Policies
create policy if not exists "Allow public read products"
on public.products
for select
using (true);

create policy if not exists "Allow insert subscribers"
on public.subscribers
for insert
with check (true);

create policy if not exists "Allow owner read subscribers"
on public.subscribers
for select
using ( auth.role() = 'service_role' );

create policy if not exists "Allow service read digests"
on public.digests
for select
using ( auth.role() = 'service_role' );

-- Update triggers
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_products_updated on public.products;
create trigger set_products_updated
before update on public.products
for each row execute procedure public.set_updated_at();

