/**
 * Canibalización entre listas (03 C1 y C8; 15-seo A3; usuario, 13-12-2026, opción A):
 * - Tramos de precio: un producto se destaca solo en el tramo más bajo que le toca; en los tramos
 *   superiores sigue en la lista, pero detrás de los suyos (fuera del top).
 * - Si dos listas indexables comparten más de la mitad de su listado principal, la más genérica no se
 *   indexa hasta que se diferencie. El panel lo enseña como motivo ("Se parece demasiado a …").
 */

/**
 * Ordena la lista del tramo `capEuros`: primero los productos cuyo tramo más bajo es este (precio por
 * encima del tramo anterior), luego los que ya se destacan en un tramo inferior. Respeta el orden
 * editorial dentro de cada grupo. Sin precio válido (null): fuera de toda lista por precio (CLAUDE.md).
 */
export function orderByLowestTier<T>(
  items: readonly T[],
  priceCentsOf: (item: T) => number | null,
  capEuros: number,
  tiersEuros: readonly number[],
): T[] {
  const lower = Math.max(0, ...tiersEuros.filter((tier) => tier < capEuros));
  const inTier = items.filter((item) => {
    const cents = priceCentsOf(item);
    return cents !== null && cents <= capEuros * 100;
  });
  const own = inTier.filter((item) => (priceCentsOf(item) ?? 0) > lower * 100);
  const fromLower = inTier.filter((item) => (priceCentsOf(item) ?? 0) <= lower * 100);
  return [...own, ...fromLower];
}

/** Parte compartida sobre la lista más corta (0-1). */
export function overlapShare(a: readonly string[], b: readonly string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const set = new Set(a);
  const shared = b.filter((id) => set.has(id)).length;
  return shared / Math.min(a.length, b.length);
}

export const OVERLAP_MAX = 0.5;

export type ListingForOverlap = {
  id: string;
  title: string;
  /** Productos del listado principal (el top que se ve primero). */
  items: readonly string[];
  /** Cuanto más alto, más genérica (p. ej. el tope de precio; "baratas" por encima de todos). */
  genericity: number;
};

/**
 * Para cada lista que debe salir del índice, el título de la lista más concreta con la que se solapa.
 * Con la misma genericidad, sale la segunda (orden de entrada estable).
 */
export function listingsToDemote(listings: readonly ListingForOverlap[]): Map<string, string> {
  const demoted = new Map<string, string>();
  for (let i = 0; i < listings.length; i += 1) {
    for (let j = i + 1; j < listings.length; j += 1) {
      const a = listings[i]!;
      const b = listings[j]!;
      if (overlapShare(a.items, b.items) <= OVERLAP_MAX) continue;
      const [generic, specific] = b.genericity >= a.genericity ? [b, a] : [a, b];
      if (!demoted.has(generic.id)) demoted.set(generic.id, specific.title);
    }
  }
  return demoted;
}
