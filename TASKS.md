# Pembagian Task Multi-Agent: Tokoku

**Dokumen Acuan Utama:** [`PRD.md`](./PRD.md)  
**Tujuan:** Memecah seluruh implementasi di `PRD.md` menjadi task paralel dengan kepemilikan file (*file ownership*) yang terpisah tegas agar beberapa AI agent dapat bekerja bersamaan tanpa bentrok kode atau perbedaan kontrak data.

---

## Aturan Wajib untuk Semua AI Agent

1. **Baca `PRD.md` terlebih dahulu** sebelum menulis kode. Semua nama tabel, kolom, RPC, rute, dan batasan free tier mengacu pada `PRD.md`.
2. **Patuhi File Ownership:** Jangan memodifikasi file milik agent lain. Jika butuh kontrak/helper baru yang berada di luar daftar file Anda, catat di laporan akhir agar ditangani di Wave 2.
3. **Jangan Ubah Kontrak Bersama di Wave 1:** File di `src/types/*`, `src/lib/supabase/*`, `src/lib/queries/*`, dan signature ekspor dari stub Wave 0 bersifat *frozen* selama Wave 1.
4. **Cek Dokumentasi Terbaru:** Jika ragu API Next.js (`proxy.ts`/`middleware.ts`, `revalidatePath`, `updateTag`), `@supabase/ssr` (`getClaims`/`getUser`), atau Tailwind v4, cek terlebih dahulu menggunakan `ctx7 docs`.
5. **Bahasa UI:** Seluruh teks antarmuka pengguna (Storefront & Admin) wajib memakai **Bahasa Indonesia** yang ramah pengguna non-programmer (lihat `PRD.md` Section 5.C).

---

## Peta Alur Kerja (Execution Waves)

```text
[Wave 0: 1 Lead Agent] — Fondasi, SQL Migrations, Seed Toko Madu, Kontrak Tipe & Stub
         |
         v (Setelah Wave 0 selesai & terverifikasi)
+--------+---------+---------+---------+---------+
|        |         |         |         |         |
v        v         v         v         v         |
[Agent 1] [Agent 2] [Agent 3] [Agent 4] [Agent 5]  <-- Jalan PARALEL (0 overlap file)
Theme &   Katalog & Cart, WA  Admin     Admin
Beranda   Detail    Checkout  Auth &    Produk &
                    & Lacak   Pesanan   Store Builder
|        |         |         |         |         |
+--------+---------+---------+---------+---------+
         |
         v (Setelah seluruh Wave 1 selesai)
[Wave 2: 1 QA / Integrator Agent] — Typecheck, Build, E2E Check & Deploy Prep
```

---

## Wave 0 — Lead Agent (Fondasi & Kontrak Bersama)

> **Status Prasyarat:** Harus selesai 100% sebelum Wave 1 dimulai.

### Task 0.1 — Bootstrap Proyek & Konfigurasi Free Tier
- **File Target:** `package.json`, `tsconfig.json`, `next.config.ts`, `.env.example`, `.gitignore`
- **Instruksi:**
  - Inisialisasi proyek Next.js (App Router, TypeScript, Tailwind CSS v4, ESLint, `src/` directory).
  - Install dependencies inti saja: `@supabase/supabase-js`, `@supabase/ssr`, `lucide-react`, `zod`.
  - Pada `next.config.ts`, wajib set `images: { unoptimized: true }` (lihat `PRD.md` Section 4).
  - Buat `.env.example` berisi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (atau `NEXT_PUBLIC_SUPABASE_ANON_KEY`), `NEXT_PUBLIC_SITE_URL`.

### Task 0.2 — Skema Database, RPC, RLS, Storage & Seed Toko Madu
- **File Target:**
  - `supabase/migrations/001_schema.sql`
  - `supabase/migrations/002_rpc_and_rls.sql`
  - `supabase/migrations/003_storage.sql`
  - `supabase/seed.sql`
- **Instruksi (mengacu `PRD.md` Section 7 & 9.B):**
  - Buat 7 tabel (`store_settings`, `categories`, `products`, `product_variants`, `orders`, `order_items`, `admin_users`) lengkap dengan constraint `CHECK`, `FOREIGN KEY`, dan index untuk slug/order_code/status.
  - Buat fungsi `SECURITY DEFINER`:
    - `public.is_admin()`
    - `public.create_order_atomic(p_customer_name text, p_customer_phone text, p_customer_address text, p_delivery_method text, p_notes text, p_items jsonb)` -> returns `jsonb` (`order_code`, `total_amount`, `items`). Wajib pakai `FOR UPDATE` pada `product_variants` dan hitung harga dari DB.
    - `public.cancel_order_and_restore_stock(p_order_id uuid, p_reason text)` -> cek `is_admin()`, update status ke `'cancelled'`, kembalikan stok ke `product_variants`.
    - `public.get_order_tracking(p_order_code text, p_phone_last4 text)` -> returns data ringkas non-sensitif (masking nama, tanpa alamat jalan & nomor HP utuh).
  - Pasang kebijakan RLS sesuai tabel matriks `PRD.md` Section 7.3 (gunakan `(select auth.uid())` dan `(select public.is_admin())` agar ter-cache per statement).
  - Buat bucket `store-assets` (`public = true`, max 2MB, MIME `image/webp, image/jpeg, image/png`) + RLS policy `storage.objects` (public read, admin write/delete).
  - Buat `supabase/seed.sql` berisi pengaturan awal *Madu Hutan Nusantara*, 4 kategori, dan 6 produk madu beserta variannya (`PRD.md` Section 9.B).

### Task 0.3 — Kontrak Tipe, Supabase Clients, Shared Queries & Stubs
- **File Target:**
  - `src/types/database.ts` — tipe TypeScript untuk semua tabel, JSONB configs (`ThemeConfig`, `HeroConfig`, `HighlightsConfig`, `CheckoutConfig`, `SocialLinks`), dan return RPC.
  - `src/types/cart.ts` — tipe `CartItem` (`productId`, `variantId`, `productName`, `variantName`, `slug`, `imageUrl`, `price`, `maxStock`, `quantity`) & `CartContextValue`.
  - `src/lib/supabase/client.ts` & `src/lib/supabase/server.ts` — menggunakan `@supabase/ssr` (`createBrowserClient` & `createServerClient` dengan `getAll`/`setAll`).
  - `src/lib/utils.ts` — helper `formatRupiah(n)`, `normalizePhoneTo62(phone)`, `slugify(text)`, `cn(...)`.
  - `src/lib/queries/store-settings.ts` — `getStoreSettings()` di-cache dengan tag `'store-settings'` dan fallback aman jika DB belum terisi.
  - `src/lib/queries/products.ts` — `getActiveCategories()`, `getFeaturedProducts(limit)`, `getCatalogProducts(params)`, `getProductBySlug(slug)` dengan cache tags `'products'` & `'categories'`.
  - `src/app/api/health/route.ts` — `GET` endpoint melakukan query ringan ke `store_settings` untuk keep-alive Supabase Free.
  - **Typed Stubs untuk Isolasi Wave 1** *(export signature harus final, implementasi diisi di Wave 1)*:
    - `src/context/CartContext.tsx` (stub `CartProvider` & `useCart` -> diambil alih **Agent 3**)
    - `src/components/storefront/CartButton.tsx` (stub komponen -> diambil alih **Agent 3**)
    - `src/components/storefront/CartDrawer.tsx` (stub komponen -> diambil alih **Agent 3**)
    - `src/components/storefront/ProductCard.tsx` (stub komponen menerima `{ product }` -> diambil alih **Agent 2**)
    - `src/lib/admin-auth.ts` (stub `requireAdmin()` & `getAdminSession()` -> diambil alih **Agent 4**)

---

## Wave 1 — 5 Agent Paralel

> **Syarat Mulai:** Wave 0 selesai. Kelima agent di bawah berjalan **bersamaan**.

---

### Agent 1 — Theme Engine, Storefront Layout & Beranda (`Storefront-Theme-Home`)
- **Referensi PRD:** Section 5.A (poin 1 & 2) dan Section 9.A.
- **File Ownership Eksklusif:**
  - `src/app/globals.css`
  - `src/app/layout.tsx`
  - `src/app/(storefront)/layout.tsx`
  - `src/components/storefront/AnnouncementBar.tsx`
  - `src/components/storefront/Navbar.tsx`
  - `src/components/storefront/Footer.tsx`
  - `src/components/storefront/HeroSection.tsx`
  - `src/components/storefront/HighlightsSection.tsx`
  - `src/components/storefront/FeaturedProducts.tsx`
  - `src/app/(storefront)/page.tsx`
- **Detail Tugas:**
  1. Konfigurasi `globals.css` dengan Tailwind v4 (`@theme inline`) yang memetakan CSS variables tema (`--brand-primary`, `--brand-accent`, `--brand-surface`, `--radius-card`) dengan nilai fallback *Warm Honey Amber*.
  2. Di `src/app/(storefront)/layout.tsx`, panggil `getStoreSettings()`, suntikkan CSS variables ke wrapper/root style sesuai `theme_config` (`preset`, `primary_color`, `accent_color`, `radius_style`), bungkus halaman dengan `CartProvider`, dan tampilkan `AnnouncementBar`, `Navbar`, `<main>`, `Footer`, serta `CartDrawer`.
  3. `Navbar.tsx`: Logo + Nama Toko dinamis, menu (*Beranda*, *Katalog*, *Lacak Pesanan*), menu mobile responsif, dan render `<CartButton />`.
  4. `HeroSection.tsx`: Tampilkan badge, judul, subjudul, gambar hero, tombol CTA utama (ke `/produk`) & CTA sekunder (buka WA toko), hormati toggle `show_hero`.
  5. `HighlightsSection.tsx`: Render 3–4 kartu keunggulan toko dari `highlights_config`, hormati toggle `show_highlights`.
  6. `FeaturedProducts.tsx` & `(storefront)/page.tsx`: Ambil produk unggulan via `getFeaturedProducts()` dan render memakai `<ProductCard />` (tambahkan link *"Lihat Semua Produk"* ke `/produk`).
  7. `Footer.tsx`: Tampilkan deskripsi toko, alamat, jam buka, link media sosial, dan link cepat termasuk `/lacak`.
- **Kriteria Selesai:** Beranda responsif mobile (375px) & desktop, CSS variables tema aktif dinamis dari `store_settings`, `npx tsc --noEmit` lulus.

---

### Agent 2 — Katalog Produk, Search/Filter/Sort & Detail Produk (`Catalog-Product-Detail`)
- **Referensi PRD:** Section 5.A (poin 3).
- **File Ownership Eksklusif:**
  - `src/components/storefront/ProductCard.tsx` *(menggantikan stub Wave 0)*
  - `src/components/storefront/ProductFilters.tsx`
  - `src/components/storefront/ProductGallery.tsx`
  - `src/components/storefront/VariantSelector.tsx`
  - `src/app/(storefront)/produk/page.tsx`
  - `src/app/(storefront)/produk/[slug]/page.tsx`
- **Detail Tugas:**
  1. `ProductCard.tsx`: Tampilkan thumbnail (`images[0]` + fallback placeholder rapi), `badge_text`, badge status stok (*Habis* / *Stok Menipis*), nama produk, harga/rentang harga (plus harga coret jika ada `compare_at_price`), link ke `/produk/[slug]`, dan tombol cepat: jika hanya 1 varian & stok > 0 langsung panggil `useCart().addItem(...)`, jika multi-varian arahkan ke detail produk (*"Pilih Varian"*).
  2. `ProductFilters.tsx` + `/produk/page.tsx`:
     - Sinkronkan semua filter dengan URL `searchParams`: `q` (search), `kategori` (slug), `min` & `max` (harga), `stok=ready` (hanya stok > 0), `sort` (`featured` | `newest` | `price_asc` | `price_desc`).
     - UI ramah HP (filter bisa dalam drawer/collapsible di mobile) + tombol *Reset Filter* & empty state ramah jika pencarian tidak ketemu.
  3. `ProductGallery.tsx`: Gambar utama + thumbnail klik untuk mengganti preview.
  4. `VariantSelector.tsx` + `/produk/[slug]/page.tsx`:
     - Pilih varian (`250g`, `500g`, `1kg`, dst.) yang langsung mengubah tampilan harga, harga coret, dan indikator sisa stok real-time.
     - Tombol **"+ Keranjang"** (dengan input qty validasi maks stok) dan **"Beli Sekarang"** (tambah ke keranjang lalu `router.push('/checkout')`).
     - Render deskripsi lengkap + tabel spesifikasi fleksibel dari `product.attributes` (jika ada).
     - Generate metadata SEO (`generateMetadata`) per produk.
- **Kriteria Selesai:** Search, filter, dan sort bekerja via URL params, pilihan varian mengubah harga/stok dan berhasil masuk ke `useCart()`, `npx tsc --noEmit` lulus.

---

### Agent 3 — Cart Engine, Checkout WhatsApp & Lacak Pesanan (`Cart-Checkout-Tracking`)
- **Referensi PRD:** Section 5.A (poin 4 & 5), Section 5.B, dan Section 6.
- **File Ownership Eksklusif:**
  - `src/context/CartContext.tsx` *(menggantikan stub Wave 0)*
  - `src/components/storefront/CartButton.tsx` *(menggantikan stub Wave 0)*
  - `src/components/storefront/CartDrawer.tsx` *(menggantikan stub Wave 0)*
  - `src/lib/whatsapp.ts`
  - `src/components/storefront/CheckoutForm.tsx`
  - `src/app/(storefront)/checkout/page.tsx`
  - `src/app/(storefront)/checkout/actions.ts`
  - `src/components/storefront/OrderStatusStepper.tsx`
  - `src/app/(storefront)/lacak/page.tsx`
  - `src/app/(storefront)/lacak/actions.ts`
- **Detail Tugas:**
  1. `CartContext.tsx`: Implementasikan state keranjang dengan persistensi `localStorage` (aman terhadap hydration mismatch Next.js), validasi `quantity <= maxStock`, `addItem`, `removeItem`, `updateQuantity`, `clearCart`, `totalItems`, `subtotal`, `isOpen`, `openCart`, `closeCart`.
  2. `CartButton.tsx` & `CartDrawer.tsx`: Tombol ikon keranjang dengan badge jumlah item + drawer geser berisi daftar item, kontrol `-`/`+`, hapus item, subtotal, dan tombol *"Lanjut ke Checkout"*.
  3. `src/lib/whatsapp.ts`: Builder URL `https://wa.me/{phone}?text={encoded}` berisi `wa_greeting`, kode pesanan, rincian item/varian/qty/harga, total tagihan, data pembeli, `wa_footer`, dan link `/lacak?kode={order_code}`.
  4. `checkout/actions.ts` & `checkout/page.tsx`:
     - Validasi input pembeli pakai Zod (nama, no. WA normalisasi `628...`, alamat lengkap, metode layanan dari `store_settings.checkout_config.delivery_options`, catatan).
     - Panggil Supabase RPC `create_order_atomic` (kirim `{ variant_id, quantity }` — JANGAN kirim harga dari client).
     - Jika stok kurang, kembalikan pesan error spesifik.
     - Jika sukses: revalidate cache produk (`revalidatePath('/produk')`, `revalidateTag('products', 'max')`), susun `waUrl`, kosongkan cart, auto-open `waUrl` di tab baru, **sekaligus** tampilkan layar Konfirmasi Pesanan (Kode Order + tombol Salin Kode + tombol besar *"Buka WhatsApp Sekarang"* + tombol *"Lacak Pesanan"*).
  5. `lacak/actions.ts`, `OrderStatusStepper.tsx` & `lacak/page.tsx`:
     - Baca query `?kode=` jika ada untuk pre-fill Kode Pesanan.
     - Minta input `Kode Pesanan` + `4 Digit Terakhir No. WA`, panggil RPC `get_order_tracking`.
     - Render stepper 4 tahap (`Menunggu Konfirmasi` -> `Diproses / Dikemas` -> `Dikirim` -> `Selesai`, atau badge `Dibatalkan`), nama kurir + nomor resi dengan tombol salin, daftar item, dan tombol *"Tanya Admin via WhatsApp"*.
- **Kriteria Selesai:** Cart persist saat reload, checkout membuat order di DB & membuka WA + fallback UI, lacak order terhubung ke RPC aman, `npx tsc --noEmit` lulus.

---

### Agent 4 — Admin Auth Guard, Dashboard Overview & Manajemen Pesanan (`Admin-Auth-Orders`)
- **Referensi PRD:** Section 3, Section 5.C (poin 1, 2, 3), dan Section 7.3.
- **File Ownership Eksklusif:**
  - `src/proxy.ts` *(atau `src/middleware.ts` — cek versi Next.js di `package.json` hasil Wave 0! Next.js 16 gunakan `proxy.ts`, Next.js 15 gunakan `middleware.ts`)*
  - `src/lib/admin-auth.ts` *(menggantikan stub Wave 0)*
  - `src/app/admin/login/page.tsx`
  - `src/app/admin/login/actions.ts`
  - `src/app/admin/(dashboard)/layout.tsx`
  - `src/components/admin/AdminSidebar.tsx`
  - `src/app/admin/(dashboard)/page.tsx`
  - `src/app/admin/(dashboard)/pesanan/page.tsx`
  - `src/app/admin/(dashboard)/pesanan/actions.ts`
  - `src/components/admin/OrdersManager.tsx`
- **Detail Tugas:**
  1. Guard rute `/admin/*` (kecuali `/admin/login`) sesuai pola `@supabase/ssr`: refresh cookie session (`getAll`/`setAll`), cek user lewat `getClaims()`/`getUser()`, redirect ke `/admin/login` jika belum login.
  2. `src/lib/admin-auth.ts`: Fungsi `requireAdmin()` untuk Server Components & Server Actions yang memverifikasi user login + terdaftar di tabel `admin_users` (pakai `supabase.from('admin_users').select('user_id').eq('user_id', user.id).single()`).
  3. `/admin/login`: Form Email & Password berbahasa Indonesia + Server Action `signInWithPassword` + verifikasi `admin_users`.
  4. `AdminSidebar.tsx` & `(dashboard)/layout.tsx`: Navigasi responsif (sidebar desktop + bottom/drawer mobile): *Ringkasan*, *Pesanan*, *Produk & Stok*, *Pengaturan Toko*, tombol *"Lihat Toko"* (tab baru ke `/`), dan tombol *Keluar*.
  5. `/admin/(dashboard)/page.tsx` (Overview): Tampilkan 3 kartu metrik (Order `pending`, Omzet bulan ini non-cancelled, Jumlah varian stok $\le$ `low_stock_threshold`) + daftar ringkas order terbaru & produk stok menipis + shortcut aksi cepat.
  6. `/admin/(dashboard)/pesanan`:
     - Filter tab status (`Semua`, `Menunggu Konfirmasi`, `Diproses`, `Dikirim`, `Selesai`, `Dibatalkan`) & pencarian kode/nama.
     - Tombol aksi 1-klik:
       - `pending` -> *"Konfirmasi & Proses"* atau *"Batalkan & Kembalikan Stok"* (panggil RPC `cancel_order_and_restore_stock`).
       - `processing` -> modal input Nama Kurir + No. Resi -> *"Tandai Dikirim"*.
       - `shipped` -> *"Tandai Selesai"*.
     - Setiap mutasi wajib update `status_history` JSONB dan panggil `revalidatePath('/admin/pesanan')` + jika batal panggil `revalidatePath('/produk')`.
     - Tombol **"Chat Pembeli di WA"** dengan template pesan dinamis (termasuk menyisipkan info rekening dari `store_settings.checkout_config.payment_accounts` atau nomor resi).
- **Kriteria Selesai:** Non-admin tidak bisa akses `/admin/*` maupun eksekusi Server Action, semua transisi status & pengembalian stok bekerja akurat, `npx tsc --noEmit` lulus.

---

### Agent 5 — Admin Produk, Quick Stock, WebP Uploader & Store Builder (`Admin-Products-Builder`)
- **Referensi PRD:** Section 4 (kompresi gambar) dan Section 5.C (poin 4 & 5).
- **File Ownership Eksklusif:**
  - `src/lib/image-compress.ts`
  - `src/components/admin/WebpImageUploader.tsx`
  - `src/components/admin/QuickStockRow.tsx`
  - `src/components/admin/ProductForm.tsx`
  - `src/app/admin/(dashboard)/produk/page.tsx`
  - `src/app/admin/(dashboard)/produk/baru/page.tsx`
  - `src/app/admin/(dashboard)/produk/[id]/page.tsx`
  - `src/app/admin/(dashboard)/produk/actions.ts`
  - `src/components/admin/StoreSettingsForm.tsx`
  - `src/app/admin/(dashboard)/pengaturan/page.tsx`
  - `src/app/admin/(dashboard)/pengaturan/actions.ts`
- **Detail Tugas:**
  1. `src/lib/image-compress.ts`: Fungsi browser HTML5 Canvas untuk mengecilkan gambar (maks lebar `1200px`, jaga rasio) dan mengonversi ke `Blob` WebP (`quality: 0.82`) sebelum di-upload ke bucket Supabase Storage `store-assets`.
  2. `WebpImageUploader.tsx`: Komponen drag-and-drop / pilih file ramah HP, tampilkan preview, progress upload, tombol hapus & jadikan foto sampul (index `0`), batas maksimal jumlah foto sesuai konteks (1 untuk logo/hero, maks 4 untuk produk).
  3. `/admin/(dashboard)/produk` & `QuickStockRow.tsx`:
     - Daftar produk menampilkan thumbnail, status aktif/arsip, harga, badge peringatan stok (*Habis* / *Menipis*), dan kontrol stok cepat per varian (`-` `[angka]` `+` + tombol Simpan cepat).
     - Fitur tambah/edit kategori sederhana lewat modal ringan di halaman produk.
  4. `ProductForm.tsx`, `/produk/baru`, `/produk/[id]`, `produk/actions.ts`:
     - Semua label & helper text ramah awam (tidak ada istilah teknis). Slug digenerate otomatis dari nama produk.
     - Toggle *"Hanya 1 ukuran"* vs *"Punya beberapa ukuran/varian"* dengan daftar varian dinamis (`name`, `price`, `compare_at_price`, `stock`, `low_stock_threshold`).
     - Repeater dinamis *"Detail / Spesifikasi Tambahan"* (`label` & `value`).
     - Setiap Server Action wajib memanggil `await requireAdmin()` di baris pertama, validasi Zod, dan `revalidatePath('/')` + `revalidatePath('/produk')` + `updateTag('products')` / `revalidateTag('products', 'max')`.
  5. `StoreSettingsForm.tsx`, `/admin/(dashboard)/pengaturan`, `pengaturan/actions.ts`:
     - 4 Tab rapi sesuai `PRD.md` Section 5.C.5:
       1. *Identitas & Kontak* (Nama, Tagline, Logo, Favicon, No. WA dengan normalisasi `628`, Alamat, Jam Buka, Sosmed)
       2. *Tampilan & Warna* (4 Preset 1-klik + Custom Color Picker + Gaya Sudut)
       3. *Beranda & Hero* (Banner Pengumuman, Toggle Hero, Foto Hero, Badge, Judul, Subjudul, CTA, Toggle & Editor 3–4 Kartu Keunggulan dengan pilihan ikon dropdown)
       4. *Checkout, Pengiriman & WA* (Daftar opsi kirim, salam pembuka/penutup WA, daftar rekening pembayaran)
     - Saat simpan, panggil `await requireAdmin()`, update `store_settings` (`id = 1`), lalu invalidasi cache (`revalidatePath('/', 'layout')` + `updateTag('store-settings')`).
- **Kriteria Selesai:** Upload foto 3MB otomatis mengecil jadi WebP $\le 300\text{ KB}$, Quick Stock update instan, edit Store Settings langsung mengubah tampilan storefront tanpa edit kode, `npx tsc --noEmit` lulus.

---

## Wave 2 — QA & Integrator Agent

> **Syarat Mulai:** Seluruh Agent 1 sampai 5 di Wave 1 sudah selesai.

### Task 2.1 — Verifikasi Integrasi Antar-Modul & Kompilasi
- Jalankan `npx tsc --noEmit`, `npm run lint`, dan `npm run build` — perbaiki jika ada mismatch minor antar modul Wave 1.
- Pastikan seluruh komponen stub dari Wave 0 sudah tergantikan penuh oleh implementasi Wave 1.
- Pastikan tidak ada query admin atau data sensitif (`orders`, `admin_users`) yang bocor ke bundle client publik.

### Task 2.2 — Uji Alur End-to-End Mengacu `PRD.md` Section 11
- Verifikasi checklist Acceptance Criteria di `PRD.md` Section 11:
  1. Ubah Nama Toko, Warna Tema, dan Hero di `/admin/pengaturan` -> cek `/` berubah instan.
  2. Uji Search (`?q=`), Filter kategori/harga/ready stock, dan Sort di `/produk`.
  3. Tambah multi-varian ke keranjang -> refresh browser -> cek isi keranjang bertahan.
  4. Checkout -> pastikan stok berkurang atomik, order tercatat di Supabase, URL `wa.me` terbentuk benar, halaman sukses muncul.
  5. Uji `/lacak` dengan kode order & 4 digit akhir WA benar vs salah.
  6. Uji admin update status -> input resi -> cek perubahan di `/lacak`.
  7. Uji admin batalkan order -> pastikan stok varian kembali di DB.
  8. Uji upload gambar PNG/JPG besar di admin -> pastikan tersimpan sebagai WebP $\le 300\text{ KB}$.
  9. Cek `GET /api/health` merespons `200 OK`.

### Task 2.3 — Catatan Deployment Gratis (Vercel Hobby + Supabase Free)
- Susun `README.md` singkat berisi panduan langkah demi langkah setup Supabase (jalankan migrasi + `seed.sql` + buat user admin pertama di `admin_users`), set env vars di Vercel Hobby, dan pasang cron ping `/api/health` tiap 3 hari.

---

## Lampiran: Prompt Siap Pakai untuk Dibagikan ke Tiap AI Agent

### Prompt untuk Wave 0 (Lead Agent)
> Kerjakan **Wave 0 (Task 0.1, 0.2, 0.3)** dari `TASKS.md` dengan mengacu penuh pada `PRD.md`. Gunakan `ctx7` bila perlu mengecek API terbaru Next.js dan `@supabase/ssr`. Pastikan semua migrasi SQL, `seed.sql` Toko Madu, kontrak tipe, Supabase client, shared queries, `/api/health`, dan typed stubs selesai dan `npx tsc --noEmit` lolos tanpa error.

### Prompt untuk Wave 1 — Agent 1
> Kerjakan bagian **Agent 1 (`Storefront-Theme-Home`)** di `TASKS.md` mengacu pada `PRD.md`. Hanya buat dan ubah file yang menjadi milik Agent 1. Jangan sentuh file milik agent lain atau kontrak stub Wave 0. Pastikan theme CSS variables dinamis, hero, highlights, dan beranda responsif mobile-first, lalu jalankan `npx tsc --noEmit`.

### Prompt untuk Wave 1 — Agent 2
> Kerjakan bagian **Agent 2 (`Catalog-Product-Detail`)** di `TASKS.md` mengacu pada `PRD.md`. Hanya buat dan ubah file milik Agent 2 (`ProductCard.tsx`, `ProductFilters.tsx`, `ProductGallery.tsx`, `VariantSelector.tsx`, `/produk/page.tsx`, `/produk/[slug]/page.tsx`). Pastikan search, filter, sort, dan pemilih varian terhubung dengan `useCart()` sesuai kontrak `src/types/cart.ts`, lalu jalankan `npx tsc --noEmit`.

### Prompt untuk Wave 1 — Agent 3
> Kerjakan bagian **Agent 3 (`Cart-Checkout-Tracking`)** di `TASKS.md` mengacu pada `PRD.md`. Hanya buat dan ubah file milik Agent 3 (`CartContext.tsx`, `CartButton.tsx`, `CartDrawer.tsx`, `whatsapp.ts`, `/checkout/*`, `/lacak/*`). Pertahankan signature ekspor `useCart`, `CartButton`, dan `CartDrawer` sesuai kontrak Wave 0. Pastikan checkout memanggil RPC `create_order_atomic` tanpa mempercayai harga dari client, lalu jalankan `npx tsc --noEmit`.

### Prompt untuk Wave 1 — Agent 4
> Kerjakan bagian **Agent 4 (`Admin-Auth-Orders`)** di `TASKS.md` mengacu pada `PRD.md`. Cek versi Next.js di `package.json` untuk menentukan `src/proxy.ts` vs `src/middleware.ts`. Hanya buat dan ubah file milik Agent 4 (`admin-auth.ts`, `/admin/login/*`, `/admin/(dashboard)/layout.tsx`, `AdminSidebar.tsx`, `/admin/(dashboard)/page.tsx`, `/admin/(dashboard)/pesanan/*`). Pastikan seluruh action memanggil `requireAdmin()`, lalu jalankan `npx tsc --noEmit`.

### Prompt untuk Wave 1 — Agent 5
> Kerjakan bagian **Agent 5 (`Admin-Products-Builder`)** di `TASKS.md` mengacu pada `PRD.md`. Hanya buat dan ubah file milik Agent 5 (`image-compress.ts`, `WebpImageUploader.tsx`, `QuickStockRow.tsx`, `ProductForm.tsx`, `/admin/(dashboard)/produk/*`, `StoreSettingsForm.tsx`, `/admin/(dashboard)/pengaturan/*`). Gunakan bahasa Indonesia ramah non-programmer, kompres foto ke WebP sebelum upload, dan invalidasi cache (`revalidatePath`/`updateTag`) pada setiap mutasi, lalu jalankan `npx tsc --noEmit`.

### Prompt untuk Wave 2 (QA & Integrator Agent)
> Kerjakan **Wave 2 (Task 2.1, 2.2, 2.3)** di `TASKS.md` mengacu pada `PRD.md` Section 11. Verifikasi integrasi seluruh hasil Agent 1–5, jalankan `npx tsc --noEmit`, `npm run lint`, dan `npm run build`, perbaiki bila ada bug integrasi, uji seluruh acceptance criteria, dan buat `README.md` panduan deploy Vercel Hobby + Supabase Free.
