// Tipos del panel (09b §3-§5 y 09-architecture §6: team_members, review_queue, review_comments,
// content_revisions, change_log, settings). Las dos fuentes (ejemplo y Supabase) devuelven esto.
import type { Block, RevisionSeo } from '@repo/core/content/blocks';
import type { IndexablePageKind, ProductStatus } from '@repo/core/indexing/indexability';

export type Role = 'admin' | 'editor';

export type TeamMember = {
  id: string;
  name: string;
  role: Role;
  active: boolean;
  isExample: boolean;
};

/** Quién hizo algo: una persona del equipo, el agente o el importador (09b §3). */
export type ActorKind = 'person' | 'agent' | 'importer';
export type Actor = { kind: ActorKind; memberId?: string; name: string };

// --- Cola de revisión (pantalla Revisar) -----------------------------------------------------------

/** Tipos de la cola que el panel trata ya (09b §4; el resto, PENDIENTES §15). */
export type QueueKind = 'import_alert' | 'page_revision';

/** Casos de "Reglas de publicación" de CLAUDE.md que el importador manda a revisión. */
export type ImportReason =
  'anomalous_price' | 'conflicting_data' | 'out_of_scope' | 'evaluative_text';

/** Textos que nunca se publican sin aprobación humana (CLAUDE.md). */
export type TextReason = 'recommendation' | 'new_guide' | 'brand_text' | 'product_text';

export type QueueStatus = 'open' | 'changes_requested' | 'approved' | 'discarded';

export type ReviewComment = { id: string; author: Actor; at: string; text: string };

/** Campos de una ficha que se pueden corregir en la cola (nunca el precio: lo da la tienda). */
export type ProductFields = {
  name: string;
  brand: string;
  model: string;
  typeLabel: string;
  description: string;
};
export const PRODUCT_FIELD_KEYS = ['name', 'brand', 'model', 'typeLabel', 'description'] as const;

/** Un dato que dos fuentes dan distinto ("datos contradictorios"). */
export type Conflict = { field: keyof ProductFields; values: { source: string; value: string }[] };

type QueueBase = {
  id: string;
  status: QueueStatus;
  createdAt: string;
  dueAt?: string;
  assignedTo?: string;
  origin: Actor;
  comments: ReviewComment[];
  isExample: boolean;
};

export type ImportAlertItem = QueueBase & {
  kind: 'import_alert';
  reason: ImportReason;
  productId: string;
  feed: string;
  /** Lo que propone el importador (lo que se publicaría al aprobar). */
  proposed: ProductFields;
  conflicts: Conflict[];
  /** Frases valorativas encontradas en el texto del feed ("el mejor…"). */
  flaggedPhrases: string[];
};

/** Textos de una revisión (09b §5.1): campos SEO y cuerpo. */
export type RevisionTexts = { title: string; description: string; h1: string; body: string };

export type PageRevisionItem = QueueBase & {
  kind: 'page_revision';
  reason: TextReason;
  target: { kind: 'page'; pageId: string } | { kind: 'product'; productId: string };
  revisionNumber: number;
  proposed: RevisionTexts;
  /** Lo publicado ahora; vacío si es la primera revisión. */
  published: RevisionTexts | null;
  /** Revisiones del agente: palabra clave, fuente y fecha (09b §4 "Revisión de un elemento"). */
  keyword?: { phrase: string; source: string; sourceDate: string; volumeRange: string };
  /** Revisión de la página que se publica al aprobar (editor por bloques; ronda 12). */
  revisionId?: string;
};

export type QueueItem = ImportAlertItem | PageRevisionItem;

// --- Catálogo y páginas -------------------------------------------------------------------------

export type ProductRecord = {
  id: string;
  slug: string;
  fields: ProductFields;
  status: ProductStatus;
  hasApprovedText: boolean;
  activeOffers: number;
  /** Ofertas de Amazon (botón "Ver precio en Amazon"): cuentan para indexar y para el aviso de la frase. */
  amazonOffers: number;
  forceNoindex: boolean;
  isExample: boolean;
};

export type PageRecord = {
  id: string;
  kind: IndexablePageKind;
  title: string;
  path: string;
  primaryKeyword: string;
  published: boolean;
  hasApprovedText: boolean;
  productCount: number;
  indexOverride: 'none' | 'force_noindex' | 'indexable_by_text';
  /** Lista más concreta con la que comparte más de la mitad de productos (listing-overlap.ts). */
  overlapsWith?: string | null;
  /** Revisión publicada (solo la fuente de ejemplo la guarda aquí; en la base, page_translations). */
  publishedRevisionId?: string | null;
  isExample: boolean;
};

// --- Editor de páginas por bloques (09b §5.1 y §6; ronda 12) ------------------------------------

/** Textos SEO y bloques de una revisión (`content_revisions.seo` y `.blocks`). */
export type RevisionContent = { seo: RevisionSeo; blocks: Block[] };

export type RevisionStatus =
  | 'draft'
  | 'in_review'
  | 'changes_requested'
  | 'approved'
  | 'published'
  | 'superseded'
  | 'discarded';
export const IN_PROGRESS_STATUSES: readonly RevisionStatus[] = [
  'draft',
  'in_review',
  'changes_requested',
  'approved',
];

/** Lo que el editor necesita de una página: lo publicado y la revisión en curso (como mucho una). */
export type PageEditorData = {
  page: PageRecord;
  published: { revisionId: string; number: number; content: RevisionContent } | null;
  draft: {
    revisionId: string;
    number: number;
    status: RevisionStatus;
    content: RevisionContent;
    author: Actor;
    /** Elemento de la cola de esta revisión (abierto o el último cerrado) y sus comentarios. */
    queueItemId: string | null;
    queueOpen: boolean;
    comments: ReviewComment[];
  } | null;
  /**
   * Huella de lo que se ve al abrir el editor: si al guardar ya no coincide, otra persona ha cambiado
   * la página entretanto y no se pisa su trabajo (09b §9.3, edición simultánea).
   */
  version: string;
};

/** Qué se hace al guardar: borrador, enviar a la cola o publicar (con permiso de aprobar). */
export type SaveIntent = 'draft' | 'review' | 'publish';
export type SaveRevisionInput = {
  content: RevisionContent;
  version: string;
  intent: SaveIntent;
};

// --- Registro de cambios con deshacer ----------------------------------------------------------

export type EntityRef =
  | { kind: 'product'; id: string }
  | { kind: 'page'; id: string }
  | { kind: 'queue_item'; id: string }
  | { kind: 'settings'; id: 'panel' }
  | { kind: 'member'; id: string }
  | { kind: 'revision'; id: string };

export type Snapshot = Record<string, string | number | boolean | null>;
/** Un cambio puede tocar varias cosas a la vez (aprobar = cerrar el elemento + publicar la ficha). */
export type Effect = { entity: EntityRef; before: Snapshot; after: Snapshot };

export type ChangeAction =
  | 'approve'
  | 'request_changes'
  | 'discard'
  | 'edit'
  | 'undo'
  | 'settings'
  | 'role'
  | 'auto_publish'
  | 'load_sheet'
  | 'submit_review'
  | 'publish';

export type ChangeEntry = {
  id: string;
  at: string;
  actor: Actor;
  action: ChangeAction;
  /** Nombre de lo cambiado, para leer el registro sin abrir nada. */
  subject: string;
  /** Lote: una publicación, una importación o una ejecución del agente (09b §8.3). */
  batchId?: string;
  effects: Effect[];
  undoneAt?: string;
  undoOf?: string;
  isExample: boolean;
};

// --- Ajustes, alertas y resumen ----------------------------------------------------------------

export type PanelSettings = {
  /** Límite diario de fichas publicadas solas (CLAUDE.md). Valor sin decidir: de ejemplo. */
  dailyLimit: number;
  /** Alertas abiertas a partir de las que se pausa la publicación automática. Sin decidir: de ejemplo. */
  alertPauseThreshold: number;
  autoPublicationPausedByPerson: boolean;
  agentPaused: boolean;
  /** Páginas nuevas por semana del agente: 10 al empezar (09b, pregunta 2 = B). */
  agentWeeklyLimit: number;
  /**
   * Ajuste `amazon.associates_enrolled` de la base: con false, la base no deja publicar ofertas reales de
   * Amazon. Se enciende el día del alta, a la vez que `amazonAssociatesEnrolled` de brand.ts (CLAUDE.md).
   */
  amazonAssociatesEnrolled: boolean;
  /** Qué valores son de ejemplo (sin decidir por el equipo). */
  exampleValues: ('dailyLimit' | 'alertPauseThreshold')[];
};

export type SystemAlert = {
  id: string;
  kind: 'feed_failed';
  feed: string;
  at: string;
  isExample: boolean;
};

/** Resumen del día (09b §4, Hoy). El envío por correo irá con Brevo (PENDIENTES §15). */
export type DailySummary = {
  date: string;
  import: { newProducts: number; updatedOffers: number; unavailableOffers: number };
  agent: { proposals: number; drafts: number };
  indexingChanges: { subject: string; nowIndexable: boolean }[];
  isExample: boolean;
};

/** Fichas que el importador dejaría publicadas solas hoy si no hubiera límite. */
export type AutoPublishCandidate = { id: string; name: string; isExample: boolean };

export type AutoPublicationData = {
  publishedToday: number;
  candidates: AutoPublishCandidate[];
};

/**
 * Lecturas por páginas (16-wpo A4; paso 10: 50 filas por clave). Cursor = id de la última fila
 * devuelta; `total` = filas que cumplen el filtro (un recuento, no la lista entera).
 */
export type Paged<T> = { items: T[]; nextCursor: string | null; total: number };
export const PANEL_PAGE_SIZE = 50;
export type PageQuery = { after?: string; limit?: number };
/** Páginas: con `notIndexable`, solo las que no se indexan (en Supabase, de la vista page_indexability). */
export type PagesQuery = PageQuery & { notIndexable?: boolean };
export type QueueQuery = PageQuery & {
  reason?: QueueItem['reason'];
  assignedTo?: string;
  /** Solo las revisiones de texto propio de estas fichas (pantalla Productos). */
  productIds?: readonly string[];
};
/** Recuento de la cola abierta por motivo, en una consulta agrupada ("Hoy", cabecera, filtros). */
export type QueueCount = { reason: QueueItem['reason']; kind: QueueItem['kind']; count: number };
/** Ofertas de Amazon por estado de la ficha (aviso de la frase de Amazon en "Hoy"). */
export type AmazonOfferCount = { productStatus: ProductStatus; isExample: boolean; count: number };
