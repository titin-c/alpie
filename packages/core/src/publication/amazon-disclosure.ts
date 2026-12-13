/**
 * Aviso "Hay ofertas de Amazon publicadas y la frase de afiliado de Amazon está desactivada"
 * (usuario, 12-12-2026, "yo no me acordaré"; PENDIENTES §15). La misma regla que
 * scripts/check-amazon-disclosure.mjs: cuentan las ofertas de Amazon de productos publicados o
 * básicos; las de ejemplo solo cuentan si se piden (el panel con datos de ejemplo las enseña).
 */
export type AmazonOfferForDisclosure = {
  network: string;
  productStatus: 'draft' | 'basic' | 'published' | 'retired';
  isExample: boolean;
};

export function needsAmazonDisclosureAlert(
  offers: readonly AmazonOfferForDisclosure[],
  amazonAssociatesEnrolled: boolean,
  { includeExamples = false }: { includeExamples?: boolean } = {},
): boolean {
  if (amazonAssociatesEnrolled) return false;
  return offers.some(
    (offer) =>
      offer.network === 'amazon' &&
      (offer.productStatus === 'published' || offer.productStatus === 'basic') &&
      (includeExamples || !offer.isExample),
  );
}
