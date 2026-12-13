import { EXAMPLE_PROFILE_IDS, exampleTeam } from '@/lib/data/example-data';
import { getAuthMode } from './mode';
import type { CookieReader, PanelAuth } from './types';

/**
 * Entrada de DESARROLLO con perfiles de ejemplo, sin contraseña (decisión del usuario, 13-12-2026).
 * La cookie solo dice qué perfil de ejemplo se eligió; no es una credencial y solo vale en
 * `next dev`: cada lectura vuelve a comprobar el modo, así que en producción nunca da sesión.
 */
export const EXAMPLE_PROFILE_COOKIE = 'panel-example-profile';

export const isExampleProfileId = (
  value: string | undefined,
): value is (typeof EXAMPLE_PROFILE_IDS)[number] =>
  (EXAMPLE_PROFILE_IDS as readonly string[]).includes(value ?? '');

export function exampleProfileFrom(cookies: CookieReader, env: NodeJS.ProcessEnv = process.env) {
  if (getAuthMode(env) !== 'example') return null;
  const id = cookies.get(EXAMPLE_PROFILE_COOKIE)?.value;
  return isExampleProfileId(id) ? id : null;
}

export function exampleAuth(
  listTeam: () => Promise<{ id: string }[]> = async () => exampleTeam,
): PanelAuth {
  return {
    mode: 'example',
    async getUser(cookies) {
      const id = exampleProfileFrom(cookies);
      if (!id) return null;
      const team = (await listTeam()) as typeof exampleTeam;
      return team.find((m) => m.id === id && m.active) ?? null;
    },
  };
}
