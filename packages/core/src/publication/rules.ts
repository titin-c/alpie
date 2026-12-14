/**
 * Reglas de publicación de CLAUDE.md para una ficha que llega por importación (hoja o feed):
 * - EAN, marca, modelo, imagen y precio válido → se publica sola;
 * - faltan datos no críticos → "ficha básica";
 * - precio anómalo, datos contradictorios o texto valorativo → cola de revisión (no se publica sola).
 * En las dos primeras, la ficha queda noindex hasta tener texto propio aprobado (page_indexability).
 */
export type PublicationInput = {
  hasEan: boolean;
  hasBrand: boolean;
  hasModel: boolean;
  hasImage: boolean;
  /** Precio con fecha y hora de comprobación (Amazon sin API: nunca). */
  hasValidPrice: boolean;
  evaluativeText: boolean;
  conflictingData: boolean;
  anomalousPrice: boolean;
};

export type PublicationCase = 'publish' | 'basic' | 'review';

export function publicationCase(input: PublicationInput): PublicationCase {
  if (input.evaluativeText || input.conflictingData || input.anomalousPrice) return 'review';
  const complete =
    input.hasEan && input.hasBrand && input.hasModel && input.hasImage && input.hasValidPrice;
  return complete ? 'publish' : 'basic';
}

/**
 * Precio anómalo: cambia más de la mitad respecto al anterior de la misma oferta (sube a más del
 * doble o baja a menos de la mitad). Sin precio anterior no se puede saber.
 */
export function isAnomalousPrice(previousCents: number | null, nextCents: number | null): boolean {
  if (previousCents === null || nextCents === null || previousCents <= 0) return false;
  return nextCents > previousCents * 2 || nextCents < previousCents / 2;
}
