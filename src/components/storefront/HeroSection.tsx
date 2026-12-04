import Link from 'next/link';
import { ArrowRight, MessageCircle, Sparkles } from 'lucide-react';
import type { HeroConfig, StoreSettings } from '@/types/database';
import { normalizePhoneTo62 } from '@/lib/utils';

export function HeroSection({ settings }: { settings: StoreSettings }) {
  const hero: HeroConfig = settings.hero_config;
  if (!hero.show_hero) return null;
  const wa = normalizePhoneTo62(settings.whatsapp_number);
  return <section className="container-store grid items-center gap-10 py-14 md:grid-cols-[1.02fr_.98fr] md:py-24"><div><p className="mb-5 inline-flex items-center gap-2 rounded-full bg-[var(--brand-tint)] px-4 py-2 text-sm font-semibold text-[var(--brand-primary)]"><Sparkles size={16} />{hero.badge}</p><h1 className="max-w-2xl font-[var(--font-calistoga)] text-5xl leading-[1.08] tracking-tight sm:text-6xl">{hero.title}</h1><p className="mt-6 max-w-xl text-lg text-[var(--brand-fg-muted)]">{hero.subtitle}</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/produk" className="inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-btn)] bg-[var(--brand-primary)] px-6 font-semibold text-white transition hover:bg-[var(--brand-primary-hover)]">{hero.cta_primary_text || 'Belanja Sekarang'}<ArrowRight size={18} /></Link>{wa && <a href={`https://wa.me/${wa}`} className="inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-btn)] border border-[var(--brand-border)] px-6 font-semibold"><MessageCircle size={18} />{hero.cta_secondary_text || 'Konsultasi via WA'}</a>}</div></div><div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-[var(--brand-tint)]">{hero.image_url ? <img src={hero.image_url} alt={hero.title} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center p-10 text-center"><Sparkles size={52} className="text-[var(--brand-accent)]" /><span className="font-[var(--font-calistoga)] text-2xl">Murni langsung dari panen</span></div>}</div></section>;
}
