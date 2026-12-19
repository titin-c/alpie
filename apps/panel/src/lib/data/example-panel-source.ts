// Fuente de ejemplo del panel: las mismas reglas que tendrá la de Supabase, sobre un estado en
// memoria del servidor (se reinicia al arrancar). Cada escritura deja su cambio en el registro con
// lo que había antes y después, para poder deshacerla (CLAUDE.md, salvaguardas).
import { checkTexts, hasBlockingCheck, type KeywordOwner } from '@repo/core/content/checks';
import { normalizeKeyword } from '@repo/core/content/keyword';
import { isEditablePageKind } from '@repo/core/content/templates';
import { isValidSafeguardValue } from '@repo/core/publication/safeguards';
import type { PanelSource, WriteResult } from './panel-source';
import { createExampleState, type ExampleRevision, type ExampleState } from './example-data';
import {
  contentKey,
  contentTitle,
  emptyContent,
  nextStatus,
  parseContent,
  reviewReason,
  revisionChecks,
  stableStringify,
  textsOf,
  versionOf,
  withTexts,
} from '../editor/revision';
import { queueSubject } from './subject';
import { pageIndexability } from '@repo/core/indexing/indexability';
import { paginate } from './paginate';
import type {
  Actor,
  AmazonOfferCount,
  ChangeAction,
  ChangeEntry,
  Effect,
  EntityRef,
  PageEditorData,
  PageRecord,
  PageRevisionItem,
  PanelSettings,
  QueueCount,
  QueueItem,
  RevisionContent,
  Snapshot,
} from './types';
import { IN_PROGRESS_STATUSES, PRODUCT_FIELD_KEYS } from './types';

const REVISION_KEYS = ['title', 'description', 'h1', 'body'] as const;

type Clock = () => number;

/** Lectura y escritura por ruta con puntos ("fields.name") sobre los registros del estado. */
function getPath(obj: Record<string, unknown>, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], obj);
}
function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split('.');
  const last = keys.pop()!;
  const target = keys.reduce((o, k) => o[k] as Record<string, unknown>, obj);
  target[last] = value;
}

/** Dónde vive el estado: un objeto propio (pruebas) o el compartido del proceso (servidor). */
export type StateHolder = { state: ExampleState };

export function createExamplePanelSource(
  initial: () => ExampleState = () => createExampleState(),
  clock: Clock = Date.now,
  holder: StateHolder = { state: initial() },
): PanelSource & { reset(): void } {
  // Siempre a través del holder: puede haber varias copias de este módulo (capas de Next, recargas
  // de `next dev`) compartiendo los mismos datos.
  const setState = (next: ExampleState) => {
    holder.state = next;
  };
  let seq = 0;
  const nextId = (prefix: string) => `${prefix}-${clock().toString(36)}-${++seq}`;
  const iso = () => new Date(clock()).toISOString();

  function record(ref: EntityRef): Record<string, unknown> | null {
    switch (ref.kind) {
      case 'product':
        return holder.state.products.find((p) => p.id === ref.id) ?? null;
      case 'page':
        return holder.state.pages.find((p) => p.id === ref.id) ?? null;
      case 'queue_item':
        return (
          (holder.state.queue.find((q) => q.id === ref.id) as unknown as Record<string, unknown>) ??
          null
        );
      case 'settings':
        return holder.state.settings as unknown as Record<string, unknown>;
      case 'member':
        return holder.state.team.find((m) => m.id === ref.id) ?? null;
      case 'revision':
        return (
          (holder.state.revisions.find((r) => r.id === ref.id) as unknown as Record<
            string,
            unknown
          >) ?? null
        );
    }
  }

  const snapshot = (ref: EntityRef, keys: readonly string[]): Snapshot => {
    const r = record(ref)!;
    return Object.fromEntries(keys.map((k) => [k, (getPath(r, k) ?? null) as Snapshot[string]]));
  };

  const apply = (ref: EntityRef, values: Snapshot) => {
    const r = record(ref)!;
    for (const [k, v] of Object.entries(values)) setPath(r, k, v);
  };

  /** Aplica los efectos (lo de `after`) y deja el cambio en el registro. */
  function commit(
    actor: Actor,
    action: ChangeAction,
    subject: string,
    changes: { entity: EntityRef; after: Snapshot }[],
    extra: Partial<ChangeEntry> = {},
  ): WriteResult {
    const effects: Effect[] = changes.map(({ entity, after }) => ({
      entity,
      before: snapshot(entity, Object.keys(after)),
      after,
    }));
    for (const e of effects) apply(e.entity, e.after);
    const entry: ChangeEntry = {
      id: nextId('cambio'),
      at: iso(),
      actor,
      action,
      subject,
      effects,
      isExample: true,
      ...extra,
    };
    holder.state.changes.unshift(entry);
    return { ok: true, changeId: entry.id };
  }

  const queueRef = (id: string): EntityRef => ({ kind: 'queue_item', id });

  const subjectOf = (item: QueueItem) =>
    queueSubject(item, holder.state.products, holder.state.pages);

  const openItem = (id: string): { item: QueueItem } | { error: 'not_found' | 'not_open' } => {
    const item = holder.state.queue.find((q) => q.id === id);
    if (!item) return { error: 'not_found' };
    if (item.status !== 'open') return { error: 'not_open' };
    return { item };
  };

  const withComment = (item: QueueItem, actor: Actor, text: string) => [
    ...item.comments,
    { id: nextId('comentario'), author: actor, at: iso(), text },
  ];

  /** Lo que había justo después del cambio sigue igual: si no, otro cambio lo tocó después. */
  function conflictOf(entry: ChangeEntry): string | null {
    for (const e of entry.effects) {
      const now = snapshot(e.entity, Object.keys(e.after));
      const same = Object.keys(e.after).every((k) => now[k] === e.after[k]);
      if (!same) {
        const later = holder.state.changes.find(
          (c) =>
            c.at >= entry.at &&
            c.id !== entry.id &&
            !c.undoneAt &&
            c.effects.some((x) => x.entity.kind === e.entity.kind && x.entity.id === e.entity.id),
        );
        return later?.subject ?? entry.subject;
      }
    }
    return null;
  }

  function undoEntry(entry: ChangeEntry, actor: Actor, batchId?: string): WriteResult {
    if (entry.undoneAt) return { ok: false, error: 'already_undone' };
    if (entry.effects.length === 0) return { ok: false, error: 'not_undoable' };
    const conflict = conflictOf(entry);
    if (conflict) return { ok: false, error: 'undo_conflict', detail: conflict };
    const result = commit(
      actor,
      'undo',
      entry.subject,
      entry.effects.map((e) => ({ entity: e.entity, after: e.before })),
      { undoOf: entry.id, batchId },
    );
    entry.undoneAt = iso();
    // Deshacer un "deshacer" vuelve a dejar vivo el cambio original.
    if (entry.undoOf) {
      const original = holder.state.changes.find((c) => c.id === entry.undoOf);
      if (original) original.undoneAt = undefined;
    }
    return result;
  }

  // Primero lo que tiene fecha límite (la más cercana), después lo más antiguo.
  const openQueue = () =>
    holder.state.queue
      .filter((q) => q.status === 'open')
      .sort((a, b) => {
        if (a.dueAt && b.dueAt) return a.dueAt.localeCompare(b.dueAt);
        if (a.dueAt || b.dueAt) return a.dueAt ? -1 : 1;
        return a.createdAt.localeCompare(b.createdAt);
      });

  // --- Editor de páginas (ronda 12) ---------------------------------------------------------------

  const revisionRef = (id: string): EntityRef => ({ kind: 'revision', id });
  const contentOf = (r: ExampleRevision): RevisionContent => {
    const raw = JSON.parse(r.content || '{}') as { seo?: unknown; blocks?: unknown };
    return parseContent(raw.seo, raw.blocks);
  };
  const publishedOf = (page: PageRecord) =>
    holder.state.revisions.find((r) => r.id === page.publishedRevisionId) ?? null;
  const draftOf = (pageId: string) =>
    holder.state.revisions.find(
      (r) => r.pageId === pageId && IN_PROGRESS_STATUSES.includes(r.status),
    ) ?? null;
  /** Elemento de la cola de esta revisión: el abierto o, si no, el último. */
  const queueOf = (revisionId: string): PageRevisionItem | null => {
    const items = holder.state.queue.filter(
      (q): q is PageRevisionItem => q.kind === 'page_revision' && q.revisionId === revisionId,
    );
    return items.find((q) => q.status === 'open') ?? items.at(-1) ?? null;
  };

  function editorData(pageId: string): PageEditorData | null {
    const page = holder.state.pages.find((p) => p.id === pageId);
    if (!page) return null;
    const pub = publishedOf(page);
    const draft = draftOf(pageId);
    const item = draft ? queueOf(draft.id) : null;
    // Lo corregido en la cola (Revisar → Editar) también se ve en el editor.
    const draftContent = draft
      ? item?.status === 'open'
        ? withTexts(contentOf(draft), item.proposed)
        : contentOf(draft)
      : null;
    return {
      page,
      published: pub ? { revisionId: pub.id, number: pub.number, content: contentOf(pub) } : null,
      draft:
        draft && draftContent
          ? {
              revisionId: draft.id,
              number: draft.number,
              status: draft.status,
              content: draftContent,
              author: draft.author,
              queueItemId: item?.id ?? null,
              queueOpen: item?.status === 'open',
              comments: item?.comments ?? [],
            }
          : null,
      version: versionOf({
        draftId: draft?.id ?? null,
        status: draft?.status ?? null,
        content: draftContent,
        publishedId: pub?.id ?? null,
      }),
    };
  }

  function keywordOwners(keyword: string | undefined, pageId: string): KeywordOwner[] {
    const k = normalizeKeyword(keyword);
    if (!k) return [];
    return holder.state.pages
      .filter((p) => p.id !== pageId && p.published && normalizeKeyword(p.primaryKeyword) === k)
      .map((p) => ({ pageId: p.id, title: p.title, path: p.path }));
  }

  /** Lo que cambia en la ficha de la página al publicar una revisión (título y principal visibles). */
  const publishPage = (page: PageRecord, revisionId: string, content: RevisionContent) => ({
    entity: { kind: 'page', id: page.id } as EntityRef,
    after: {
      publishedRevisionId: revisionId,
      published: true,
      hasApprovedText: true,
      // "Ejemplo" se quita al aprobar: el texto ya lo ha aprobado una persona.
      isExample: false,
      title: contentTitle(content, page.title),
      primaryKeyword: content.seo.keyword ?? '',
    } as Snapshot,
  });

  /** Publicar una revisión: la anterior pasa a sustituida y la nueva a publicada, todo deshacible. */
  function publishChanges(page: PageRecord, revisionId: string, content: RevisionContent) {
    const old = publishedOf(page);
    return [
      {
        entity: revisionRef(revisionId),
        after: { content: stableStringify(content), approvedByPerson: true } as Snapshot,
      },
      publishPage(page, revisionId, content),
      ...(old && old.id !== revisionId
        ? [{ entity: revisionRef(old.id), after: { status: 'superseded' } as Snapshot }]
        : []),
      { entity: revisionRef(revisionId), after: { status: 'published' } as Snapshot },
    ];
  }

  /** La revisión sigue a la cola: cambios pedidos o descartada (09b §5.1). */
  const revisionStatus = (item: QueueItem, status: 'changes_requested' | 'discarded') =>
    item.kind === 'page_revision' &&
    item.revisionId &&
    holder.state.revisions.some(
      (r) => r.id === item.revisionId && IN_PROGRESS_STATUSES.includes(r.status),
    )
      ? [{ entity: revisionRef(item.revisionId), after: { status } as Snapshot }]
      : [];

  const source: PanelSource & { reset(): void } = {
    reset() {
      setState(initial());
    },

    listTeam: async () => holder.state.team,
    getMember: async (id) => holder.state.team.find((m) => m.id === id) ?? null,

    listQueue: async (query = {}) =>
      paginate(
        openQueue().filter(
          (q) =>
            (!query.reason || q.reason === query.reason) &&
            (!query.assignedTo || q.assignedTo === query.assignedTo) &&
            (!query.productIds ||
              (q.kind === 'page_revision' &&
                q.target.kind === 'product' &&
                query.productIds.includes(q.target.productId))),
        ),
        query,
      ),
    async countOpenQueue() {
      const counts = new Map<string, QueueCount>();
      for (const q of openQueue()) {
        const c = counts.get(q.reason) ?? { reason: q.reason, kind: q.kind, count: 0 };
        c.count += 1;
        counts.set(q.reason, c);
      }
      return [...counts.values()];
    },
    getQueueItem: async (id) => holder.state.queue.find((q) => q.id === id) ?? null,

    async approve(id, actor) {
      const found = openItem(id);
      if ('error' in found) return { ok: false, error: found.error };
      const { item } = found;
      const close = { entity: queueRef(id), after: { status: 'approved' } };
      if (item.kind === 'import_alert') {
        // Se publica como "ficha básica" (noindex hasta tener texto propio aprobado; 09b §5.3).
        const fields = Object.fromEntries(
          PRODUCT_FIELD_KEYS.map((k) => [`fields.${k}`, item.proposed[k]]),
        );
        return commit(actor, 'approve', subjectOf(item), [
          close,
          {
            entity: { kind: 'product', id: item.productId },
            after: { status: 'basic', ...fields },
          },
        ]);
      }
      if (hasBlockingCheck(checkTexts(item.proposed))) {
        return { ok: false, error: 'blocked_by_checks' };
      }
      // Revisión de una página del editor: se publica esa revisión con lo corregido en la cola.
      const rev = item.revisionId
        ? holder.state.revisions.find((r) => r.id === item.revisionId)
        : undefined;
      const revPage =
        rev && item.target.kind === 'page'
          ? holder.state.pages.find((p) => p.id === rev.pageId)
          : undefined;
      if (rev && revPage) {
        const content = withTexts(contentOf(rev), item.proposed);
        const owners = keywordOwners(content.seo.keyword, revPage.id);
        if (owners.length) return { ok: false, error: 'keyword_taken', detail: owners[0]!.title };
        if (hasBlockingCheck(revisionChecks(content))) {
          return { ok: false, error: 'blocked_by_checks' };
        }
        return commit(actor, 'approve', subjectOf(item), [
          close,
          ...publishChanges(revPage, rev.id, content),
        ]);
      }
      // Revisión de texto: aprobar = publicar. En una ficha, "pasar a indexable" (09b §5.3).
      const target: { entity: EntityRef; after: Snapshot } =
        item.target.kind === 'product'
          ? {
              entity: { kind: 'product', id: item.target.productId },
              after: { status: 'published', hasApprovedText: true },
            }
          : {
              entity: { kind: 'page', id: item.target.pageId },
              after: { published: true, hasApprovedText: true },
            };
      return commit(actor, 'approve', subjectOf(item), [close, target]);
    },

    async requestChanges(id, actor, comment) {
      if (!comment.trim()) return { ok: false, error: 'empty_comment' };
      const found = openItem(id);
      if ('error' in found) return { ok: false, error: found.error };
      found.item.comments = withComment(found.item, actor, comment.trim());
      return commit(actor, 'request_changes', subjectOf(found.item), [
        { entity: queueRef(id), after: { status: 'changes_requested' } },
        ...revisionStatus(found.item, 'changes_requested'),
      ]);
    },

    async discard(id, actor, comment) {
      if (!comment.trim()) return { ok: false, error: 'empty_comment' };
      const found = openItem(id);
      if ('error' in found) return { ok: false, error: found.error };
      found.item.comments = withComment(found.item, actor, comment.trim());
      return commit(actor, 'discard', subjectOf(found.item), [
        { entity: queueRef(id), after: { status: 'discarded' } },
        ...revisionStatus(found.item, 'discarded'),
      ]);
    },

    async edit(id, actor, values) {
      const found = openItem(id);
      if ('error' in found) return { ok: false, error: found.error };
      const { item } = found;
      const keys: readonly string[] =
        item.kind === 'import_alert' ? PRODUCT_FIELD_KEYS : REVISION_KEYS;
      const after: Snapshot = {};
      for (const k of keys) {
        const v = (values as Record<string, unknown>)[k];
        if (typeof v !== 'string') continue;
        const current = (item.proposed as Record<string, string>)[k];
        if (v !== current) after[`proposed.${k}`] = v;
      }
      if (Object.keys(after).length === 0) return { ok: false, error: 'invalid_value' };
      return commit(actor, 'edit', subjectOf(item), [{ entity: queueRef(id), after }]);
    },

    listProducts: async (query) => paginate(holder.state.products, query),
    getProductsByIds: async (ids) => holder.state.products.filter((p) => ids.includes(p.id)),
    async countAmazonOffers() {
      const counts = new Map<string, AmazonOfferCount>();
      for (const p of holder.state.products) {
        if (p.amazonOffers === 0) continue;
        const key = `${p.status}:${p.isExample}`;
        const c = counts.get(key) ?? { productStatus: p.status, isExample: p.isExample, count: 0 };
        c.count += p.amazonOffers;
        counts.set(key, c);
      }
      return [...counts.values()];
    },
    listPages: async (query = {}) =>
      paginate(
        query.notIndexable
          ? holder.state.pages.filter((p) => !pageIndexability(p).indexable)
          : holder.state.pages,
        query,
      ),
    getPagesByIds: async (ids) => holder.state.pages.filter((p) => ids.includes(p.id)),

    getPageEditor: async (pageId) => editorData(pageId),

    async saveRevision(pageId, actor, input) {
      const editor = editorData(pageId);
      if (!editor) return { ok: false, error: 'not_found' };
      const { page } = editor;
      if (!isEditablePageKind(page.kind)) return { ok: false, error: 'not_editable' };
      if (editor.version !== input.version) return { ok: false, error: 'version_conflict' };
      const content = parseContent(input.content.seo, input.content.blocks);
      const current = editor.draft?.content ?? editor.published?.content ?? emptyContent();
      const changed = contentKey(content) !== contentKey(current);
      if (!changed && (input.intent === 'draft' || !editor.draft)) {
        return { ok: false, error: 'no_changes' };
      }
      if (input.intent === 'publish') {
        const owners = keywordOwners(content.seo.keyword, pageId);
        if (owners.length) return { ok: false, error: 'keyword_taken', detail: owners[0]!.title };
        if (hasBlockingCheck(revisionChecks(content))) {
          return { ok: false, error: 'blocked_by_checks' };
        }
      }
      // Revisión en curso: la que hay o una nueva (como mucho una por página; 09b §5.1).
      let draft = holder.state.revisions.find((r) => r.id === editor.draft?.revisionId);
      if (!draft) {
        draft = {
          id: nextId('revision'),
          pageId,
          number:
            Math.max(
              0,
              ...holder.state.revisions.filter((r) => r.pageId === pageId).map((r) => r.number),
            ) + 1,
          status: 'discarded',
          content: stableStringify(emptyContent()),
          approvedByPerson: false,
          author: actor,
          isExample: page.isExample,
        };
        holder.state.revisions.push(draft);
      }
      const subject = contentTitle(content, page.title);
      const item = queueOf(draft.id);
      const openItem = item?.status === 'open' ? item : null;
      if (input.intent === 'publish') {
        return commit(actor, 'publish', subject, [
          ...publishChanges(page, draft.id, content),
          ...(openItem ? [{ entity: queueRef(openItem.id), after: { status: 'approved' } }] : []),
        ]);
      }
      const changes: { entity: EntityRef; after: Snapshot }[] = [
        {
          entity: revisionRef(draft.id),
          after: {
            content: stableStringify(content),
            status: nextStatus(editor.draft?.status ?? null, input.intent),
          },
        },
      ];
      // La cola enseña lo mismo que el editor.
      const texts = Object.fromEntries(
        Object.entries(textsOf(content)).map(([k, v]) => [`proposed.${k}`, v]),
      );
      if (openItem) changes.push({ entity: queueRef(openItem.id), after: texts });
      else if (input.intent === 'review') {
        let target = item;
        if (!target) {
          target = {
            id: nextId('cola'),
            kind: 'page_revision',
            reason: reviewReason(page.kind, !!editor.published),
            status: 'discarded',
            createdAt: iso(),
            origin: actor,
            target: { kind: 'page', pageId },
            revisionNumber: draft.number,
            revisionId: draft.id,
            proposed: textsOf(content),
            published: editor.published ? textsOf(editor.published.content) : null,
            comments: [],
            isExample: page.isExample,
          };
          holder.state.queue.push(target);
        }
        changes.push({ entity: queueRef(target.id), after: { status: 'open', ...texts } });
      }
      return commit(actor, input.intent === 'review' ? 'submit_review' : 'edit', subject, changes);
    },

    async discardDraft(pageId, actor, version) {
      const editor = editorData(pageId);
      if (!editor?.draft) return { ok: false, error: 'not_found' };
      if (editor.version !== version) return { ok: false, error: 'version_conflict' };
      const item = queueOf(editor.draft.revisionId);
      return commit(actor, 'discard', contentTitle(editor.draft.content, editor.page.title), [
        { entity: revisionRef(editor.draft.revisionId), after: { status: 'discarded' } },
        ...(item?.status === 'open'
          ? [{ entity: queueRef(item.id), after: { status: 'discarded' } }]
          : []),
      ]);
    },

    findKeywordOwners: async (keyword, excludePageId) => keywordOwners(keyword, excludePageId),

    async searchProducts(term) {
      const t = normalizeKeyword(term);
      if (!t) return [];
      return holder.state.products
        .filter(
          (p) =>
            (p.status === 'published' || p.status === 'basic') &&
            normalizeKeyword(`${p.fields.name} ${p.fields.brand}`).includes(t),
        )
        .slice(0, 20);
    },

    listChanges: async (query) => paginate(holder.state.changes, query),

    async undo(changeId, actor) {
      const entry = holder.state.changes.find((c) => c.id === changeId);
      if (!entry) return { ok: false, error: 'not_found' };
      return undoEntry(entry, actor);
    },

    async undoBatch(batchId, actor) {
      const entries = holder.state.changes.filter((c) => c.batchId === batchId && !c.undoneAt);
      if (entries.length === 0) return { ok: false, error: 'not_found' };
      // Todo o nada: si algún cambio del lote no se puede deshacer, no se deshace ninguno.
      const saved = structuredClone(holder.state);
      const undoBatchId = nextId('lote-deshacer');
      let last: WriteResult = { ok: false, error: 'not_found' };
      for (const entry of entries) {
        last = undoEntry(entry, actor, undoBatchId);
        if (!last.ok) {
          setState(saved);
          return last;
        }
      }
      return last;
    },

    getSettings: async () => holder.state.settings,

    async updateSettings(patch, actor) {
      const after: Snapshot = {};
      for (const [k, v] of Object.entries(patch) as [keyof PanelSettings, unknown][]) {
        if (v === undefined || holder.state.settings[k] === v) continue;
        if (
          (k === 'dailyLimit' || k === 'alertPauseThreshold') &&
          !isValidSafeguardValue(v as number)
        ) {
          return { ok: false, error: 'invalid_value', detail: k };
        }
        after[k] = v as Snapshot[string];
      }
      if (Object.keys(after).length === 0) return { ok: false, error: 'invalid_value' };
      // Un valor elegido por una persona deja de ser "de ejemplo".
      holder.state.settings.exampleValues = holder.state.settings.exampleValues.filter(
        (k) => !(k in after),
      );
      return commit(actor, 'settings', 'Ajustes', [
        { entity: { kind: 'settings', id: 'panel' }, after },
      ]);
    },

    async setRole(memberId, role, actor) {
      const member = holder.state.team.find((m) => m.id === memberId);
      if (!member) return { ok: false, error: 'not_found' };
      if (member.role === role) return { ok: false, error: 'invalid_value' };
      const admins = holder.state.team.filter((m) => m.active && m.role === 'admin');
      if (member.role === 'admin' && admins.length <= 1) return { ok: false, error: 'last_admin' };
      return commit(actor, 'role', member.name, [
        { entity: { kind: 'member', id: memberId }, after: { role } },
      ]);
    },

    listSystemAlerts: async () => holder.state.systemAlerts,
    getDailySummary: async () => holder.state.summary,
    getAutoPublication: async () => holder.state.autoPublication,
  };
  return source;
}

// Un solo estado por proceso. En `next dev` los módulos se recargan con cada cambio de código: en
// globalThis se guardan solo los DATOS (no la fuente), para que lo aprobado no vuelva atrás y, a la vez,
// el código nuevo se aplique (guardar la fuente entera dejaba viva la versión antigua del código).
const globalStore = globalThis as unknown as { __panelExampleState?: StateHolder };
const holder = (globalStore.__panelExampleState ??= { state: createExampleState() });
export const examplePanelSource = createExamplePanelSource(undefined, Date.now, holder);
