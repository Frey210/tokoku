export type RadiusStyle = 'soft' | 'sharp';
export type ThemePresetKey = 'honey' | 'herbal' | 'coffee' | 'minimal';

export interface ThemeConfig {
  preset: ThemePresetKey;
  primary_color: string;
  accent_color: string;
  radius_style: RadiusStyle;
}

export interface HeroConfig {
  show_hero: boolean;
  badge: string;
  title: string;
  subtitle: string;
  image_url: string;
  cta_primary_text: string;
  cta_secondary_text: string;
}

export interface HighlightItem {
  icon: string;
  title: string;
  description: string;
}

export interface HighlightsConfig {
  show_highlights: boolean;
  items: HighlightItem[];
}

export interface PaymentAccount {
  bank: string;
  account_number: string;
  account_name: string;
}

export interface CheckoutConfig {
  delivery_options: string[];
  wa_greeting: string;
  wa_footer: string;
  payment_accounts: PaymentAccount[];
}

export interface SocialLinks {
  instagram: string;
  tiktok: string;
  maps_url: string;
}

export interface StoreSettings {
  id: number;
  store_name: string;
  tagline: string;
  logo_url: string;
  favicon_url: string;
  whatsapp_number: string;
  address: string;
  business_hours: string;
  announcement_text: string;
  announcement_active: boolean;
  theme_config: ThemeConfig;
  hero_config: HeroConfig;
  highlights_config: HighlightsConfig;
  checkout_config: CheckoutConfig;
  social_links: SocialLinks;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface ProductAttribute {
  label: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  price: number;
  compare_at_price: number | null;
  stock: number;
  low_stock_threshold: number;
  sort_order: number;
  is_active: boolean;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  badge_text: string;
  images: string[];
  attributes: ProductAttribute[];
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductWithVariants extends Product {
  category?: Category | null;
  variants: ProductVariant[];
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'completed'
  | 'cancelled';

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name_snapshot: string;
  variant_name_snapshot: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  delivery_method: string;
  notes: string;
  status: OrderStatus;
  courier_name: string;
  tracking_number: string;
  total_amount: number;
  status_history: OrderStatusHistoryEntry[];
  created_at: string;
  updated_at: string;
}

export interface OrderWithItems extends Order {
  order_items: OrderItem[];
}

export interface CreateOrderAtomicResult {
  order_id: string;
  order_code: string;
  total_amount: number;
  customer_phone: string;
  items: Array<{
    product_name: string;
    variant_name: string;
    unit_price: number;
    quantity: number;
    subtotal: number;
  }>;
}

export interface OrderTrackingItem {
  product_name: string;
  variant_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface OrderTrackingResult {
  order_code: string;
  customer_name_masked: string;
  delivery_method: string;
  status: OrderStatus;
  courier_name: string;
  tracking_number: string;
  total_amount: number;
  status_history: OrderStatusHistoryEntry[];
  created_at: string;
  updated_at: string;
  items: OrderTrackingItem[];
}
