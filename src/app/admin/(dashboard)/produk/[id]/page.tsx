import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ProductForm } from '@/components/admin/ProductForm';
export default async function EditProductPage({params}:{params:Promise<{id:string}>}){await connection(); const {id}=await params;const db=await createClient();const {data}=await db.from('products').select('*, product_variants(*)').eq('id',id).single();if(!data)notFound();return <main className="mx-auto max-w-3xl p-6"><h1 className="mb-6 text-2xl font-bold">Edit produk</h1><ProductForm product={{...data,variants:data.product_variants??[]}}/></main>}
