/**
 * Comprobaciones de un texto antes de publicarlo (09b §8.2), las que se pueden hacer sin base de
 * datos. Las que necesitan el registro de frases clave o los slugs (principal duplicada, slug
 * reservado) llegan con Supabase (PENDIENTES §15). "Invita a menores a comprar" no se puede detectar
 * con seguridad: el panel lo deja como comprobación manual de quien aprueba.
 */
import { TITLE_MAX, fullTitle } from './title';

export type CheckLevel = 'block' | 'warn';

export type CheckCode =
  'price_in_meta' | 'bestsellers_without_source' | 'title_too_long' | 'description_length';

export type CheckResult = { code: CheckCode; level: CheckLevel; value?: number };

export { TITLE_MAX };
export const DESCRIPTION_MIN = 120;
export const DESCRIPTION_MAX = 155;

// Cifra con euro o "euros" (03 §7.4: nunca precios en title ni description).
const PRICE = /\d[\d.,]*\s?(€|euros?\b)/i;
// "Más vendidos/as" (D17): solo con fuente válida (CLAUDE.md).
const BESTSELLERS = /m[aá]s\s+vendid[oa]s?/i;

export function checkTexts(input: {
  title: string;
  description: string;
  body: string;
  hasBestsellerSource?: boolean;
  /** Marca del sitio: el largo se mide sobre el title completo que pinta la web (" | {marca}"; 17-qa B6). */
  brandName?: string;
}): CheckResult[] {
  const results: CheckResult[] = [];
  if (PRICE.test(input.title) || PRICE.test(input.description)) {
    results.push({ code: 'price_in_meta', level: 'block' });
  }
  const all = `${input.title}\n${input.description}\n${input.body}`;
  if (BESTSELLERS.test(all) && !input.hasBestsellerSource) {
    results.push({ code: 'bestsellers_without_source', level: 'block' });
  }
  const shownTitle = input.brandName ? fullTitle(input.title, input.brandName) : input.title;
  if (shownTitle.length > TITLE_MAX) {
    results.push({ code: 'title_too_long', level: 'warn', value: shownTitle.length });
  }
  const d = input.description.length;
  if (d < DESCRIPTION_MIN || d > DESCRIPTION_MAX) {
    results.push({ code: 'description_length', level: 'warn', value: d });
  }
  return results;
}

export const hasBlockingCheck = (results: readonly CheckResult[]) =>
  results.some((r) => r.level === 'block');
