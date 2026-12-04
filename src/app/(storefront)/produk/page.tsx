import { Suspense } from 'react';
import Catalog from './Catalog';

export default function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <section className="mx-auto max-w-7xl px-4 py-10">
    <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-widest text-amber-700">Katalog</p><h1 className="mt-2 text-4xl font-bold text-stone-900">Temukan produk pilihan</h1></div>
    <Suspense fallback={<div className="py-20 text-center text-stone-500">Memuat produk...</div>}><Catalog searchParams={searchParams} /></Suspense>
  </section>;
}
