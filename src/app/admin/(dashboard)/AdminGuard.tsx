import { connection } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';

export default async function AdminGuard({ children }: { children: React.ReactNode }) { await connection(); await requireAdmin(); return children; }
