'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { compressToWebp } from '@/lib/image-compress';

export function WebpImageUploader({ value, onChange, max = 4, folder = 'products' }: { value: string[]; onChange: (urls: string[]) => void; max?: number; folder?: string }) {
  const [busy, setBusy] = useState(false);
  async function upload(files: FileList | null) { if (!files) return; setBusy(true); try { const urls = [...files].slice(0, max - value.length).map(async file => { const blob = await compressToWebp(file); const path = `${folder}/${crypto.randomUUID()}.webp`; const { error } = await createClient().storage.from('store-assets').upload(path, blob, { contentType: 'image/webp', upsert: false }); if (error) throw error; return createClient().storage.from('store-assets').getPublicUrl(path).data.publicUrl; }); onChange([...value, ...(await Promise.all(urls))]); } finally { setBusy(false); } }
  return <div className="space-y-3"><label className="block rounded-xl border-2 border-dashed p-6 text-center cursor-pointer"><input type="file" accept="image/*" multiple={max > 1} className="sr-only" onChange={e => upload(e.target.files)} />{busy ? 'Mengunggah...' : `Pilih foto (maksimal ${max})`}</label><div className="flex flex-wrap gap-3">{value.map((url, i) => <div key={url} className="relative"><img src={url} alt="Pratinjau" className="h-24 w-24 rounded-lg object-cover" /><button type="button" className="absolute right-1 top-1 rounded bg-white px-1" onClick={() => onChange(value.filter((_, n) => n !== i))}>×</button>{i > 0 && <button type="button" className="mt-1 text-xs underline" onClick={() => onChange([url, ...value.filter((_, n) => n !== i)])}>Jadikan sampul</button>}</div>)}</div></div>;
}
