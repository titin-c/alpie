/**
 * Comprobaciones de un texto antes de publicarlo (09b §8.2), las que se pueden hacer sin base de
 * datos. Las que necesitan el registro de frases clave o los slugs (principal duplicada, slug
 * reservado) llegan con Supabase (PENDIENTES §15). "Invita a menores a comprar" no se puede detectar
 * con seguridad: el panel lo deja como comprobación manual de quien aprueba.
 */
import { isBlock, parseSeo, type Block } from './blocks';
import { containsKeyword } from './keyword';
import { hasHtml } from './sanitize';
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

export const hasBlockingCheck = (results: readonly { level: CheckLevel }[]) =>
  results.some((r) => r.level === 'block');

// --- Revisión completa (editor por bloques, ronda 12) ------------------------------------------

export type RevisionCheckCode =
  | CheckCode
  | 'missing_h1'
  | 'keyword_missing'
  | 'keyword_taken'
  | 'keyword_not_in_h1'
  | 'incomplete_block'
  | 'html_in_text';

export type RevisionCheck = {
  code: RevisionCheckCode;
  level: CheckLevel;
  value?: number;
  /** Página que ya tiene la principal, o el bloque incompleto (posición, desde 1). */
  detail?: string;
};

/** Página que ya usa una frase principal (para el aviso "una URL = una palabra clave"). */
export type KeywordOwner = { pageId: string; title: string; path: string };

/** Todo el texto visible de un bloque encendido (para "más vendidos" y la extensión del texto). */
export function blockText(block: Block): string {
  if (block.enabled === false) return '';
  const parts: string[] = [];
  const add = (...values: (string | undefined)[]) => values.forEach((v) => v && parts.push(v));
  switch (block.type) {
    case 'intro':
    case 'short_answer':
      add(block.text);
      if (block.type === 'short_answer') add(...(block.what_to_look_at ?? []));
      break;
    case 'guide_section':
      add(block.title, ...block.paragraphs);
      break;
    case 'faq':
      add(block.title, ...block.items.flatMap((i) => [i.question, i.answer]));
      break;
    case 'season':
    case 'how_we_choose':
      add(block.title, block.text);
      break;
    case 'product_list':
    case 'link_list':
      add(block.title);
      break;
    case 'gift_section':
      add(block.title, block.note);
      break;
    case 'guide_table':
      add(block.title, block.caption, block.note);
      break;
    default:
      break;
  }
  return parts.join('\n');
}

/**
 * Comprobaciones de una revisión antes de publicarla (09b §8.2). Bloquean: sin H1, principal ya usada
 * por otra página (D-P9), precio en title o description, "más vendidos" sin fuente, bloque a medias y
 * HTML en el texto. Avisan: title largo (con " | {marca}"), description fuera de 120-155, sin
 * principal y principal que no está en el H1.
 */
export function checkRevision(input: {
  seo: unknown;
  blocks: readonly unknown[];
  brandName: string;
  keywordOwners?: readonly KeywordOwner[];
  hasBestsellerSource?: boolean;
}): RevisionCheck[] {
  const seo = parseSeo(input.seo);
  const valid = input.blocks.filter(isBlock);
  const body = valid.map(blockText).filter(Boolean).join('\n');
  const results: RevisionCheck[] = [];
  if (!seo.h1) results.push({ code: 'missing_h1', level: 'block' });
  const owner = input.keywordOwners?.[0];
  if (seo.keyword && owner) {
    results.push({
      code: 'keyword_taken',
      level: 'block',
      detail: `${owner.title} (${owner.path})`,
    });
  }
  input.blocks.forEach((b, i) => {
    if (!isBlock(b))
      results.push({ code: 'incomplete_block', level: 'block', detail: String(i + 1) });
  });
  if (hasHtml(JSON.stringify([input.seo, input.blocks]))) {
    results.push({ code: 'html_in_text', level: 'block' });
  }
  results.push(
    ...checkTexts({
      title: seo.title ?? seo.h1 ?? '',
      description: seo.description ?? '',
      body,
      hasBestsellerSource: input.hasBestsellerSource,
      brandName: input.brandName,
    }),
  );
  if (!seo.keyword) results.push({ code: 'keyword_missing', level: 'warn' });
  else if (seo.h1 && !containsKeyword(seo.h1, seo.keyword)) {
    results.push({ code: 'keyword_not_in_h1', level: 'warn' });
  }
  // Primero lo que bloquea.
  return results.sort((a, b) => (a.level === b.level ? 0 : a.level === 'block' ? -1 : 1));
}
