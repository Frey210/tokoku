-- API privileges are explicit; existing RLS policies still control row access.
grant select on public.store_settings, public.categories, public.products,
  public.product_variants to anon;

grant select, insert, update, delete on public.store_settings, public.categories,
  public.products, public.product_variants to authenticated;

grant select, update on public.orders to authenticated;
grant select on public.order_items, public.admin_users to authenticated;
