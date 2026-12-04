import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
export const instant = false;
import { getProductBySlug } from '@/lib/queries/products';
import { ProductGallery } from '@/components/storefront/ProductGallery';
import { VariantSelector } from '@/components/storefront/VariantSelector';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const product = await getProductBySlug((await params).slug); return { title: product?.name ?? 'Produk', description: product?.short_description }; }
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) { const product = await getProductBySlug((await params).slug); if (!product) notFound(); const variants = product.variants.filter((v) => v.is_active); return <section className="mx-auto max-w-7xl px-4 py-10"><div className="grid gap-10 lg:grid-cols-2"><ProductGallery images={product.images} name={product.name} /><div><p className="text-sm font-semibold uppercase tracking-widest text-amber-700">{product.category?.name}</p><h1 className="mt-2 text-4xl font-bold text-stone-900">{product.name}</h1><p className="mt-4 text-lg text-stone-600">{product.description || product.short_description}</p><div className="mt-8"><VariantSelector variants={variants} product={product} /></div></div></div>{product.attributes?.length > 0 && <div className="mt-14 max-w-2xl"><h2 className="text-2xl font-bold">Detail produk</h2><dl className="mt-4 divide-y rounded-2xl border">{product.attributes.map((a) => <div key={a.label} className="grid grid-cols-2 gap-4 p-4"><dt className="font-medium text-stone-500">{a.label}</dt><dd>{a.value}</dd></div>)}</dl></div>}</section>; }
