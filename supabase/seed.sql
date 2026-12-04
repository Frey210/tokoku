-- Tokoku Starter Seed Data: Toko Madu (Madu Hutan Nusantara)

insert into public.store_settings (
  id,
  store_name,
  tagline,
  whatsapp_number,
  address,
  business_hours,
  announcement_text,
  announcement_active,
  theme_config,
  hero_config,
  highlights_config,
  checkout_config,
  social_links
) values (
  1,
  'Madu Hutan Nusantara',
  'Murni Langsung dari Panen — Tanpa Campuran, Tanpa Pemanasan',
  '6281234567890',
  'Jl. Melati No. 18, Bogor, Jawa Barat',
  'Senin – Sabtu, 08.00 – 17.00 WIB',
  'Panen terbaru bulan ini siap kirim ke seluruh Indonesia — garansi kemasan aman anti pecah!',
  true,
  '{
    "preset": "honey",
    "primary_color": "#B45309",
    "accent_color": "#D97706",
    "radius_style": "soft"
  }'::jsonb,
  '{
    "show_hero": true,
    "badge": "100% Madu Murni Nusantara",
    "title": "Kebaikan Madu Asli, Terjaga dari Hutan Hingga Meja Anda",
    "subtitle": "Dipanen etis bersama petani lokal dari nektar hutan liar dan perkebunan pilihan. Dikemas higienis dalam botol kaca food-grade, siap kirim dengan garansi pecah ganti baru.",
    "image_url": "",
    "cta_primary_text": "Belanja Madu Sekarang",
    "cta_secondary_text": "Konsultasi via WhatsApp"
  }'::jsonb,
  '{
    "show_highlights": true,
    "items": [
      {
        "icon": "ShieldCheck",
        "title": "Sanad Panen Jelas",
        "description": "Langsung dari kelompok tani hutan binaan dengan tanggal dan lokasi panen tercatat."
      },
      {
        "icon": "Droplets",
        "title": "Raw & Unheated",
        "description": "Tidak melalui proses pemanasan tinggi sehingga enzim alami dan nutrisinya tetap utuh."
      },
      {
        "icon": "PackageCheck",
        "title": "Garansi Kemasan Aman",
        "description": "Setiap botol dilapisi bubble wrap tebal & dus khusus. Pecah di jalan kami ganti baru."
      },
      {
        "icon": "MessageCircle",
        "title": "Pesan Mudah via WA",
        "description": "Tanpa ribet buat akun. Pilih varian, isi alamat, dan langsung terhubung ke admin kami."
      }
    ]
  }'::jsonb,
  '{
    "delivery_options": [
      "Ekspedisi Reguler (JNE / J&T / SiCepat)",
      "Kurir Instan / Ojek Online (Area Kota)",
      "Ambil Langsung di Toko"
    ],
    "wa_greeting": "Halo Admin Madu Hutan Nusantara, saya ingin memesan:",
    "wa_footer": "Mohon konfirmasi ongkos kirim dan nomor rekening pembayarannya ya Kak. Terima kasih!",
    "payment_accounts": [
      {
        "bank": "BCA",
        "account_number": "1234567890",
        "account_name": "Madu Hutan Nusantara"
      },
      {
        "bank": "BRI",
        "account_number": "0987654321001",
        "account_name": "Madu Hutan Nusantara"
      }
    ]
  }'::jsonb,
  '{
    "instagram": "https://instagram.com",
    "tiktok": "",
    "maps_url": ""
  }'::jsonb
)
on conflict (id) do nothing;

-- Categories
with inserted_cats as (
  insert into public.categories (name, slug, sort_order, is_active)
  values
    ('Madu Hutan Liar', 'madu-hutan-liar', 1, true),
    ('Madu Nektar Bunga', 'madu-nektar-bunga', 2, true),
    ('Madu Herbal & Sarang', 'madu-herbal-sarang', 3, true),
    ('Paket Bundling', 'paket-bundling', 4, true)
  on conflict (slug) do update set name = excluded.name
  returning id, slug
)
select * from inserted_cats;

-- Products & Variants
do $$
declare
  c_hutan uuid;
  c_nektar uuid;
  c_sarang uuid;
  c_paket uuid;
  p_id uuid;
begin
  select id into c_hutan from public.categories where slug = 'madu-hutan-liar';
  select id into c_nektar from public.categories where slug = 'madu-nektar-bunga';
  select id into c_sarang from public.categories where slug = 'madu-herbal-sarang';
  select id into c_paket from public.categories where slug = 'paket-bundling';

  -- 1. Madu Hutan Akasia Riau
  if not exists (select 1 from public.products where slug = 'madu-hutan-akasia-riau') then
    insert into public.products (category_id, name, slug, short_description, description, badge_text, attributes, is_featured, is_active)
    values (
      c_hutan,
      'Madu Hutan Akasia Riau',
      'madu-hutan-akasia-riau',
      'Madu nektar akasia carpa berwarna cokelat keemasan dengan rasa manis lembut sedikit asam segar.',
      'Madu Hutan Akasia Riau dipanen dari kawasan hutan akasia di Sumatera. Cocok untuk konsumsi harian seluruh keluarga, campuran minuman hangat, maupun penambah stamina alami.',
      'Best Seller',
      '[{"label":"Jenis Nektar","value":"Akasia Carpa"},{"label":"Asal Panen","value":"Riau, Sumatera"},{"label":"Tekstur & Rasa","value":"Manis lembut dengan hint segar"},{"label":"Penyimpanan","value":"Suhu ruang, tutup rapat"}]'::jsonb,
      true,
      true
    ) returning id into p_id;
    insert into public.product_variants (product_id, name, price, compare_at_price, stock, low_stock_threshold, sort_order) values
      (p_id, 'Botol 250g', 55000, 65000, 24, 5, 1),
      (p_id, 'Botol 500g', 95000, 110000, 18, 5, 2),
      (p_id, 'Jerigen / Kaca 1kg', 175000, 195000, 10, 3, 3);
  end if;

  -- 2. Madu Hutan Sialang Sumatera
  if not exists (select 1 from public.products where slug = 'madu-hutan-sialang-sumatera') then
    insert into public.products (category_id, name, slug, short_description, description, badge_text, attributes, is_featured, is_active)
    values (
      c_hutan,
      'Madu Hutan Sialang Sumatera',
      'madu-hutan-sialang-sumatera',
      'Madu lebah liar Apis dorsata dari pohon sialang raksasa, kaya enzim dan bee pollen alami.',
      'Dipanen oleh pemanjat tradisional dari sarang lebah hutan liar di puncak pohon sialang. Memiliki aroma hutan yang kuat dan kandungan antioksidan tinggi.',
      'Panen Baru',
      '[{"label":"Lebah","value":"Apis dorsata (Lebah Hutan Liar)"},{"label":"Asal Panen","value":"Jambi & Sumatera Selatan"},{"label":"Karakter","value":"Kental sedang, berbusa alami"},{"label":"Sertifikasi","value":"Uji Kadar Air & Murni"}]'::jsonb,
      true,
      true
    ) returning id into p_id;
    insert into public.product_variants (product_id, name, price, compare_at_price, stock, low_stock_threshold, sort_order) values
      (p_id, 'Botol 300g', 75000, null, 15, 5, 1),
      (p_id, 'Botol 650g', 145000, 165000, 9, 4, 2);
  end if;

  -- 3. Madu Nektar Randu Asli
  if not exists (select 1 from public.products where slug = 'madu-nektar-randu-asli') then
    insert into public.products (category_id, name, slug, short_description, description, badge_text, attributes, is_featured, is_active)
    values (
      c_nektar,
      'Madu Nektar Randu Asli',
      'madu-nektar-randu-asli',
      'Rasa manis ringan dan ramah di tenggorokan, favorit anak-anak dan untuk dikonsumsi rutin.',
      'Madu bunga randu (kapuk) khas Jawa Tengah dengan cita rasa manis lembut tanpa getir. Pilihan paling ramah bagi pemula dan anak usia di atas 1 tahun.',
      '',
      '[{"label":"Jenis Nektar","value":"Bunga Kapuk Randu"},{"label":"Asal Panen","value":"Pati, Jawa Tengah"},{"label":"Cocok Untuk","value":"Anak-anak (>1 thn) & Dewasa"}]'::jsonb,
      true,
      true
    ) returning id into p_id;
    insert into public.product_variants (product_id, name, price, compare_at_price, stock, low_stock_threshold, sort_order) values
      (p_id, 'Botol 250g', 48000, null, 30, 5, 1),
      (p_id, 'Botol 500g', 85000, 95000, 20, 5, 2);
  end if;

  -- 4. Madu Kelengkeng Murni
  if not exists (select 1 from public.products where slug = 'madu-kelengkeng-murni') then
    insert into public.products (category_id, name, slug, short_description, description, badge_text, attributes, is_featured, is_active)
    values (
      c_nektar,
      'Madu Kelengkeng Murni',
      'madu-kelengkeng-murni',
      'Aroma wangi buah kelengkeng yang khas, enak diminum langsung maupun jadi pemanis teh.',
      'Dihasilkan dari koloni lebah di kebun bunga kelengkeng saat musim berbunga. Aromanya harum alami dan teksturnya halus.',
      '',
      '[{"label":"Jenis Nektar","value":"Bunga Kelengkeng"},{"label":"Asal Panen","value":"Jawa Timur"},{"label":"Aroma","value":"Harum buah kelengkeng"}]'::jsonb,
      false,
      true
    ) returning id into p_id;
    insert into public.product_variants (product_id, name, price, compare_at_price, stock, low_stock_threshold, sort_order) values
      (p_id, 'Botol 250g', 52000, null, 14, 5, 1),
      (p_id, 'Botol 500g', 92000, null, 12, 5, 2);
  end if;

  -- 5. Madu Sarang (Comb Honey)
  if not exists (select 1 from public.products where slug = 'madu-sarang-comb-honey') then
    insert into public.products (category_id, name, slug, short_description, description, badge_text, attributes, is_featured, is_active)
    values (
      c_sarang,
      'Madu Sarang (Comb Honey)',
      'madu-sarang-comb-honey',
      'Sarang lebah utuh penuh madu murni yang masih tersegel lilin lebah alami.',
      'Dikemas dalam kotak food-grade kedap udara. Bisa langsung dikunyah untuk menikmati madu paling murni bersama kebaikan royal jelly dan propolis di sarangnya.',
      'Stok Terbatas',
      '[{"label":"Bentuk","value":"Sarang Lebah Utuh + Madu"},{"label":"Kemasan","value":"Box Food-Grade Tersegel"},{"label":"Cara Konsumsi","value":"Kunyah langsung, ampas lilin boleh dibuang"}]'::jsonb,
      true,
      true
    ) returning id into p_id;
    insert into public.product_variants (product_id, name, price, compare_at_price, stock, low_stock_threshold, sort_order) values
      (p_id, 'Box 250g', 68000, 78000, 7, 3, 1),
      (p_id, 'Box 500g', 125000, 140000, 4, 3, 2);
  end if;

  -- 6. Paket Imun Keluarga (2x500g)
  if not exists (select 1 from public.products where slug = 'paket-imun-keluarga') then
    insert into public.products (category_id, name, slug, short_description, description, badge_text, attributes, is_featured, is_active)
    values (
      c_paket,
      'Paket Imun Keluarga (2x 500g)',
      'paket-imun-keluarga',
      'Kombinasi hemat 1 botol Madu Hutan Akasia 500g + 1 botol Madu Randu 500g untuk stok sebulan.',
      'Lebih hemat Rp 15.000 dibanding beli satuan. Cocok untuk persediaan keluarga di rumah atau hantaran sehat untuk orang tua.',
      'Hemat 15rb',
      '[{"label":"Isi Paket","value":"1x Akasia 500g + 1x Randu 500g"},{"label":"Total Berat Bersih","value":"1.000 gram (2 botol kaca)"}]'::jsonb,
      false,
      true
    ) returning id into p_id;
    insert into public.product_variants (product_id, name, price, compare_at_price, stock, low_stock_threshold, sort_order) values
      (p_id, 'Paket 2 Botol (1kg)', 165000, 180000, 11, 3, 1);
  end if;
end $$;
