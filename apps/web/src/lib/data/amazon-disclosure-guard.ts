import { brand } from '@repo/brand/brand';
import type {
  CatalogPageData,
  ComparePageData,
  ProductPageData,
  ProductSummary,
} from '@repo/db/catalog-types';

/**
 * Aviso de la frase de Amazon (usuario, 12-12-2026, PENDIENTES §18.5: "yo no me acordaré"). La frase
 * de Amazon Afiliados solo se muestra con `amazonAssociatesEnrolled: true` en
 * packages/brand/src/brand.ts. Si la web pinta una oferta real de Amazon (no de ejemplo) con la
 * bandera apagada, es que ya estamos en el programa y falta la frase que exige su acuerdo: se deja un
 * error en el registro del servidor. La CI lo comprueba además con scripts/check-amazon-disclosure.mjs.
 */
export const AMAZON_DISCLOSURE_ERROR =
  'Hay ofertas de Amazon publicadas y la frase de afiliado de Amazon está desactivada: pon ' +
  '`amazonAssociatesEnrolled: true` en packages/brand/src/brand.ts y comprueba la frase con el ' +
  'acuerdo operativo vigente de Amazon Afiliados.';

type AmazonOffer = { isAmazon: boolean; isExample: boolean };

/** ¿Hay alguna oferta real de Amazon sin la frase? Los datos de ejemplo no cuentan. */
export function needsAmazonDisclosure(
  offers: readonly AmazonOffer[],
  enrolled: boolean = brand.amazonAssociatesEnrolled,
): boolean {
  return !enrolled && offers.some((o) => o.isAmazon && !o.isExample);
}

/** Ofertas de Amazon de las filas de un listado ("Precio: consúltalo en Amazon"). */
export const summaryAmazonOffers = (products: readonly ProductSummary[]): AmazonOffer[] =>
  products.map((p) => ({ isAmazon: p.price.kind === 'amazon', isExample: p.isExample }));

/** Escribe el error en el registro del servidor si hace falta; devuelve los datos sin tocar. */
export function reportAmazonDisclosure<T>(data: T, offers: (data: T) => AmazonOffer[]): T {
  if (data !== null && needsAmazonDisclosure(offers(data))) console.error(AMAZON_DISCLOSURE_ERROR);
  return data;
}

export const productAmazonOffers = (page: ProductPageData | null): AmazonOffer[] =>
  page ? [...page.offers, ...summaryAmazonOffers([...page.versions, ...page.alternatives])] : [];

export const catalogAmazonOffers = (page: CatalogPageData | null): AmazonOffer[] =>
  page ? summaryAmazonOffers(page.products) : [];

export const compareAmazonOffers = (page: ComparePageData | null): AmazonOffer[] =>
  page
    ? page.products.map(({ product, price }) => ({
        isAmazon: price.kind === 'amazon',
        isExample: product.isExample,
      }))
    : [];
