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
 * error en el registro del servidor y esas ofertas no se pintan. La CI lo comprueba además con
 * scripts/check-amazon-disclosure.mjs, y la base de datos no deja publicarlas (ajuste
 * `amazon.associates_enrolled`; el día del alta se cambian los dos interruptores).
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

/**
 * Quita de los datos las ofertas reales de Amazon (13-security A-2; usuario, 13-12-2026, pregunta 2 A):
 * filas de oferta con `isAmazon` se borran y los precios "consúltalo en Amazon" de productos reales
 * pasan a "sin precio" (listas) o "sin precio comprobado" (comparador). Los datos de ejemplo no se
 * tocan. Recorre el objeto entero porque cada página guarda los productos en un sitio distinto.
 */
export function withoutRealAmazonOffers<T>(data: T): T {
  const walk = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      return value
        .filter((item) => !(isRecord(item) && item.isAmazon === true && item.isExample === false))
        .map(walk);
    }
    if (!isRecord(value)) return value;
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) out[key] = walk(item);
    const price = out.price;
    if (isRecord(price) && price.kind === 'amazon') {
      const product = isRecord(out.product) ? out.product : out;
      if (product.isExample === false) {
        out.price = 'values' in out ? { kind: 'unchecked' } : { kind: 'none' };
      }
    }
    return out;
  };
  return walk(data) as T;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/**
 * Si la web iba a pintar ofertas reales de Amazon sin la frase: deja el error en el registro del
 * servidor y devuelve los datos SIN esas ofertas (antes solo avisaba y las enseñaba igual). La base de
 * datos además no deja publicarlas mientras `amazon.associates_enrolled` sea falso.
 */
export function reportAmazonDisclosure<T>(data: T, offers: (data: T) => AmazonOffer[]): T {
  if (data === null || !needsAmazonDisclosure(offers(data))) return data;
  console.error(AMAZON_DISCLOSURE_ERROR);
  return withoutRealAmazonOffers(data);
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
