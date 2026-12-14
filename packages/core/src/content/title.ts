/**
 * Title completo de una página (03 §7.4 y §14.4) y title automático de una ficha. Una sola regla para
 * la web (metadatos) y el panel (aviso de title largo, 17-qa B6): la marca llega por parámetro porque
 * @repo/core no importa nada del proyecto.
 */

/** Largo máximo del title completo (03 §7.4). */
export const TITLE_MAX = 60;

/**
 * Principal delante y " | {marca}" al final. Si pasa de 60 caracteres, se quita el complemento tras
 * los dos puntos (nunca la principal ni la marca), conservando el sufijo de paginación (15-seo M2).
 * Si aun así no cabe, se deja entero: el panel avisa para acortarlo a mano (usuario, 14-12-2026, 2 A).
 */
export function fullTitle(title: string, brandName: string): string {
  const full = `${title} | ${brandName}`;
  if (full.length <= TITLE_MAX) return full;
  const colon = title.indexOf(':');
  if (colon < 0) return full;
  const page = /( – página \d+)$/.exec(title)?.[1] ?? '';
  return `${title.slice(0, colon).trim()}${page} | ${brandName}`;
}

/** Title de una ficha sin texto aprobado (03 §7.4): "{Marca} {Modelo} {versión}: precios y análisis". */
export const productTitle = (name: string) => `${name}: precios y análisis`;

/** Largo del title completo si pasa de 60; null si cabe. */
export function longTitleLength(title: string, brandName: string): number | null {
  const length = fullTitle(title, brandName).length;
  return length > TITLE_MAX ? length : null;
}
