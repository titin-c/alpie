import { exampleTeam } from '@/lib/data/example-data';
import type { TeamMember } from '@/lib/data/types';
import { getAuthMode } from './mode';
import type { CookieReader, PanelAuth } from './types';

/**
 * Entrada de DESARROLLO con perfiles de ejemplo, sin contraseña (decisión del usuario, 13-12-2026).
 * La cookie solo dice qué perfil de ejemplo se eligió; no es una credencial y solo vale en
 * `next dev`: cada lectura vuelve a comprobar el modo, así que en producción nunca da sesión.
 * Los perfiles son el equipo de la fuente de datos: los de ejemplo o, en desarrollo con la base local
 * (CATALOG_DATABASE_URL sin Supabase Auth), las filas de `team_members` de esa base.
 */
export const EXAMPLE_PROFILE_COOKIE = 'panel-example-profile';

/** Un id con forma razonable (el de ejemplo o un uuid); que exista lo dice el equipo de la fuente. */
export const isExampleProfileId = (value: string | undefined): value is string =>
  typeof value === 'string' && /^[a-z0-9-]{1,64}$/i.test(value);

export function exampleProfileFrom(cookies: CookieReader, env: NodeJS.ProcessEnv = process.env) {
  if (getAuthMode(env) !== 'example') return null;
  const id = cookies.get(EXAMPLE_PROFILE_COOKIE)?.value;
  return isExampleProfileId(id) ? id : null;
}

export function exampleAuth(
  listTeam: () => Promise<TeamMember[]> = async () => exampleTeam,
): PanelAuth {
  return {
    mode: 'example',
    async getUser(cookies) {
      const id = exampleProfileFrom(cookies);
      if (!id) return null;
      return (await listTeam()).find((m) => m.id === id && m.active) ?? null;
    },
  };
}
