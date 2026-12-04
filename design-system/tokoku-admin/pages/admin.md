# Page Design Override: Admin Dashboard (`/admin/*`)

**Mode:** Operate (Pemilik toko menyelesaikan tugas harian dengan cepat dan bebas bingung)
**Target Pengguna:** Pemilik toko non-programmer di HP maupun desktop pada pencahayaan siang hari.

## Override Aturan dari Master

1. **Light Clean Operational Surface (Bukan Dark Glassmorphism):**
   - Latar utama: `#F8FAFC` (`slate-50`)
   - Panel & kartu kerja: `#FFFFFF` dengan `border: 1px solid #E2E8F0` dan radius `12px`
   - Teks utama: `#0F172A`, teks keterangan/helper: `#475569`
   - Aksi primer: `#B45309` (konsisten dengan brand) atau `#0F172A` untuk aksi netral; status sukses `#15803D`, peringatan stok menipis `#B45309`, bahaya/batal `#DC2626` (selalu disertai teks & ikon, bukan warna saja).
2. **Tipografi Operasional:**
   - Gunakan `Inter` sebagai font utama di seluruh Admin (termasuk judul bagian agar lebih ringkas dan mudah dipindai) dan `JetBrains Mono` khusus Kode Order & Resi.
3. **Ergonomi Non-Programmer:**
   - Label input selalu berada di atas field (bukan placeholder-only) + 1 baris *helper text* singkat berbahasa Indonesia sehari-hari.
   - Tinggi input & tombol minimal `44px` agar nyaman diketuk dari layar HP.
   - Aksi berbahaya (*Batalkan Pesanan*, *Hapus Produk*) selalu terpisah secara visual dan memerlukan konfirmasi singkat.
   - Quick Stock Control (`-` `[angka]` `+` + Simpan) harus langsung terlihat di daftar produk tanpa membuka modal/halaman baru.
