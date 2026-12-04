import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ProductWithVariants } from '@/types/database';
import { ProductCard } from './ProductCard';

export function FeaturedProducts({ products }: { products: ProductWithVariants[] }) {
  return <section className="container-store py-16"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-widest text-[var(--brand-primary)]">Pilihan terbaik</p><h2 className="mt-2 font-[var(--font-calistoga)] text-4xl">Produk unggulan</h2></div><Link href="/produk" className="hidden items-center gap-2 text-sm font-semibold text-[var(--brand-primary)] sm:flex">Lihat semua produk <ArrowRight size={17} /></Link></div>{products.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <p className="rounded-[var(--radius-card)] border border-dashed border-[var(--brand-border)] p-8 text-center text-[var(--brand-fg-muted)]">Produk unggulan segera hadir.</p>}<Link href="/produk" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand-primary)] sm:hidden">Lihat semua produk <ArrowRight size={17} /></Link></section>;
}
