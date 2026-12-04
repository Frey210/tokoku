# PRD & Perencanaan Aplikasi: Tokoku (Personal Customizable Marketplace)

**Versi Dokumen:** 1.0  
**Tanggal:** 4 Desember 2026  
**Studi Kasus Awal:** Toko Madu (Template Starter: *Madu Hutan Nusantara*)  
**Target Infrastruktur:** Vercel (Hobby / Free Tier) + Supabase (Free Plan)  

---

## 1. Ringkasan Eksekutif & Visi Produk

**Tokoku** adalah aplikasi *personal marketplace* (toko online mandiri tanpa biaya komisi per transaksi) yang dirancang agar **sangat mudah dikustomisasi oleh pemilik toko non-programmer** langsung dari halaman Admin—mulai dari identitas merek, warna tema, konten *Hero Section*, banner, katalog produk, varian, hingga format pesan WhatsApp.

Untuk peluncuran awal, aplikasi akan dikonfigurasi dan diisi data contoh untuk **Toko Madu**, namun seluruh struktur data dan tampilan bersifat *configurable* (tidak di-*hardcode* khusus madu), sehingga di kemudian hari dapat dipakai ulang atau diubah ke bisnis lain (kopi, herbal, fesyen, makanan rumahan) tanpa mengubah kode program.

### Tujuan Utama
1. **Bagi Pembeli:** Pengalaman belanja yang cepat, bersih, bebas kewajiban membuat akun/login, mudah mencari & memfilter produk, serta checkout praktis langsung terhubung ke WhatsApp pemilik toko.
2. **Bagi Pemilik Toko (Non-Programmer):** Kemudahan mengelola stok, memantau pesanan masuk, mengirim pembaruan resi, dan mengubah tampilan toko melalui antarmuka visual berbahasa Indonesia yang sederhana.
3. **Efisiensi Biaya:** Berjalan 100% di tier gratis **Vercel** dan **Supabase** dengan arsitektur hemat kuota dan aman secara teknis.

---

## 2. Target Pengguna & Persona

| Persona | Karakteristik | Kebutuhan Utama |
| :--- | :--- | :--- |
| **Pemilik Toko (Admin)** | Pemilik UMKM / penjual madu, tidak terbiasa dengan coding/database. | Bisa tambah/edit produk, ubah stok dengan 1 klik, ganti banner & teks hero, pantau order masuk, dan balas pembeli via WA dengan cepat dari HP maupun laptop. |
| **Pembeli (Customer)** | Konsumen ritel/reseller yang terbiasa belanja lewat HP & WhatsApp. | Melihat keaslian & detail madu (ukuran botol, manfaat, harga), memilih varian dengan mudah, checkout cepat via WA tanpa registrasi akun, dan mengecek status paket. |

---

## 3. Arsitektur Teknis & Tech Stack

Berdasarkan verifikasi dokumentasi terbaru via Context7 (`vercel/next.js`, `websites/supabase`, `tailwindlabs/tailwindcss.com`), stack yang dipilih adalah:

| Layer | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Framework Full-Stack** | **Next.js (App Router) + TypeScript** | Mendukung SSR/ISR, Server Actions (tanpa perlu buat banyak REST endpoint manual), SEO optimal untuk katalog produk, dan native di Vercel. *(Catatan Next.js 16+: file `proxy.ts` menggantikan `middleware.ts` untuk proteksi rute).* |
| **Styling & UI** | **Tailwind CSS v4 + Komponen UI Ringan (shadcn/ui primitives + Lucide Icons)** | Tailwind v4 mendukung CSS variables runtime (`@theme inline`) sehingga perubahan tema warna dari Admin langsung aktif tanpa rebuild aplikasi. |
| **Database & Backend** | **Supabase PostgreSQL + RLS + RPC** | Menyediakan DB relasional, keamanan tingkat baris (Row Level Security), dan transaksi atomik (Postgres Functions) untuk menjaga keakuratan stok. |
| **Autentikasi Admin** | **Supabase Auth + `@supabase/ssr`** | Login aman menggunakan cookie HTTP-only. Menggunakan `supabase.auth.getClaims()` untuk verifikasi JWT lokal yang cepat atau `getUser()` untuk validasi sesi di Server Actions. |
| **Penyimpanan Gambar** | **Supabase Storage (Public Bucket)** | Menyimpan logo toko, foto hero, dan foto produk tanpa membebani repository Git. |
| **Validasi Form** | **Zod + React Hook Form (opsional/native form state)** | Validasi input checkout dan form admin di sisi client & server agar bebas data korup. |

---

## 4. Strategi Optimasi Deployment Gratis (Vercel Hobby + Supabase Free)

Supaya aplikasi tetap stabil, cepat, dan tidak cepat habis kuota di paket gratis:

| Batasan Free Tier (Terverifikasi) | Risiko Jika Diabaikan | Solusi Teknis di Aplikasi |
| :--- | :--- | :--- |
| **Supabase Image Transformation hanya untuk Pro Plan** & **Vercel Hobby dibatasi 1.000 source images / 5.000 transforms per bulan** | Upload foto HP 4–8 MB langsung dari kamera akan menghabiskan Storage (kuota DB/Storage) dan Egress (10 GB/bulan: 5 GB cached + 5 GB uncached), atau gagal render jika memakai transformasi berbayar. | 1. **Kompresi Otomatis di Browser saat Upload:** Sebelum file dikirim ke Supabase Storage, komponen uploader di Admin otomatis me-resize gambar (maks. lebar `1200px`) dan mengonversi ke format **WebP** (~80–150 KB/gambar) via HTML5 Canvas.<br>2. Set `images: { unoptimized: true }` di `next.config.ts` agar gambar langsung diambil dari CDN Supabase tanpa memakan kuota Vercel Image Optimization. |
| **Supabase Free Project Pause (7 Hari Tanpa Aktivitas DB)** | Jika toko sepi pengunjung selama 7 hari berturut-turut, Supabase akan mem-pause database sehingga web error sampai diaktifkan manual. | 1. Sediakan endpoint ringan `GET /api/health` yang melakukan query minimal (`SELECT id FROM store_settings LIMIT 1`).<br>2. Pasang pemantau gratis eksternal (misal UptimeRobot / Cron-job.org / GitHub Actions terjadwal tiap 3 hari) untuk memanggil `/api/health`. |
| **Egress Database & Storage (10 GB/bln) + Cold Start** | Setiap pengunjung membuka halaman utama menembak query langsung ke Postgres. | Gunakan **Caching Next.js (`unstable_cache` / `cacheTag`)** pada halaman Storefront (`store_settings`, `categories`, `products`) dengan invalidasi instan via **`revalidatePath()` / `updateTag()`** saat Admin menyimpan perubahan. Pengunjung publik membaca cache CDN Vercel; DB hanya diakses saat checkout, lacak order, atau mutasi admin. |
| **Batas File Upload Global Supabase Free (Maks 50 MB)** | Admin tidak sengaja upload file besar. | Batasi bucket `store-assets` pada tipe `image/webp, image/jpeg, image/png` dengan batas maksimal `2MB` per file di level bucket & validasi UI. |

---

## 5. Ruang Lingkup Fitur (MVP)

### A. Storefront Publik (Halaman Pembeli)

#### 1. Header & Navigasi
- Menampilkan Logo & Nama Toko (dinamis dari pengaturan toko).
- Menu navigasi ringkas: **Beranda**, **Katalog Produk**, **Lacak Pesanan**, dan tombol ikon **Keranjang Belanja** (dengan badge jumlah item).
- Responsif mobile-first (sticky bottom bar atau drawer navigasi nyaman di layar HP).

#### 2. Hero Section & Pengenalan Toko (Customizable)
- **Badge / Label Kecil** (contoh: *"100% Madu Murni Nusantara"*).
- **Headline Utama & Subheadline** pengenalan toko yang dapat diedit langsung dari Admin.
- **Gambar / Foto Produk Utama Hero** dengan layout bersih dan cepat dimuat.
- **Tombol CTA Utama** (contoh: *"Belanja Sekarang"* -> scroll/navigasi ke katalog) dan **CTA Sekunder** (contoh: *"Konsultasi via WA"*).
- **Bagian Keunggulan Toko (Trust Highlights):** 3–4 kartu singkat yang bisa diedit/disembunyikan oleh pemilik toko (contoh untuk madu: *Sanad Panen Jelas*, *Uji Keaslian Lab/Murni*, *Kemasan Aman Anti Pecah*, *Kirim Seluruh Indonesia*).
- **Produk Unggulan / Best Seller:** Menampilkan 4–8 produk pilihan di beranda.

#### 3. Halaman / Bagian Katalog Produk (`/produk`)
- **Pencarian (Search):** Pencarian berdasarkan nama produk atau kata kunci deskripsi (terhubung dengan URL query `?q=` sehingga link hasil pencarian bisa dibagikan).
- **Filter:**
  - Filter berdasarkan **Kategori** (contoh madu: *Madu Hutan*, *Madu Ternak/Nektar*, *Madu Herbal/Sarang*, *Paket Hemat*).
  - Filter **Rentang Harga** (Minimal – Maksimal / preset rentang harga).
  - Toggle **"Hanya Stok Tersedia"** (*In Stock Only*).
- **Pengurutan (Sort):**
  - *Paling Sesuai / Unggulan*
  - *Terbaru*
  - *Harga: Rendah ke Tinggi*
  - *Harga: Tinggi ke Rendah*
- **Kartu Produk:** Foto utama, badge promo/label (misal *"Panen Baru"* / *"Stok Menipis"* / *"Habis"*), nama produk, rentang harga atau harga varian termurah (misal *"Mulai Rp 75.000"*), dan tombol cepat **"+ Keranjang"** atau **"Pilih Varian"**.
- **Halaman Detail Produk (`/produk/[slug]`):**
  - Galeri foto produk (thumbnail klik untuk ganti preview).
  - Pilihan **Varian Produk** (contoh: botol `250g`, `500g`, `1kg`) yang memperbarui harga, SKU, dan sisa stok secara real-time.
  - Indikator sisa stok yang jelas.
  - Deskripsi produk & **Tabel Spesifikasi Fleksibel** (untuk madu: *Jenis Nektar*, *Asal Daerah*, *Tekstur/Rasa*, *Saran Penyimpanan* — label bisa bebas diatur per produk untuk bisnis apa pun).
  - Tombol **"Tambah ke Keranjang"** dan **"Beli Sekarang (Langsung Checkout)"**.

#### 4. Fitur Keranjang Belanja (Cart Drawer)
- Tersedia dari halaman mana saja melalui Drawer geser (*slide-over*).
- Disimpan di `localStorage` browser agar tidak hilang saat refresh (tanpa perlu login).
- Mengubah jumlah (`+` / `-`), menghapus item, dan validasi otomatis agar jumlah beli tidak melebihi stok terkini di database.
- Menampilkan estimasi subtotal belanja.

#### 5. Checkout & Redirect Otomatis ke WhatsApp (`/checkout`)
- Form pembeli ringkas & jelas:
  - Nama Penerima *(wajib)*
  - Nomor WhatsApp Aktif *(wajib, validasi format Indonesia `08xx` / `628xx`)*
  - Alamat Lengkap + Kelurahan/Kecamatan/Kota *(wajib)*
  - Pilihan Metode Layanan (misal: *Kirim Ekspedisi* / *Ambil di Toko* / *COD Lokal* — dapat dikonfigurasi admin)
  - Catatan Pesanan *(opsional, misal: "Packing kayu / kirim sore")*
- **Mekanisme Penting Saat Klik "Pesan Sekarang via WhatsApp":**
  1. Aplikasi memanggil server (`create_order_atomic` di Supabase) untuk memvalidasi harga & stok asli di server, **mengurangi stok sementara/permanen**, membuat **Kode Order unik** (format mudah dibaca, misal: `TKK-261204-7F2A`), dan menyimpan pesanan ke database.
  2. Sistem menyusun pesan WhatsApp terstruktur berisi:
     - Salam pembuka (customizable dari Admin)
     - **Kode Pesanan:** `TKK-261204-7F2A`
     - Daftar barang, varian, qty, dan subtotal
     - Total tagihan (sebelum ongkir, jika ongkir dikonfirmasi admin di WA)
     - Data alamat pembeli
     - **Link Lacak Pesanan:** `https://domain.vercel.app/lacak?kode=TKK-261204-7F2A`
  3. Mengarahkan pembeli ke `https://wa.me/{nomor_admin}?text={pesan}` pada tab baru/redirect, **sekaligus** menampilkan halaman **Sukses Order** berisi Kode Pesanan, tombol Salin Kode, tombol *"Buka WhatsApp Lagi"* (antisipasi pop-up terblokir di browser HP), dan tombol *"Lacak Pesanan"*.

> **Catatan Strategi Stok (Anti-Bentrok & Anti-Stok Nyangkut):**  
> Stok langsung dikurangi secara atomik saat order dibuat (`Menunggu Konfirmasi`) agar dua pembeli tidak berebut botol madu terakhir. Jika pembeli batal transfer atau tidak menghubungi admin di WA dalam waktu tertentu, admin memiliki tombol **"Batalkan & Kembalikan Stok"** 1-klik di Dashboard Admin.

---

### B. Halaman Lacak Pesanan (`/lacak`)

- Pembeli cukup memasukkan:
  1. **Kode Pesanan** (contoh: `TKK-261204-7F2A`)
  2. **4 Digit Terakhir Nomor WhatsApp** yang digunakan saat checkout *(untuk menjaga privasi pembeli lain agar tidak bisa mengintip order orang lain hanya dengan menebak kode).*
- **Informasi yang Ditampilkan:**
  - **Progress Stepper Visual:**
    1. `Menunggu Konfirmasi` *(Pesanan tercatat, silakan lanjutkan konfirmasi & pembayaran di WhatsApp)*
    2. `Diproses / Dikemas` *(Pembayaran diterima, madu sedang disiapkan)*
    3. `Dikirim` *(Paket sudah diserahkan ke kurir)*
    4. `Selesai` *(Pesanan selesai diterima)*
    *(Atau status khusus: `Dibatalkan` dengan catatan alasan jika dibatalkan).*
  - **Info Pengiriman (saat status Dikirim/Selesai):** Nama Kurir (JNE/J&T/SiCepat/dll) dan **Nomor Resi** lengkap dengan tombol *Salin Resi*.
  - **Ringkasan Item & Total Tagihan** (tanpa menampilkan alamat jalan lengkap demi privasi).
  - **Tombol Bantuan WhatsApp:** Otomatis mengirim pesan berisi Kode Pesanan ke admin jika pembeli ingin bertanya.

---

### C. Dashboard Admin (`/admin`) — Dirancang untuk Pengguna Non-Programmer

Prinsip desain Admin: **Bahasa Indonesia sehari-hari, tanpa istilah teknis (tidak ada istilah "JSON", "Slug", "SKU wajib", "Webhook"), tombol aksi besar & jelas, dan panduan teks bantuan singkat di bawah kolom input.**

#### 1. Autentikasi Admin (`/admin/login`)
- Login sederhana menggunakan **Email & Password** (akun dibuatkan saat setup awal atau diundang melalui Supabase Dashboard; tidak ada tombol daftar publik).

#### 2. Beranda Ringkasan (`/admin`)
- Kartu metrik penting:
  - **Pesanan Perlu Diproses** (jumlah status `Menunggu Konfirmasi` — bisa langsung diklik)
  - **Total Penjualan Bulan Ini** (status selain `Dibatalkan`)
  - **Stok Menipis / Habis** (daftar produk dengan stok $\le$ batas peringatan)
- Tombol cepat: *+ Tambah Produk Baru*, *Lihat Pesanan Masuk*, *Atur Tampilan Toko*, *Buka Halaman Toko*.

#### 3. Manajemen Pesanan (`/admin/pesanan`)
- Filter tab cepat: `Semua` | `Menunggu Konfirmasi` | `Diproses` | `Dikirim` | `Selesai` | `Dibatalkan`.
- Pencarian berdasarkan Kode Pesanan atau Nama Pembeli.
- **Aksi Intuitif 1-Klik pada Setiap Pesanan:**
  - Dari `Menunggu Konfirmasi` -> tombol **"Konfirmasi & Proses"** atau **"Batalkan (Kembalikan Stok)"**.
  - Dari `Diproses` -> form pop-up sederhana **"Input Kurir & Resi -> Tandai Dikirim"**.
  - Dari `Dikirim` -> tombol **"Tandai Selesai"**.
  - Tombol **"Chat Pembeli di WA"** di setiap order yang langsung membuka WhatsApp pembeli dengan pesan template siap kirim (misal: *"Halo Kak [Nama], pesanan [Kode] sudah kami terima..."* atau kirim nomor resi otomatis!).

#### 4. Manajemen Produk, Varian & Stok (`/admin/produk`)
- Daftar produk menampilkan foto kecil, status tayang (Aktif/Disembunyikan), harga, dan **total stok**.
- **Kontrol Stok Cepat (Quick Stock Editor):** Pemilik toko bisa menambah/mengurangi stok langsung dari daftar (`-` `[angka]` `+` lalu simpan) tanpa harus masuk ke form edit lengkap—sangat membantu setelah panen madu baru datang!
- **Form Tambah / Edit Produk yang Ramah Awam:**
  - **Upload Foto Produk:** Drag-and-drop atau pilih dari galeri HP (maks. 4 foto), otomatis dikompres ke WebP, bisa pilih foto sampul utama.
  - **Info Dasar:** Nama Produk, Kategori (bisa tambah kategori baru langsung dari modal kecil), Deskripsi Singkat & Lengkap.
  - **Label Sorotan (Opsional):** Pilih badge seperti *Best Seller*, *Panen Baru*, *Promo*, atau kosong.
  - **Harga & Ukuran/Varian:**
    - Toggle sederhana: *"Hanya 1 ukuran"* vs *"Punya beberapa ukuran/varian"* (misal: 250g, 500g, 1kg).
    - Setiap varian berisi: Nama Varian, Harga Normal, Harga Coret/Diskon *(opsional)*, Stok Awal, Batas Peringatan Stok Menipis.
  - **Detail Tambahan / Spesifikasi (Opsional):** Baris pasangan Label & Isi yang bisa ditambah/hapus (contoh bawaan toko madu: *Nektar* = *Akasia*, *Asal* = *Riau*, *Berat Bersih* = *500 gr*).

#### 5. Kustomisasi & Pengaturan Toko (`/admin/pengaturan`) — No-Code Store Builder
Dibagi menjadi 4 tab rapi agar pemilik toko tidak kewalahan:
1. **Identitas & Kontak Toko:**
   - Nama Toko, Tagline, Deskripsi singkat di Footer.
   - Upload Logo Toko & Favicon.
   - Nomor WhatsApp Admin (otomatis diformat ke `628...` meski user mengetik `08...`), Alamat Toko, Jam Buka, Link Instagram/TikTok/Maps.
2. **Tampilan & Warna (Theme Customizer):**
   - **Pilihan Paket Tema (1-Klik):**
     - *Emas Madu (Warm Amber & Cream)* — default Toko Madu
     - *Hijau Alami (Herbal Forest)*
     - *Kopi Hangat (Earth Brown)*
     - *Minimalis Modern (Monochrome Charcoal)*
   - **Warna Aksen Kustom:** Pemilih warna visual (*color picker*) jika ingin warna brand sendiri.
   - **Gaya Sudut Kartu & Tombol:** *Membulat Lembut* vs *Tegas Kotak*.
3. **Beranda & Hero Section:**
   - Upload/ganti Gambar Hero.
   - Edit Badge, Judul Utama Hero, Subjudul Hero, Teks Tombol Belanja.
   - Edit 3–4 Kartu Keunggulan Toko (Judul + Keterangan singkat + Pilihan Ikon siap pakai).
   - Toggle Nyala/Mati (*Switch*) untuk menampilkan/menyembunyikan bagian Promo Banner atau Bagian Keunggulan di beranda.
   - Pengumuman / Running Banner Atas *(opsional, misal: "Gratis Ongkir Jabodetabek min. belanja Rp 200rb!")*.
4. **Checkout, Pengiriman & Template WhatsApp:**
   - Daftar opsi pengiriman/pengambilan yang muncul saat checkout (misal: *Ekspedisi Reguler*, *Kurir Instan/Ojek*, *Ambil di Tempat*).
   - Teks pembuka & penutup otomatis pada pesan WhatsApp checkout.
   - Daftar Rekening Bank / QRIS / E-Wallet (untuk memudahkan admin menyalin info pembayaran saat membalas chat WA pembeli).

---

## 6. Alur Pengguna Utama (User Flows)

### Flow 1: Belanja & Checkout via WhatsApp
```
[Beranda / Katalog] -> Cari / Filter / Pilih Madu
       |
       v
[Detail Produk] -> Pilih Varian (misal 500gr) -> Klik "+ Keranjang"
       |
       v
[Cart Drawer] -> Cek jumlah & subtotal -> Klik "Lanjut ke Checkout"
       |
       v
[Halaman Checkout] -> Isi Nama, No. WA, Alamat, Metode Kirim -> Klik "Pesan via WhatsApp"
       |
       v
[Server Action -> Postgres RPC `create_order_atomic`]
  - Cek stok varian >= qty
  - Kurangi stok secara atomik
  - Hitung total harga dari DB (anti manipulasi harga)
  - Generate `order_code` (cth: TKK-261204-A1B2)
       |
       +--> [Jika Stok Habis/Kurang] -> Tampilkan error jelas & suruh sesuaikan keranjang
       |
       v [Jika Sukses]
[Kosongkan Keranjang] -> [Tampilkan Halaman Sukses + Kode Order] -> [Auto-open link wa.me/?text=...]
```

### Flow 2: Lacak Pesanan oleh Pembeli
```
[Klik menu "Lacak Pesanan" atau link dari chat WA]
       |
       v
[Masukkan Kode Order + 4 Digit Akhir No. WA]
       |
       v
[Server Action -> Postgres RPC `get_order_tracking`]
  - Cocokkan `order_code` & `RIGHT(customer_phone, 4)`
       |
       +--> [Tidak cocok] -> Pesan ramah: "Pesanan tidak ditemukan, periksa kode & 4 digit akhir WA"
       v [Cocok]
[Tampilkan Timeline Status, Resi Kurir (jika dikirim), Rincian Item, Tombol Tanya Admin WA]
```

---

## 7. Desain Database & Keamanan (Supabase PostgreSQL)

### 7.1 Daftar Tabel Utama

1. **`store_settings`** *(Singleton — hanya 1 baris `id = 1`)*
   - `id` (smallint, PK, default `1`, constraint `CHECK (id = 1)`)
   - `store_name` (text), `tagline` (text), `logo_url` (text), `favicon_url` (text)
   - `whatsapp_number` (text), `address` (text), `business_hours` (text), `announcement_text` (text), `announcement_active` (boolean)
   - `theme_config` (jsonb): `{ preset, primary_color, accent_color, radius_style }`
   - `hero_config` (jsonb): `{ badge, title, subtitle, image_url, cta_primary_text, cta_secondary_text, show_hero }`
   - `highlights_config` (jsonb): `{ show_highlights, items: [{ icon, title, description }] }`
   - `checkout_config` (jsonb): `{ delivery_options: string[], wa_greeting, wa_footer, payment_accounts: [{ bank, account_number, account_name }] }`
   - `social_links` (jsonb): `{ instagram, tiktok, maps_url }`
   - `updated_at` (timestamptz)

2. **`categories`**
   - `id` (uuid, PK)
   - `name` (text, not null)
   - `slug` (text, unique, not null)
   - `sort_order` (integer, default `0`)
   - `is_active` (boolean, default `true`)
   - `created_at` (timestamptz)

3. **`products`**
   - `id` (uuid, PK)
   - `category_id` (uuid, FK -> `categories.id`, ON DELETE SET NULL)
   - `name` (text, not null)
   - `slug` (text, unique, not null)
   - `short_description` (text)
   - `description` (text)
   - `badge_text` (text) — *misal: "Best Seller", "Panen Baru"*
   - `images` (jsonb, default `'[]'`) — *array URL gambar WebP dari Storage, index 0 = thumbnail*
   - `attributes` (jsonb, default `'[]'`) — *array `[{ label: string, value: string }]`*
   - `is_featured` (boolean, default `false`)
   - `is_active` (boolean, default `true`)
   - `created_at` (timestamptz), `updated_at` (timestamptz)

4. **`product_variants`**
   - `id` (uuid, PK)
   - `product_id` (uuid, FK -> `products.id`, ON DELETE CASCADE)
   - `name` (text, not null) — *misal: "Botol Kaca 500gr", atau "Standar" jika produk tunggal*
   - `price` (integer, not null, `CHECK (price >= 0)`) — *Rupiah dalam bilangan bulat*
   - `compare_at_price` (integer, nullable) — *harga coret sebelum diskon*
   - `stock` (integer, not null, default `0`, `CHECK (stock >= 0)`)
   - `low_stock_threshold` (integer, not null, default `5`)
   - `sort_order` (integer, default `0`)
   - `is_active` (boolean, default `true`)

5. **`orders`**
   - `id` (uuid, PK)
   - `order_code` (text, unique, not null) — *contoh: `TKK-261204-A7K2`*
   - `customer_name` (text, not null)
   - `customer_phone` (text, not null) — *dinormalisasi ke `628...`*
   - `customer_address` (text, not null)
   - `delivery_method` (text, not null)
   - `notes` (text)
   - `status` (text, not null, default `'pending'`) — *enum constraint: `'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled'`*
   - `courier_name` (text)
   - `tracking_number` (text)
   - `total_amount` (integer, not null)
   - `status_history` (jsonb, default `'[]'`) — *array `[{ status, timestamp, note }]`*
   - `created_at` (timestamptz), `updated_at` (timestamptz)

6. **`order_items`**
   - `id` (uuid, PK)
   - `order_id` (uuid, FK -> `orders.id`, ON DELETE CASCADE)
   - `product_id` (uuid, FK -> `products.id`, ON DELETE SET NULL)
   - `variant_id` (uuid, FK -> `product_variants.id`, ON DELETE SET NULL)
   - `product_name_snapshot` (text, not null) — *menjaga histori nama jika produk diedit/dihapus nanti*
   - `variant_name_snapshot` (text, not null)
   - `unit_price` (integer, not null)
   - `quantity` (integer, not null, `CHECK (quantity > 0)`)
   - `subtotal` (integer, not null)

7. **`admin_users`**
   - `user_id` (uuid, PK, FK -> `auth.users(id)`, ON DELETE CASCADE)
   - `email` (text, not null)
   - `created_at` (timestamptz)

---

### 7.2 Fungsi Postgres (RPC) Kritis (`SECURITY DEFINER`)

1. **`public.is_admin()`**
   - Mengembalikan `boolean`: mengecek apakah `(select auth.uid())` ada di tabel `admin_users`. Digunakan di seluruh kebijakan RLS agar cepat dan konsisten.
2. **`public.create_order_atomic(p_customer_name, p_customer_phone, p_customer_address, p_delivery_method, p_notes, p_items jsonb)`**
   - Berjalan dalam 1 transaksi database (`FOR UPDATE` pada baris `product_variants` yang dibeli).
   - Memvalidasi stok cukup (`stock >= quantity`) dan produk/varian aktif. Jika gagal, melempar error spesifik berisi nama produk yang stoknya tidak cukup.
   - Mengurangi stok secara atomik, menghitung `unit_price` & `total_amount` dari database (bukan dari browser), men-generate `order_code` unik, lalu menyimpan `orders` dan `order_items`.
3. **`public.cancel_order_and_restore_stock(p_order_id uuid, p_reason text)`**
   - Hanya boleh dipanggil oleh admin (`is_admin()`).
   - Jika status saat ini belum `cancelled` / `completed`, mengubah status menjadi `cancelled`, mencatat `status_history`, dan **mengembalikan stok** ke `product_variants` sesuai `order_items`.
4. **`public.get_order_tracking(p_order_code text, p_phone_last4 text)`**
   - Dapat dipanggil publik (`anon` & `authenticated`), namun **hanya mengembalikan data ringkas non-sensitif** (`order_code`, `status`, `courier_name`, `tracking_number`, `total_amount`, `status_history`, `created_at`, `items`, dan nama penerima yang disamarkan sebagian seperti `Bud***`) jika kode order dan 4 digit akhir nomor WA cocok. Alamat lengkap & nomor HP utuh **tidak pernah dikirim ke publik**.

---

### 7.3 Kebijakan Row Level Security (RLS) & Storage

| Tabel / Resource | Akses Publik (`anon`) | Akses Admin (`authenticated` + `is_admin()`) |
| :--- | :--- | :--- |
| `store_settings`, `categories`, `products`, `product_variants` | **SELECT only** (hanya item `is_active = true`) | **Full CRUD** (`INSERT`, `UPDATE`, `DELETE`, `SELECT`) |
| `orders`, `order_items` | **Ditolak langsung (`false`)** — pembuatan & pelacakan wajib melalui RPC aman | **Full CRUD** (`SELECT`, `UPDATE`) |
| `admin_users` | **Ditolak (`false`)** | **SELECT** diri sendiri |
| Storage Bucket `store-assets` | **Public Read (URL publik)** | **Upload, Update, Delete** khusus admin (`is_admin()`) |

---

## 8. Struktur Rute & Halaman (Next.js App Router)

```text
app/
├── (storefront)/                 # Layout publik dengan Navbar, Cart Drawer, Footer & Theme CSS Vars
│   ├── page.tsx                  # Beranda: Announcement, Hero Section, Keunggulan, Produk Unggulan, Katalog Ringkas
│   ├── produk/
│   │   ├── page.tsx              # Katalog lengkap dengan Search, Filter Kategori/Harga/Stok, Sort
│   │   └── [slug]/page.tsx       # Detail produk, pilihan varian, spesifikasi, tombol keranjang/beli
│   ├── checkout/
│   │   └── page.tsx              # Form checkout -> simpan order -> redirect WhatsApp + halaman konfirmasi
│   └── lacak/
│       └── page.tsx              # Form & tampilan pelacakan status pesanan
│
├── admin/
│   ├── login/page.tsx            # Halaman masuk pemilik toko
│   └── (dashboard)/              # Layout Admin terproteksi (Sidebar responsif + Header)
│       ├── page.tsx              # Dashboard ringkasan (order masuk, omzet, peringatan stok menipis)
│       ├── pesanan/page.tsx      # Kelola daftar order, ubah status, input resi, chat WA pembeli
│       ├── produk/
│       │   ├── page.tsx          # Daftar produk + Quick Stock Editor (+/-)
│       │   ├── baru/page.tsx     # Tambah produk baru + upload gambar WebP + varian
│       │   └── [id]/page.tsx     # Edit produk & varian
│       └── pengaturan/page.tsx   # Store Builder Non-Programmer (Identitas, Tema, Hero, WA & Pembayaran)
│
└── api/
    └── health/route.ts           # Keep-alive endpoint untuk mencegah Supabase Free pause 7 hari
```

---

## 9. Konsep UI/UX & Starter Preset Toko Madu

### A. Prinsip Visual & Pengalaman Pengguna
- **Estetika Hangat & Terpercaya (Untuk Preset Madu):** Palet default *Warm Honey Amber* (`#D97706` / `#B45309`), latar krem hangat bersih (`#FFFDF7` / `#FAF7F0`), tipografi jelas mudah dibaca di layar HP, foto produk dominan dengan rasio aspek konsisten `1:1` atau `4:3`.
- **Dynamic Theme Engine (CSS Variables):** Komponen root membaca `theme_config` dari `store_settings` dan menyuntikkan CSS variables (`--brand-primary`, `--brand-accent`, `--brand-surface`, `--radius-card`) sehingga seluruh tombol, badge, dan aksen langsung mengikuti selera pemilik toko tanpa edit kode.
- **Anti-Kebingungan untuk Admin Non-Programmer:**
  - Setiap field di `/admin/pengaturan` memiliki **contoh isi** (*placeholder*) dan **teks bantuan** (contoh: *"Masukkan nomor WA yang aktif menerima pesanan, misal 081234567890"*).
  - Terdapat tombol **"Lihat Toko"** di pojok atas Admin untuk langsung memeriksa hasil editan.

### B. Seed Data Awal (`supabase/seed.sql`) — Toko Madu Siap Pakai
Saat pertama kali dijalankan, database otomatis terisi contoh agar pemilik toko langsung melihat gambaran utuh dan tinggal mengedit:
- **Identitas Toko:** *Madu Hutan Nusantara — Murni Langsung dari Panen*
- **Kategori:** `Madu Hutan Liar`, `Madu Nektar Bunga`, `Madu Herbal & Sarang`, `Paket Bundling`
- **Contoh Produk Awal:**
  1. *Madu Hutan Akasia Riau* (Varian: `250g`, `500g`, `1kg`)
  2. *Madu Hutan Sialang Sumatera* (Varian: `300g`, `650g`)
  3. *Madu Nektar Randu Asli* (Varian: `250g`, `500g`)
  4. *Madu Kelengkeng Murni* (Varian: `250g`, `500g`)
  5. *Madu Sarang (Comb Honey)* (Varian: `250g`, `500g`)
  6. *Paket Imun Keluarga (2x500g)*

---

## 10. Roadmap Implementasi Bertahap

### Fase 1 — Fondasi Project & Database Supabase
- Inisialisasi Next.js (App Router, TypeScript, Tailwind CSS v4).
- Setup `@supabase/ssr` client (browser, server, dan `proxy.ts` / `middleware.ts` auth guard).
- Membuat skrip migrasi SQL: semua tabel, fungsi RPC (`create_order_atomic`, `cancel_order_and_restore_stock`, `get_order_tracking`, `is_admin`), kebijakan RLS, bucket Storage `store-assets`, dan `seed.sql` Toko Madu.
- Implementasi helper validasi env & endpoint `/api/health`.

### Fase 2 — Theme Engine & Storefront Publik
- Setup Global Theme Provider berbasis CSS variables dari `store_settings` + cache revalidation.
- Bangun komponen Layout Publik (Navbar, Footer, Announcement Bar).
- Bangun **Beranda** (Hero Section dinamis, Keunggulan Toko, Produk Unggulan).
- Bangun **Katalog Produk (`/produk`)** dengan Search, Filter (Kategori, Harga, Ready Stock), dan Sort terhubung URL params.
- Bangun **Detail Produk (`/produk/[slug]`)** dengan galeri gambar, pemilih varian interaktif, dan tabel spesifikasi fleksibel.

### Fase 3 — Keranjang, Checkout WhatsApp & Lacak Pesanan
- Implementasi Cart Context + `localStorage` persistence + Slide-over Cart Drawer.
- Implementasi Halaman Checkout (`/checkout`) + Server Action pemanggil `create_order_atomic` + generator link `wa.me` + halaman sukses/fallback WhatsApp.
- Implementasi Halaman Lacak Pesanan (`/lacak`) terhubung ke `get_order_tracking` dengan stepper status & tombol salin resi.

### Fase 4 — Dashboard Admin Non-Programmer
- Halaman Login Admin (`/admin/login`) & proteksi rute `/admin/*`.
- Ringkasan Dashboard (`/admin`) dengan metrik real-time & daftar stok menipis.
- Manajemen Pesanan (`/admin/pesanan`) dengan update status, input resi, pembatalan pengembalian stok, dan tombol chat WA pembeli.
- Manajemen Produk (`/admin/produk`) termasuk **Quick Stock Editor** dan komponen **Client-Side WebP Image Uploader**.
- Halaman Pengaturan & Kustomisasi Toko (`/admin/pengaturan`) dengan 4 tab visual (Identitas, Tema, Hero/Beranda, Checkout/WA) + `revalidatePath`/`updateTag` otomatis.

### Fase 5 — Pengujian & Deployment Gratis
- Verifikasi alur E2E: belanja madu -> cek stok berkurang -> checkout WA -> lacak order -> update resi di admin -> cek lacak order berubah -> tes pembatalan kembalikan stok.
- Audit responsivitas mobile (375px) & desktop, serta uji performa (Lighthouse) dan batas ukuran gambar WebP.
- Deploy ke **Vercel Hobby**, hubungkan Environment Variables Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `PUBLISHABLE_KEY`), atur keep-alive cron untuk `/api/health`.

---

## 11. Kriteria Keberhasilan (Acceptance Criteria / DoD)

- [ ] Pemilik toko non-programmer dapat mengubah Nama Toko, Nomor WA, Warna Tema, Judul & Gambar Hero dari `/admin/pengaturan` dan perubahan langsung tampil di halaman publik tanpa edit kode atau redeploy.
- [ ] Pembeli dapat mencari produk, menyaring berdasarkan kategori/harga/ketersediaan stok, dan mengurutkan produk di `/produk`.
- [ ] Pembeli dapat menambah produk lintas varian ke keranjang, menutup browser, dan keranjang tetap tersimpan.
- [ ] Saat checkout berhasil, order tersimpan di Supabase dengan harga tervalidasi server, stok varian berkurang atomik, dan pembeli diarahkan ke WhatsApp dengan format pesan rapi beserta kode lacak order.
- [ ] Halaman `/lacak` hanya menampilkan info pesanan apabila Kode Order dan 4 digit akhir No. WA sesuai, serta menampilkan nomor resi setelah diinput admin.
- [ ] Pembatalan order oleh admin otomatis mengembalikan stok varian ke database.
- [ ] Gambar yang diupload admin otomatis terkompres ke format WebP ($\le 300\text{ KB}$) sebelum masuk Supabase Storage.
- [ ] Aplikasi berjalan stabil pada paket gratis Vercel dan Supabase tanpa bergantung pada fitur berbayar.

---

## 12. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Pop-up `wa.me` diblokir oleh browser HP saat redirect otomatis | Pembeli mengira pesanan belum terkirim ke penjual. | Setelah `create_order_atomic` sukses, tampilkan halaman konfirmasi yang selalu memiliki tombol besar **"Buka WhatsApp Sekarang"** dan salin teks pesan manual jika perlu. |
| Pembeli checkout tapi tidak jadi kirim chat WA / batal bayar | Stok produk tertahan/habis padahal barang masih ada di gudang. | Di admin pesanan `Menunggu Konfirmasi`, tampilkan umur pesanan (misal *"Dibuat 2 hari lalu"*) dan sediakan tombol jelas **"Batalkan & Kembalikan Stok"**. |
| Pemilik toko lupa cara mengedit sesuatu di Admin | Kesalahan input atau tampilan beranda berantakan. | Sediakan nilai default aman (*fallback*) di kode jika kolom kosong, teks petunjuk di tiap form, dan validasi agar upload gambar/teks tidak merusak layout. |
| Supabase Free terjeda karena 7 hari tanpa trafik | Website tidak dapat menampilkan produk/checkout. | Pasang `GET /api/health` + pengingat cron eksternal setiap 3 hari. |
