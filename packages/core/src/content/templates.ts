/**
 * Plantillas de página para el editor por bloques (09b §6.1 y §6.2; ARCHITECTURE.md §4.4; ronda 12).
 * Qué tipos de página se editan, qué bloques se pueden añadir en cada uno y cuáles llevan candado (no se
 * pueden apagar). Solo bloques que la web ya pinta en ese tipo de página
 * (packages/db/src/queries/supabase/build.ts): añadir uno que la plantilla no pinta no serviría de nada.
 * Lo usan el panel (editar) y, más adelante, el agente (proponer).
 */
import type { Block, BlockType } from './blocks';

export type EditablePageKind = 'home' | 'hub' | 'subcategory' | 'collection' | 'gift' | 'guide';
export const EDITABLE_PAGE_KINDS: readonly EditablePageKind[] = [
  'home',
  'hub',
  'subcategory',
  'collection',
  'gift',
  'guide',
];
export const isEditablePageKind = (kind: string): kind is EditablePageKind =>
  (EDITABLE_PAGE_KINDS as readonly string[]).includes(kind);

/** Bloque que se puede añadir: tipo, papel (para las listas de productos) y si puede haber varios. */
export type AddableBlock = {
  type: 'short_answer' | 'intro' | 'guide_section' | 'faq' | 'product_list' | 'gift_section';
  role?: 'main' | 'selection' | 'featured' | 'recommended';
  repeatable?: boolean;
};

const ADDABLE: Record<EditablePageKind, AddableBlock[]> = {
  home: [{ type: 'intro' }, { type: 'faq' }, { type: 'product_list', role: 'selection' }],
  hub: [{ type: 'short_answer' }, { type: 'faq' }, { type: 'product_list', role: 'main' }],
  subcategory: [{ type: 'short_answer' }, { type: 'faq' }, { type: 'product_list', role: 'main' }],
  collection: [{ type: 'short_answer' }, { type: 'faq' }, { type: 'product_list', role: 'main' }],
  guide: [
    { type: 'short_answer' },
    { type: 'guide_section', repeatable: true },
    { type: 'faq' },
    { type: 'product_list', role: 'recommended' },
  ],
  gift: [
    { type: 'faq' },
    { type: 'product_list', role: 'featured' },
    { type: 'gift_section', repeatable: true },
  ],
};

/** Tipos de bloque que pueden repetirse y ordenarse entre sí. */
export const REPEATABLE_TYPES: readonly BlockType[] = ['guide_section', 'gift_section'];

/**
 * Candados (2.ª ronda del paso 9, P3 = A): el listado principal en hubs, subcategorías y listas; en la
 * portada, lo que la web necesita para pintarla (foto y "Cómo elegimos"; sin ellos la compilación
 * falla). El H1 va en los campos SEO y siempre es obligatorio.
 */
export type LockReason = 'main_listing' | 'required_by_page';

export function lockOf(kind: EditablePageKind, block: Block): LockReason | null {
  if (
    block.type === 'product_list' &&
    (block.role ?? 'main') === 'main' &&
    (kind === 'hub' || kind === 'subcategory' || kind === 'collection')
  ) {
    return 'main_listing';
  }
  if (kind === 'home' && (block.type === 'photo' || block.type === 'how_we_choose')) {
    return 'required_by_page';
  }
  return null;
}

const roleOf = (block: Block) =>
  block.type === 'product_list' ? (block.role ?? 'main') : undefined;

/** Bloques que aún se pueden añadir a esta página (los no repetibles, si no están ya). */
export function addableBlocks(kind: EditablePageKind, blocks: readonly Block[]): AddableBlock[] {
  return ADDABLE[kind].filter(
    (spec) =>
      spec.repeatable ||
      !blocks.some(
        (b) => b.type === spec.type && (spec.role === undefined || roleOf(b) === spec.role),
      ),
  );
}

export const addableKey = (spec: AddableBlock) =>
  spec.role ? `${spec.type}.${spec.role}` : spec.type;

/** Bloque nuevo, vacío (se completa en el editor; incompleto no se puede publicar). */
export function newBlock(spec: AddableBlock, blocks: readonly Block[]): Block {
  switch (spec.type) {
    case 'short_answer':
      return { type: 'short_answer', text: '' };
    case 'intro':
      return { type: 'intro', text: '' };
    case 'faq':
      return { type: 'faq', items: [{ question: '', answer: '' }] };
    case 'product_list':
      return { type: 'product_list', role: spec.role ?? 'main', product_ids: [] };
    case 'guide_section':
      return { type: 'guide_section', id: freshId(blocks), title: '', paragraphs: [] };
    case 'gift_section':
      return { type: 'gift_section', id: freshId(blocks), title: '', product_ids: [] };
  }
}

/** Marca de sección recién creada: al darle título se cambia por el título en minúsculas y guiones. */
export const NEW_SECTION_PREFIX = 'nueva-seccion-';

function freshId(blocks: readonly Block[]): string {
  const used = new Set(blocks.map((b) => (b as { id?: string }).id));
  let n = 1;
  while (used.has(`${NEW_SECTION_PREFIX}${n}`)) n += 1;
  return `${NEW_SECTION_PREFIX}${n}`;
}

/** Ancla de una sección a partir de su título ("Cómo medir la mano" → "como-medir-la-mano"), única. */
export function sectionId(title: string, blocks: readonly Block[], own?: string): string {
  const base =
    title
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60)
      .replace(/-+$/g, '') || 'seccion';
  const used = new Set(
    blocks.map((b) => (b as { id?: string }).id).filter((id) => id && id !== own),
  );
  let id = base;
  for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
  return id;
}
