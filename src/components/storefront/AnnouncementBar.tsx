import type { StoreSettings } from '@/types/database';

export function AnnouncementBar({ settings }: { settings: StoreSettings }) {
  if (!settings.announcement_active || !settings.announcement_text) return null;
  return <div className="bg-[var(--brand-primary)] px-4 py-2 text-center text-sm font-medium text-[var(--brand-on-primary)]">{settings.announcement_text}</div>;
}
