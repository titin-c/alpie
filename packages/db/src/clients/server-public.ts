import { createClient } from '@supabase/supabase-js';

/**
 * Cliente de servidor con la clave pública (la web pública solo lee lo publicado; permisos por fila).
 * Devuelve null si faltan las variables: la web usa entonces los datos de ejemplo (catalog-source.ts).
 * Nunca usa la clave de servicio (ARCHITECTURE.md §5.7).
 */
export function createPublicServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
