/**
 * Bloques de contenido de una revisión (`content_revisions.blocks`) y sus textos SEO
 * (`content_revisions.seo`). ARCHITECTURE.md decisión 21: los tipos de bloque viven en código, aquí, y
 * los comparten la web (que los pinta), el panel (que los edita) y el agente (que los propone).
 *
 * Ronda 11A (18-12-2026): el catálogo de bloques copia, campo a campo, lo que la web ya pinta con los
 * datos de ejemplo (packages/db/src/queries/catalog-types.ts), sin piezas nuevas. Los enlaces internos
 * apuntan a una página por su id (`page_id`): la dirección pública la calcula la web, así que cambiar
 * un slug no rompe ningún bloque. Un bloque con `enabled: false` (sección fija apagada) no se pinta.
 */

export type PhotoKey = string;

/** Enlace interno a otra página. */
export type BlockLink = { label: string; page_id: string };

/** Tarjeta de enlace a una página (colección, categoría, regalo…). */
export type BlockLinkItem = {
  page_id: string;
  /** Sin título: el H1 de la página enlazada. */
  title?: string;
  description?: string;
  photo_description?: string;
};

export type LinkListRole =
  'entry' | 'product_types' | 'ideas' | 'budget' | 'related' | 'others' | 'collections';

export type FinderAudience = 'family' | 'self';

export type ProductListRole = 'main' | 'selection' | 'featured' | 'alternatives' | 'recommended';

export type Block = { enabled?: boolean } & (
  | { type: 'intro'; text: string }
  | { type: 'photo'; photo: PhotoKey; photo_description?: string }
  | { type: 'link_list'; role: LinkListRole; title?: string; items: BlockLinkItem[] }
  | {
      type: 'season';
      title: string;
      text: string;
      cta_label: string;
      page_id: string;
      photo: PhotoKey;
    }
  | {
      type: 'how_we_choose';
      title: string;
      text: string;
      link_label: string;
      page_id: string;
      photo: PhotoKey;
    }
  | { type: 'faq'; title?: string; items: { question: string; answer: string }[] }
  | { type: 'short_answer'; text: string; what_to_look_at?: string[] }
  | {
      type: 'product_list';
      role?: ProductListRole;
      title?: string;
      /** Productos elegidos a mano (en ese orden); sin ellos, el listado de la categoría o colección. */
      product_ids?: string[];
    }
  /**
   * Acceso al asistente "Encuentra tu bota" (bloque negro). `audience`: a quién habla el texto; sin él,
   * a la familia ("Encuentra su bota"); `self`, al jugador ("Encuentra tu bota"; página "Para mí").
   */
  | { type: 'finder_cta'; audience?: FinderAudience }
  | { type: 'guide_section'; id: string; title: string; paragraphs: string[]; link?: BlockLink }
  | {
      type: 'guide_table';
      id: string;
      title: string;
      caption: string;
      columns: string[];
      rows: { header: string; cells: string[] }[];
      note?: string;
      /** Sin fuente aprobada: celdas "Pendiente" (08-ui §7.3). */
      sourced?: boolean;
    }
  | { type: 'aside'; photo?: PhotoKey; photo_description: string; cta: BlockLink }
  | { type: 'gift_section'; id: string; title: string; note?: string; product_ids: string[] }
  | { type: 'gift_roulette'; product_ids: string[]; audience: string }
  | { type: 'size_guide_link'; label: string; page_id: string }
  | { type: 'for_whom'; yes: string[]; no: string[] }
  | { type: 'size_steps'; steps: string[]; link?: BlockLink }
  | { type: 'link_groups'; groups: { title: string; links: BlockLink[] }[] }
  | {
      type: 'boot_finder';
      sources: { family: 'boots' | 'futsal'; page_id: string }[];
      /** Categoría de cada tipo de campo (valor del atributo `surface` → página). */
      surface_links: Record<string, string>;
    }
);

export type BlockType = Block['type'];

/** Textos SEO de una revisión (09-architecture §6.3). */
export type RevisionSeo = {
  title?: string;
  description?: string;
  h1?: string;
  /** Título comercial de la portada (06 §3.4). */
  commercial_title?: string;
  /** Nombre corto para la miga (sin él, el H1). */
  breadcrumb?: string;
  /** Frase clave principal (una URL = una palabra clave; CLAUDE.md). */
  keyword?: string;
};

type Check = (value: unknown) => boolean;
const str: Check = (v) => typeof v === 'string' && v.trim().length > 0;
const optStr: Check = (v) => v === undefined || typeof v === 'string';
const strList: Check = (v) => Array.isArray(v) && v.every(str);
const optStrList: Check = (v) => v === undefined || strList(v);
const obj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const shape =
  (fields: Record<string, Check>): Check =>
  (v) =>
    obj(v) && Object.entries(fields).every(([k, check]) => check(v[k]));
const listOf =
  (check: Check): Check =>
  (v) =>
    Array.isArray(v) && v.every(check);
const optional =
  (check: Check): Check =>
  (v) =>
    v === undefined || check(v);
const oneOf =
  (...values: string[]): Check =>
  (v) =>
    typeof v === 'string' && values.includes(v);

const link = shape({ label: str, page_id: str });
const linkItem = shape({
  page_id: str,
  title: optStr,
  description: optStr,
  photo_description: optStr,
});

const BLOCK_SHAPES: Record<BlockType, Record<string, Check>> = {
  intro: { text: str },
  photo: { photo: str, photo_description: optStr },
  link_list: {
    role: oneOf('entry', 'product_types', 'ideas', 'budget', 'related', 'others', 'collections'),
    title: optStr,
    items: listOf(linkItem),
  },
  season: { title: str, text: str, cta_label: str, page_id: str, photo: str },
  how_we_choose: { title: str, text: str, link_label: str, page_id: str, photo: str },
  faq: { title: optStr, items: listOf(shape({ question: str, answer: str })) },
  short_answer: { text: str, what_to_look_at: optStrList },
  product_list: {
    role: optional(oneOf('main', 'selection', 'featured', 'alternatives', 'recommended')),
    title: optStr,
    product_ids: optStrList,
  },
  finder_cta: { audience: optional(oneOf('family', 'self')) },
  guide_section: {
    id: str,
    title: str,
    paragraphs: listOf((v) => typeof v === 'string'),
    link: optional(link),
  },
  guide_table: {
    id: str,
    title: str,
    caption: str,
    columns: strList,
    rows: listOf(shape({ header: str, cells: listOf((v) => typeof v === 'string') })),
    note: optStr,
    sourced: optional((v) => typeof v === 'boolean'),
  },
  aside: { photo: optStr, photo_description: str, cta: link },
  gift_section: { id: str, title: str, note: optStr, product_ids: strList },
  gift_roulette: { product_ids: strList, audience: str },
  size_guide_link: { label: str, page_id: str },
  for_whom: { yes: strList, no: listOf((v) => typeof v === 'string') },
  size_steps: { steps: strList, link: optional(link) },
  link_groups: { groups: listOf(shape({ title: str, links: listOf(link) })) },
  boot_finder: {
    sources: listOf(shape({ family: oneOf('boots', 'futsal'), page_id: str })),
    surface_links: (v) => obj(v) && Object.values(v).every(str),
  },
};

export const BLOCK_TYPES = Object.keys(BLOCK_SHAPES) as BlockType[];

/** ¿Es un bloque válido? (tipo conocido y campos con la forma de su tipo). */
export function isBlock(value: unknown): value is Block {
  if (!obj(value) || typeof value.type !== 'string') return false;
  const fields = BLOCK_SHAPES[value.type as BlockType];
  if (!fields) return false;
  if (value.enabled !== undefined && typeof value.enabled !== 'boolean') return false;
  return shape(fields)(value);
}

/**
 * Bloques que se pintan: los válidos y encendidos. Los que no valen se devuelven aparte para que el
 * panel avise (nunca se pinta un bloque a medias).
 */
export function parseBlocks(value: unknown): { blocks: Block[]; invalid: number } {
  if (!Array.isArray(value)) return { blocks: [], invalid: value == null ? 0 : 1 };
  const blocks = value.filter(isBlock);
  return {
    blocks: blocks.filter((b) => b.enabled !== false),
    invalid: value.length - blocks.length,
  };
}

/** Textos SEO de la revisión; solo los campos de texto conocidos. */
export function parseSeo(value: unknown): RevisionSeo {
  if (!obj(value)) return {};
  const keys = ['title', 'description', 'h1', 'commercial_title', 'breadcrumb', 'keyword'] as const;
  const seo: RevisionSeo = {};
  for (const key of keys) {
    const v = value[key];
    if (typeof v === 'string' && v.trim()) seo[key] = v.trim();
  }
  return seo;
}

/** Primer bloque de un tipo (y, si se da, de un papel). */
export function findBlock<T extends BlockType>(
  blocks: readonly Block[],
  type: T,
  role?: string,
): Extract<Block, { type: T }> | undefined {
  return blocks.find(
    (b) => b.type === type && (role === undefined || (b as { role?: string }).role === role),
  ) as Extract<Block, { type: T }> | undefined;
}

export function filterBlocks<T extends BlockType>(
  blocks: readonly Block[],
  type: T,
): Extract<Block, { type: T }>[] {
  return blocks.filter((b) => b.type === type) as Extract<Block, { type: T }>[];
}
