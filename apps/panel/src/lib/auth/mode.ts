import type { AuthMode } from './types';

/**
 * Elige el acceso. La entrada de ejemplo existe SOLO con NODE_ENV=development (`next dev`) y sin
 * Supabase configurado; `next build` fija NODE_ENV=production, así que en cualquier despliegue
 * compilado sin Supabase el modo es "closed" y nadie entra (probado en e2e/production.spec.ts).
 */
export function getAuthMode(env: NodeJS.ProcessEnv = process.env): AuthMode {
  if (env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return 'supabase';
  if (env.NODE_ENV === 'development') return 'example';
  return 'closed';
}
