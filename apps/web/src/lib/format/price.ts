/** Precio en euros con cifras de España ("12,99 €"). Los céntimos vienen de la base de datos. */
export function formatPriceCents(cents: number, locale: string): string {
  return new Intl.NumberFormat(locale === 'es' ? 'es-ES' : locale, {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}
