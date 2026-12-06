/**
 * Estado del precio de una oferta. La regla (24 h / 7 días) vive SOLO en la vista SQL
 * `offer_price_status` (ARCHITECTURE.md §4.3); TypeScript solo lee el estado ya calculado.
 * - checked: comprobado hace ≤ 24 h.
 * - may_have_changed: > 24 h y ≤ 7 días ("puede haber cambiado"); sigue contando.
 * - not_counted: > 7 días; visible en su fila, no cuenta para nada.
 * - no_price: sin cifra (Amazon sin API).
 */
export type PriceStatus = 'checked' | 'may_have_changed' | 'not_counted' | 'no_price';

export type OfferAvailability = 'in_stock' | 'out_of_stock' | 'unknown';

export type StoreKind = 'affiliate' | 'own';
