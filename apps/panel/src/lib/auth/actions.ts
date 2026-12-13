'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { EXAMPLE_PROFILE_COOKIE, isExampleProfileId } from './example-auth';
import { getAuthMode } from './mode';

/**
 * Entrada con un perfil de ejemplo. Solo hace algo en `next dev` sin Supabase (modo "example"): en
 * cualquier otro caso no pone ninguna cookie y vuelve a /login.
 */
export async function signInWithExampleProfile(formData: FormData) {
  const profile = formData.get('profile');
  if (getAuthMode() !== 'example' || typeof profile !== 'string' || !isExampleProfileId(profile)) {
    redirect('/login');
  }
  (await cookies()).set(EXAMPLE_PROFILE_COOKIE, profile, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
  redirect('/');
}

export async function signOut() {
  (await cookies()).delete(EXAMPLE_PROFILE_COOKIE);
  redirect('/login?salida=1');
}
