import { ShieldCheck, FlaskConical, PackageCheck, Truck } from 'lucide-react';
import type { HighlightsConfig } from '@/types/database';

const icons = { shield: ShieldCheck, flask: FlaskConical, package: PackageCheck, truck: Truck };
export function HighlightsSection({ config }: { config: HighlightsConfig }) {
  if (!config.show_highlights || !config.items.length) return null;
  return <section className="container-store py-8"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{config.items.slice(0, 4).map((item) => { const Icon = icons[item.icon as keyof typeof icons] ?? ShieldCheck; return <article key={`${item.title}-${item.description}`} className="rounded-[var(--radius-card)] border border-[var(--brand-border)] bg-[var(--brand-surface)] p-5"><Icon className="text-[var(--brand-primary)]" size={24} /><h2 className="mt-4 font-semibold">{item.title}</h2><p className="mt-1 text-sm text-[var(--brand-fg-muted)]">{item.description}</p></article>; })}</div></section>;
}
