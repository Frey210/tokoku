import { Suspense } from 'react';
import AdminRuntime from './AdminRuntime';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="min-h-screen bg-gray-50 p-8">Memuat admin...</div>}><AdminRuntime>{children}</AdminRuntime></Suspense>;
}
