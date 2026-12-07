import type { RedirectResult } from '@repo/db/catalog-types';

export type RedirectAction = { kind: 'permanent'; path: string[] } | { kind: 'not_found' };

/**
 * Qué hace un resolutor con la redirección encontrada antes del 404 (03 §7.9). 301 y 308 son
 * permanentes: Next responde 308 en los dos (ARCHITECTURE.md §6.1, punto 14). El 410 aún no tiene
 * pieza propia y sale 404 (PENDIENTES §16). Nunca temporal (307): la tabla no admite ese código.
 */
export function redirectAction(found: RedirectResult | null): RedirectAction {
  if (!found || found.statusCode === 410) return { kind: 'not_found' };
  return { kind: 'permanent', path: found.toPath.split('/') };
}
