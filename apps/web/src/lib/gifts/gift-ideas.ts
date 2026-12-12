import type { GiftPageData, GiftTier, ProductSummary } from '@repo/db/catalog-types';

/** La ruleta solo aparece con más de 6 ideas para esa edad y tramo (CLAUDE.md). */
export const ROULETTE_MIN_IDEAS = 7;

/** ¿Entra la idea en el tramo? Sin tramo, todas; sin precio en la web (Amazon), en ninguno. */
export const inTier = (product: ProductSummary, tier: string | null) =>
  tier === null || (product.filterValues.giftTier ?? []).includes(tier);

/** Ideas de la página con el tramo elegido: destacadas y secciones (las vacías, fuera). */
export function filterGiftIdeas(
  data: Pick<GiftPageData, 'featured' | 'sections'>,
  tier: string | null,
) {
  const featured = data.featured.filter((p) => inTier(p, tier));
  const sections = data.sections
    .map((section) => ({ ...section, products: section.products.filter((p) => inTier(p, tier)) }))
    .filter((section) => section.products.length > 0);
  return { featured, sections, isEmpty: featured.length === 0 && sections.length === 0 };
}

/**
 * Ideas de la ruleta: las seguras de la página (`rouletteIds`, aprobadas por el equipo) que entran
 * en el tramo, sin repetir.
 */
export function roulettePool(
  data: Pick<GiftPageData, 'featured' | 'sections' | 'rouletteIds'>,
  tier: string | null,
): ProductSummary[] {
  const byId = new Map<string, ProductSummary>();
  for (const p of [...data.featured, ...data.sections.flatMap((s) => s.products)])
    byId.set(p.id, p);
  return data.rouletteIds
    .map((id) => byId.get(id))
    .filter((p): p is ProductSummary => p !== undefined && inTier(p, tier));
}

/** Idea al azar que nunca es la anterior (CLAUDE.md). `random` en [0, 1), como Math.random. */
export function pickIdea(
  pool: readonly ProductSummary[],
  previousId: string | null,
  random: () => number = Math.random,
): ProductSummary | null {
  const candidates = pool.length > 1 ? pool.filter((p) => p.id !== previousId) : pool;
  if (candidates.length === 0) return null;
  return candidates[Math.floor(random() * candidates.length)] ?? candidates[0]!;
}

/**
 * Tramos que se proponen cuando el elegido no tiene ideas (boceto 4, "Prueba con el tramo de al
 * lado"): el más cercano con ideas por debajo y por encima.
 */
export function neighbourTiers(
  tiers: readonly GiftTier[],
  tier: string,
  hasIdeas: (tier: string) => boolean,
): GiftTier[] {
  const index = tiers.findIndex((t) => t.value === tier);
  if (index === -1) return [];
  const below = tiers
    .slice(0, index)
    .reverse()
    .find((t) => hasIdeas(t.value));
  const above = tiers.slice(index + 1).find((t) => hasIdeas(t.value));
  return [below, above].filter((t): t is GiftTier => t !== undefined);
}
