/**
 * Fuente Supabase de la web contra Postgres con las migraciones y el seed, a través de PostgREST (lo
 * mismo que usa Supabase) y con la clave pública (rol anon: RLS de verdad). La lanza
 * scripts/check-db.mjs si hay PostgREST (variable POSTGREST_BIN; en la CI se descarga). Sin
 * contraseñas: el secreto de los tokens se genera al momento y no se guarda en ningún sitio.
 */
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { createHmac, randomBytes } from 'node:crypto';
import { createServer, request, type Server } from 'node:http';
import { createClient } from '@supabase/supabase-js';
import postgres from 'postgres';
import { createSupabaseCatalogSource } from '../supabase-catalog-source';

const out = (text: string) => process.stdout.write(`${text}\n`);
const url = process.env.CATALOG_DATABASE_URL;
const bin = process.env.POSTGREST_BIN;
if (!url || !bin) throw new Error('Faltan CATALOG_DATABASE_URL o POSTGREST_BIN');
const PGRST_PORT = 3291;
const PROXY_PORT = 3292;

function connect(dbUrl: string) {
  const socket = new URL(dbUrl).searchParams.get('host');
  if (socket?.startsWith('/')) {
    const clean = new URL(dbUrl);
    clean.searchParams.delete('host');
    return postgres(clean.href, { host: socket, max: 1, onnotice: () => {} });
  }
  return postgres(dbUrl, { max: 1, onnotice: () => {} });
}

const b64 = (value: string | Buffer) => Buffer.from(value).toString('base64url');
function jwt(secret: string, payload: Record<string, unknown>) {
  const head = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64(JSON.stringify(payload));
  const sig = createHmac('sha256', secret).update(`${head}.${body}`).digest('base64url');
  return `${head}.${body}.${sig}`;
}

const id = (n: number) => `00000000-0000-4000-f000-${String(n).padStart(12, '0')}`;
const HUB = '00000000-0000-4000-d000-000000000002';
const SUB = '00000000-0000-4000-d000-000000000003';
const TYPE = '00000000-0000-4000-a000-000000000002';
const PRODUCT_A = '00000000-0000-4000-b000-00000000000a';
const PRODUCT_C = '00000000-0000-4000-b000-00000000000c';

/** Datos de prueba (no van al seed: solo existen en esta base de usar y tirar). */
const FIXTURE = `
update public.attribute_definitions set filterable = true where type_id = '${TYPE}';
insert into public.attribute_definition_translations (attribute_id, locale, label, param) values
  ('00000000-0000-4000-a100-000000000001', 'es', 'Para quién', 'publico'),
  ('00000000-0000-4000-a100-000000000002', 'es', 'Tipo de campo', 'superficie'),
  ('00000000-0000-4000-a100-000000000003', 'es', 'Cierre', 'cierre');
update public.product_types set price_filter_position = 3 where id = '${TYPE}';

-- Páginas: "Cómo elegimos", guía, índice, asistente, colecciones y regalo.
insert into public.pages (id, kind, parent_page_id, static_role, entity_id, requires_prices) values
  ('${id(1)}', 'static', null, 'about', null, false),
  ('${id(2)}', 'guide', '${HUB}', null, null, false),
  ('${id(3)}', 'static', null, 'index', null, false),
  ('${id(4)}', 'static', null, 'tool', null, false);
insert into public.collections (id, kind, min_publish, min_index) values
  ('${id(10)}', 'curated', 3, 5), ('${id(11)}', 'curated', 3, 5), ('${id(12)}', 'curated', 3, 5);
insert into public.collection_items (collection_id, product_id, position, reason)
select '${id(10)}', p, n, 'Motivo ' || n from unnest(array[
  '00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-b000-00000000000b',
  '00000000-0000-4000-b000-00000000000c', '00000000-0000-4000-b000-00000000000d']::uuid[]) with ordinality t(p, n);
insert into public.collection_items (collection_id, product_id, position)
values ('${id(11)}', '${PRODUCT_A}', 1), ('${id(11)}', '00000000-0000-4000-b000-00000000000b', 2);
insert into public.collection_items (collection_id, product_id, position)
select '${id(12)}', p, n from unnest(array[
  '00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-b000-00000000000b',
  '00000000-0000-4000-b000-00000000000e']::uuid[]) with ordinality t(p, n);
insert into public.pages (id, kind, parent_page_id, entity_id, requires_prices) values
  ('${id(5)}', 'collection', '${HUB}', '${id(10)}', false),
  ('${id(6)}', 'collection', '${HUB}', '${id(11)}', true),
  ('${id(7)}', 'gift', '${HUB}', '${id(12)}', false);
insert into public.page_translations (id, page_id, locale, path, date_published, date_modified) values
  ('${id(21)}', '${id(1)}', 'es', 'como-elegimos', now(), now()),
  ('${id(22)}', '${id(2)}', 'es', 'guias/talla-de-botas', now(), now()),
  ('${id(23)}', '${id(3)}', 'es', 'guias', now(), now()),
  ('${id(24)}', '${id(4)}', 'es', 'encuentra-tu-bota', now(), now()),
  ('${id(25)}', '${id(5)}', 'es', 'guias/mejores-botas', now(), now()),
  ('${id(26)}', '${id(6)}', 'es', 'guias/botas-por-menos-de-30-euros', now(), now()),
  ('${id(27)}', '${id(7)}', 'es', 'guias/regalos-de-futbol', now(), now());
insert into public.content_revisions (page_translation_id, number, seo, blocks, status, author_kind) values
  ('${id(21)}', 1, '{"title": "Cómo elegimos", "h1": "Cómo elegimos"}',
   '[{"type": "guide_section", "id": "criterio", "title": "Criterio", "paragraphs": ["Texto."]}]', 'published', 'person'),
  ('${id(22)}', 1, '{"title": "Talla de botas", "h1": "Talla de botas de fútbol"}',
   '[{"type": "short_answer", "text": "Mide el pie."}, {"type": "guide_section", "id": "medir", "title": "Medir", "paragraphs": ["Uno."], "link": {"label": "Ver botas", "page_id": "${HUB}"}}]', 'published', 'person'),
  ('${id(23)}', 1, '{"title": "Guías", "h1": "Guías de fútbol"}',
   '[{"type": "link_groups", "groups": [{"title": "Botas", "links": [{"label": "Talla", "page_id": "${id(2)}"}, {"label": "Por menos de 30", "page_id": "${id(6)}"}]}]}]', 'published', 'person'),
  ('${id(24)}', 1, '{"title": "Encuentra tu bota", "h1": "¿Qué botas necesitas?", "breadcrumb": "Encuentra tu bota"}',
   '[{"type": "photo", "photo": "unsplash-102"}, {"type": "boot_finder", "sources": [{"family": "boots", "page_id": "${HUB}"}], "surface_links": {"ag": "${SUB}"}}]', 'published', 'person'),
  ('${id(25)}', 1, '{"title": "Las {n} mejores botas", "h1": "Las {n} mejores botas"}',
   '[{"type": "short_answer", "text": "Elige por el campo."}, {"type": "faq", "items": [{"question": "¿Cuál?", "answer": "Depende."}]}]', 'published', 'person'),
  ('${id(26)}', 1, '{"title": "Botas por menos de 30 €"}', '[]', 'published', 'person'),
  ('${id(27)}', 1, '{"title": "Regalos de fútbol", "h1": "Regalos de fútbol"}',
   '[{"type": "gift_section", "id": "casa", "title": "Para jugar en casa", "product_ids": ["${PRODUCT_A}"]}, {"type": "gift_roulette", "product_ids": ["${PRODUCT_A}", "00000000-0000-4000-b000-0000000000ff"], "audience": "11 y 12 años"}]', 'published', 'person');
update public.page_translations t set published_revision_id = r.id
from public.content_revisions r where r.page_translation_id = t.id and t.published_revision_id is null;

-- Portada completa.
update public.content_revisions set
  seo = '{"title": "Portada", "h1": "Tiendas de fútbol online", "commercial_title": "Fútbol sin rodeos."}',
  blocks = '[{"type": "intro", "text": "Intro."}, {"type": "photo", "photo": "unsplash-101"},
    {"type": "link_list", "role": "product_types", "items": [{"page_id": "${HUB}", "description": "Botas"}]},
    {"type": "link_list", "role": "budget", "items": [{"page_id": "${id(6)}"}]},
    {"type": "product_list", "role": "selection", "product_ids": ["${PRODUCT_A}", "00000000-0000-4000-b000-0000000000ff"]},
    {"type": "how_we_choose", "title": "Cómo comparamos", "text": "Texto.", "link_label": "Cómo elegimos", "page_id": "${id(1)}", "photo": "unsplash-125"},
    {"type": "faq", "title": "Preguntas", "items": [{"question": "¿Vendéis?", "answer": "No."}]}]'
where id = '00000000-0000-4000-d200-000000000001';

-- Menú: Botas → "Por edad" → niños; pie; accesos del buscador.
update public.navigation_items set panel_title = 'Botas de fútbol', all_label = 'Ver todas las botas',
  photo_key = 'unsplash-102' where menu = 'main' and position = 1;
insert into public.navigation_items (id, locale, menu, label, parent_id, position)
select '${id(30)}', 'es', 'main', 'Por edad', id, 1 from public.navigation_items where menu = 'main' and position = 1;
insert into public.navigation_items (locale, menu, label, page_id, parent_id, position) values
  ('es', 'main', 'Niños y niñas', '${SUB}', '${id(30)}', 1),
  ('es', 'main', 'Borrador', '${id(6)}', '${id(30)}', 2);
insert into public.navigation_items (id, locale, menu, label, position) values ('${id(31)}', 'es', 'footer', 'Ayuda', 1);
insert into public.navigation_items (locale, menu, label, page_id, parent_id, position) values
  ('es', 'footer', 'Cómo elegimos', '${id(1)}', '${id(31)}', 1),
  ('es', 'search.shortcuts', 'Regalos de fútbol', '${id(7)}', null, 1);
insert into public.search_terms (locale, kind, term, variants, position) values
  ('es', 'synonym', 'botas', '{tacos}', 0), ('es', 'popular', 'botas multitacos', '{}', 1);

-- Ficha real (no de ejemplo) cargada como la hoja: oferta con foto y tallas, revisión del importador.
insert into public.stores (id, name, network) values ('${id(40)}', 'Tienda Real', 'awin');
insert into public.products (id, type_id, name, status, primary_category_id)
values ('${id(41)}', '${TYPE}', 'Bota real de prueba', 'published', '00000000-0000-4000-a300-000000000002');
insert into public.product_categories (category_id, product_id) values ('00000000-0000-4000-a300-000000000002', '${id(41)}');
insert into public.variants (id, product_id, size) values ('${id(42)}', '${id(41)}', '38'), ('${id(43)}', '${id(41)}', '40');
insert into public.offers (product_id, variant_id, store_id, store_ref, price_cents, affiliate_url, availability, checked_at, image_url) values
  ('${id(41)}', '${id(42)}', '${id(40)}', 'r-38', 2999, 'https://tienda.example/r38', 'in_stock', now() - interval '1 hour', 'https://img.tienda.example/r.jpg'),
  ('${id(41)}', '${id(43)}', '${id(40)}', 'r-40', 2999, 'https://tienda.example/r40', 'out_of_stock', now() - interval '1 hour', null);
insert into public.pages (id, kind, entity_id, parent_page_id) values ('${id(44)}', 'product', '${id(41)}', '${SUB}');
insert into public.page_translations (id, page_id, locale, path, date_published, date_modified)
values ('${id(45)}', '${id(44)}', 'es', 'producto/bota-real-de-prueba', now(), now());
insert into public.content_revisions (id, page_translation_id, number, status, author_kind)
values ('${id(46)}', '${id(45)}', 1, 'published', 'importer');
update public.page_translations set published_revision_id = '${id(46)}' where id = '${id(45)}';
-- Fichas de los productos de ejemplo B-E (el seed solo trae la de A).
insert into public.pages (id, kind, entity_id, parent_page_id, is_example)
select ('00000000-0000-4000-f100-00000000000' || l)::uuid, 'product', ('00000000-0000-4000-b000-00000000000' || l)::uuid, '${SUB}', true
from unnest(array['b', 'c', 'd', 'e']) l;
insert into public.page_translations (id, page_id, locale, path)
select ('00000000-0000-4000-f200-00000000000' || l)::uuid, ('00000000-0000-4000-f100-00000000000' || l)::uuid, 'es', 'producto/ejemplo-' || l
from unnest(array['b', 'c', 'd', 'e']) l;
insert into public.content_revisions (id, page_translation_id, number, status, author_kind)
select ('00000000-0000-4000-f300-00000000000' || l)::uuid, ('00000000-0000-4000-f200-00000000000' || l)::uuid, 1, 'published', 'importer'
from unnest(array['b', 'c', 'd', 'e']) l;
update public.page_translations t set published_revision_id = r.id
from public.content_revisions r where r.page_translation_id = t.id and t.published_revision_id is null;
-- Página del borrador: con revisión publicada, la clave pública sigue sin ver el producto.
insert into public.pages (id, kind, entity_id) values ('${id(47)}', 'product', '00000000-0000-4000-b000-0000000000ff');
insert into public.page_translations (id, page_id, locale, path) values ('${id(48)}', '${id(47)}', 'es', 'producto/borrador');
insert into public.content_revisions (id, page_translation_id, number, status, author_kind)
values ('${id(49)}', '${id(48)}', 1, 'published', 'importer');
update public.page_translations set published_revision_id = '${id(49)}' where id = '${id(48)}';
select public.refresh_product_price_summary();
`;

function startProxy(): Promise<Server> {
  // supabase-js llama a {url}/rest/v1/…; PostgREST sirve en la raíz.
  const server = createServer((req, res) => {
    const path = (req.url ?? '/').replace(/^\/rest\/v1/, '') || '/';
    const upstream = request(
      { host: '127.0.0.1', port: PGRST_PORT, path, method: req.method, headers: req.headers },
      (r) => {
        res.writeHead(r.statusCode ?? 502, r.headers);
        r.pipe(res);
      },
    );
    upstream.on('error', () => res.writeHead(502).end());
    req.pipe(upstream);
  });
  return new Promise((resolve) => server.listen(PROXY_PORT, '127.0.0.1', () => resolve(server)));
}

async function waitReady() {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PGRST_PORT}/`);
      if (r.status < 500) return;
    } catch {
      // aún arrancando
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('PostgREST no arranca');
}

async function main() {
  const sql = connect(url!);
  await sql.unsafe(FIXTURE);
  const secret = randomBytes(32).toString('hex');
  const pgrst: ChildProcess = spawn(bin!, [], {
    env: {
      ...process.env,
      PGRST_DB_URI: url!,
      PGRST_DB_SCHEMAS: 'public',
      PGRST_DB_ANON_ROLE: 'anon',
      PGRST_JWT_SECRET: secret,
      PGRST_SERVER_PORT: String(PGRST_PORT),
      PGRST_SERVER_HOST: '127.0.0.1',
      PGRST_LOG_LEVEL: 'error',
    },
    stdio: 'ignore',
  });
  const proxy = await startProxy();
  try {
    await waitReady();
    const anonKey = jwt(secret, { role: 'anon', iss: 'prueba' });
    const client = createClient(`http://127.0.0.1:${PROXY_PORT}`, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const source = createSupabaseCatalogSource(() => client, 0);

    // Menú y pie: grupos con sus enlaces; nada que apunte a una página sin publicar.
    const nav = await source.getNavigation('es');
    const boots = nav.menu.find((m) => m.label === 'Botas');
    assert.equal(boots?.panel?.title, 'Botas de fútbol');
    assert.equal(boots?.panel?.photo, 'unsplash-102');
    assert.deepEqual(
      boots?.panel?.groups.map((g) => g.links.map((l) => l.label)),
      [['Niños y niñas']],
      'el enlace a la colección sin publicar (2 productos) no sale',
    );
    assert.equal(nav.footerColumns[0]?.links[0]?.label, 'Cómo elegimos');

    // Portada.
    const home = await source.getHomePage('es');
    assert.equal(home.h1, 'Tiendas de fútbol online');
    assert.equal(home.heroPhoto, 'unsplash-101');
    assert.deepEqual(home.howWeChoose.href, { kind: 'path', path: ['como-elegimos'] });
    assert.deepEqual(
      home.selection.map((p) => p.id),
      [PRODUCT_A],
      'el borrador no sale en la selección (RLS)',
    );
    assert.equal(home.budget.length, 0, 'la colección por debajo del mínimo no se enlaza');

    // Listado: migas, filtros con recuentos y orden del filtro de precio, ficha real incluida.
    const sub = await source.getCatalogPage('es', ['botas-de-futbol', 'ninos']);
    assert.ok(sub);
    assert.deepEqual(
      sub.breadcrumbs.map((c) => c.label),
      ['Inicio', 'Botas de fútbol', 'Botas de fútbol para niños'],
    );
    assert.equal(sub.productCount, 6);
    assert.deepEqual(
      sub.filters.map((f) => f.key),
      ['audience', 'surface', 'maxPrice', 'closure', 'size'],
    );
    assert.equal(sub.filters.find((f) => f.key === 'surface')?.param, 'superficie');
    assert.equal(sub.filters.find((f) => f.key === 'surface')?.options.find((o) => o.value === 'ag')?.count, 3);
    assert.equal(sub.seo.noindex, true, 'datos de ejemplo: noindex');
    assert.equal(sub.subcategories?.groups[0]?.label, 'Por edad');

    const listing = await source.queryCatalogListing('es', ['botas-de-futbol', 'ninos'], {
      selection: { surface: ['ag'] },
      sort: 'editorial',
      offset: 0,
      limit: 24,
    });
    assert.equal(listing?.total, 3);

    // Ficha real: foto de la oferta, oferta por tienda con sus tallas, precio válido y noindex.
    const real = await source.getProductPage('es', 'bota-real-de-prueba');
    assert.ok(real);
    assert.equal(real.images[0]?.src, 'https://img.tienda.example/r.jpg');
    assert.equal(real.offers.length, 1, 'una fila por tienda');
    assert.deepEqual(real.offers[0]?.sizes, ['38']);
    assert.deepEqual(real.sizes, [
      { label: '38', available: true },
      { label: '40', available: false },
    ]);
    assert.equal(real.fromCents, 2999);
    assert.equal(real.seo.noindex, true, 'ficha automática: noindex hasta tener texto propio');
    assert.equal(real.breadcrumbs.at(-1)?.label, 'Botas de fútbol para niños');
    assert.equal(await source.getProductPage('es', 'borrador'), null, 'el borrador no se ve');

    // Regla única de precio: ficha A con 5 tiendas; C solo Amazon sin cifra.
    const a = await source.getProductPage('es', 'ejemplo-bota-multitacos-nino-modelo-a');
    assert.equal(a?.offers.length, 5);
    assert.equal(a?.countedStores, 2, 'cuentan la comprobada y la de hace 3 días, no la de 10 días');
    const compare = await source.getComparePage('es', [PRODUCT_A, PRODUCT_C, id(999)]);
    assert.equal(compare?.products.find((p) => p.product.id === PRODUCT_C)?.price.kind, 'amazon');
    assert.equal(compare?.missingCount, 1);
    assert.deepEqual(compare?.attributes.map((x) => x.key), ['audience', 'surface', 'closure']);

    // Colecciones: 4 productos → publicada en noindex con {n}; 2 → sin publicar.
    const best = await source.getContentPage('es', 'mejores-botas');
    assert.equal(best?.kind, 'collection');
    assert.equal(best && 'h1' in best ? best.h1 : '', 'Las 4 mejores botas');
    assert.equal(best?.seo.noindex, true);
    assert.equal(await source.getContentPage('es', 'botas-por-menos-de-30-euros'), null);
    const gift = await source.getContentPage('es', 'regalos-de-futbol');
    assert.equal(gift?.kind, 'gift');
    assert.deepEqual(gift?.kind === 'gift' ? gift.rouletteIds : [], [PRODUCT_A]);
    const guide = await source.getContentPage('es', 'talla-de-botas');
    assert.equal(guide?.kind === 'guide' ? guide.sections[0]?.link?.label : '', 'Ver botas');
    assert.deepEqual((await source.listContentSlugs('es')).sort(), [
      'mejores-botas',
      'regalos-de-futbol',
      'talla-de-botas',
    ]);
    const index = await source.getContentIndex('es');
    assert.deepEqual(index.groups[0]?.links.map((l) => l.label), ['Talla']);
    assert.deepEqual(await source.listServicePaths('es'), [['como-elegimos']]);
    const finder = await source.getBootFinder('es');
    assert.equal(finder.products.length, 5, "los 5 del hub (la ficha real solo está en niños)");
    assert.deepEqual(finder.surfaceLinks.ag, { kind: 'path', path: ['botas-de-futbol', 'ninos'] });

    // Sitemap, buscador, redirecciones.
    const sitemap = await source.listSitemapEntries('es');
    assert.ok(sitemap.some((e) => e.href.kind === 'product' && e.href.slug === 'bota-real-de-prueba'));
    assert.ok(!sitemap.some((e) => e.href.kind === 'product' && e.href.slug === 'borrador'));
    const results = await source.search('es', 'tacos');
    assert.equal(results.synonym, 'botas');
    assert.ok(results.products.length > 0);
    const settings = await source.getSearchSettings('es');
    assert.deepEqual(settings.popular, ['botas multitacos']);
    assert.equal(settings.shortcuts[0]?.label, 'Regalos de fútbol');
    assert.deepEqual(await source.findRedirect('es', 'botas-de-futbol/nino'), {
      toPath: 'botas-de-futbol/ninos',
      statusCode: 301,
    });
    assert.equal(await source.findRedirect('es', 'no-existe'), null);

    // Cobertura de precios: con precios válidos, sí; sin ninguno comprobado en 7 días, no.
    assert.deepEqual(await source.getPriceCoverage('es'), {
      hasValidPrices: true,
      priceOnlySlugs: ['botas-por-menos-de-30-euros'],
    });
    await sql.unsafe(`update public.offers set checked_at = now() - interval '8 days' where checked_at is not null;
      select public.refresh_product_price_summary();`);
    assert.equal((await source.getPriceCoverage('es')).hasValidPrices, false);

    out('OK  fuente Supabase de la web (PostgREST y clave pública: menú, portada, listados, fichas, colecciones, precios, buscador)');
  } finally {
    pgrst.kill();
    proxy.close();
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
