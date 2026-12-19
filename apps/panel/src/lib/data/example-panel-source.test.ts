import { describe, expect, it } from 'vitest';
import { createExamplePanelSource } from './example-panel-source';
import { getPanelSourceName } from './panel-source';
import { supabasePanelSource } from './supabase-panel-source';
import type { Actor } from './types';

const actor: Actor = { kind: 'person', memberId: 'ejemplo-admin', name: 'Persona de ejemplo 1' };
let t = Date.parse('2026-12-13T10:00:00Z');
const fresh = () => createExamplePanelSource(undefined, () => (t += 1000));

describe('cola de revisión', () => {
  it('trae solo lo abierto: primero lo que tiene fecha límite, después lo más antiguo', async () => {
    const queue = (await fresh().listQueue()).items;
    expect(queue.every((q) => q.status === 'open')).toBe(true);
    expect(queue[0]!.dueAt).toBeDefined();
    const rest = queue.slice(1).map((q) => q.createdAt);
    expect(rest).toEqual([...rest].sort());
  });

  it('aprobar un aviso del importador publica la ficha como básica y lo deja en el registro', async () => {
    const s = fresh();
    const r = await s.approve('cola-precio-anomalo', actor);
    expect(r.ok).toBe(true);
    const product = (await s.listProducts()).items.find((p) => p.id === 'ejemplo-guantes-g')!;
    expect(product.status).toBe('basic');
    expect((await s.listQueue()).items.some((q) => q.id === 'cola-precio-anomalo')).toBe(false);
    expect((await s.listChanges()).items[0]).toMatchObject({ action: 'approve', actor });
  });

  it('aprobar el texto de una ficha la pasa a publicada con texto aprobado (indexable)', async () => {
    const s = fresh();
    await s.approve('cola-texto-ficha', actor);
    const product = (await s.listProducts()).items.find((p) => p.id === 'ejemplo-bota-b')!;
    expect(product).toMatchObject({ status: 'published', hasApprovedText: true });
  });

  it('no se aprueba un texto con comprobaciones que bloquean (precio en el title, "más vendidas")', async () => {
    const r = await fresh().approve('cola-mas-vendidos', actor);
    expect(r).toEqual({ ok: false, error: 'blocked_by_checks' });
  });

  it('pedir cambios y descartar exigen comentario y sacan el elemento de la cola', async () => {
    const s = fresh();
    expect(await s.requestChanges('cola-guia-agente', actor, '  ')).toEqual({
      ok: false,
      error: 'empty_comment',
    });
    expect((await s.requestChanges('cola-guia-agente', actor, 'Falta la fuente')).ok).toBe(true);
    expect((await s.discard('cola-fuera-de-alcance', actor, 'No es de fútbol')).ok).toBe(true);
    const item = await s.getQueueItem('cola-guia-agente');
    expect(item?.status).toBe('changes_requested');
    expect(item?.comments.at(-1)?.text).toBe('Falta la fuente');
    expect(await s.approve('cola-guia-agente', actor)).toEqual({ ok: false, error: 'not_open' });
  });

  it('editar cambia lo propuesto y sigue en la cola; sin cambios, no hace nada', async () => {
    const s = fresh();
    const r = await s.edit('cola-texto-valorativo', actor, {
      description: 'Descripción del feed de ejemplo.',
    });
    expect(r.ok).toBe(true);
    const item = await s.getQueueItem('cola-texto-valorativo');
    expect(item?.status).toBe('open');
    expect(item?.kind === 'import_alert' && item.proposed.description).toBe(
      'Descripción del feed de ejemplo.',
    );
    expect(
      await s.edit('cola-texto-valorativo', actor, {
        description: 'Descripción del feed de ejemplo.',
      }),
    ).toEqual({
      ok: false,
      error: 'invalid_value',
    });
  });
});

describe('registro con deshacer', () => {
  it('deshacer una aprobación devuelve la ficha y el elemento a como estaban', async () => {
    const s = fresh();
    const r = await s.approve('cola-texto-ficha', actor);
    if (!r.ok) throw new Error('debía aprobarse');
    expect((await s.undo(r.changeId, actor)).ok).toBe(true);
    const product = (await s.listProducts()).items.find((p) => p.id === 'ejemplo-bota-b')!;
    expect(product).toMatchObject({ status: 'basic', hasApprovedText: false });
    expect((await s.getQueueItem('cola-texto-ficha'))?.status).toBe('open');
    expect(await s.undo(r.changeId, actor)).toEqual({ ok: false, error: 'already_undone' });
  });

  it('no deshace un cambio si después otro tocó lo mismo, y dice cuál', async () => {
    const s = fresh();
    const first = await s.edit('cola-cambio-hub', actor, { h1: 'Guantes de portero: guía' });
    await s.edit('cola-cambio-hub', actor, { h1: 'Guantes de portero, otra vez' });
    if (!first.ok) throw new Error('debía editarse');
    expect(await s.undo(first.changeId, actor)).toMatchObject({
      ok: false,
      error: 'undo_conflict',
    });
  });

  it('deshacer un "deshacer" vuelve a aplicar el cambio', async () => {
    const s = fresh();
    const r = await s.approve('cola-precio-anomalo', actor);
    if (!r.ok) throw new Error();
    const u = await s.undo(r.changeId, actor);
    if (!u.ok) throw new Error();
    expect((await s.undo(u.changeId, actor)).ok).toBe(true);
    expect((await s.listProducts()).items.find((p) => p.id === 'ejemplo-guantes-g')?.status).toBe(
      'basic',
    );
  });

  it('deshacer un lote entero (una importación) de una vez', async () => {
    const s = fresh();
    expect((await s.undoBatch('lote-importacion-ejemplo', actor)).ok).toBe(true);
    const products = (await s.listProducts()).items;
    expect(products.find((p) => p.id === 'ejemplo-bota-c')?.status).toBe('draft');
    expect(products.find((p) => p.id === 'ejemplo-bota-b')?.status).toBe('draft');
  });

  it('el lote es todo o nada: si un cambio choca, no se deshace ninguno', async () => {
    const s = fresh();
    await s.approve('cola-texto-ficha', actor); // toca ejemplo-bota-b después de la importación
    expect((await s.undoBatch('lote-importacion-ejemplo', actor)).ok).toBe(false);
    expect((await s.listProducts()).items.find((p) => p.id === 'ejemplo-bota-c')?.status).toBe(
      'basic',
    );
  });
});

describe('ajustes y equipo', () => {
  it('valida límite y umbral (enteros de 1 en adelante); 20 y 10 ya no son de ejemplo', async () => {
    const s = fresh();
    expect((await s.getSettings()).exampleValues).toEqual([]);
    expect((await s.updateSettings({ dailyLimit: 0 }, actor)).ok).toBe(false);
    expect((await s.updateSettings({ dailyLimit: 25 }, actor)).ok).toBe(true);
    const settings = await s.getSettings();
    expect(settings.dailyLimit).toBe(25);
    expect(settings.exampleValues).toEqual([]);
  });

  it('no deja quitar el último administrador', async () => {
    const s = fresh();
    expect(await s.setRole('ejemplo-admin', 'editor', actor)).toEqual({
      ok: false,
      error: 'last_admin',
    });
    expect((await s.setRole('ejemplo-edicion', 'admin', actor)).ok).toBe(true);
    expect((await s.setRole('ejemplo-admin', 'editor', actor)).ok).toBe(true);
  });
});

describe('fuente de datos del panel', () => {
  it('sin la conexión a la base (CATALOG_DATABASE_URL): datos de ejemplo, solo fuera de producción', () => {
    expect(getPanelSourceName({} as NodeJS.ProcessEnv)).toBe('example');
    expect(
      getPanelSourceName({
        CATALOG_DATABASE_URL: 'postgresql:///x',
      } as unknown as NodeJS.ProcessEnv),
    ).toBe('supabase');
    expect(() =>
      getPanelSourceName({ VERCEL_ENV: 'production' } as unknown as NodeJS.ProcessEnv),
    ).toThrow(/MISSING_DATABASE/);
  });

  it('la fuente de la base no se conecta hasta que se usa', () => {
    expect(typeof supabasePanelSource.listQueue).toBe('function');
  });
});

describe('lecturas sin cargar tablas enteras (16-wpo A4)', () => {
  it('cola filtrada por motivo y recuento agrupado que cuadra con ella', async () => {
    const s = fresh();
    const counts = await s.countOpenQueue();
    const all = await s.listQueue();
    expect(counts.reduce((n, c) => n + c.count, 0)).toBe(all.total);
    const first = counts[0]!;
    const filtered = await s.listQueue({ reason: first.reason });
    expect(filtered.total).toBe(first.count);
    expect(filtered.items.every((q) => q.reason === first.reason)).toBe(true);
  });
  it('fichas y páginas por id; páginas no indexables filtradas en la fuente', async () => {
    const s = fresh();
    const [product] = (await s.listProducts({ limit: 1 })).items;
    expect(await s.getProductsByIds([product!.id])).toEqual([product]);
    expect(await s.getPagesByIds([])).toEqual([]);
    const notIndexable = await s.listPages({ notIndexable: true });
    expect(notIndexable.total).toBeGreaterThan(0);
    expect(notIndexable.total).toBeLessThan((await s.listPages()).total);
  });
  it('ofertas de Amazon contadas por estado de la ficha', async () => {
    const counts = await fresh().countAmazonOffers();
    expect(counts.length).toBeGreaterThan(0);
    expect(counts.every((c) => c.count > 0)).toBe(true);
  });
});

describe('editor de páginas (ronda 12)', () => {
  const editorActor: Actor = {
    kind: 'person',
    memberId: 'ejemplo-edicion',
    name: 'Persona de ejemplo 2',
  };

  it('guardar borrador, enviar a revisión, publicar y deshacer', async () => {
    const s = fresh();
    let ed = (await s.getPageEditor('pagina-talla-balon'))!;
    expect(ed.published && !ed.draft).toBeTruthy();
    const content = {
      ...ed.published!.content,
      seo: { ...ed.published!.content.seo, h1: 'Qué talla de balón de fútbol necesitas (nuevo)' },
    };
    expect(
      (
        await s.saveRevision('pagina-talla-balon', editorActor, {
          content,
          version: 'otra',
          intent: 'draft',
        })
      ).ok,
    ).toBe(false);
    expect(
      (
        await s.saveRevision('pagina-talla-balon', editorActor, {
          content,
          version: ed.version,
          intent: 'review',
        })
      ).ok,
    ).toBe(true);
    ed = (await s.getPageEditor('pagina-talla-balon'))!;
    expect(ed.draft).toMatchObject({ status: 'in_review', queueOpen: true });
    const item = await s.getQueueItem(ed.draft!.queueItemId!);
    expect(item).toMatchObject({ kind: 'page_revision', status: 'open', reason: 'brand_text' });
    const pub = await s.saveRevision('pagina-talla-balon', actor, {
      content,
      version: ed.version,
      intent: 'publish',
    });
    expect(pub.ok).toBe(true);
    ed = (await s.getPageEditor('pagina-talla-balon'))!;
    expect(ed.draft).toBeNull();
    expect(ed.page).toMatchObject({
      isExample: false,
      title: 'Qué talla de balón de fútbol necesitas (nuevo)',
    });
    expect((await s.getQueueItem(item!.id))?.status).toBe('approved');
    expect((await s.undo(pub.ok ? pub.changeId : '', actor)).ok).toBe(true);
    ed = (await s.getPageEditor('pagina-talla-balon'))!;
    expect(ed.page.isExample).toBe(true);
    expect(ed.draft?.status).toBe('in_review');
    expect(ed.published?.revisionId).toBe('rev-talla-balon-1');
  });

  it('una URL = una palabra clave: no se publica la principal de otra página', async () => {
    const s = fresh();
    const ed = (await s.getPageEditor('pagina-talla-guantes'))!;
    const content = {
      ...ed.draft!.content,
      seo: { ...ed.draft!.content.seo, keyword: 'Talla de balon de futbol' },
    };
    const r = await s.saveRevision('pagina-talla-guantes', actor, {
      content,
      version: ed.version,
      intent: 'publish',
    });
    expect(r).toEqual({
      ok: false,
      error: 'keyword_taken',
      detail: 'Qué talla de balón de fútbol necesitas',
    });
    expect((await s.findKeywordOwners('talla de balón de fútbol', 'x'))[0]?.pageId).toBe(
      'pagina-talla-balon',
    );
  });

  it('aprobar en la cola publica la revisión del editor; pedir cambios la devuelve', async () => {
    const s = fresh();
    expect((await s.requestChanges('cola-guia-agente', actor, 'Falta la fuente.')).ok).toBe(true);
    let ed = (await s.getPageEditor('pagina-talla-guantes'))!;
    expect(ed.draft?.status).toBe('changes_requested');
    expect(ed.draft?.comments[0]?.text).toBe('Falta la fuente.');
    const ok = await s.approve('cola-cambio-hub', actor);
    expect(ok.ok).toBe(true);
    ed = (await s.getPageEditor('pagina-guantes'))!;
    expect(ed.published?.revisionId).toBe('rev-guantes-2');
    expect(ed.page.isExample).toBe(false);
  });

  it('buscar productos visibles y descartar un borrador', async () => {
    const s = fresh();
    expect((await s.searchProducts('modelo b')).map((p) => p.id)).toEqual(['ejemplo-bota-b']);
    const ed = (await s.getPageEditor('pagina-guantes'))!;
    expect((await s.discardDraft('pagina-guantes', actor, ed.version)).ok).toBe(true);
    expect((await s.getPageEditor('pagina-guantes'))!.draft).toBeNull();
    expect((await s.listQueue()).items.some((q) => q.id === 'cola-cambio-hub')).toBe(false);
  });
});
