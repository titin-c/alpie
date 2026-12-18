// Fuente real del panel (ronda 11A): la base de Supabase con su conexión directa de servidor
// (CATALOG_DATABASE_URL, la misma que la carga de productos; nunca en el navegador ni con
// NEXT_PUBLIC_). Las mismas reglas que la fuente de ejemplo (example-panel-source.ts): cada escritura
// en una transacción, con su entrada en `change_log` (antes y después) para poder deshacerla.
// Probada contra Postgres con las migraciones: supabase-panel-source.db-check.ts (pnpm db:check).
import 'server-only';
import { checkTexts, hasBlockingCheck } from '@repo/core/content/checks';
import { isValidSafeguardValue } from '@repo/core/publication/safeguards';
import type postgres from 'postgres';
import type { PanelSource, WriteResult } from './panel-source';
import { getPanelSql } from './panel-sql';
import type {
  Actor,
  ActorKind,
  ChangeAction,
  ChangeEntry,
  Conflict,
  Effect,
  EntityRef,
  ImportReason,
  PageRecord,
  PanelSettings,
  ProductFields,
  ProductRecord,
  QueueItem,
  QueueQuery,
  RevisionTexts,
  Snapshot,
  TeamMember,
  TextReason,
} from './types';
import { PANEL_PAGE_SIZE, PRODUCT_FIELD_KEYS } from './types';

type Sql = postgres.Sql | postgres.TransactionSql;
type Row = Record<string, unknown>;

const REVISION_KEYS = ['title', 'description', 'h1', 'body'] as const;
const ACTOR_NAMES: Record<ActorKind, string> = {
  person: 'Persona',
  agent: 'Agente',
  importer: 'Importador',
};

/** Ajustes del panel ↔ claves de `settings` (valores JSON). */
const SETTING_KEYS = {
  dailyLimit: 'publication.daily_limit',
  alertPauseThreshold: 'publication.alert_pause_threshold',
  autoPublicationPausedByPerson: 'publication.auto_paused',
  agentPaused: 'agent.paused',
  agentWeeklyLimit: 'agent.weekly_limit',
} as const;
type SettingKey = keyof typeof SETTING_KEYS;

const iso = (v: unknown) =>
  v instanceof Date ? v.toISOString() : v == null ? undefined : String(v);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const limitOf = (q: { limit?: number }) =>
  Math.min(Math.max(q.limit ?? PANEL_PAGE_SIZE, 1), PANEL_PAGE_SIZE);

/** Medianoche de hoy en Madrid (el "hoy" del panel y del límite diario). */
const MADRID_TODAY = `(date_trunc('day', now() at time zone 'Europe/Madrid') at time zone 'Europe/Madrid')`;

class Rollback extends Error {
  constructor(readonly result: WriteResult) {
    super('rollback');
  }
}

export function createSqlPanelSource(getSql: () => postgres.Sql): PanelSource {
  const sql = () => getSql();

  // --- Lecturas de apoyo --------------------------------------------------------------------------

  const actorOf = (kind: unknown, memberId: unknown, name: unknown): Actor => ({
    kind: (kind as ActorKind) ?? 'person',
    ...(typeof memberId === 'string' ? { memberId } : {}),
    name: str(name) || ACTOR_NAMES[(kind as ActorKind) ?? 'person'],
  });

  async function productFields(db: Sql, productId: string): Promise<ProductFields | null> {
    const [row] = await db<Row[]>`
      select p.name, b.name as brand, m.name as model, tt.name_plural as type_label
      from public.products p
      left join public.brands b on b.id = p.brand_id
      left join public.product_models m on m.id = p.model_id
      left join public.product_type_translations tt on tt.type_id = p.type_id and tt.locale = 'es'
      where p.id = ${productId}`;
    if (!row) return null;
    const type = str(row.type_label);
    return {
      name: str(row.name),
      brand: str(row.brand),
      model: str(row.model),
      typeLabel: type ? type[0]!.toLocaleUpperCase('es') + type.slice(1) : '',
      // La ficha aún no guarda descripción propia (la del feed no se copia): vacía.
      description: '',
    };
  }

  /** Textos de una revisión: SEO y el cuerpo (bloque "Respuesta corta" de la ficha o la página). */
  function revisionTexts(seo: unknown, blocks: unknown): RevisionTexts {
    const s = (seo ?? {}) as Record<string, unknown>;
    const short = Array.isArray(blocks)
      ? (blocks as Row[]).find((b) => b?.type === 'short_answer')
      : undefined;
    return {
      title: str(s.title),
      description: str(s.description),
      h1: str(s.h1),
      body: str(short?.text),
    };
  }

  async function queueItems(db: Sql, rows: Row[]): Promise<QueueItem[]> {
    if (rows.length === 0) return [];
    const ids = rows.map((r) => r.id as string);
    const comments = await db<Row[]>`
      select id, queue_id, author_kind, author_member_id, author_name, text, created_at
      from public.review_comments where queue_id = any(${ids}::uuid[]) order by created_at, id`;
    const items: QueueItem[] = [];
    for (const r of rows) {
      const base = {
        id: r.id as string,
        status: r.status as QueueItem['status'],
        createdAt: iso(r.created_at)!,
        ...(r.due_at ? { dueAt: iso(r.due_at)! } : {}),
        ...(r.assigned_to ? { assignedTo: r.assigned_to as string } : {}),
        origin: actorOf(r.created_by_kind === 'web' ? 'person' : r.created_by_kind, null, null),
        comments: comments
          .filter((c) => c.queue_id === r.id)
          .map((c) => ({
            id: c.id as string,
            author: actorOf(c.author_kind, c.author_member_id, c.author_name),
            at: iso(c.created_at)!,
            text: str(c.text),
          })),
        isExample: false,
      };
      const details = (r.details ?? {}) as Row;
      const proposed = (r.proposed ?? {}) as Record<string, string>;
      if (r.kind === 'import_alert') {
        const productId = await alertProductId(db, r);
        const current = productId ? await productFields(db, productId) : null;
        const fields = { ...(current ?? emptyFields()), ...pick(proposed, PRODUCT_FIELD_KEYS) };
        items.push({
          ...base,
          kind: 'import_alert',
          reason: r.reason as ImportReason,
          productId: productId ?? '',
          feed: str(details.store) || 'Hoja de productos',
          proposed: fields,
          conflicts: conflictsOf(details, fields),
          flaggedPhrases: Array.isArray(details.phrases) ? (details.phrases as string[]) : [],
        });
      } else if (r.kind === 'page_revision') {
        const revisionId = str(details.revision_id);
        const [rev] = await db<Row[]>`
          select r.number, r.seo, r.blocks, pg.id as page_id, pg.kind, pg.entity_id,
            pub.seo as pub_seo, pub.blocks as pub_blocks
          from public.content_revisions r
          join public.page_translations t on t.id = r.page_translation_id
          join public.pages pg on pg.id = t.page_id
          left join public.content_revisions pub on pub.id = t.published_revision_id and pub.id <> r.id
          where r.id = ${revisionId || null}`;
        if (!rev) continue;
        const proposedTexts = {
          ...revisionTexts(rev.seo, rev.blocks),
          ...pick(proposed, REVISION_KEYS),
        };
        items.push({
          ...base,
          kind: 'page_revision',
          reason: r.reason as TextReason,
          target:
            rev.kind === 'product'
              ? { kind: 'product', productId: rev.entity_id as string }
              : { kind: 'page', pageId: rev.page_id as string },
          revisionNumber: Number(rev.number),
          proposed: proposedTexts,
          published: rev.pub_seo ? revisionTexts(rev.pub_seo, rev.pub_blocks) : null,
        });
      }
    }
    return items;
  }

  async function alertProductId(db: Sql, r: Row): Promise<string | null> {
    if (r.entity === 'product') return (r.entity_id as string) ?? null;
    if (r.entity === 'offer' && r.entity_id) {
      const [o] = await db<
        Row[]
      >`select product_id from public.offers where id = ${r.entity_id as string}`;
      return (o?.product_id as string) ?? null;
    }
    return null;
  }

  const QUEUE_COLUMNS = `q.id, q.kind, q.entity, q.entity_id, q.reason, q.details, q.proposed, q.status,
    q.assigned_to, q.due_at, q.created_by_kind, q.created_at`;

  async function openQueue(db: Sql, query: QueueQuery = {}) {
    const limit = limitOf(query);
    const where = db`q.status = 'open' and q.kind in ('import_alert', 'page_revision')
      ${query.reason ? db`and q.reason = ${query.reason}` : db``}
      ${query.assignedTo ? db`and q.assigned_to = ${query.assignedTo}` : db``}
      ${
        query.productIds
          ? db`and q.kind = 'page_revision' and exists (
              select 1 from public.pages pg where pg.id = q.entity_id and pg.kind = 'product'
                and pg.entity_id = any(${[...query.productIds]}::uuid[]))`
          : db``
      }`;
    // Primero lo que tiene fecha límite (la más cercana), después lo más antiguo.
    const order = db`(q.due_at is null), q.due_at, q.created_at, q.id`;
    const after = query.after
      ? db`and ((q.due_at is null), coalesce(q.due_at, 'epoch'), q.created_at, q.id) >
           (select (c.due_at is null), coalesce(c.due_at, 'epoch'), c.created_at, c.id
              from public.review_queue c where c.id = ${query.after})`
      : db``;
    const rows = await db<Row[]>`
      select ${db.unsafe(QUEUE_COLUMNS)} from public.review_queue q
      where ${where} ${after} order by ${order} limit ${limit + 1}`;
    const n = Number(
      (await db<Row[]>`select count(*)::int as n from public.review_queue q where ${where}`)[0]
        ?.n ?? 0,
    );
    const page = rows.slice(0, limit);
    return {
      items: await queueItems(db, page),
      nextCursor: rows.length > limit ? (page.at(-1)!.id as string) : null,
      total: n,
    };
  }

  // --- Lectura y escritura de lo que se puede deshacer ------------------------------------------

  async function readEntity(db: Sql, ref: EntityRef, keys: readonly string[]): Promise<Snapshot> {
    const out: Snapshot = {};
    switch (ref.kind) {
      case 'queue_item': {
        const [q] = await db<
          Row[]
        >`select status, proposed from public.review_queue where id = ${ref.id}`;
        const proposed = (q?.proposed ?? {}) as Record<string, string>;
        for (const k of keys)
          out[k] =
            k === 'status' ? str(q?.status) : (proposed[k.replace(/^proposed\./, '')] ?? null);
        return out;
      }
      case 'product': {
        const [p] = await db<Row[]>`select status from public.products where id = ${ref.id}`;
        const fields = await productFields(db, ref.id);
        for (const k of keys)
          out[k] =
            k === 'status'
              ? str(p?.status)
              : (fields?.[k.replace(/^fields\./, '') as keyof ProductFields] ?? null) || null;
        return out;
      }
      case 'page': {
        const [t] = await db<Row[]>`
          select published_revision_id from public.page_translations
          where page_id = ${ref.id} and locale = 'es'`;
        for (const k of keys) out[k] = (t?.published_revision_id as string) ?? null;
        return out;
      }
      case 'settings': {
        const settings = await readSettings(db);
        for (const k of keys) out[k] = settings[k as SettingKey] ?? null;
        return out;
      }
      case 'member': {
        const [m] = await db<Row[]>`select role from public.team_members where id = ${ref.id}`;
        for (const k of keys) out[k] = str(m?.role);
        return out;
      }
    }
  }

  async function writeEntity(db: Sql, ref: EntityRef, values: Snapshot) {
    switch (ref.kind) {
      case 'queue_item': {
        for (const [k, v] of Object.entries(values)) {
          if (k === 'status') {
            await db`update public.review_queue set status = ${v as string} where id = ${ref.id}`;
          } else {
            const key = k.replace(/^proposed\./, '');
            await db`
              update public.review_queue
              set proposed = ${v === null ? db`proposed - ${key}` : db`proposed || jsonb_build_object(${key}::text, ${v as string}::text)`}
              where id = ${ref.id}`;
          }
        }
        return;
      }
      case 'product': {
        for (const [k, v] of Object.entries(values)) {
          if (k === 'status') {
            await db`update public.products set status = ${v as string},
              retired_at = ${v === 'retired' ? db`coalesce(retired_at, now())` : null}
              where id = ${ref.id}`;
          } else if (k === 'fields.name' && v) {
            await db`update public.products set name = ${v as string} where id = ${ref.id}`;
          } else if (k === 'fields.brand') {
            const brandId = v ? await upsertBrand(db, v as string) : null;
            await db`update public.products set brand_id = ${brandId} where id = ${ref.id}`;
          } else if (k === 'fields.model') {
            const [p] = await db<
              Row[]
            >`select brand_id, type_id from public.products where id = ${ref.id}`;
            const modelId =
              v && p?.brand_id
                ? await upsertModel(db, p.brand_id as string, p.type_id as string, v as string)
                : null;
            await db`update public.products set model_id = ${modelId} where id = ${ref.id}`;
          }
          // typeLabel y description: sin columna propia (el tipo se cambia en la hoja).
        }
        return;
      }
      case 'page': {
        const next = values.publishedRevisionId as string | null;
        const [t] = await db<Row[]>`
          select id, published_revision_id from public.page_translations
          where page_id = ${ref.id} and locale = 'es' for update`;
        if (!t) return;
        // Una sola revisión publicada por página (índice único): primero se retira la anterior.
        await db`update public.content_revisions set status = 'superseded'
          where page_translation_id = ${t.id as string} and status = 'published'`;
        if (next) {
          await db`update public.content_revisions set status = 'published' where id = ${next}`;
        }
        await db`update public.page_translations
          set published_revision_id = ${next}, date_modified = now() where id = ${t.id as string}`;
        return;
      }
      case 'settings': {
        for (const [k, v] of Object.entries(values)) {
          const key = SETTING_KEYS[k as SettingKey];
          if (!key) continue;
          await db`
            insert into public.settings (key, value, updated_at)
            values (${key}, ${db.json(v as postgres.JSONValue)}, now())
            on conflict (key) do update set value = excluded.value, updated_at = now()`;
        }
        return;
      }
      case 'member': {
        if (typeof values.role === 'string')
          await db`update public.team_members set role = ${values.role} where id = ${ref.id}`;
        return;
      }
    }
  }

  async function upsertBrand(db: Sql, name: string): Promise<string> {
    const slug = slugify(name);
    const [row] = await db<Row[]>`
      insert into public.brands (name, slug) values (${name}, ${slug})
      on conflict (slug) do update set slug = excluded.slug returning id`;
    return row!.id as string;
  }

  async function upsertModel(db: Sql, brandId: string, typeId: string, name: string) {
    const [row] = await db<Row[]>`
      insert into public.product_models (brand_id, type_id, name, slug)
      values (${brandId}, ${typeId}, ${name}, ${slugify(name)})
      on conflict (brand_id, slug) do update set slug = excluded.slug returning id`;
    return row!.id as string;
  }

  /** Aplica los efectos y deja el cambio en el registro (en la transacción `db`). */
  async function commit(
    db: Sql,
    actor: Actor,
    action: ChangeAction,
    subject: string,
    changes: { entity: EntityRef; after: Snapshot }[],
    extra: { undoOf?: string; batchId?: string } = {},
  ): Promise<WriteResult> {
    const effects: Effect[] = [];
    for (const { entity, after } of changes) {
      effects.push({ entity, before: await readEntity(db, entity, Object.keys(after)), after });
    }
    for (const e of effects) await writeEntity(db, e.entity, e.after);
    const [row] = await db<Row[]>`
      insert into public.change_log
        (actor_kind, actor_member_id, actor_name, action, subject, batch_id, effects, undo_of)
      values (${actor.kind}, ${actor.memberId ?? null}, ${actor.name}, ${action}, ${subject},
        ${extra.batchId ?? null}, ${db.json(effects as unknown as postgres.JSONValue)}, ${extra.undoOf ?? null})
      returning id`;
    return { ok: true, changeId: row!.id as string };
  }

  /** Transacción que se deshace entera si devuelve un error (o si la base rechaza algo). */
  async function write(
    fn: (db: postgres.TransactionSql) => Promise<WriteResult>,
  ): Promise<WriteResult> {
    try {
      return (await sql().begin(async (db) => {
        const result = await fn(db);
        if (!result.ok) throw new Rollback(result);
        return result;
      })) as WriteResult;
    } catch (error) {
      if (error instanceof Rollback) return error.result;
      // Reglas de la base (p. ej. Amazon sin el alta en Amazon Afiliados): no se hace nada.
      if ((error as { code?: string }).code === '23514') {
        return { ok: false, error: 'blocked_by_checks', detail: (error as Error).message };
      }
      throw error;
    }
  }

  async function openItem(db: Sql, id: string) {
    const [row] = await db<Row[]>`
      select ${db.unsafe(QUEUE_COLUMNS)} from public.review_queue q where q.id = ${id} for update`;
    if (!row) return { error: 'not_found' as const };
    if (row.status !== 'open') return { error: 'not_open' as const };
    const [item] = await queueItems(db, [row]);
    return item ? { item, row } : { error: 'not_found' as const };
  }

  async function subjectOf(db: Sql, item: QueueItem): Promise<string> {
    if (item.kind === 'import_alert') return item.proposed.name;
    if (item.target.kind === 'product') {
      return (await productFields(db, item.target.productId))?.name ?? item.proposed.h1;
    }
    return item.proposed.h1 || item.proposed.title;
  }

  async function addComment(db: Sql, queueId: string, actor: Actor, text: string) {
    await db`
      insert into public.review_comments (queue_id, author_kind, author_member_id, author_name, text)
      values (${queueId}, ${actor.kind}, ${actor.memberId ?? null}, ${actor.name}, ${text})`;
  }

  async function changeById(db: Sql, id: string, lock = false): Promise<ChangeEntry | null> {
    const [row] = lock
      ? await db<Row[]>`select * from public.change_log where id = ${id} for update`
      : await db<Row[]>`select * from public.change_log where id = ${id}`;
    return row ? toChange(row) : null;
  }

  /** Lo que había justo después del cambio sigue igual; si no, otro cambio lo tocó después. */
  async function conflictOf(db: Sql, entry: ChangeEntry): Promise<string | null> {
    for (const e of entry.effects) {
      const now = await readEntity(db, e.entity, Object.keys(e.after));
      if (Object.keys(e.after).some((k) => now[k] !== e.after[k])) {
        const [later] = await db<Row[]>`
          select subject from public.change_log
          where at >= ${entry.at} and id <> ${entry.id} and undone_at is null
            and effects @> ${db.json([{ entity: e.entity }] as unknown as postgres.JSONValue)}
          order by at desc limit 1`;
        return (later?.subject as string) ?? entry.subject;
      }
    }
    return null;
  }

  async function undoEntry(db: Sql, entry: ChangeEntry, actor: Actor, batchId?: string) {
    if (entry.undoneAt) return { ok: false, error: 'already_undone' } as WriteResult;
    // Cargas de hoja: sin deshacer automático (PENDIENTES §21).
    if (entry.effects.length === 0) return { ok: false, error: 'not_undoable' } as WriteResult;
    const conflict = await conflictOf(db, entry);
    if (conflict) return { ok: false, error: 'undo_conflict', detail: conflict } as WriteResult;
    const result = await commit(
      db,
      actor,
      'undo',
      entry.subject,
      entry.effects.map((e) => ({ entity: e.entity, after: e.before })),
      { undoOf: entry.id, batchId },
    );
    await db`update public.change_log set undone_at = clock_timestamp() where id = ${entry.id}`;
    // Deshacer un "deshacer" vuelve a dejar vivo el cambio original.
    if (entry.undoOf)
      await db`update public.change_log set undone_at = null where id = ${entry.undoOf}`;
    return result;
  }

  async function readSettings(db: Sql): Promise<Record<SettingKey, number | boolean>> {
    const rows = await db<Row[]>`
      select key, value from public.settings where key = any(${Object.values(SETTING_KEYS)})`;
    const value = (k: SettingKey) => rows.find((r) => r.key === SETTING_KEYS[k])?.value;
    return {
      dailyLimit: Number(value('dailyLimit') ?? 20),
      alertPauseThreshold: Number(value('alertPauseThreshold') ?? 10),
      autoPublicationPausedByPerson: value('autoPublicationPausedByPerson') === true,
      agentPaused: value('agentPaused') === true,
      agentWeeklyLimit: Number(value('agentWeeklyLimit') ?? 10),
    };
  }

  // --- Catálogo y páginas -----------------------------------------------------------------------

  const PRODUCT_SELECT = `
    select p.id, p.status, p.is_example, p.created_at, tr.path, tr.index_override,
      coalesce(rev.author_kind = 'person' or rev.approved_by_person, false) as approved_text,
      coalesce(s.counted_offers, 0) as active_offers,
      (select count(*)::int from public.offers o join public.stores st on st.id = o.store_id
        where o.product_id = p.id and st.network = 'amazon' and o.availability <> 'out_of_stock') as amazon_offers
    from public.products p
    left join public.pages pg on pg.kind = 'product' and pg.entity_id = p.id
    left join public.page_translations tr on tr.page_id = pg.id and tr.locale = 'es'
    left join public.content_revisions rev on rev.id = tr.published_revision_id
    left join public.product_price_summary s on s.product_id = p.id`;

  async function productRecords(db: Sql, rows: Row[]): Promise<ProductRecord[]> {
    const out: ProductRecord[] = [];
    for (const r of rows) {
      out.push({
        id: r.id as string,
        slug: str(r.path).replace(/^producto\//, ''),
        fields: (await productFields(db, r.id as string)) ?? emptyFields(),
        status: r.status as ProductRecord['status'],
        hasApprovedText: r.approved_text === true,
        activeOffers: Number(r.active_offers),
        amazonOffers: Number(r.amazon_offers),
        forceNoindex: r.index_override === 'force_noindex',
        isExample: r.is_example === true,
      });
    }
    return out;
  }

  const PAGE_SELECT = `
    select pg.id, pg.kind, pg.is_example, pg.retired_at, tr.path, tr.index_override,
      tr.published_revision_id, coalesce(pub.seo, last.seo) as seo,
      coalesce(pub.author_kind = 'person' or pub.approved_by_person, false) as approved_text,
      coalesce(public.page_product_count(pg.id), 0) as product_count
    from public.pages pg
    join public.page_translations tr on tr.page_id = pg.id and tr.locale = 'es'
    left join public.content_revisions pub on pub.id = tr.published_revision_id
    left join lateral (
      select r.seo from public.content_revisions r where r.page_translation_id = tr.id
      order by r.number desc limit 1
    ) last on true
    where pg.kind in ('hub', 'subcategory', 'collection', 'gift', 'guide')`;

  const pagePath = (kind: string, path: string) => `/${path}/`;

  const pageRecord = (r: Row): PageRecord => {
    const seo = (r.seo ?? {}) as Record<string, unknown>;
    return {
      id: r.id as string,
      kind: r.kind as PageRecord['kind'],
      title: str(seo.title) || str(seo.h1) || str(r.path),
      path: pagePath(r.kind as string, str(r.path)),
      primaryKeyword: str(seo.keyword),
      published: !!r.published_revision_id && !r.retired_at,
      hasApprovedText: r.approved_text === true,
      productCount: Number(r.product_count),
      indexOverride: r.index_override as PageRecord['indexOverride'],
      overlapsWith: null,
      isExample: r.is_example === true,
    };
  };

  const toChange = (r: Row): ChangeEntry => ({
    id: r.id as string,
    at: iso(r.at)!,
    actor: actorOf(r.actor_kind, r.actor_member_id, r.actor_name),
    action: r.action as ChangeAction,
    subject: str(r.subject),
    ...(r.batch_id ? { batchId: r.batch_id as string } : {}),
    effects: (r.effects as Effect[]) ?? [],
    ...(r.undone_at ? { undoneAt: iso(r.undone_at)! } : {}),
    ...(r.undo_of ? { undoOf: r.undo_of as string } : {}),
    isExample: false,
  });

  async function paged<T>(
    db: Sql,
    table: 'products' | 'pages' | 'change_log',
    query: { after?: string; limit?: number; notIndexable?: boolean },
    map: (rows: Row[]) => Promise<T[]> | T[],
  ) {
    const limit = limitOf(query);
    if (table === 'change_log') {
      const after = query.after
        ? db`where (at, id) < (select at, id from public.change_log where id = ${query.after})`
        : db``;
      const rows = await db<Row[]>`
        select * from public.change_log ${after} order by at desc, id desc limit ${limit + 1}`;
      const n = Number(
        (await db<Row[]>`select count(*)::int as n from public.change_log`)[0]?.n ?? 0,
      );
      const page = rows.slice(0, limit);
      return {
        items: await map(page),
        nextCursor: rows.length > limit ? (page.at(-1)!.id as string) : null,
        total: n,
      };
    }
    const base = table === 'products' ? PRODUCT_SELECT : PAGE_SELECT;
    const extra =
      table === 'pages' && query.notIndexable
        ? `and exists (select 1 from public.page_indexability i
             where i.page_id = pg.id and i.locale = 'es' and not i.indexable)`
        : '';
    const where = table === 'products' ? `where true ${extra}` : extra;
    // Fichas: de la más antigua a la más nueva; páginas (sin fecha de alta): por id, estable.
    const key = table === 'products' ? '(p.created_at, p.id)' : 'pg.id';
    const keyOf = table === 'products' ? '(created_at, id)' : 'id';
    const after = query.after
      ? db`and ${db.unsafe(key)} > (select ${db.unsafe(keyOf)} from ${db.unsafe(`public.${table}`)} where id = ${query.after})`
      : db``;
    const rows = await db<Row[]>`
      ${db.unsafe(base)} ${db.unsafe(where)} ${after}
      order by ${db.unsafe(key.replace(/[()]/g, ''))} limit ${limit + 1}`;
    const n = Number(
      (
        await db<Row[]>`
      select count(*)::int as n from (${db.unsafe(base)} ${db.unsafe(where)}) x`
      )[0]?.n ?? 0,
    );
    const page = rows.slice(0, limit);
    return {
      items: await map(page),
      nextCursor: rows.length > limit ? (page.at(-1)!.id as string) : null,
      total: n,
    };
  }

  // --- La fuente ------------------------------------------------------------------------------

  return {
    async listTeam() {
      const rows = await sql()<Row[]>`
        select id, name, role, active from public.team_members order by created_at, id`;
      return rows.map(toMember);
    },
    async getMember(id) {
      if (!isUuid(id)) return null;
      const [row] = await sql()<
        Row[]
      >`select id, name, role, active from public.team_members where id = ${id}`;
      return row ? toMember(row) : null;
    },

    listQueue: (query) => openQueue(sql(), query),
    async countOpenQueue() {
      const rows = await sql()<Row[]>`
        select kind, reason, count(*)::int as n from public.review_queue
        where status = 'open' and kind in ('import_alert', 'page_revision')
        group by kind, reason order by kind, reason`;
      return rows.map((r) => ({
        kind: r.kind as QueueItem['kind'],
        reason: r.reason as QueueItem['reason'],
        count: Number(r.n),
      }));
    },
    async getQueueItem(id) {
      if (!isUuid(id)) return null;
      const db = sql();
      const rows = await db<Row[]>`
        select ${db.unsafe(QUEUE_COLUMNS)} from public.review_queue q where q.id = ${id}`;
      return (await queueItems(db, rows))[0] ?? null;
    },

    approve: (id, actor) =>
      write(async (db) => {
        if (!isUuid(id)) return { ok: false, error: 'not_found' };
        const found = await openItem(db, id);
        if ('error' in found) return { ok: false, error: found.error! };
        const { item } = found;
        const subject = await subjectOf(db, item);
        const close = {
          entity: { kind: 'queue_item', id } as EntityRef,
          after: { status: 'approved' },
        };
        if (item.kind === 'import_alert') {
          // Se publica como "ficha básica" (noindex hasta tener texto propio aprobado; 09b §5.3).
          const [p] = await db<
            Row[]
          >`select status from public.products where id = ${item.productId}`;
          if (!p) return { ok: false, error: 'not_found' };
          const after: Snapshot = {
            'fields.name': item.proposed.name,
            'fields.brand': item.proposed.brand || null,
            'fields.model': item.proposed.model || null,
          };
          if (p.status === 'draft') after.status = 'basic';
          return commit(db, actor, 'approve', subject, [
            close,
            { entity: { kind: 'product', id: item.productId }, after },
          ]);
        }
        if (hasBlockingCheck(checkTexts(item.proposed)))
          return { ok: false, error: 'blocked_by_checks' };
        // Revisión de texto: aprobar = publicar (con lo corregido en la cola) y, en una ficha, pasarla a
        // indexable (texto propio aprobado; 09b §5.3).
        const revisionId = str(((found.row.details ?? {}) as Row).revision_id);
        await applyRevisionTexts(db, revisionId, item.proposed);
        await db`update public.content_revisions
          set approved_by_person = true, reviewed_by = ${actor.memberId ?? null}, reviewed_at = now()
          where id = ${revisionId}`;
        const pageId =
          item.target.kind === 'page'
            ? item.target.pageId
            : ((
                await db<
                  Row[]
                >`select id from public.pages where kind = 'product' and entity_id = ${item.target.productId}`
              )[0]?.id as string);
        const changes: { entity: EntityRef; after: Snapshot }[] = [
          close,
          { entity: { kind: 'page', id: pageId }, after: { publishedRevisionId: revisionId } },
        ];
        if (item.target.kind === 'product') {
          changes.push({
            entity: { kind: 'product', id: item.target.productId },
            after: { status: 'published' },
          });
        }
        return commit(db, actor, 'approve', subject, changes);
      }),

    requestChanges: (id, actor, comment) =>
      write(async (db) => {
        if (!comment.trim()) return { ok: false, error: 'empty_comment' };
        if (!isUuid(id)) return { ok: false, error: 'not_found' };
        const found = await openItem(db, id);
        if ('error' in found) return { ok: false, error: found.error! };
        await addComment(db, id, actor, comment.trim());
        return commit(db, actor, 'request_changes', await subjectOf(db, found.item), [
          { entity: { kind: 'queue_item', id }, after: { status: 'changes_requested' } },
        ]);
      }),

    discard: (id, actor, comment) =>
      write(async (db) => {
        if (!comment.trim()) return { ok: false, error: 'empty_comment' };
        if (!isUuid(id)) return { ok: false, error: 'not_found' };
        const found = await openItem(db, id);
        if ('error' in found) return { ok: false, error: found.error! };
        await addComment(db, id, actor, comment.trim());
        return commit(db, actor, 'discard', await subjectOf(db, found.item), [
          { entity: { kind: 'queue_item', id }, after: { status: 'discarded' } },
        ]);
      }),

    edit: (id, actor, values) =>
      write(async (db) => {
        if (!isUuid(id)) return { ok: false, error: 'not_found' };
        const found = await openItem(db, id);
        if ('error' in found) return { ok: false, error: found.error! };
        const { item } = found;
        const keys: readonly string[] =
          item.kind === 'import_alert' ? PRODUCT_FIELD_KEYS : REVISION_KEYS;
        const after: Snapshot = {};
        for (const k of keys) {
          const v = (values as Record<string, unknown>)[k];
          if (typeof v !== 'string') continue;
          if (v !== (item.proposed as Record<string, string>)[k]) after[`proposed.${k}`] = v;
        }
        if (Object.keys(after).length === 0) return { ok: false, error: 'invalid_value' };
        return commit(db, actor, 'edit', await subjectOf(db, item), [
          { entity: { kind: 'queue_item', id }, after },
        ]);
      }),

    listProducts: (query = {}) =>
      paged(sql(), 'products', query, (rows) => productRecords(sql(), rows)),
    async getProductsByIds(ids) {
      const valid = ids.filter(isUuid);
      if (!valid.length) return [];
      const db = sql();
      const rows = await db<Row[]>`${db.unsafe(PRODUCT_SELECT)} where p.id = any(${valid}::uuid[])`;
      return productRecords(db, rows);
    },
    async countAmazonOffers() {
      const rows = await sql()<Row[]>`
        select p.status, (o.is_example or s.is_example) as is_example, count(*)::int as n
        from public.offers o
        join public.stores s on s.id = o.store_id and s.network = 'amazon'
        join public.products p on p.id = o.product_id
        group by 1, 2`;
      return rows.map((r) => ({
        productStatus: r.status as ProductRecord['status'],
        isExample: r.is_example === true,
        count: Number(r.n),
      }));
    },
    listPages: (query = {}) => paged(sql(), 'pages', query, (rows) => rows.map(pageRecord)),
    async getPagesByIds(ids) {
      const valid = ids.filter(isUuid);
      if (!valid.length) return [];
      const db = sql();
      const rows = await db<Row[]>`${db.unsafe(PAGE_SELECT)} and pg.id = any(${valid}::uuid[])`;
      return rows.map(pageRecord);
    },

    listChanges: (query = {}) => paged(sql(), 'change_log', query, (rows) => rows.map(toChange)),
    undo: (changeId, actor) =>
      write(async (db) => {
        if (!isUuid(changeId)) return { ok: false, error: 'not_found' };
        const entry = await changeById(db, changeId, true);
        if (!entry) return { ok: false, error: 'not_found' };
        return undoEntry(db, entry, actor);
      }),
    undoBatch: (batchId, actor) =>
      write(async (db) => {
        if (!isUuid(batchId)) return { ok: false, error: 'not_found' };
        // Todo o nada: si algún cambio del lote no se puede deshacer, no se deshace ninguno.
        const rows = await db<Row[]>`
          select * from public.change_log where batch_id = ${batchId} and undone_at is null
          order by at desc, id desc for update`;
        if (!rows.length) return { ok: false, error: 'not_found' };
        const undoBatchId = crypto.randomUUID();
        let last: WriteResult = { ok: false, error: 'not_found' };
        for (const row of rows) {
          last = await undoEntry(db, toChange(row), actor, undoBatchId);
          if (!last.ok) return last;
        }
        return last;
      }),

    async getSettings(): Promise<PanelSettings> {
      return { ...(await readSettings(sql())), exampleValues: [] } as PanelSettings;
    },
    updateSettings: (patch, actor) =>
      write(async (db) => {
        const current = await readSettings(db);
        const after: Snapshot = {};
        for (const [k, v] of Object.entries(patch) as [SettingKey, unknown][]) {
          if (v === undefined || !(k in SETTING_KEYS) || current[k] === v) continue;
          if (
            (k === 'dailyLimit' || k === 'alertPauseThreshold') &&
            !isValidSafeguardValue(v as number)
          ) {
            return { ok: false, error: 'invalid_value', detail: k };
          }
          after[k] = v as Snapshot[string];
        }
        if (Object.keys(after).length === 0) return { ok: false, error: 'invalid_value' };
        return commit(db, actor, 'settings', 'Ajustes', [
          { entity: { kind: 'settings', id: 'panel' }, after },
        ]);
      }),
    setRole: (memberId, role, actor) =>
      write(async (db) => {
        if (!isUuid(memberId)) return { ok: false, error: 'not_found' };
        const [member] = await db<Row[]>`
          select id, name, role, active from public.team_members where id = ${memberId} for update`;
        if (!member) return { ok: false, error: 'not_found' };
        if (member.role === role) return { ok: false, error: 'invalid_value' };
        // Bloquea el equipo entero: dos cambios a la vez no pueden dejarlo sin Administración.
        const admins = await db<Row[]>`
          select id from public.team_members where active and role = 'admin' for update`;
        if (member.role === 'admin' && admins.length <= 1)
          return { ok: false, error: 'last_admin' };
        return commit(db, actor, 'role', str(member.name), [
          { entity: { kind: 'member', id: memberId }, after: { role } },
        ]);
      }),

    async listSystemAlerts() {
      // Feed cuya última importación falló (09b §4: "fallo del feed").
      const rows = await sql()<Row[]>`
        select distinct on (r.feed_id) r.id, r.status, r.started_at, s.name as store
        from public.import_runs r
        join public.feeds f on f.id = r.feed_id
        join public.stores s on s.id = f.store_id
        order by r.feed_id, r.started_at desc`;
      return rows
        .filter((r) => r.status === 'failed')
        .map((r) => ({
          id: r.id as string,
          kind: 'feed_failed' as const,
          feed: str(r.store),
          at: iso(r.started_at)!,
          isExample: false,
        }));
    },
    async getDailySummary() {
      const db = sql();
      const [imports] = await db<Row[]>`
        select
          coalesce(sum((stats->>'created')::int), 0)::int as created,
          coalesce(sum((stats->>'updated')::int), 0)::int as updated,
          coalesce(sum((stats->>'missingMarked')::int), 0)::int as missing
        from public.import_runs where started_at >= ${db.unsafe(MADRID_TODAY)}`;
      const [agent] = await db<Row[]>`
        select
          (select count(*)::int from public.review_queue
             where kind = 'agent_proposal' and created_at >= ${db.unsafe(MADRID_TODAY)}) as proposals,
          (select count(*)::int from public.content_revisions
             where author_kind = 'agent' and status in ('draft', 'in_review')
               and created_at >= ${db.unsafe(MADRID_TODAY)}) as drafts`;
      return {
        date: new Date().toISOString().slice(0, 10),
        import: {
          newProducts: Number(imports?.created ?? 0),
          updatedOffers: Number(imports?.updated ?? 0),
          unavailableOffers: Number(imports?.missing ?? 0),
        },
        agent: { proposals: Number(agent?.proposals ?? 0), drafts: Number(agent?.drafts ?? 0) },
        // Sin historial de indexación todavía (PENDIENTES §21).
        indexingChanges: [],
        isExample: false,
      };
    },
    async getAutoPublication() {
      // Publicadas solas hoy (las que aprueba una persona o carga la hoja no cuentan). Candidatas: las
      // dará el importador de feeds, aún sin programar (PENDIENTES §21).
      const db = sql();
      const [row] = await db<Row[]>`
        select count(*)::int as n from public.change_log
        where action = 'auto_publish' and undone_at is null and at >= ${db.unsafe(MADRID_TODAY)}`;
      return { publishedToday: Number(row?.n ?? 0), candidates: [] };
    },
  };

  async function applyRevisionTexts(db: Sql, revisionId: string, texts: RevisionTexts) {
    const [rev] = await db<
      Row[]
    >`select seo, blocks from public.content_revisions where id = ${revisionId}`;
    if (!rev) return;
    const seo = {
      ...((rev.seo ?? {}) as Row),
      title: texts.title,
      description: texts.description,
      h1: texts.h1,
    };
    const blocks = Array.isArray(rev.blocks) ? [...(rev.blocks as Row[])] : [];
    const i = blocks.findIndex((b) => b?.type === 'short_answer');
    if (texts.body.trim()) {
      const block = { ...(i >= 0 ? blocks[i] : {}), type: 'short_answer', text: texts.body };
      if (i >= 0) blocks[i] = block;
      else blocks.unshift(block);
    }
    await db`update public.content_revisions
      set seo = ${db.json(seo as postgres.JSONValue)}, blocks = ${db.json(blocks as postgres.JSONValue)}
      where id = ${revisionId}`;
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string) => UUID.test(value);

const toMember = (r: Row): TeamMember => ({
  id: r.id as string,
  name: str(r.name),
  role: r.role as TeamMember['role'],
  active: r.active === true,
  isExample: false,
});

const emptyFields = (): ProductFields => ({
  name: '',
  brand: '',
  model: '',
  typeLabel: '',
  description: '',
});

function pick<K extends string>(values: Record<string, string>, keys: readonly K[]) {
  const out: Partial<Record<K, string>> = {};
  for (const k of keys) if (typeof values[k] === 'string') out[k] = values[k];
  return out;
}

/** Datos contradictorios: lo que dice la hoja frente a lo que dicen las fichas que coinciden. */
function conflictsOf(details: Row, fields: ProductFields): Conflict[] {
  const sheet = (details.sheet ?? {}) as Row;
  const matches = Array.isArray(details.matches) ? (details.matches as Row[]) : [];
  const line = details.line ? ` (fila ${String(details.line)})` : '';
  const conflicts: Conflict[] = [];
  for (const [field, sheetKey, matchKey] of [
    ['name', 'name', 'name'],
    ['brand', 'brand', 'brand'],
  ] as const) {
    const values = [
      ...(str(sheet[sheetKey]) ? [{ source: `Hoja${line}`, value: str(sheet[sheetKey]) }] : []),
      ...matches.flatMap((m) =>
        str(m[matchKey])
          ? [
              {
                source: `Ficha por ${m.via === 'ean' ? 'EAN' : m.via === 'asin' ? 'ASIN' : 'oferta'}`,
                value: str(m[matchKey]),
              },
            ]
          : [],
      ),
    ];
    if (new Set(values.map((v) => v.value)).size > 1) conflicts.push({ field, values });
  }
  void fields;
  return conflicts;
}

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

export const supabasePanelSource: PanelSource = createSqlPanelSource(getPanelSql);
