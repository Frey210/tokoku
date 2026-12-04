-- Tokoku Storage Bucket & Policies (003)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'store-assets',
  'store-assets',
  true,
  2097152, -- 2 MB
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read store-assets" on storage.objects;
create policy "Public read store-assets"
  on storage.objects for select
  to public
  using (bucket_id = 'store-assets');

drop policy if exists "Admin upload store-assets" on storage.objects;
create policy "Admin upload store-assets"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'store-assets' and (select public.is_admin()));

drop policy if exists "Admin update store-assets" on storage.objects;
create policy "Admin update store-assets"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'store-assets' and (select public.is_admin()))
  with check (bucket_id = 'store-assets' and (select public.is_admin()));

drop policy if exists "Admin delete store-assets" on storage.objects;
create policy "Admin delete store-assets"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'store-assets' and (select public.is_admin()));
