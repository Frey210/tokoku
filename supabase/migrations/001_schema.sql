-- Tokoku Schema Migration (001)
create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. store_settings (singleton id = 1)
create table if not exists public.store_settings (
  id smallint primary key default 1 check (id = 1),
  store_name text not null default 'Tokoku',
  tagline text not null default '',
  logo_url text not null default '',
  favicon_url text not null default '',
  whatsapp_number text not null default '6281234567890',
  address text not null default '',
  business_hours text not null default '',
  announcement_text text not null default '',
  announcement_active boolean not null default false,
  theme_config jsonb not null default '{
    "preset": "honey",
    "primary_color": "#B45309",
    "accent_color": "#D97706",
    "radius_style": "soft"
  }'::jsonb,
  hero_config jsonb not null default '{
    "show_hero": true,
    "badge": "100% Murni Nusantara",
    "title": "Madu Asli Langsung dari Panen Petani",
    "subtitle": "Dipanen alami tanpa pemanasan dan tanpa campuran gula.",
    "image_url": "",
    "cta_primary_text": "Belanja Sekarang",
    "cta_secondary_text": "Tanya Admin via WA"
  }'::jsonb,
  highlights_config jsonb not null default '{
    "show_highlights": true,
    "items": []
  }'::jsonb,
  checkout_config jsonb not null default '{
    "delivery_options": ["Ekspedisi Reguler (JNE / J&T / SiCepat)", "Kurir Instan / Ojek Online", "Ambil Langsung di Toko"],
    "wa_greeting": "Halo Kak, saya mau pesan dari toko:",
    "wa_footer": "Mohon info total ongkos kirim dan rekening pembayaran ya Kak. Terima kasih!",
    "payment_accounts": []
  }'::jsonb,
  social_links jsonb not null default '{
    "instagram": "",
    "tiktok": "",
    "maps_url": ""
  }'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
before update on public.store_settings
for each row execute function public.set_updated_at();

-- 2. categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  short_description text not null default '',
  description text not null default '',
  badge_text text not null default '',
  images jsonb not null default '[]'::jsonb,
  attributes jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_active_featured on public.products(is_active, is_featured);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- 4. product_variants
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  price integer not null check (price >= 0),
  compare_at_price integer check (compare_at_price is null or compare_at_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create index if not exists idx_variants_product on public.product_variants(product_id);

-- 5. orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  delivery_method text not null,
  notes text not null default '',
  status text not null default 'pending' check (status in ('pending', 'processing', 'shipped', 'completed', 'cancelled')),
  courier_name text not null default '',
  tracking_number text not null default '',
  total_amount integer not null check (total_amount >= 0),
  status_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_status_created on public.orders(status, created_at desc);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

-- 6. order_items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name_snapshot text not null,
  variant_name_snapshot text not null,
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  subtotal integer not null check (subtotal >= 0)
);

create index if not exists idx_order_items_order on public.order_items(order_id);

-- 7. admin_users
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);
