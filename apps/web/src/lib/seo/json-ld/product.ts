import type { ProductPageData } from '@repo/db/catalog-types';
import type { AppLocale } from '@/i18n/routing';
import { absoluteUrl } from '../urls';
import { ids, serializeGraph, webPageNode } from './common';

/**
 * Ficha (03 §7.6.2): Product (+ AggregateOffer u Offer) + ItemPage + BreadcrumbList.
 * Ofertas: solo `checked` y `may_have_changed` con precio (regla 4); sin ninguna, Product sin offers.
 * Los datos de ejemplo nunca llevan ofertas (no hay precios reales). Sin GTIN si hay varios; sin
 * AggregateRating; sin url hacia /ir/.
 */
export function productJsonLd(
  data: ProductPageData,
  title: string,
  breadcrumbList: object,
  locale: AppLocale,
) {
  const url = absoluteUrl({ kind: 'product', slug: data.slug }, locale);
  const counted = data.isExample
    ? []
    : data.offers.filter(
        (o) =>
          o.priceCents !== null &&
          o.availability !== 'out_of_stock' &&
          (o.status === 'checked' || o.status === 'may_have_changed'),
      );
  const prices = counted.map((o) => (o.priceCents as number) / 100);
  // Existencias solo si la tienda las confirma; si no lo dice, no se afirma nada (usuario, 07-12-2026,
  // pregunta 1 de 12-testing). En AggregateOffer, solo si todas las ofertas las confirman.
  const inStock =
    counted.length > 0 && counted.every((o) => o.availability === 'in_stock')
      ? { availability: 'https://schema.org/InStock' }
      : {};
  const offers =
    counted.length === 0
      ? undefined
      : counted.length === 1
        ? {
            '@type': 'Offer',
            price: prices[0],
            priceCurrency: 'EUR',
            ...inStock,
          }
        : {
            '@type': 'AggregateOffer',
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: counted.length,
            priceCurrency: 'EUR',
            ...inStock,
          };
  const product = {
    '@type': 'Product',
    '@id': ids.product(url),
    name: data.name,
    url,
    ...(data.brandName ? { brand: { '@type': 'Brand', name: data.brandName } } : {}),
    ...(data.images[0] ? { image: data.images.map((i) => i.src) } : {}),
    ...(data.shortAnswer ? { description: data.shortAnswer } : {}),
    ...(offers ? { offers } : {}),
  };
  return serializeGraph([
    {
      ...webPageNode('ItemPage', url, title, locale, true),
      mainEntity: { '@id': ids.product(url) },
    },
    product,
    { ...breadcrumbList, '@id': ids.breadcrumb(url) },
  ]);
}
