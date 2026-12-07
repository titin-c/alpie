import { env } from '@/env';

/**
 * Ruta de nuestra web desde la que se hizo clic hacia una tienda (cabecera Referer del mismo
 * origen), sin dominio ni parámetros: los parámetros pueden llevar lo que alguien escribió en el
 * buscador. Null si no viene, es de otro sitio o es demasiado larga.
 */
export function sameOriginPath(referer: string | null, requestOrigin: string): string | null {
  if (!referer) return null;
  try {
    const url = new URL(referer);
    const origins = new Set([new URL(env.siteUrl).origin, requestOrigin]);
    if (!origins.has(url.origin)) return null;
    return url.pathname.length <= 2048 ? url.pathname : null;
  } catch {
    return null;
  }
}
