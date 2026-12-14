import type { Href, PriceCoverage } from '@repo/db/catalog-types';

/**
 * Piezas que dependen del precio (usuario, 14-12-2026, opción A): mientras la web no tenga ningún
 * precio válido (al principio solo Amazon, "Ver precio en Amazon" sin cifra), se ocultan solas:
 * - el filtro "Precio máximo" (grupo `maxPrice`) y la ordenación por precio del listado;
 * - los tramos de precio de regalos (`tiers`) y los enlaces "por presupuesto" de la portada (`budget`);
 * - las páginas "por menos de X €" y "baratas" (`priceOnlySlugs`): sin publicar (404), sin enlaces en
 *   el menú, el pie, las colecciones relacionadas, el índice de guías ni el buscador, y fuera del
 *   sitemap;
 * - la fila de precio del comparador y la pregunta de presupuesto del asistente (en sus páginas).
 * No hay bandera manual: depende de `PriceCoverage.hasValidPrices`, que sale de los datos, y todo
 * vuelve en cuanto haya un precio válido. El "desde" de la ficha ya sale vacío sin precio válido.
 */
export const pricesHidden = (coverage: PriceCoverage) => !coverage.hasValidPrices;

/** ¿Es un enlace a una página que solo existe con precios? */
export function isPriceOnlyHref(href: Href, coverage: PriceCoverage): boolean {
  return (
    pricesHidden(coverage) && href.kind === 'content' && coverage.priceOnlySlugs.includes(href.slug)
  );
}

/** Claves que sin precios quedan vacías (tramos de regalos y presupuestos de la portada). */
const PRICE_LISTS = new Set(['tiers', 'budget']);

/**
 * Quita de los datos de una página lo que depende del precio, si no hay precios válidos. Recorre el
 * objeto entero (como withoutRealAmazonOffers) porque cada página guarda los enlaces en un sitio
 * distinto: elementos con `href` a una página de solo precios, grupos de filtro `maxPrice` y listas
 * `tiers`/`budget`. Con precios válidos devuelve los datos tal cual.
 */
export function withoutPriceFeatures<T>(data: T, coverage: PriceCoverage): T {
  if (!pricesHidden(coverage)) return data;
  const walk = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      return (
        value
          .filter(
            (item) =>
              !(isRecord(item) && isHref(item.href) && isPriceOnlyHref(item.href, coverage)) &&
              !(isRecord(item) && item.key === 'maxPrice' && Array.isArray(item.options)),
          )
          .map((item) => [item, walk(item)] as const)
          // Un grupo que se queda sin enlaces ("Por precio" del menú o de las subcategorías) se quita.
          .filter(([before, after]) => !becameEmpty(before, after))
          .map(([, after]) => after)
      );
    }
    if (!isRecord(value)) return value;
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      out[key] = PRICE_LISTS.has(key) && Array.isArray(item) ? [] : walk(item);
    }
    return out;
  };
  return walk(data) as T;
}

/** Claves de grupos de enlaces: si se vacían al quitar las páginas de solo precio, fuera el grupo. */
const GROUP_LISTS = ['links', 'items'] as const;

function becameEmpty(before: unknown, after: unknown): boolean {
  if (!isRecord(before) || !isRecord(after)) return false;
  return GROUP_LISTS.some((key) => {
    const was = before[key];
    const is = after[key];
    return Array.isArray(was) && was.length > 0 && Array.isArray(is) && is.length === 0;
  });
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isHref = (value: unknown): value is Href => isRecord(value) && typeof value.kind === 'string';
