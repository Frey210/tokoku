import { cacheLife, cacheTag } from 'next/cache';
import { createPublicClient, getServerSupabaseEnv } from '@/lib/supabase/server';
import type { Category, ProductWithVariants } from '@/types/database';

type CatalogParams = { q?: string; category?: string; min?: number; max?: number; inStock?: boolean; sort?: string };

async function query<T>(work: () => PromiseLike<{ data: T | null; error: unknown }>, fallback: T): Promise<T> {
  if (!getServerSupabaseEnv().isConfigured) return fallback;
  try { const result = await work(); return result.error || result.data == null ? fallback : result.data; } catch { return fallback; }
}

export async function getActiveCategories(): Promise<Category[]> {
  'use cache'; cacheLife('minutes'); cacheTag('categories');
  return query(() => createPublicClient().from('categories').select('*').eq('is_active', true).order('sort_order'), []);
}

export async function getFeaturedProducts(limit = 8): Promise<ProductWithVariants[]> {
  'use cache'; cacheLife('minutes'); cacheTag('products');
  return query(() => createPublicClient().from('products').select('*, variants:product_variants(*), categories(*)').eq('is_active', true).eq('is_featured', true).limit(limit), []) as Promise<ProductWithVariants[]>;
}

export async function getCatalogProducts(params: CatalogParams = {}): Promise<ProductWithVariants[]> {
  'use cache'; cacheLife('minutes'); cacheTag('products');
  const client = createPublicClient();
  let request = client.from('products').select(params.category
    ? '*, variants:product_variants(*), category:categories!inner(*)'
    : '*, variants:product_variants(*), category:categories(*)').eq('is_active', true);
  if (params.q) request = request.or(`name.ilike.%${params.q}%,short_description.ilike.%${params.q}%`);
  if (params.category) request = request.eq('category.slug', params.category);
  if (params.sort === 'newest') request = request.order('created_at', { ascending: false });
  else request = request.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
  const rows = await query(() => request, []) as unknown as ProductWithVariants[];
  return rows.filter((p) => { const prices = p.variants?.map((v) => v.price) ?? []; const stocks = p.variants?.map((v) => v.stock) ?? []; return (!params.min || Math.min(...prices) >= params.min) && (!params.max || Math.min(...prices) <= params.max) && (!params.inStock || stocks.some((s) => s > 0)); });
}

export async function getProductBySlug(slug: string): Promise<ProductWithVariants | null> {
  'use cache'; cacheLife('minutes'); cacheTag('products');
  return query(() => createPublicClient().from('products').select('*, variants:product_variants(*), category:categories(*)').eq('slug', slug).eq('is_active', true).maybeSingle(), null) as Promise<ProductWithVariants | null>;
}
