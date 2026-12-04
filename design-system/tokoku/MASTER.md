# Design System Master File — Tokoku

> **LOGIC:** Saat membangun halaman tertentu, cek `design-system/tokoku-admin/pages/[page-name].md` terlebih dahulu. Jika tidak ada, ikuti aturan Master ini dan `PRD.md`.

**Project:** Tokoku (Personal Marketplace — Default Starter: Toko Madu)
**Updated:** 2026-12-04
**Category:** Artisan Food & Natural E-Commerce (White-label Customizable)

---

## Global Rules

### 1. Dynamic Theme Tokens (Default: Warm Honey Amber)

Seluruh komponen Storefront **wajib** memakai CSS variables (`var(--brand-*)`) agar perubahan tema dari `/admin/pengaturan` langsung bekerja tanpa edit kode. Nilai default di `:root`:

| Role | Default Hex | CSS Variable | Kontras & Catatan |
|------|-------------|--------------|-------------------|
| Primary | `#B45309` | `--brand-primary` | Amber-700 (5.02:1 dengan teks putih `#FFFFFF`, WCAG AA) |
| Primary Hover | `#92400E` | `--brand-primary-hover` | Amber-800 |
| On Primary | `#FFFFFF` | `--brand-on-primary` | Putih bersih |
| Accent | `#D97706` | `--brand-accent` | Warm honey amber untuk badge/highlight (teks gelap `#1C1917` di atasnya) |
| Soft Tint | `#FEF3C7` | `--brand-tint` | Amber-100 untuk chip aktif & sorotan lembut |
| Background | `#FFFDF7` | `--brand-bg` | Krem hangat alami |
| Surface / Card | `#FFFFFF` | `--brand-surface` | Putih bersih agar foto produk menonjol |
| Muted Surface | `#FAF5EA` | `--brand-muted` | Krem sekunder untuk header tabel/footer |
| Foreground | `#1C1917` | `--brand-fg` | Stone-900 (kontras >15:1) |
| Muted Foreground | `#57534E` | `--brand-fg-muted` | Stone-600 (kontras 7.1:1) |
| Border | `#E7DEC8` | `--brand-border` | Warm neutral 1px border |
| Radius Card | `14px` | `--radius-card` | `14px` (*soft*) atau `4px` (*sharp* dari `theme_config.radius_style`) |
| Radius Button | `10px` | `--radius-btn` | `10px` (*soft*) atau `4px` (*sharp*) |

### 2. Typography

- **Display / Headings:** `Calistoga` (human warmth, artisan organic personality, serif display tegas namun ramah)
- **Body / UI:** `Inter` (keterbacaan tinggi untuk katalog harga, varian, form checkout, dan dashboard admin)
- **Tabular / Code / Resi:** `JetBrains Mono` (hanya untuk Kode Order `TKK-...`, Nomor Resi, dan `tabular-nums` pada angka harga/stok)
- **Skala & Aturan:**
  - Body minimum `16px` (`1rem`), line-height `1.6`, panjang baris konten `60–72ch`.
  - Tracking heading maks `-0.02em`, gunakan `text-wrap: balance` pada judul hero & judul produk.
  - Harga & stok wajib pakai `tabular-nums`.

### 3. Craft & Visual Discipline (Impeccable + UI/UX Pro Max)

- **Elevation Tunggal:** Pilih `1px solid var(--brand-border)` ATAU shadow lembut `0 8px 24px -8px rgba(28, 25, 23, 0.08)` — jangan gabungkan border tebal + shadow besar.
- **Ikon:** Gunakan `lucide-react` secara konsisten (`strokeWidth={1.75}`). **Dilarang** memakai emoji sebagai ikon UI/navigasi.
- **Interaksi & Touch:** Semua target klik/sentuh di mobile minimal `44×44px`, beri `cursor-pointer`, transisi halus `150–250ms` (`ease-out`), dan hormati `prefers-reduced-motion`.
- **Browser Surfaces:** Tema-kan `::selection`, focus ring (`outline: 2px solid var(--brand-primary); outline-offset: 2px`), dan scrollbar lembut sesuai palet.
- **Anti-Slop:**
  - Jangan gunakan gradient text pada heading.
  - Jangan gunakan card bersarang (*card inside card inside card*).
  - Jangan tambahkan label/kicker berulang di atas setiap heading bagian.
  - Semua placeholder gambar produk wajib rapi (warm muted box + ikon Lucide `Package`/`Sparkles`, bukan kotak abu-abu rusak).

### 4. Pre-Delivery Checklist

- [ ] Tidak ada warna hex hardcoded yang mengabaikan `--brand-*` pada komponen storefront utama.
- [ ] Seluruh ikon berasal dari `lucide-react` (bukan emoji).
- [ ] Kontras teks ≥ 4.5:1, focus ring keyboard jelas, tidak ada horizontal scroll pada lebar `375px`.
- [ ] Harga & jumlah menggunakan `tabular-nums`.
