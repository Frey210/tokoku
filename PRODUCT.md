# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js (App Router) + TypeScript + Tailwind CSS v4 + Supabase (`@supabase/ssr`, PostgreSQL, Auth, Storage) — dipilih untuk target deploy gratis Vercel Hobby + Supabase Free Plan.

## Users

1. **Pemilik Toko (Admin Non-Programmer):** Pemilik UMKM (pengguna awal: toko madu) yang mengelola stok, pesanan masuk, nomor resi, dan tampilan toko dari HP maupun laptop tanpa keahlian pemrograman.
2. **Pembeli (Customer):** Konsumen ritel/reseller yang berbelanja cepat lewat HP tanpa perlu registrasi akun, mencari/filter produk, lalu checkout langsung ke WhatsApp pemilik toko dan melacak status pesanan.

## Product Purpose

Marketplace personal mandiri (tanpa potongan komisi pihak ketiga) yang mudah dikustomisasi sendiri oleh pemilik toko non-programmer melalui Admin Store Builder, dengan konfigurasi awal siap pakai untuk toko madu (*Madu Hutan Nusantara*).

## Positioning

Transparansi dan kemudahan pemesanan langsung ke WhatsApp pemilik toko yang tetap tercatat rapi di database: stok varian berkurang otomatis secara atomik saat order dibuat, pembeli mendapat kode lacak resmi tanpa perlu login, dan pemilik toko dapat mengubah tema, hero, produk, maupun rekening tanpa menyentuh kode.

## Operating Context

- Pembeli mengakses storefront dari tautan media sosial/WhatsApp di perangkat seluler (375px+) maupun desktop.
- Checkout mengarahkan pembeli ke WhatsApp dengan pesan terstruktur dan menyediakan layar konfirmasi cadangan (antisipasi blokir pop-up).
- Pemilik toko memperbarui stok saat panen datang lewat kontrol cepat (`-`/`+`) dan mengonfirmasi pembayaran via chat WhatsApp.

## Capabilities and Constraints

- Target deployment wajib berjalan di **Vercel Hobby (Free)** dan **Supabase Free Plan** (kompresi gambar WebP client-side maks 1200px, `images: { unoptimized: true }`, caching storefront + revalidasi on-demand, `/api/health` keep-alive anti-pause 7 hari).
- Pelacakan pesanan publik (`/lacak`) wajib memverifikasi Kode Pesanan + 4 digit akhir No. WA melalui RPC aman tanpa membocorkan alamat lengkap pembeli.
- Seluruh teks UI berbahasa Indonesia sehari-hari dan bebas istilah teknis bagi pemilik toko non-programmer.
- Tidak ada gateway pembayaran otomatis atau login pembeli pada versi MVP (konfirmasi pembayaran lewat WhatsApp).

## Brand Commitments

- Nama proyek starter: **Tokoku** (konfigurasi awal toko madu: *Madu Hutan Nusantara*, dapat diubah bebas dari `/admin/pengaturan`).
- Palet bawaan toko madu bernuansa hangat dan tepercaya (*Warm Honey Amber* di atas latar krem hangat, dapat diganti preset tema dari Admin).
- Pengaturan tampilan, produk, dan identitas wajib dipelihara secara dinamis di `store_settings` tanpa redeploy.

## Evidence on Hand

- Spesifikasi lengkap dan skema data terdokumentasi di `PRD.md` dan `TASKS.md`.
- Seed data awal 6 produk madu lintas varian (`250g`, `500g`, `1kg`, paket bundling) tersedia di skema seed untuk demonstrasi awal sebelum diisi foto asli pemilik toko. *(Klaim keaslian/testimoni bersifat placeholder demo hingga diganti pemilik toko lewat Admin).*

## Product Principles

1. **Non-Programmer First:** Setiap pengaturan toko dan stok bisa diubah lewat kontrol visual berbahasa Indonesia dengan teks bantuan jelas.
2. **Fast WhatsApp Conversion:** Tanpa kewajiban daftar akun; dari pilih varian hingga pesan WhatsApp tercatat hanya dalam beberapa ketukan.
3. **Atomic & Privacy-Safe Data:** Harga dan stok selalu dihitung di server; data pribadi pembeli tidak pernah terekspos ke publik.
4. **Zero-Cost Sustainable Architecture:** Desain aset, caching, dan query dibuat hemat kuota agar stabil di tier gratis.

## Accessibility & Inclusion

- Kontras teks minimal 4.5:1 (WCAG AA) pada seluruh preset tema default, target sentuh minimal 44×44px pada perangkat mobile, fokus keyboard terlihat jelas, dan mendukung `prefers-reduced-motion`.
