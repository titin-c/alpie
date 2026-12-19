/**
 * Fuente del panel contra Postgres con las migraciones y el seed (conexión directa, como en Supabase
 * con CATALOG_DATABASE_URL). La lanza scripts/check-db.mjs con la condición react-server (para
 * `server-only`). Comprueba la cola, aprobar, pedir cambios, descartar, editar, el registro con
 * deshacer (y su conflicto), los ajustes, los roles y el bloqueo de Amazon sin el alta.
 */
import assert from 'node:assert/strict';
import postgres from 'postgres';
import { checkAndStoreSheet, confirmSheetLoad, getSheetUpload } from '../sheet/sheet-uploads';
import { createSqlPanelSource } from './supabase-panel-source';
import type { Actor } from './types';

const out = (text: string) => process.stdout.write(`${text}\n`);
const url = process.env.CATALOG_DATABASE_URL;
if (!url) throw new Error('Falta CATALOG_DATABASE_URL');

function connect(dbUrl: string) {
  const socket = new URL(dbUrl).searchParams.get('host');
  if (socket?.startsWith('/')) {
    const clean = new URL(dbUrl);
    clean.searchParams.delete('host');
    return postgres(clean.href, { host: socket, max: 3, onnotice: () => {} });
  }
  return postgres(dbUrl, { max: 3, onnotice: () => {} });
}

const id = (n: number) => `00000000-0000-4000-e000-${String(n).padStart(12, '0')}`;
const ADMIN = id(1);
const EDITOR = id(2);
const DRAFT = id(10);
const DRAFT_AMAZON = id(11);
const ALERT = id(20);
const ALERT_DUE = id(21);
const ALERT_AMAZON = id(22);
const REVISION_QUEUE = id(23);
const REVISION = id(30);
const AMAZON_STORE = id(40);
const PRODUCT_A = '00000000-0000-4000-b000-00000000000a';
const PAGE_A = '00000000-0000-4000-d000-000000000004';
const TYPE = '00000000-0000-4000-a000-000000000002';
const STORE_A = '00000000-0000-4000-c000-000000000001';

const FIXTURE = `
insert into public.team_members (id, name, role) values
  ('${ADMIN}', 'Persona 1', 'admin'), ('${EDITOR}', 'Persona 2', 'editor');
insert into public.products (id, type_id, name, status) values
  ('${DRAFT}', '${TYPE}', 'Bota nueva de la hoja', 'draft'),
  ('${DRAFT_AMAZON}', '${TYPE}', 'Bota con oferta de Amazon', 'draft');
insert into public.stores (id, name, network) values ('${AMAZON_STORE}', 'Amazon', 'amazon');
insert into public.offers (product_id, store_id, affiliate_url, availability) values
  ('${DRAFT_AMAZON}', '${AMAZON_STORE}', 'https://www.amazon.es/dp/B000000000', 'in_stock'),
  ('${DRAFT}', '${STORE_A}', 'https://tienda-a.example/nueva', 'in_stock');
insert into public.review_queue (id, kind, entity, entity_id, reason, details, created_by_kind, created_at, due_at) values
  ('${ALERT}', 'import_alert', 'product', '${DRAFT}', 'conflicting_data',
   '{"line": 4, "store": "Tienda A", "sheet": {"name": "Bota nueva de la hoja", "brand": "Marca Uno"},
     "matches": [{"via": "ean", "productId": "${PRODUCT_A}", "name": "Otra bota", "brand": "Marca Dos"}]}',
   'importer', now() - interval '2 hours', null),
  ('${ALERT_DUE}', 'import_alert', 'product', '${DRAFT}', 'evaluative_text', '{"line": 5}',
   'importer', now() - interval '1 hour', now() + interval '1 day'),
  ('${ALERT_AMAZON}', 'import_alert', 'product', '${DRAFT_AMAZON}', 'anomalous_price', '{"line": 6}',
   'importer', now() - interval '3 hours', null);
insert into public.content_revisions (id, page_translation_id, number, seo, blocks, status, author_kind) values
  ('${REVISION}', '00000000-0000-4000-d100-000000000004', 2,
   '{"title": "Bota multitacos de niño", "description": "${'Texto de prueba para la meta descripción de la ficha. '.repeat(3).slice(0, 130)}", "h1": "Bota multitacos de niño"}',
   '[{"type": "short_answer", "text": "Buena para empezar."}]', 'in_review', 'agent');
insert into public.review_queue (id, kind, entity, entity_id, reason, details, created_by_kind) values
  ('${REVISION_QUEUE}', 'page_revision', 'page', '${PAGE_A}', 'product_text',
   '{"revision_id": "${REVISION}"}', 'agent');
`;

const sql = connect(url);
const source = createSqlPanelSource(() => sql);
const admin: Actor = { kind: 'person', memberId: ADMIN, name: 'Persona 1' };

try {
  await sql.unsafe(FIXTURE);

  // Equipo
  const team = await source.listTeam();
  assert.deepEqual(
    team.map((m) => [m.name, m.role]),
    [
      ['Persona 1', 'admin'],
      ['Persona 2', 'editor'],
    ],
  );
  assert.equal((await source.getMember(EDITOR))?.role, 'editor');
  assert.equal(await source.getMember('no-es-un-id'), null);

  // Cola: primero lo que tiene fecha límite, después lo más antiguo; paginada.
  const queue = await source.listQueue();
  assert.deepEqual(
    queue.items.map((i) => i.id),
    [ALERT_DUE, ALERT_AMAZON, ALERT, REVISION_QUEUE],
  );
  assert.equal(queue.total, 4);
  const first = await source.listQueue({ limit: 2 });
  const second = await source.listQueue({ limit: 2, after: first.nextCursor! });
  assert.deepEqual(
    [...first.items, ...second.items].map((i) => i.id),
    queue.items.map((i) => i.id),
  );
  assert.equal(second.nextCursor, null);
  assert.equal((await source.listQueue({ reason: 'conflicting_data' })).total, 1);
  assert.equal((await source.listQueue({ productIds: [PRODUCT_A] })).items[0]?.id, REVISION_QUEUE);
  const counts = await source.countOpenQueue();
  assert.equal(
    counts.reduce((n, c) => n + c.count, 0),
    4,
  );

  const alert = await source.getQueueItem(ALERT);
  assert.equal(alert?.kind, 'import_alert');
  if (alert?.kind !== 'import_alert') throw new Error('tipo');
  assert.equal(alert.productId, DRAFT);
  assert.equal(alert.feed, 'Tienda A');
  assert.equal(alert.proposed.name, 'Bota nueva de la hoja');
  assert.deepEqual(
    alert.conflicts.map((c) => c.field),
    ['name', 'brand'],
  );
  const revision = await source.getQueueItem(REVISION_QUEUE);
  if (revision?.kind !== 'page_revision') throw new Error('tipo');
  assert.deepEqual(revision.target, { kind: 'product', productId: PRODUCT_A });
  assert.equal(revision.proposed.body, 'Buena para empezar.');
  assert.equal(revision.published?.title, 'Ejemplo: bota multitacos de niño, modelo A');

  // Editar lo propuesto, aprobar la alerta (ficha básica con la marca corregida) y deshacer.
  assert.equal((await source.edit(ALERT, admin, { brand: 'Marca Uno' })).ok, true);
  const approved = await source.approve(ALERT, admin);
  assert.equal(approved.ok, true);
  const [draft] = await sql`
    select p.status, b.name as brand from public.products p
    left join public.brands b on b.id = p.brand_id where p.id = ${DRAFT}`;
  assert.deepEqual({ ...draft }, { status: 'basic', brand: 'Marca Uno' });
  assert.equal((await source.approve(ALERT, admin)).ok, false);
  const undone = await source.undo(approved.ok ? approved.changeId : '', admin);
  assert.equal(undone.ok, true);
  const [back] = await sql`select status, brand_id from public.products where id = ${DRAFT}`;
  assert.deepEqual({ ...back }, { status: 'draft', brand_id: null });
  assert.equal((await source.getQueueItem(ALERT))?.status, 'open');
  assert.equal(
    (await source.undo(approved.ok ? approved.changeId : '', admin)).ok,
    false,
    'no se deshace dos veces',
  );

  // Amazon sin el alta: la base no deja publicar la ficha y no cambia nada.
  const blocked = await source.approve(ALERT_AMAZON, admin);
  assert.deepEqual(blocked.ok ? null : blocked.error, 'blocked_by_checks');
  assert.equal((await source.getQueueItem(ALERT_AMAZON))?.status, 'open');

  // Pedir cambios y descartar: comentario obligatorio, queda en la cola con su comentario.
  assert.equal((await source.requestChanges(ALERT_DUE, admin, '  ')).ok, false);
  assert.equal((await source.requestChanges(ALERT_DUE, admin, 'Falta la fuente')).ok, true);
  const changed = await source.getQueueItem(ALERT_DUE);
  assert.equal(changed?.status, 'changes_requested');
  assert.equal(changed?.comments[0]?.text, 'Falta la fuente');
  assert.equal((await source.discard(ALERT_AMAZON, admin, 'Fuera del alcance')).ok, true);

  // Aprobar un texto: se publica la revisión, cuenta como texto propio y la ficha pasa a publicada.
  const published = await source.approve(REVISION_QUEUE, admin);
  assert.equal(published.ok, true);
  const [page] = await sql`
    select t.published_revision_id, r.approved_by_person, i.indexable, i.reason
    from public.page_translations t
    join public.content_revisions r on r.id = t.published_revision_id
    join public.page_indexability i on i.page_id = t.page_id and i.locale = t.locale
    where t.page_id = ${PAGE_A}`;
  assert.equal(page?.published_revision_id, REVISION);
  assert.equal(page?.approved_by_person, true);
  const [record] = await source.getProductsByIds([PRODUCT_A]);
  assert.equal(record?.hasApprovedText, true);

  // Deshacer con conflicto: otro cambio tocó después lo mismo.
  const s1 = await source.updateSettings({ dailyLimit: 15 }, admin);
  const s2 = await source.updateSettings({ dailyLimit: 12 }, admin);
  assert.equal((await source.getSettings()).dailyLimit, 12);
  const conflict = await source.undo(s1.ok ? s1.changeId : '', admin);
  assert.equal(conflict.ok ? null : conflict.error, 'undo_conflict');
  assert.equal((await source.undo(s2.ok ? s2.changeId : '', admin)).ok, true);
  assert.equal((await source.getSettings()).dailyLimit, 15);
  assert.equal((await source.updateSettings({ dailyLimit: 0 }, admin)).ok, false);
  assert.equal((await source.updateSettings({ agentPaused: true }, admin)).ok, true);
  const [paused] = await sql`select value from public.settings where key = 'agent.paused'`;
  assert.equal(paused?.value, true);

  // Ajuste de Amazon (ronda 13, 18-qa M1): se lee, se cambia con registro y se deshace; la base lo usa.
  assert.equal((await source.getSettings()).amazonAssociatesEnrolled, false);
  const enrol = await source.updateSettings({ amazonAssociatesEnrolled: true }, admin);
  assert.equal(enrol.ok, true);
  const [enrolled] = await sql`select private.amazon_enrolled() as on`;
  assert.equal(enrolled?.on, true);
  assert.equal((await source.undo(enrol.ok ? enrol.changeId : '', admin)).ok, true);
  assert.equal((await source.getSettings()).amazonAssociatesEnrolled, false);
  const [unenrolled] = await sql`select private.amazon_enrolled() as on`;
  assert.equal(unenrolled?.on, false);

  // Roles: nunca sin Administración.
  const lastAdmin = await source.setRole(ADMIN, 'editor', admin);
  assert.equal(lastAdmin.ok ? null : lastAdmin.error, 'last_admin');
  assert.equal((await source.setRole(EDITOR, 'admin', admin)).ok, true);
  assert.equal((await source.setRole(ADMIN, 'editor', admin)).ok, true);

  // Registro: del más reciente al más antiguo, paginado.
  const log = await source.listChanges({ limit: 3 });
  assert.equal(log.items[0]?.action, 'role');
  assert.ok(log.nextCursor);
  const rest = await source.listChanges({ after: log.nextCursor! });
  assert.equal(log.total, log.items.length + rest.items.length);

  // Productos y páginas por páginas; ofertas de Amazon por estado.
  const products = await source.listProducts({ limit: 2 });
  assert.equal(products.items.length, 2);
  assert.ok(products.total >= 7);
  const pages = await source.listPages();
  assert.ok(pages.items.some((p) => p.path === '/botas-de-futbol/'));
  const amazon = await source.countAmazonOffers();
  assert.ok(amazon.some((a) => !a.isExample && a.productStatus === 'draft' && a.count === 1));

  // Hoy: sin importaciones fallidas ni publicaciones solas.
  assert.deepEqual(await source.listSystemAlerts(), []);
  assert.equal((await source.getAutoPublication()).publishedToday, 0);
  assert.equal((await source.getDailySummary()).isExample, false);

  // "Subir hoja": comprobar sin guardar, ver errores por fila, cargar una sola vez y dejarlo en el registro.
  process.env.AMAZON_ASSOCIATE_TAG = 'prueba-21';
  const csv = [
    'tienda;asin_o_referencia;nombre;marca;modelo;tipo;categorias;imagen_url;fuente_datos',
    'Amazon;B0PANEL001;Bota del panel;Marca Panel;Modelo 1;botas;botas-de-futbol/ninos;https://m.media-amazon.com/images/I/B0PANEL001.jpg;https://www.amazon.es/dp/B0PANEL001',
    'Amazon;B0PANEL002;Bota sin tipo;Marca Panel;Modelo 2;no-existe;botas-de-futbol/ninos;;',
  ].join('\n');
  const before = Number((await sql`select count(*)::int as n from public.products`)[0]!.n);
  const uploadId = await checkAndStoreSheet(EDITOR, 'hoja.csv', new TextEncoder().encode(csv), sql);
  const checked = await getSheetUpload(uploadId, sql);
  assert.equal(checked?.status, 'checked');
  assert.equal(checked?.checkReport.dryRun, true);
  assert.deepEqual(
    checked?.checkReport.rows.map((r) => [r.line, r.errors.length > 0]),
    [
      [2, false],
      [3, true],
    ],
  );
  assert.equal(
    Number((await sql`select count(*)::int as n from public.products`)[0]!.n),
    before,
    'la comprobación no guarda nada',
  );
  const editor: Actor = { kind: 'person', memberId: EDITOR, name: 'Persona 2' };
  assert.equal(await confirmSheetLoad(uploadId, editor, false, sql), 'loaded');
  assert.equal(await confirmSheetLoad(uploadId, editor, false, sql), 'already_used');
  const loaded = await getSheetUpload(uploadId, sql);
  assert.equal(loaded?.status, 'loaded');
  assert.equal(loaded?.loadReport?.rows[0]?.action, 'created');
  assert.equal(
    Number((await sql`select count(*)::int as n from public.products`)[0]!.n),
    before + 1,
  );
  const [entry] = await sql`select action, subject, effects from public.change_log
    where batch_id = ${uploadId}`;
  assert.deepEqual({ ...entry }, { action: 'load_sheet', subject: 'hoja.csv', effects: [] });
  const sheetChange = (await source.listChanges()).items.find((c) => c.action === 'load_sheet')!;
  const notUndoable = await source.undo(sheetChange.id, editor);
  assert.equal(notUndoable.ok ? null : notUndoable.error, 'not_undoable');
  // Un Excel dañado: informe con el aviso, nada que cargar.
  const broken = await checkAndStoreSheet(
    EDITOR,
    'rota.xlsx',
    new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0, 0, 0]),
    sql,
  );
  assert.ok((await getSheetUpload(broken, sql))?.checkReport.fatal.length);
  assert.equal(await confirmSheetLoad('no-es-un-id', editor, false, sql), 'not_found');

  // Editor de páginas por bloques (ronda 12): borrador, conflicto, cola, publicar, principal única,
  // "Ejemplo" fuera al aprobar, deshacer, HTML, buscar productos y descartar.
  {
    const HUB = '00000000-0000-4000-d000-000000000002';
    const SUB = '00000000-0000-4000-d000-000000000003';
    const description =
      'Descripción de prueba del editor de páginas, con la frase principal, de largo correcto para la meta description de la página.';
    const hubContent = {
      seo: {
        keyword: 'botas de fútbol',
        h1: 'Botas de fútbol',
        title: 'Botas de fútbol: cómo elegirlas',
        description,
      },
      blocks: [
        { type: 'short_answer' as const, text: 'Respuesta corta de prueba.' },
        { type: 'product_list' as const, role: 'main' as const, product_ids: [PRODUCT_A] },
      ],
    };
    let hub = (await source.getPageEditor(HUB))!;
    assert.equal(hub.page.kind, 'hub');
    assert.ok(hub.published && !hub.draft);
    const firstVersion = hub.version;
    const saved = await source.saveRevision(HUB, editor, {
      content: hubContent,
      version: hub.version,
      intent: 'draft',
    });
    assert.ok(saved.ok, JSON.stringify(saved));
    hub = (await source.getPageEditor(HUB))!;
    assert.equal(hub.draft?.status, 'draft');
    assert.equal(hub.draft?.content.seo.h1, 'Botas de fútbol');
    const stale = await source.saveRevision(HUB, editor, {
      content: hubContent,
      version: firstVersion,
      intent: 'draft',
    });
    assert.equal(stale.ok ? null : stale.error, 'version_conflict');
    const same = await source.saveRevision(HUB, editor, {
      content: hubContent,
      version: hub.version,
      intent: 'draft',
    });
    assert.equal(same.ok ? null : same.error, 'no_changes');
    const sent = await source.saveRevision(HUB, editor, {
      content: hubContent,
      version: hub.version,
      intent: 'review',
    });
    assert.ok(sent.ok);
    hub = (await source.getPageEditor(HUB))!;
    assert.equal(hub.draft?.status, 'in_review');
    assert.ok(hub.draft?.queueOpen);
    const inQueue = await source.getQueueItem(hub.draft!.queueItemId!);
    assert.equal(inQueue?.kind === 'page_revision' && inQueue.reason, 'brand_text');
    // Publicar: la revisión pasa a publicada, la página deja de ser de ejemplo y la cola se cierra.
    const published = await source.saveRevision(HUB, admin, {
      content: hubContent,
      version: hub.version,
      intent: 'publish',
    });
    assert.ok(published.ok, JSON.stringify(published));
    hub = (await source.getPageEditor(HUB))!;
    assert.equal(hub.draft, null);
    assert.equal(hub.published?.content.seo.keyword, 'botas de fútbol');
    const [hubRow] =
      await sql`select p.is_example, r.approved_by_person, r.status from public.pages p
    join public.page_translations t on t.page_id = p.id
    join public.content_revisions r on r.id = t.published_revision_id where p.id = ${HUB}`;
    assert.deepEqual(
      { ...hubRow },
      { is_example: false, approved_by_person: true, status: 'published' },
    );
    assert.equal((await source.getQueueItem(inQueue!.id))?.status, 'approved');
    // Una URL = una palabra clave: la subcategoría no puede publicar la misma principal.
    assert.equal((await source.findKeywordOwners('Botas de Futbol', SUB))[0]?.pageId, HUB);
    let sub = (await source.getPageEditor(SUB))!;
    const taken = await source.saveRevision(SUB, admin, {
      content: {
        ...hubContent,
        seo: { ...hubContent.seo, keyword: 'Botas de Futbol', h1: 'Botas de futbol para niños' },
      },
      version: sub.version,
      intent: 'publish',
    });
    assert.equal(taken.ok ? null : taken.error, 'keyword_taken');
    // HTML: la base lo rechaza aunque llegue sin sanear.
    const html = await source.saveRevision(SUB, admin, {
      content: { seo: { h1: 'x' }, blocks: [{ type: 'intro', text: '<script>x</script>' }] },
      version: sub.version,
      intent: 'draft',
    });
    assert.equal(html.ok ? null : html.error, 'blocked_by_checks');
    // Deshacer la publicación: vuelve lo publicado antes, la marca "Ejemplo" y la revisión a la cola.
    const undonePublish = await source.undo(published.ok ? published.changeId : '', admin);
    assert.ok(undonePublish.ok, JSON.stringify(undonePublish));
    hub = (await source.getPageEditor(HUB))!;
    assert.equal(hub.published?.revisionId, '00000000-0000-4000-d200-000000000002');
    assert.equal(hub.draft?.status, 'in_review');
    assert.ok(hub.draft?.queueOpen);
    assert.equal(
      (await sql`select is_example from public.pages where id = ${HUB}`)[0]!.is_example,
      true,
    );
    // Descartar el borrador y buscar productos para enlazar.
    const discarded = await source.discardDraft(HUB, editor, hub.version);
    assert.ok(discarded.ok);
    assert.equal((await source.getPageEditor(HUB))!.draft, null);
    const found = await source.searchProducts('MULTITACOS de nino');
    assert.ok(found.some((p) => p.id === PRODUCT_A));
    assert.deepEqual(await source.searchProducts('%'), []);
    sub = (await source.getPageEditor(SUB))!;
    assert.equal(sub.page.path, '/botas-de-futbol/ninos/');
  }

  out(
    'OK  fuente del panel (cola, aprobar, deshacer, ajustes, roles, Amazon sin alta, Subir hoja, editor de páginas)',
  );
} finally {
  await sql.end();
}
