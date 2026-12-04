import { cacheLife, cacheTag } from 'next/cache';
import { createPublicClient, getServerSupabaseEnv } from '@/lib/supabase/server';
import type { StoreSettings } from '@/types/database';

const fallbackSettings: StoreSettings = {
  id: 1,
  store_name: 'Madu Hutan Nusantara',
  tagline: 'Murni langsung dari panen',
  logo_url: '',
  favicon_url: '',
  whatsapp_number: '',
  address: '',
  business_hours: '',
  announcement_text: '',
  announcement_active: false,
  theme_config: { preset: 'honey', primary_color: '#D97706', accent_color: '#B45309', radius_style: 'soft' },
  hero_config: { show_hero: true, badge: '100% Madu Murni Nusantara', title: 'Madu Murni untuk Keluarga', subtitle: 'Langsung dari panen pilihan.', image_url: '', cta_primary_text: 'Belanja Sekarang', cta_secondary_text: 'Konsultasi via WA' },
  highlights_config: { show_highlights: true, items: [] },
  checkout_config: { delivery_options: ['Kirim Ekspedisi'], wa_greeting: 'Halo, saya ingin memesan:', wa_footer: 'Terima kasih.', payment_accounts: [] },
  social_links: { instagram: '', tiktok: '', maps_url: '' },
  updated_at: new Date(0).toISOString(),
};

export async function getStoreSettings(): Promise<StoreSettings> {
  'use cache';
  cacheLife('minutes');
  cacheTag('store-settings');
  const { isConfigured } = getServerSupabaseEnv();
  if (!isConfigured) return fallbackSettings;
  try {
    const { data, error } = await createPublicClient().from('store_settings').select('*').eq('id', 1).maybeSingle();
    return error || !data ? fallbackSettings : (data as StoreSettings);
  } catch {
    return fallbackSettings;
  }
}
