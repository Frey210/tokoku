import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { createClient } from '@/lib/supabase/server';
import { QuickStockRow } from '@/components/admin/QuickStockRow';
import type { Product, ProductVariant } from '@/types/database';

type ProductRow = Product & { product_variants: ProductVariant[] };
export default async function ProductsPage(){await requireAdmin();const db=await createClient();const {data}=await db.from('products').select('*, product_variants(*)').order('created_at',{ascending:false});return <main className="mx-auto max-w-6xl space-y-6 p-6"><div className="flex items-center justify-between"><h1 className="text-2xl font-bold">Produk & stok</h1><Link className="rounded bg-amber-700 px-4 py-3 text-white" href="/admin/produk/baru">+ Tambah produk</Link></div><div className="grid gap-4">{((data ?? []) as ProductRow[]).map((p)=><article className="rounded-xl border bg-white p-4" key={p.id}><div className="flex gap-4"><img src={p.images?.[0]||'/placeholder.png'} alt="" className="h-20 w-20 rounded object-cover"/><div><h2 className="font-semibold">{p.name}</h2><p className="text-sm text-slate-600">{p.is_active?'Aktif':'Disembunyikan'}</p></div></div><div className="mt-4 space-y-2">{(p.product_variants??[]).map((v)=><QuickStockRow key={v.id} variant={v}/>)}</div><Link className="mt-3 inline-block underline" href={`/admin/produk/${p.id}`}>Edit produk</Link></article>)}</div></main>}
