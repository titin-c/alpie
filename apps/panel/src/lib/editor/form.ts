// Formulario del editor de páginas (ronda 12): de los campos enviados a una revisión saneada, y las
// operaciones de los botones (añadir pregunta, quitar sección, subir un producto…). Todo en el
// servidor y sin JavaScript en el navegador: cada botón envía el formulario entero, así nada de lo
// escrito se pierde. Nombres de los campos: `seo.{clave}` y `b.{bloque}.{campo}` (ver PageEditor.tsx).
import type { Block } from '@repo/core/content/blocks';
import {
  sanitizeLines,
  sanitizeParagraphs,
  sanitizeText,
  type TextLimit,
} from '@repo/core/content/sanitize';
import {
  NEW_SECTION_PREFIX,
  REPEATABLE_TYPES,
  addableBlocks,
  addableKey,
  lockOf,
  newBlock,
  sectionId,
  type EditablePageKind,
} from '@repo/core/content/templates';
import type { RevisionContent } from '../data/types';

export type FormLike = {
  get(name: string): FormDataEntryValue | null;
  getAll(name: string): FormDataEntryValue[];
};

/** Campos SEO que se editan (el título comercial, solo en la portada). */
export const SEO_FIELDS = ['keyword', 'h1', 'title', 'description'] as const;
const SEO_LIMITS: Record<(typeof SEO_FIELDS)[number] | 'commercial_title', TextLimit> = {
  keyword: 'keyword',
  h1: 'h1',
  title: 'title',
  description: 'description',
  commercial_title: 'h1',
};

/** Máximos para que una página no crezca sin fin (y el formulario siga siendo manejable). */
export const MAX_FAQ_ITEMS = 20;
export const MAX_PRODUCTS = 24;
export const MAX_SECTIONS = 20;

const text = (form: FormLike, name: string): string | null => {
  const v = form.get(name);
  return typeof v === 'string' ? v : null;
};

/** Lo que el formulario trae encima de la revisión de partida (solo los campos que se enviaron). */
export function readEditorForm(
  base: RevisionContent,
  form: FormLike,
  kind: EditablePageKind,
): RevisionContent {
  const seo = { ...base.seo };
  const seoKeys = kind === 'home' ? [...SEO_FIELDS, 'commercial_title' as const] : SEO_FIELDS;
  for (const key of seoKeys) {
    const raw = text(form, `seo.${key}`);
    if (raw === null) continue;
    const value = sanitizeText(raw, SEO_LIMITS[key]);
    if (value) seo[key] = value;
    else delete seo[key];
  }
  const blocks = base.blocks.map((block, i) => readBlock(block, form, `b.${i}`, kind));
  // Ancla de las secciones nuevas a partir de su título, una vez puesto.
  const withIds = blocks.map((b) =>
    (b.type === 'guide_section' || b.type === 'gift_section') &&
    b.id.startsWith(NEW_SECTION_PREFIX) &&
    b.title
      ? ({ ...b, id: sectionId(b.title, blocks, b.id) } as Block)
      : b,
  );
  return { seo, blocks: withIds };
}

function readBlock(block: Block, form: FormLike, p: string, kind: EditablePageKind): Block {
  const out = { ...block } as Record<string, unknown>;
  const field = (name: string) => text(form, `${p}.${name}`);
  const set = (key: string, value: string | null, limit: TextLimit, optional = false) => {
    if (value === null) return;
    const clean = sanitizeText(value, limit, { multiline: limit === 'text' });
    if (optional && !clean) delete out[key];
    else out[key] = clean;
  };
  // Mostrar u ocultar en la web (secciones fijas que se pueden apagar; nunca las de candado).
  if (field('toggle') !== null && !lockOf(kind, block)) {
    if (field('enabled') === 'on') delete out.enabled;
    else out.enabled = false;
  }
  switch (block.type) {
    case 'intro':
      set('text', field('text'), 'text');
      break;
    case 'short_answer': {
      set('text', field('text'), 'shortText');
      const what = field('what');
      if (what !== null) {
        const lines = sanitizeLines(what, 'label', 8);
        if (lines.length) out.what_to_look_at = lines;
        else delete out.what_to_look_at;
      }
      break;
    }
    case 'guide_section': {
      set('title', field('title'), 'label');
      const paragraphs = field('paragraphs');
      if (paragraphs !== null) out.paragraphs = sanitizeParagraphs(paragraphs);
      break;
    }
    case 'faq': {
      set('title', field('title'), 'label', true);
      const count = Number(field('count'));
      if (Number.isInteger(count) && count >= 0) {
        const items: { question: string; answer: string }[] = [];
        for (let j = 0; j < Math.min(count, MAX_FAQ_ITEMS); j += 1) {
          const question = sanitizeText(field(`q.${j}`) ?? '', 'question');
          const answer = sanitizeText(field(`a.${j}`) ?? '', 'answer', { multiline: true });
          if (question || answer) items.push({ question, answer });
        }
        out.items = items;
      }
      break;
    }
    case 'product_list':
    case 'gift_section': {
      if (block.type === 'product_list') set('title', field('title'), 'label', true);
      else {
        set('title', field('title'), 'label');
        set('note', field('note'), 'shortText', true);
      }
      if (field('products') !== null) {
        const ids = form
          .getAll(`${p}.p`)
          .filter((v): v is string => typeof v === 'string' && /^[\w-]{1,64}$/.test(v));
        out.product_ids = [...new Set(ids)].slice(0, MAX_PRODUCTS);
      }
      break;
    }
    case 'season':
      set('title', field('title'), 'label');
      set('text', field('text'), 'shortText');
      set('cta_label', field('cta_label'), 'label');
      break;
    case 'how_we_choose':
      set('title', field('title'), 'label');
      set('text', field('text'), 'text');
      set('link_label', field('link_label'), 'label');
      break;
    default:
      // El resto (fotos, tablas, enlaces, asistente…) se conserva tal cual: aún no se edita aquí.
      break;
  }
  return out as Block;
}

// --- Operaciones de los botones ------------------------------------------------------------------

export type EditorOp =
  | { op: 'save' | 'review' | 'publish' }
  | { op: 'add_block'; key: string }
  | { op: 'section_remove' | 'section_up' | 'section_down'; block: number }
  | { op: 'faq_add'; block: number }
  | { op: 'faq_remove' | 'faq_up' | 'faq_down'; block: number; item: number }
  | { op: 'product_add'; block: number; productId: string }
  | { op: 'product_remove' | 'product_up' | 'product_down'; block: number; item: number }
  | { op: 'search'; block: number };

/** Valor del botón (`name="op"`): "faq_add:3", "product_up:2:0", "product_add:2:{id}". */
export function parseOp(value: FormDataEntryValue | null): EditorOp {
  const [op, a, b] = String(value ?? 'save').split(':');
  const n = (v: string | undefined) => (v !== undefined && /^\d{1,3}$/.test(v) ? Number(v) : -1);
  switch (op) {
    case 'review':
    case 'publish':
      return { op };
    case 'add_block':
      return a ? { op, key: a } : { op: 'save' };
    case 'section_remove':
    case 'section_up':
    case 'section_down':
    case 'faq_add':
    case 'search':
      return n(a) >= 0 ? { op, block: n(a) } : { op: 'save' };
    case 'faq_remove':
    case 'faq_up':
    case 'faq_down':
    case 'product_remove':
    case 'product_up':
    case 'product_down':
      return n(a) >= 0 && n(b) >= 0 ? { op, block: n(a), item: n(b) } : { op: 'save' };
    case 'product_add':
      return n(a) >= 0 && b && /^[\w-]{1,64}$/.test(b)
        ? { op, block: n(a), productId: b }
        : { op: 'save' };
    default:
      return { op: 'save' };
  }
}

const move = <T>(list: readonly T[], from: number, to: number): T[] => {
  if (from < 0 || to < 0 || from >= list.length || to >= list.length) return [...list];
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
};

/**
 * Aplica la operación de un botón. Devuelve el contenido nuevo y el ancla a la que volver (el bloque
 * tocado). Una operación que no encaja (índice fuera, tipo distinto) no cambia nada.
 */
export function applyOp(
  content: RevisionContent,
  op: EditorOp,
  kind: EditablePageKind,
): { content: RevisionContent; anchor?: string } {
  const blocks = [...content.blocks];
  const done = (next: Block[], anchor?: string) => ({
    content: { ...content, blocks: next },
    anchor,
  });
  const at = (i: number) => blocks[i];
  switch (op.op) {
    case 'add_block': {
      const spec = addableBlocks(kind, blocks).find((s) => addableKey(s) === op.key);
      if (!spec) return { content };
      if (spec.repeatable && blocks.filter((b) => b.type === spec.type).length >= MAX_SECTIONS) {
        return { content };
      }
      const next = [...blocks, newBlock(spec, blocks)];
      return done(next, `bloque-${next.length - 1}`);
    }
    case 'section_remove': {
      const b = at(op.block);
      if (!b || !REPEATABLE_TYPES.includes(b.type)) return { content };
      return done(
        blocks.filter((_, i) => i !== op.block),
        'bloques',
      );
    }
    case 'section_up':
    case 'section_down': {
      const b = at(op.block);
      if (!b || !REPEATABLE_TYPES.includes(b.type)) return { content };
      // Se cambia con la sección anterior o siguiente del mismo tipo (la web las pinta en ese orden).
      const same = blocks.map((x, i) => (x.type === b.type ? i : -1)).filter((i) => i >= 0);
      const pos = same.indexOf(op.block);
      const other = same[op.op === 'section_up' ? pos - 1 : pos + 1];
      if (other === undefined) return { content };
      const next = [...blocks];
      next[op.block] = blocks[other]!;
      next[other] = b;
      return done(next, `bloque-${other}`);
    }
    case 'faq_add':
    case 'faq_remove':
    case 'faq_up':
    case 'faq_down': {
      const b = at(op.block);
      if (!b || b.type !== 'faq') return { content };
      let items = [...b.items];
      if (op.op === 'faq_add') {
        if (items.length >= MAX_FAQ_ITEMS) return { content };
        items.push({ question: '', answer: '' });
      } else if (op.op === 'faq_remove') items = items.filter((_, j) => j !== op.item);
      else items = move(items, op.item, op.op === 'faq_up' ? op.item - 1 : op.item + 1);
      const next = [...blocks];
      next[op.block] = { ...b, items };
      return done(next, `bloque-${op.block}`);
    }
    case 'product_add':
    case 'product_remove':
    case 'product_up':
    case 'product_down': {
      const b = at(op.block);
      if (!b || (b.type !== 'product_list' && b.type !== 'gift_section')) return { content };
      let ids = [...(b.product_ids ?? [])];
      if (op.op === 'product_add') {
        if (ids.includes(op.productId) || ids.length >= MAX_PRODUCTS) return { content };
        ids.push(op.productId);
      } else if (op.op === 'product_remove') ids = ids.filter((_, j) => j !== op.item);
      else ids = move(ids, op.item, op.op === 'product_up' ? op.item - 1 : op.item + 1);
      const next = [...blocks];
      next[op.block] = { ...b, product_ids: ids } as Block;
      return done(next, `bloque-${op.block}`);
    }
    default:
      return { content };
  }
}
