import type { AuthAssuranceLevel } from './types';

/**
 * Adónde va cada petición según el nivel de la sesión (lo decide el proxy; las páginas vuelven a
 * comprobar la persona del equipo). Falla cerrado:
 * - /login: siempre (es la entrada).
 * - /login/codigo y /login/alta: solo con la contraseña ya comprobada (aal1 o aal2).
 * - Todo lo demás: solo con el segundo factor verificado (aal2). Con solo la contraseña, al código.
 */
export type GuardDecision = 'next' | '/login' | '/login/codigo';

export const SECOND_FACTOR_PATHS = ['/login/codigo', '/login/alta'] as const;

export function guardRoute(pathname: string, aal: AuthAssuranceLevel | null): GuardDecision {
  if (pathname === '/login') return 'next';
  if ((SECOND_FACTOR_PATHS as readonly string[]).includes(pathname)) return aal ? 'next' : '/login';
  if (aal === 'aal2') return 'next';
  return aal === 'aal1' ? '/login/codigo' : '/login';
}
