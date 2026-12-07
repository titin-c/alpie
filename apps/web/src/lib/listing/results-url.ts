/**
 * Dirección de resultados de un listado (app/api/listing/[locale]/[...path]/route.ts): la misma
 * ruta de catálogo con el idioma delante. Fuera de proxy.ts (empieza por /api/) y bloqueada en
 * robots.txt; la respuesta lleva además X-Robots-Tag: noindex.
 */
export function listingResultsUrl(locale: string, path: string[]): string {
  return `/api/listing/${locale}/${path.map(encodeURIComponent).join('/')}/`;
}
