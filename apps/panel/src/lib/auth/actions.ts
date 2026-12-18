'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPanelSource } from '@/lib/data/panel-source';
import { EXAMPLE_PROFILE_COOKIE, isExampleProfileId } from './example-auth';
import { getAuthMode } from './mode';
import { supabaseServerClient } from './supabase-client';
import { signInStep, verifyStep, type AuthClient } from './supabase-flow';

/** Cliente de Supabase Auth que puede escribir las cookies de la sesión (acciones de servidor). */
async function authClient(): Promise<AuthClient> {
  const store = await cookies();
  return supabaseServerClient({
    getAll: () => store.getAll(),
    setAll: (list) => list.forEach(({ name, value, options }) => store.set(name, value, options)),
  }) as unknown as AuthClient;
}

/** Paso 1: correo y contraseña. Después, el código de la app (o su alta, la primera vez). */
export async function signInWithPassword(formData: FormData) {
  if (getAuthMode() !== 'supabase') redirect('/login');
  redirect(await signInStep(await authClient(), formData.get('email'), formData.get('password')));
}

/** Paso 2: el código de 6 cifras de la app de autenticación (TOTP). Sin él, no se entra (aal2). */
export async function verifyTotpCode(formData: FormData) {
  if (getAuthMode() !== 'supabase') redirect('/login');
  redirect(await verifyStep(await authClient(), formData.get('code'), formData.get('factorId')));
}

/**
 * Entrada con un perfil de ejemplo. Solo hace algo en `next dev` sin Supabase (modo "example"): en
 * cualquier otro caso no pone ninguna cookie y vuelve a /login.
 */
export async function signInWithExampleProfile(formData: FormData) {
  const profile = formData.get('profile');
  if (getAuthMode() !== 'example' || typeof profile !== 'string' || !isExampleProfileId(profile)) {
    redirect('/login');
  }
  const team = await getPanelSource().listTeam();
  if (!team.some((m) => m.id === profile && m.active)) redirect('/login');
  (await cookies()).set(EXAMPLE_PROFILE_COOKIE, profile, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
  redirect('/');
}

export async function signOut() {
  if (getAuthMode() === 'supabase') {
    // Cierra la sesión en Supabase (también invalida el token de renovación) y borra sus cookies.
    await (await authClient()).auth.signOut();
  }
  (await cookies()).delete(EXAMPLE_PROFILE_COOKIE);
  redirect('/login?salida=1');
}
