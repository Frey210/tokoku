'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { requireAdmin } from '@/lib/admin-auth';
import { createClient } from '@/lib/supabase/server';
export async function saveStoreSettings(input: Record<string,unknown>){await requireAdmin();const db=await createClient();const {error}=await db.from('store_settings').update(input).eq('id',1);if(error)throw new Error(error.message);revalidatePath('/','layout');updateTag('store-settings');}
