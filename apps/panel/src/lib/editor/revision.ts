// Reglas del editor de páginas compartidas por las dos fuentes del panel (ejemplo y base de datos):
// huella de versión, textos de una revisión para la cola, estado siguiente al guardar y
// comprobaciones antes de publicar (09b §5.1 y §8.2; ronda 12).
import { createHash } from 'node:crypto';
import { brand } from '@repo/brand/brand';
import type { Block } from '@repo/core/content/blocks';
import { checkRevision, type KeywordOwner, type RevisionCheck } from '@repo/core/content/checks';
import type { EditablePageKind } from '@repo/core/content/templates';
import type {
  RevisionContent,
  RevisionStatus,
  RevisionTexts,
  SaveIntent,
  TextReason,
} from '../data/types';

/** JSON con las claves ordenadas: el mismo contenido da siempre el mismo texto (la base reordena). */
export function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(',')}}`;
  }
  return JSON.stringify(value ?? null);
}

export const contentKey = (content: RevisionContent) => stableStringify(content);

/** Huella corta de lo que se ve en el editor (revisión en curso, su estado y lo publicado). */
export function versionOf(parts: {
  draftId: string | null;
  status: RevisionStatus | null;
  content: RevisionContent | null;
  publishedId: string | null;
}): string {
  return createHash('sha256').update(stableStringify(parts)).digest('hex').slice(0, 20);
}

/** Contenido de una revisión leído de la base o del estado: los bloques, aunque estén a medias. */
export function parseContent(seo: unknown, blocks: unknown): RevisionContent {
  const s = seo && typeof seo === 'object' && !Array.isArray(seo) ? { ...(seo as object) } : {};
  const list = Array.isArray(blocks)
    ? (blocks.filter(
        (b) => b && typeof b === 'object' && typeof (b as { type?: unknown }).type === 'string',
      ) as Block[])
    : [];
  return { seo: s as RevisionContent['seo'], blocks: list };
}

export const emptyContent = (): RevisionContent => ({ seo: {}, blocks: [] });

/** Textos que la cola enseña y deja corregir (title, description, H1 y la "Respuesta corta"). */
export function textsOf(content: RevisionContent): RevisionTexts {
  const short = content.blocks.find((b) => b.type === 'short_answer');
  return {
    title: content.seo.title ?? '',
    description: content.seo.description ?? '',
    h1: content.seo.h1 ?? '',
    body: short && short.type === 'short_answer' ? short.text : '',
  };
}

/** Lo corregido en la cola encima del contenido (la cola guarda solo esos cuatro textos). */
export function withTexts(
  content: RevisionContent,
  texts: Partial<RevisionTexts>,
): RevisionContent {
  const seo = { ...content.seo };
  for (const key of ['title', 'description', 'h1'] as const) {
    const v = texts[key];
    if (typeof v !== 'string') continue;
    if (v.trim()) seo[key] = v.trim();
    else delete seo[key];
  }
  let blocks = content.blocks;
  if (typeof texts.body === 'string' && texts.body.trim()) {
    const i = blocks.findIndex((b) => b.type === 'short_answer');
    const body = texts.body.trim();
    blocks =
      i >= 0
        ? blocks.map((b, j) => (j === i ? ({ ...b, text: body } as Block) : b))
        : [{ type: 'short_answer', text: body }, ...blocks];
  }
  return { seo, blocks };
}

/** Estado de la revisión tras guardar: un borrador sigue borrador; lo que está en la cola, en la cola. */
export function nextStatus(current: RevisionStatus | null, intent: SaveIntent): RevisionStatus {
  if (intent === 'review') return 'in_review';
  if (intent === 'publish') return 'published';
  return current === 'in_review' ? 'in_review' : 'draft';
}

/** Motivo de la cola: guía nueva o texto en nombre de la marca (CLAUDE.md, reglas de publicación). */
export const reviewReason = (kind: EditablePageKind, hasPublished: boolean): TextReason =>
  kind === 'guide' && !hasPublished ? 'new_guide' : 'brand_text';

/** Comprobaciones de 09b §8.2 con la marca del sitio (largo del title tal como lo pinta la web). */
export const revisionChecks = (
  content: RevisionContent,
  keywordOwners: readonly KeywordOwner[] = [],
): RevisionCheck[] =>
  checkRevision({
    seo: content.seo,
    blocks: content.blocks,
    brandName: brand.name,
    keywordOwners,
  });

/** Título legible de la página para listas y el registro: el H1 o el title. */
export const contentTitle = (content: RevisionContent, fallback: string) =>
  content.seo.h1 || content.seo.title || fallback;
