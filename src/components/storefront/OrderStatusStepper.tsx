import type { OrderStatus } from '@/types/database';
const steps:[OrderStatus,string][]=[['pending','Menunggu Konfirmasi'],['processing','Diproses / Dikemas'],['shipped','Dikirim'],['completed','Selesai']];
export function OrderStatusStepper({status}:{status:OrderStatus}){if(status==='cancelled')return <p className="font-bold text-red-600">Dibatalkan</p>; const n=steps.findIndex(([s])=>s===status); return <ol className="grid gap-2">{steps.map(([s,label],i)=><li key={s} className={i<=n?'font-bold text-amber-700':'text-gray-400'}>{i<=n?'●':'○'} {label}</li>)}</ol>;}
