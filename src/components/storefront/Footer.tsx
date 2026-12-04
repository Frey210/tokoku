import Link from 'next/link';
import { ExternalLink, MapPin, Clock3 } from 'lucide-react';
import type { StoreSettings } from '@/types/database';

export function Footer({ settings }: { settings: StoreSettings }) {
  return <footer className="mt-20 border-t border-[var(--brand-border)] bg-[var(--brand-muted)]"><div className="container-store grid gap-10 py-12 sm:grid-cols-3"><div><h2 className="font-[var(--font-calistoga)] text-2xl">{settings.store_name}</h2><p className="mt-3 max-w-sm text-sm text-[var(--brand-fg-muted)]">{settings.tagline}</p></div><div className="space-y-3 text-sm text-[var(--brand-fg-muted)]"><p className="flex gap-2"><MapPin size={18} />{settings.address || 'Melayani pengiriman ke seluruh Indonesia'}</p><p className="flex gap-2"><Clock3 size={18} />{settings.business_hours || 'Senin–Sabtu, 08.00–17.00'}</p></div><div><h3 className="font-semibold">Jelajahi</h3><div className="mt-3 flex flex-col gap-2 text-sm"><Link href="/produk">Katalog Produk</Link><Link href="/lacak">Lacak Pesanan</Link>{settings.social_links.instagram && <a href={settings.social_links.instagram} className="flex items-center gap-2"><ExternalLink size={16} />Instagram</a>}</div></div></div><div className="border-t border-[var(--brand-border)] py-5 text-center text-xs text-[var(--brand-fg-muted)]">© 2026 {settings.store_name}. Murni dari alam.</div></footer>;
}
