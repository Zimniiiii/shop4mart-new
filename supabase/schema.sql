-- Starter schema. Review and adapt before applying to a real Supabase project.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  description text,
  category text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  quality_grade text not null,
  size text not null,
  price numeric(10,2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  unique(product_id, quality_grade, size)
);
