-- Tokoku RPC Functions & RLS Policies (002)

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

-- Atomic order creation: validates active product/variant, checks & decrements stock with FOR UPDATE, computes totals server-side
create or replace function public.create_order_atomic(
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_delivery_method text,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_order_code text;
  v_total integer := 0;
  v_item record;
  v_variant record;
  v_subtotal integer;
  v_clean_phone text;
  v_attempt integer := 0;
  v_result_items jsonb := '[]'::jsonb;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang belanja tidak boleh kosong.';
  end if;

  if length(trim(coalesce(p_customer_name, ''))) < 2 then
    raise exception 'Nama penerima wajib diisi.';
  end if;

  v_clean_phone := regexp_replace(coalesce(p_customer_phone, ''), '[^0-9]', '', 'g');
  if left(v_clean_phone, 1) = '0' then
    v_clean_phone := '62' || substring(v_clean_phone from 2);
  end if;
  if length(v_clean_phone) < 9 then
    raise exception 'Nomor WhatsApp tidak valid.';
  end if;

  if length(trim(coalesce(p_customer_address, ''))) < 5 then
    raise exception 'Alamat lengkap wajib diisi.';
  end if;

  -- Generate unique human-friendly order code
  loop
    v_attempt := v_attempt + 1;
    v_order_code := 'TKK-' || to_char(timezone('Asia/Jakarta', now()), 'YYMMDD') || '-' ||
      upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 4));
    exit when not exists (select 1 from public.orders where order_code = v_order_code);
    if v_attempt > 10 then
      raise exception 'Gagal membuat kode pesanan unik. Silakan coba lagi.';
    end if;
  end loop;

  insert into public.orders (
    order_code,
    customer_name,
    customer_phone,
    customer_address,
    delivery_method,
    notes,
    status,
    total_amount,
    status_history
  ) values (
    v_order_code,
    trim(p_customer_name),
    v_clean_phone,
    trim(p_customer_address),
    coalesce(nullif(trim(p_delivery_method), ''), 'Ekspedisi Reguler'),
    coalesce(trim(p_notes), ''),
    'pending',
    0,
    jsonb_build_array(
      jsonb_build_object(
        'status', 'pending',
        'timestamp', now(),
        'note', 'Pesanan dibuat oleh pembeli dan menunggu konfirmasi WhatsApp.'
      )
    )
  )
  returning id into v_order_id;

  -- Lock variants in deterministic order to avoid deadlocks
  for v_item in
    select
      (x.variant_id)::uuid as variant_id,
      sum(x.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as x(variant_id uuid, quantity integer)
    group by x.variant_id
    order by x.variant_id
  loop
    if v_item.quantity is null or v_item.quantity <= 0 then
      raise exception 'Jumlah barang harus lebih dari 0.';
    end if;

    select
      pv.id,
      pv.product_id,
      pv.name as variant_name,
      pv.price,
      pv.stock,
      pv.is_active as variant_active,
      p.name as product_name,
      p.is_active as product_active
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = v_item.variant_id
    for update of pv;

    if not found or not v_variant.variant_active or not v_variant.product_active then
      raise exception 'Produk atau varian yang dipilih sudah tidak tersedia.';
    end if;

    if v_variant.stock < v_item.quantity then
      raise exception 'Stok "% (%)" hanya tersisa %.', v_variant.product_name, v_variant.variant_name, v_variant.stock;
    end if;

    update public.product_variants
    set stock = stock - v_item.quantity
    where id = v_variant.id;

    v_subtotal := v_variant.price * v_item.quantity;
    v_total := v_total + v_subtotal;

    insert into public.order_items (
      order_id,
      product_id,
      variant_id,
      product_name_snapshot,
      variant_name_snapshot,
      unit_price,
      quantity,
      subtotal
    ) values (
      v_order_id,
      v_variant.product_id,
      v_variant.id,
      v_variant.product_name,
      v_variant.variant_name,
      v_variant.price,
      v_item.quantity,
      v_subtotal
    );

    v_result_items := v_result_items || jsonb_build_array(
      jsonb_build_object(
        'product_name', v_variant.product_name,
        'variant_name', v_variant.variant_name,
        'unit_price', v_variant.price,
        'quantity', v_item.quantity,
        'subtotal', v_subtotal
      )
    );
  end loop;

  update public.orders
  set total_amount = v_total
  where id = v_order_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_code', v_order_code,
    'total_amount', v_total,
    'customer_phone', v_clean_phone,
    'items', v_result_items
  );
end;
$$;

grant execute on function public.create_order_atomic(text, text, text, text, text, jsonb) to anon, authenticated;

-- Admin-only atomic order cancellation + stock restoration
create or replace function public.cancel_order_and_restore_stock(
  p_order_id uuid,
  p_reason text default 'Dibatalkan oleh admin'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_oi record;
  v_new_history jsonb;
begin
  if not public.is_admin() then
    raise exception 'Akses ditolak: hanya admin yang dapat membatalkan pesanan.';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;

  if v_order.status = 'cancelled' then
    raise exception 'Pesanan ini sudah berstatus dibatalkan.';
  end if;

  if v_order.status = 'completed' then
    raise exception 'Pesanan yang sudah selesai tidak dapat dibatalkan.';
  end if;

  for v_oi in
    select variant_id, quantity
    from public.order_items
    where order_id = p_order_id and variant_id is not null
  loop
    update public.product_variants
    set stock = stock + v_oi.quantity
    where id = v_oi.variant_id;
  end loop;

  v_new_history := coalesce(v_order.status_history, '[]'::jsonb) || jsonb_build_array(
    jsonb_build_object(
      'status', 'cancelled',
      'timestamp', now(),
      'note', coalesce(nullif(trim(p_reason), ''), 'Dibatalkan oleh admin (stok dikembalikan)')
    )
  );

  update public.orders
  set
    status = 'cancelled',
    status_history = v_new_history
  where id = p_order_id;

  return jsonb_build_object(
    'order_id', p_order_id,
    'status', 'cancelled'
  );
end;
$$;

grant execute on function public.cancel_order_and_restore_stock(uuid, text) to authenticated;

-- Public privacy-safe order tracking RPC (requires exact order code + last 4 digits of phone)
create or replace function public.get_order_tracking(
  p_order_code text,
  p_phone_last4 text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_items jsonb;
  v_clean_last4 text;
  v_masked_name text;
begin
  v_clean_last4 := regexp_replace(coalesce(p_phone_last4, ''), '[^0-9]', '', 'g');
  if length(v_clean_last4) <> 4 or length(trim(coalesce(p_order_code, ''))) < 4 then
    return null;
  end if;

  select * into v_order
  from public.orders o
  where upper(o.order_code) = upper(trim(p_order_code))
    and right(regexp_replace(o.customer_phone, '[^0-9]', '', 'g'), 4) = v_clean_last4
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'product_name', oi.product_name_snapshot,
      'variant_name', oi.variant_name_snapshot,
      'unit_price', oi.unit_price,
      'quantity', oi.quantity,
      'subtotal', oi.subtotal
    )
  ), '[]'::jsonb)
  into v_items
  from public.order_items oi
  where oi.order_id = v_order.id;

  if length(v_order.customer_name) <= 3 then
    v_masked_name := left(v_order.customer_name, 1) || '***';
  else
    v_masked_name := left(v_order.customer_name, 3) || '***';
  end if;

  return jsonb_build_object(
    'order_code', v_order.order_code,
    'customer_name_masked', v_masked_name,
    'delivery_method', v_order.delivery_method,
    'status', v_order.status,
    'courier_name', v_order.courier_name,
    'tracking_number', v_order.tracking_number,
    'total_amount', v_order.total_amount,
    'status_history', v_order.status_history,
    'created_at', v_order.created_at,
    'updated_at', v_order.updated_at,
    'items', v_items
  );
end;
$$;

grant execute on function public.get_order_tracking(text, text) to anon, authenticated;

-- Enable Row Level Security on all tables
alter table public.store_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.admin_users enable row level security;

-- store_settings policies
drop policy if exists "Public can read store_settings" on public.store_settings;
create policy "Public can read store_settings"
  on public.store_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin full access store_settings" on public.store_settings;
create policy "Admin full access store_settings"
  on public.store_settings for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- categories policies
drop policy if exists "Public read active categories" on public.categories;
create policy "Public read active categories"
  on public.categories for select
  to anon, authenticated
  using (is_active = true or (select public.is_admin()));

drop policy if exists "Admin write categories" on public.categories;
create policy "Admin write categories"
  on public.categories for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- products policies
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products"
  on public.products for select
  to anon, authenticated
  using (is_active = true or (select public.is_admin()));

drop policy if exists "Admin write products" on public.products;
create policy "Admin write products"
  on public.products for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- product_variants policies
drop policy if exists "Public read active variants" on public.product_variants;
create policy "Public read active variants"
  on public.product_variants for select
  to anon, authenticated
  using (is_active = true or (select public.is_admin()));

drop policy if exists "Admin write variants" on public.product_variants;
create policy "Admin write variants"
  on public.product_variants for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- orders policies (anon denied directly; must use RPC)
drop policy if exists "Admin full access orders" on public.orders;
create policy "Admin full access orders"
  on public.orders for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- order_items policies (anon denied directly; must use RPC)
drop policy if exists "Admin full access order_items" on public.order_items;
create policy "Admin full access order_items"
  on public.order_items for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- admin_users policies
drop policy if exists "Admin read own membership" on public.admin_users;
create policy "Admin read own membership"
  on public.admin_users for select
  to authenticated
  using (user_id = (select auth.uid()));
