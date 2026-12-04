'use client';

import Link from 'next/link';
import { Menu, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { CartButton } from './CartButton';
import type { StoreSettings } from '@/types/database';

export function Navbar({ settings }: { settings: StoreSettings }) {
  const { totalItems } = useCart();
  return <header className="sticky top-0 z-30 border-b border-[var(--brand-border)] bg-[color:var(--brand-bg)]/95 backdrop-blur">
    <div className="container-store flex min-h-18 items-center justify-between gap-4">
      <Link href="/" className="flex items-center gap-3" aria-label="Beranda">
        {settings.logo_url ? <img src={settings.logo_url} alt="" className="h-10 w-10 rounded-full object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--brand-tint)] text-[var(--brand-primary)]"><ShoppingBag size={20} /></span>}
        <span><strong className="block font-[var(--font-calistoga)] text-lg leading-tight">{settings.store_name}</strong><small className="hidden text-xs text-[var(--brand-fg-muted)] sm:block">{settings.tagline}</small></span>
      </Link>
      <nav className="hidden items-center gap-7 text-sm font-semibold md:flex"><Link href="/">Beranda</Link><Link href="/produk">Katalog Produk</Link><Link href="/lacak">Lacak Pesanan</Link></nav>
      <div className="flex items-center gap-2"><CartButton /><button className="grid h-11 w-11 place-items-center md:hidden" aria-label={`Menu, ${totalItems} item di keranjang`}><Menu size={22} /></button></div>
    </div>
  </header>;
}
