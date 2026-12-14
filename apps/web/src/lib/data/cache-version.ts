/**
 * Versión de las claves de `unstable_cache`. La caché de datos de Next sobrevive a las compilaciones
 * (.next/cache en local, la Data Cache en Vercel entre despliegues): si cambian los datos de ejemplo o
 * la forma de lo que devuelve una fuente, se sube este número para no servir lo anterior hasta que
 * caduque. Los datos reales se refrescan por etiquetas (revalidateTag), no con esto.
 */
// Ronda 9: cobertura de precios; el conjunto de ejemplo sin precios (EXAMPLE_DATA_PRICES=none) va
// aparte para no mezclar sus entradas con las del conjunto normal.
export const DATA_CACHE_VERSION = `r9${process.env.EXAMPLE_DATA_PRICES === 'none' ? '-sin-precios' : ''}`;
