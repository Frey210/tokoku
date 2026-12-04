'use server';
import { z } from 'zod'; import { createClient } from '@/lib/supabase/server';
export async function trackOrder(input:unknown){const p=z.object({code:z.string().trim().min(1),phoneLast4:z.string().regex(/^\d{4}$/)}).safeParse(input); if(!p.success)return {error:'Kode dan 4 digit WA tidak valid'}; const {data,error}=await (await createClient()).rpc('get_order_tracking',{p_order_code:p.data.code,p_phone_last4:p.data.phoneLast4}); return error||!data?{error:'Pesanan tidak ditemukan, periksa kode dan 4 digit akhir WA'}:{data};}
