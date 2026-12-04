import { connection } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default async function AdminRuntime({ children }: { children: React.ReactNode }) { await connection(); await requireAdmin(); return <div className="min-h-screen bg-gray-50 md:flex"><AdminSidebar /><main className="min-w-0 flex-1 p-5 md:p-8">{children}</main></div>; }
