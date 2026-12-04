'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import type { ProductWithVariants } from '@/types/database';
import { formatRupiah } from '@/lib/utils';
import { useCart } from '@/context/CartContext';

export function ProductCard({ product }: { product: ProductWithVariants }) {
  const { addItem } = useCart();
  const variants = product.variants.filter((variant) => variant.is_active);
  const first = variants[0];
  const min = variants.length ? Math.min(...variants.map((v) => v.price)) : 0;
  const max = variants.length ? Math.max(...variants.map((v) => v.price)) : 0;
  const out = !variants.some((v) => v.stock > 0);
  const low = !out && variants.some((v) => v.stock <= v.low_stock_threshold);
  const image = product.images?.[0];

  return (
    <article className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <Link href={`/produk/${product.slug}`} className="relative block aspect-square overflow-hidden bg-amber-50">
        {image ? <img src={image} alt={product.name} className="h-full w-full object-cover transition group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-5xl">🍯</div>}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {product.badge_text && <span className="rounded-full bg-amber-600 px-3 py-1 text-xs font-semibold text-white">{product.badge_text}</span>}
          {out ? <span className="rounded-full bg-stone-700 px-3 py-1 text-xs font-semibold text-white">Habis</span> : low && <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-800">Stok menipis</span>}
        </div>
      </Link>
      <div className="p-4">
        <Link href={`/produk/${product.slug}`}><h3 className="font-semibold text-stone-900">{product.name}</h3></Link>
        <p className="mt-1 line-clamp-2 text-sm text-stone-500">{product.short_description}</p>
        <p className="mt-3 font-bold text-amber-700">{variants.length > 1 ? `Mulai ${formatRupiah(min)}` : formatRupiah(min)}{variants.length > 1 && max !== min ? ` – ${formatRupiah(max)}` : ''}</p>
        <button disabled={out} onClick={() => first && addItem({ productId: product.id, variantId: first.id, productName: product.name, variantName: first.name, slug: product.slug, imageUrl: image ?? '', price: first.price, maxStock: first.stock })} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-stone-300">
          {out ? 'Stok habis' : variants.length > 1 ? 'Pilih Varian' : <><ShoppingCart size={16} /> + Keranjang</>}
        </button>
      </div>
    </article>
  );
}
