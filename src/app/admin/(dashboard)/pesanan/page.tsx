import { requireAdmin } from '@/lib/admin-auth';
import { createClient } from '@/lib/supabase/server';
import OrdersManager from '@/components/admin/OrdersManager';
export default async function OrdersPage() { await requireAdmin(); const db=await createClient(); const {data:orders}=await db.from('orders').select('*').order('created_at',{ascending:false}); return <><h1 className="text-3xl font-bold">Pesanan Masuk</h1><p className="mb-6 mt-1 text-gray-600">Periksa dan perbarui pesanan pelanggan.</p><OrdersManager orders={orders ?? []}/></> }
