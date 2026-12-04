'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export function ProductFilters({ categories }: { categories: { name: string; slug: string }[] }) {
  const router = useRouter(); const pathname = usePathname(); const params = useSearchParams();
  function set(key: string, value: string) { const next = new URLSearchParams(params.toString()); if (value) next.set(key, value); else next.delete(key); router.push(`${pathname}?${next}`); }
  return <div className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
    <input defaultValue={params.get('q') ?? ''} onKeyDown={(e) => { if (e.key === 'Enter') set('q', e.currentTarget.value); }} placeholder="Cari produk..." className="rounded-xl border px-3 py-2 lg:col-span-2" />
    <select value={params.get('kategori') ?? ''} onChange={(e) => set('kategori', e.target.value)} className="rounded-xl border px-3 py-2"><option value="">Semua kategori</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
    <input defaultValue={params.get('min') ?? ''} onBlur={(e) => set('min', e.target.value)} type="number" placeholder="Harga minimum" className="rounded-xl border px-3 py-2" />
    <input defaultValue={params.get('max') ?? ''} onBlur={(e) => set('max', e.target.value)} type="number" placeholder="Harga maksimum" className="rounded-xl border px-3 py-2" />
    <select value={params.get('sort') ?? 'featured'} onChange={(e) => set('sort', e.target.value)} className="rounded-xl border px-3 py-2"><option value="featured">Paling sesuai</option><option value="newest">Terbaru</option><option value="price_asc">Harga terendah</option><option value="price_desc">Harga tertinggi</option></select>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={params.get('stok') === 'ready'} onChange={(e) => set('stok', e.target.checked ? 'ready' : '')} /> Hanya stok tersedia</label>
    <button onClick={() => router.push(pathname)} className="text-left text-sm font-semibold text-amber-700">Reset filter</button>
  </div>;
}
