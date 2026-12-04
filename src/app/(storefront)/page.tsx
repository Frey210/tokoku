import { cacheLife, cacheTag } from 'next/cache';
import { HeroSection } from '@/components/storefront/HeroSection';
import { HighlightsSection } from '@/components/storefront/HighlightsSection';
import { FeaturedProducts } from '@/components/storefront/FeaturedProducts';
import type { ProductWithVariants } from '@/types/database';
import { createPublicClient } from '@/lib/supabase/server';

export default async function StorefrontHome() {
  'use cache';
  cacheLife('minutes');
  cacheTag('products', 'store-settings');
  let products: ProductWithVariants[] = [];
  try { const db = createPublicClient(); const { data } = await db.from('products').select('*, product_variants(*)').eq('is_active', true).eq('is_featured', true).order('created_at', { ascending: false }).limit(8); products = ((data ?? []) as Array<Record<string, unknown>>).map((p) => ({ ...p, variants: p.product_variants ?? [] })) as unknown as ProductWithVariants[]; } catch { /* fallback empty state */ }
  const store = { id: 1, store_name: 'Madu Hutan Nusantara', tagline: 'Murni langsung dari panen', logo_url: '', favicon_url: '', whatsapp_number: '', address: '', business_hours: '', announcement_text: '', announcement_active: false, theme_config: { preset: 'honey' as const, primary_color: '#B45309', accent_color: '#D97706', radius_style: 'soft' as const }, hero_config: { show_hero: true, badge: '100% Madu Murni Nusantara', title: 'Kebaikan alam dalam setiap tetes.', subtitle: 'Madu pilihan dari panen terbaik, tanpa campuran.', image_url: '', cta_primary_text: 'Belanja Sekarang', cta_secondary_text: 'Konsultasi via WA' }, highlights_config: { show_highlights: true, items: [] }, checkout_config: { delivery_options: [], wa_greeting: '', wa_footer: '', payment_accounts: [] }, social_links: { instagram: '', tiktok: '', maps_url: '' }, updated_at: '' };
  return <><HeroSection settings={store} /><HighlightsSection config={store.highlights_config} /><FeaturedProducts products={products} /></>;
}
