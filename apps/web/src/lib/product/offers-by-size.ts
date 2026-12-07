import type { OfferView, ProductSize } from '@repo/db/catalog-types';

/**
 * Cuenta para el "desde" (CLAUDE.md, precio válido): con cifra, comprobada hace 7 días o menos
 * (`checked` o `may_have_changed`, ya calculado por la base de datos) y no agotada.
 */
export const countsForFrom = (offer: OfferView) =>
  offer.priceCents !== null &&
  offer.availability !== 'out_of_stock' &&
  (offer.status === 'checked' || offer.status === 'may_have_changed');

export type SizeOffers = {
  /** Ofertas que se ven con esa talla: las que la tienen y las que no nos dicen sus tallas. */
  offers: OfferView[];
  /** "Desde" con esa talla: solo las ofertas que confirman la talla y cuentan. */
  fromCents: number | null;
  countedStores: number;
  /** Ninguna oferta disponible confirma la talla (boceto E5: "Talla 33: sin ofertas"). */
  noOffers: boolean;
};

/** Ofertas y "desde" para una talla (Elegir talla de la ficha). */
export function offersForSize(offers: OfferView[], size: string): SizeOffers {
  const withSize = offers.filter((o) => o.sizes?.includes(size));
  const counted = withSize.filter(countsForFrom);
  return {
    offers: offers.filter((o) => o.sizes === null || o.sizes.includes(size)),
    fromCents: counted.length ? Math.min(...counted.map((o) => o.priceCents!)) : null,
    countedStores: new Set(counted.map((o) => o.storeName)).size,
    noOffers: !withSize.some((o) => o.availability !== 'out_of_stock'),
  };
}

/** Tallas disponibles más cercanas a una sin ofertas: la anterior y la siguiente de la lista. */
export function nearbySizes(sizes: ProductSize[], size: string): string[] {
  const index = sizes.findIndex((s) => s.label === size);
  if (index < 0) return [];
  const before = sizes.slice(0, index).findLast((s) => s.available);
  const after = sizes.slice(index + 1).find((s) => s.available);
  return [before, after].filter((s) => s !== undefined).map((s) => s.label);
}
