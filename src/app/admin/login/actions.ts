'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function login(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) return { error: 'Email dan kata sandi wajib diisi.' };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: 'Email atau kata sandi salah.' };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Sesi masuk gagal.' };
  const { data: admin } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
  if (!admin) { await supabase.auth.signOut(); return { error: 'Akun ini bukan akun pemilik toko.' }; }
  redirect('/admin');
}
