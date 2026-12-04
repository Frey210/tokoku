import { connection } from 'next/server';
import { getActiveCategories, getCatalogProducts } from '@/lib/queries/products';
import { ProductCard } from '@/components/storefront/ProductCard';
import { ProductFilters } from '@/components/storefront/ProductFilters';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Catalog({ searchParams }: Props) {
  await connection();
  const p = await searchParams;
  const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  const products = await getCatalogProducts({ q: one(p.q), category: one(p.kategori), min: Number(one(p.min)) || undefined, max: Number(one(p.max)) || undefined, inStock: one(p.stok) === 'ready', sort: one(p.sort) });
  const categories = await getActiveCategories();

  return <>
    <ProductFilters categories={categories} />
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
    {!products.length && <div className="py-20 text-center text-stone-500">Produk tidak ditemukan. Coba ubah kata kunci atau filter.</div>}
  </>;
}
