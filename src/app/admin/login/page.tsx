import { Suspense } from 'react';
import LoginForm from './LoginForm';

export default function LoginPage() { return <main className="min-h-screen grid place-items-center bg-amber-50 p-6"><Suspense fallback={<p>Memuat...</p>}><LoginForm /></Suspense></main>; }
