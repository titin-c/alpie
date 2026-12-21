import { getCatalogSourceName } from '@repo/db/catalog';

/**
 * Versión de las claves de `unstable_cache`. La caché de datos de Next sobrevive a las compilaciones
 * (.next/cache en local, la Data Cache en Vercel entre despliegues): si cambian los datos de ejemplo o
 * la forma de lo que devuelve una fuente, se sube el número (`r…`) para no servir lo anterior hasta que
 * caduque. Los datos reales se refrescan por etiquetas (revalidateTag), no con esto.
 *
 * La clave lleva además la FUENTE (18-qa A1, ronda 13): datos de ejemplo (con o sin precios) o la base de
 * Supabase de esa dirección. Sin ello, una compilación con la base real (aunque estuviera vacía) podía
 * leer de la caché lo que guardó otra con los datos de ejemplo y publicarlo; ahora cada fuente tiene sus
 * entradas y, con la base vacía, la compilación falla ("Falta la portada publicada").
 */
// Ronda 9: cobertura de precios. Ronda 13: fuente en la clave. Ronda 14: acceso al asistente (finderCta).
const VERSION = 'r14';

export function dataCacheVersion(env: NodeJS.ProcessEnv = process.env): string {
  let source: string;
  try {
    source =
      getCatalogSourceName(env) === 'supabase'
        ? `supabase-${shortHash(env.NEXT_PUBLIC_SUPABASE_URL!)}`
        : `ejemplo${env.EXAMPLE_DATA_PRICES === 'none' ? '-sin-precios' : ''}`;
  } catch {
    // Producción sin base: getCatalogSource() falla después con su mensaje; esta clave no se llega a usar.
    source = 'sin-fuente';
  }
  return `${VERSION}-${source}`;
}

/** Huella corta (FNV-1a de 32 bits) de la dirección pública de Supabase: distingue bases, no la oculta. */
function shortHash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

export const DATA_CACHE_VERSION = dataCacheVersion();
