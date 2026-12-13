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

/**
 * Cómo llega una petición a /ir/ según las cabeceras `Sec-Fetch-*` del navegador (13-security M-2):
 * - `embedded`: no es una navegación (imagen, script o petición incrustada en otra página): ni se
 *   redirige ni se cuenta (evita el "cookie stuffing" con nuestros enlaces de afiliado);
 * - `cross-site`: navegación que viene de otro sitio: se redirige, pero no cuenta como clic nuestro;
 * - `click`: navegación desde nuestra web, o sin cabeceras (navegadores antiguos, rastreadores).
 */
export function outboundFetchMode(headers: Headers): 'embedded' | 'cross-site' | 'click' {
  const dest = headers.get('sec-fetch-dest');
  const mode = headers.get('sec-fetch-mode');
  if ((dest && dest !== 'document') || (mode && mode !== 'navigate')) return 'embedded';
  return headers.get('sec-fetch-site') === 'cross-site' ? 'cross-site' : 'click';
}
