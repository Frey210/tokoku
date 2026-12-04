'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils';
const variant = z.object({ name:z.string().min(1), price:z.coerce.number().int().nonnegative(), compare_at_price:z.coerce.number().int().nonnegative().nullable().optional(), stock:z.coerce.number().int().nonnegative(), low_stock_threshold:z.coerce.number().int().nonnegative() });
const product = z.object({ id:z.string().uuid().optional(), name:z.string().min(1), category_id:z.string().uuid().nullable().optional(), short_description:z.string(), description:z.string(), badge_text:z.string(), images:z.array(z.string()), attributes:z.array(z.object({label:z.string(),value:z.string()})), is_featured:z.boolean(), is_active:z.boolean(), variants:z.array(variant).min(1) });
function invalidate(){ revalidatePath('/'); revalidatePath('/produk'); updateTag('products'); }
export async function saveProduct(input: unknown) { await requireAdmin(); const data=product.parse(input); const db=await createClient(); const { variants, id, ...row }=data; const payload={...row, slug:slugify(data.name), updated_at:new Date().toISOString()}; const result=id ? await db.from('products').update(payload).eq('id',id).select('id').single() : await db.from('products').insert(payload).select('id').single(); if(result.error) throw new Error(result.error.message); if(id) await db.from('product_variants').delete().eq('product_id',id); const pid=result.data.id; const {error}=await db.from('product_variants').insert(variants.map((v,i)=>({...v,product_id:pid,sort_order:i,compare_at_price:v.compare_at_price ?? null}))); if(error) throw new Error(error.message); invalidate(); return pid; }
export async function updateStock(id:string, stock:number){ await requireAdmin(); z.string().uuid().parse(id); z.number().int().nonnegative().parse(stock); const db=await createClient(); const {error}=await db.from('product_variants').update({stock}).eq('id',id); if(error) throw new Error(error.message); invalidate(); }
export async function deleteProduct(id:string){ await requireAdmin(); const db=await createClient(); const {error}=await db.from('products').delete().eq('id',id); if(error) throw new Error(error.message); invalidate(); }
