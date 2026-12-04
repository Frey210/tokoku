import { NextResponse } from 'next/server';
import { createPublicClient, getServerSupabaseEnv } from '@/lib/supabase/server';

export async function GET() {
  const { isConfigured } = getServerSupabaseEnv();
  if (!isConfigured) return NextResponse.json({ ok: true, database: 'unconfigured' });
  try {
    const { error } = await createPublicClient().from('store_settings').select('id').limit(1);
    if (error) return NextResponse.json({ ok: false, database: 'unavailable' }, { status: 503 });
    return NextResponse.json({ ok: true, database: 'connected' });
  } catch { return NextResponse.json({ ok: false, database: 'unavailable' }, { status: 503 }); }
}
