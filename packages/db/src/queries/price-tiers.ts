/**
 * Tramos de precio que comparten las dos fuentes (ejemplo y Supabase), en euros.
 * - "Precio máximo" del listado: el "desde" válido cabe en el tramo (hasta X €, incluido).
 * - Regalos (02-ux F2, validados por el usuario): el "desde" válido entra en uno (de min, excluido, a
 *   max, incluido).
 */
export const PRICE_TIERS = ['30', '50', '100'];

export const GIFT_TIERS = [
  { value: 'hasta-10', label: 'Hasta 10 €', min: -1, max: 10 },
  { value: '10-20', label: 'Entre 10 y 20 €', min: 10, max: 20 },
  { value: '20-40', label: 'Entre 20 y 40 €', min: 20, max: 40 },
  { value: '40-70', label: 'Entre 40 y 70 €', min: 40, max: 70 },
  { value: 'mas-70', label: 'Más de 70 €', min: 70, max: Number.POSITIVE_INFINITY },
];

/** Tramos de "Precio máximo" que cumple un "desde" válido (en céntimos). */
export const maxPriceTiers = (fromCents: number) =>
  PRICE_TIERS.filter((tier) => fromCents <= Number(tier) * 100);

/** Tramo de regalos de un "desde" válido (en céntimos). */
export const giftTiersOf = (fromCents: number) =>
  GIFT_TIERS.filter((tier) => fromCents > tier.min * 100 && fromCents <= tier.max * 100).map(
    (tier) => tier.value,
  );
