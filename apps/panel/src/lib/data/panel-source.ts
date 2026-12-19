import type { KeywordOwner } from '@repo/core/content/checks';
import type {
  Actor,
  AmazonOfferCount,
  AutoPublicationData,
  ChangeEntry,
  DailySummary,
  PageQuery,
  PageRecord,
  PagesQuery,
  PageEditorData,
  Paged,
  PanelSettings,
  ProductFields,
  ProductRecord,
  QueueCount,
  QueueItem,
  QueueQuery,
  RevisionTexts,
  Role,
  SaveRevisionInput,
  SystemAlert,
  TeamMember,
} from './types';
import { examplePanelSource } from './example-panel-source';
import { supabasePanelSource } from './supabase-panel-source';

/** Resultado de una escritura: o bien el cambio registrado, o bien por qué no se ha hecho. */
export type WriteResult =
  { ok: true; changeId: string } | { ok: false; error: WriteError; detail?: string };

export type WriteError =
  | 'not_found'
  | 'not_open'
  | 'blocked_by_checks'
  | 'empty_comment'
  | 'invalid_value'
  | 'last_admin'
  | 'undo_conflict'
  | 'already_undone'
  | 'not_undoable'
  | 'version_conflict'
  | 'not_editable'
  | 'no_changes'
  | 'keyword_taken';

/**
 * Lecturas y escrituras del panel. Dos implementaciones con la misma interfaz, como la web
 * (packages/db/src/queries/catalog-source.ts):
 * - supabasePanelSource: la base de datos por su conexión directa (CATALOG_DATABASE_URL), solo en el
 *   servidor del panel (ronda 11A).
 * - examplePanelSource: datos de ejemplo marcados como tales, en memoria del servidor (se pierden al
 *   reiniciar), para ver y probar el panel sin cuentas.
 * Los permisos (quién puede qué) se comprueban antes, en lib/auth; aquí solo las reglas de los datos.
 * Ninguna pantalla lee una tabla entera (16-wpo A4): listas por páginas de 50 (`Paged`), recuentos
 * agrupados para "Hoy" y la cabecera, y lecturas por id para lo que se revisa.
 */
export type PanelSource = {
  listTeam(): Promise<TeamMember[]>;
  getMember(id: string): Promise<TeamMember | null>;

  /** Cola abierta: primero lo que tiene fecha límite, después lo más antiguo. */
  listQueue(query?: QueueQuery): Promise<Paged<QueueItem>>;
  countOpenQueue(): Promise<QueueCount[]>;
  getQueueItem(id: string): Promise<QueueItem | null>;
  approve(id: string, actor: Actor): Promise<WriteResult>;
  requestChanges(id: string, actor: Actor, comment: string): Promise<WriteResult>;
  discard(id: string, actor: Actor, comment: string): Promise<WriteResult>;
  /** Corrige lo propuesto (campos de la ficha o textos de la revisión); sigue en la cola. */
  edit(
    id: string,
    actor: Actor,
    values: Partial<ProductFields> | Partial<RevisionTexts>,
  ): Promise<WriteResult>;

  listProducts(query?: PageQuery): Promise<Paged<ProductRecord>>;
  getProductsByIds(ids: readonly string[]): Promise<ProductRecord[]>;
  countAmazonOffers(): Promise<AmazonOfferCount[]>;
  listPages(query?: PagesQuery): Promise<Paged<PageRecord>>;
  getPagesByIds(ids: readonly string[]): Promise<PageRecord[]>;

  /** Del más reciente al más antiguo. */
  /** Editor de páginas (ronda 12): lo publicado y la revisión en curso de una página. */
  getPageEditor(pageId: string): Promise<PageEditorData | null>;
  /**
   * Guarda la revisión en curso (la crea si no hay) y, según `intent`, la deja en borrador, la manda a
   * la cola o la publica (comprobaciones de 09b §8.2; quien publica es la persona que aprueba).
   */
  saveRevision(pageId: string, actor: Actor, input: SaveRevisionInput): Promise<WriteResult>;
  discardDraft(pageId: string, actor: Actor, version: string): Promise<WriteResult>;
  /** Otras páginas publicadas con esta frase principal (una URL = una palabra clave). */
  findKeywordOwners(keyword: string, excludePageId: string): Promise<KeywordOwner[]>;
  /** Fichas visibles (publicadas o básicas) cuyo nombre o marca contiene el texto; 20 como mucho. */
  searchProducts(term: string): Promise<ProductRecord[]>;

  listChanges(query?: PageQuery): Promise<Paged<ChangeEntry>>;
  undo(changeId: string, actor: Actor): Promise<WriteResult>;
  undoBatch(batchId: string, actor: Actor): Promise<WriteResult>;

  getSettings(): Promise<PanelSettings>;
  updateSettings(
    patch: Partial<Omit<PanelSettings, 'exampleValues'>>,
    actor: Actor,
  ): Promise<WriteResult>;
  setRole(memberId: string, role: Role, actor: Actor): Promise<WriteResult>;

  listSystemAlerts(): Promise<SystemAlert[]>;
  getDailySummary(): Promise<DailySummary>;
  getAutoPublication(): Promise<AutoPublicationData>;
};

export type PanelSourceName = 'supabase' | 'example';

/**
 * La base de datos si está su conexión (CATALOG_DATABASE_URL); si no, los datos de ejemplo, solo fuera
 * de producción: en producción, sin la base el panel no arranca con datos falsos (lanza un error).
 */
export function getPanelSourceName(env: NodeJS.ProcessEnv = process.env): PanelSourceName {
  if (env.CATALOG_DATABASE_URL) return 'supabase';
  if (env.VERCEL_ENV === 'production') {
    throw new Error('MISSING_DATABASE: el panel de producción necesita CATALOG_DATABASE_URL.');
  }
  return 'example';
}

export function getPanelSource(): PanelSource {
  return getPanelSourceName() === 'supabase' ? supabasePanelSource : examplePanelSource;
}
