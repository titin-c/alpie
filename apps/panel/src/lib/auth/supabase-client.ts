// Cliente de Supabase Auth del servidor del panel (@supabase/ssr), solo con la URL y la clave
// pública (la clave de servicio no hace falta para entrar). La sesión va en cookies sb-* del propio
// dominio del panel (sin `domain`: no se comparten con la web), httpOnly y, fuera de local, Secure.
import 'server-only';
import { createServerClient } from '@supabase/ssr';

export type CookieStore = {
  getAll(): { name: string; value: string }[];
  /** En componentes de servidor no se pueden escribir cookies: el proxy ya renueva la sesión. */
  setAll?(cookies: { name: string; value: string; options: Record<string, unknown> }[]): void;
};

export function supabaseServerClient(store: CookieStore, env: NodeJS.ProcessEnv = process.env) {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Supabase Auth sin configurar en el panel.');
  return createServerClient(url, key, {
    cookieOptions: {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: env.NODE_ENV === 'production',
    },
    cookies: {
      getAll: () => store.getAll(),
      setAll(cookies) {
        try {
          store.setAll?.(cookies as Parameters<NonNullable<CookieStore['setAll']>>[0]);
        } catch {
          // Lectura desde un componente de servidor: sin escritura (la renueva el proxy).
        }
      },
    },
  });
}

/** Nivel de la sesión verificada (firma del token comprobada por getClaims), o null. */
export async function verifiedSession(store: CookieStore) {
  const client = supabaseServerClient(store);
  const { data, error } = await client.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  const aal = data.claims.aal;
  return {
    userId: data.claims.sub,
    aal: aal === 'aal2' ? ('aal2' as const) : ('aal1' as const),
  };
}
