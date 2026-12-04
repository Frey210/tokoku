'use server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin-auth';
import { createClient } from '@/lib/supabase/server';
export async function updateOrderStatus(id:string,status:'processing'|'completed'|'shipped', courier_name='', tracking_number='') { await requireAdmin(); const db=await createClient(); const {data:o}=await db.from('orders').select('status_history').eq('id',id).single(); const history=Array.isArray(o?.status_history)?o.status_history:[]; const {error}=await db.from('orders').update({status,courier_name,tracking_number,status_history:[...history,{status,timestamp:new Date().toISOString(),note:'Status diperbarui admin'}]}).eq('id',id); if(error) throw new Error(error.message); revalidatePath('/admin/pesanan'); }
export async function cancelOrder(id:string) { await requireAdmin(); const db=await createClient(); const {error}=await db.rpc('cancel_order_and_restore_stock',{p_order_id:id,p_reason:'Dibatalkan oleh admin'}); if(error) throw new Error(error.message); revalidatePath('/admin/pesanan'); revalidatePath('/produk'); }
