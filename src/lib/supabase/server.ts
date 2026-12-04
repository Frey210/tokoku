import { createServerClient } from '@supabase/ssr';
import { createClient as createSupabaseJsClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export function getServerSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    '';
  return {
    url,
    key,
    isConfigured: Boolean(url && key && !url.includes('your-project-id')),
  };
}

export async function createClient() {
  const { url, key } = getServerSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component; session refresh is handled in proxy/middleware.
        }
      },
    },
  });
}

// Public cookieless client safe to use inside cached server queries (unstable_cache / static rendering)
export function createPublicClient() {
  const { url, key } = getServerSupabaseEnv();
  return createSupabaseJsClient(url, key, {
    auth: { persistSession: false },
  });
}
