/**
 * Carga inicial del contenido (`pnpm db:seed-content`) contra una base NUEVA (solo migraciones, sin
 * seed.sql), como la de Supabase el primer día. La lanza scripts/check-db.mjs con CATALOG_DATABASE_URL y
 * POSTGREST_BIN. Comprueba:
 * 1. Base vacía: la fuente de la web falla ("Falta la portada publicada"), así que la compilación de
 *    producción no sale con datos de ejemplo (18-qa A1).
 * 2. `--comprobar` no escribe nada.
 * 3. La carga deja la web montable con la clave pública (portada, menú, índice, asistente, guías, hubs y
 *    servicio, iguales que los datos de ejemplo), todo con la marca "Ejemplo".
 * 4. Repetirla no crea nada ni pisa lo editado.
 * 5. La hoja de productos encuentra los tipos, atributos y categorías.
 */
import assert from 'node:assert/strict';
import { loadSheet } from '../../../importer/src/sheet/load-sheet';
import { createPostgresWriter } from '../../../importer/src/writer/postgres-writer';
import { exampleCatalogSource as example } from '../queries/example-catalog-source';
import { createSupabaseCatalogSource } from '../queries/supabase-catalog-source';
import { connect as connectCheck, startPostgrest } from '../queries/supabase/postgrest-harness';
import { readExampleContent } from './content-plan';
import { connect, seedContent } from './content-write';

const out = (text: string) => process.stdout.write(`${text}\n`);
const url = process.env.CATALOG_DATABASE_URL;
const bin = process.env.POSTGREST_BIN;
if (!url || !bin) throw new Error('Faltan CATALOG_DATABASE_URL o POSTGREST_BIN');

async function main() {
  const check = connectCheck(url!);
  const sql = connect(url!);
  const { client, stop } = await startPostgrest(url!, bin!, { pgrst: 3293, proxy: 3294 });
  const count = async (table: string) =>
    Number((await check.unsafe(`select count(*) as n from public.${table}`))[0]!.n);
  try {
    const source = createSupabaseCatalogSource(() => client, 0);

    // 1) Base real vacía: la web no puede montar la portada (la compilación falla con un mensaje claro).
    await assert.rejects(source.getHomePage('es'), /Falta la portada publicada/);

    // 2) Comprobación: cuenta lo que haría y no escribe.
    const data = await readExampleContent(example, 'es');
    const dry = await seedContent(sql, data, { dryRun: true });
    assert.ok(dry.created['páginas']! > 50, 'la comprobación cuenta las páginas');
    assert.equal(await count('pages'), 0, '--comprobar no escribe');
    assert.equal(await count('product_types'), 0, '--comprobar no escribe');

    // 3) Carga.
    const first = await seedContent(sql, data, { dryRun: false });
    assert.equal(first.created['páginas'], dry.created['páginas']);
    assert.equal(await count('pages'), first.created['páginas']);
    assert.equal(
      Number((await check`select count(*) as n from public.pages where not is_example`)[0]!.n),
      0,
      'todas las páginas con la marca "Ejemplo"',
    );
    source.clear();

    const home = await source.getHomePage('es');
    const exampleHome = await example.getHomePage('es');
    assert.equal(home.h1, exampleHome.h1);
    assert.equal(home.commercialTitle, exampleHome.commercialTitle);
    assert.equal(home.heroPhoto, exampleHome.heroPhoto);
    assert.deepEqual(home.howWeChoose.href, exampleHome.howWeChoose.href);
    assert.equal(home.howWeChoose.textIsExample, true, 'Ejemplo hasta que lo publique una persona');
    assert.deepEqual(
      home.entryLinks.map((l) => l.title),
      exampleHome.entryLinks.map((l) => l.title),
    );
    assert.deepEqual(home.faq, exampleHome.faq);
    assert.equal(home.selection.length, 0, 'sin productos de ejemplo');
    assert.equal(home.season, null, 'el regalo de temporada no se publica sin 3 productos');

    const nav = await source.getNavigation('es');
    const exampleNav = await example.getNavigation('es');
    const boots = nav.menu.find((m) => m.label === 'Botas');
    const exampleBoots = exampleNav.menu.find((m) => m.label === 'Botas')!;
    assert.equal(boots?.panel?.title, exampleBoots.panel!.title);
    assert.deepEqual(boots?.panel?.all, exampleBoots.panel!.all);
    assert.deepEqual(
      boots?.panel?.groups.find((g) => g.label === 'Para quién')?.links,
      exampleBoots.panel!.groups.find((g) => g.label === 'Para quién')!.links,
    );
    assert.ok(nav.menu.some((m) => m.label === 'Guías'));
    assert.ok(!nav.menu.some((m) => m.label === 'Regalos'), 'sin regalos publicados, no sale');
    assert.ok(nav.footerColumns.some((c) => c.title === 'Guías'));

    for (const path of await example.listPrebuiltCatalogPaths('es')) {
      const want = (await example.getCatalogPage('es', path))!;
      const got = await source.getCatalogPage('es', path);
      assert.ok(got, `/${path.join('/')}/ existe`);
      assert.equal(got.h1, want.h1, `/${path.join('/')}/ H1`);
      assert.deepEqual(
        got.breadcrumbs.map((c) => c.label),
        want.breadcrumbs.map((c) => c.label),
        `/${path.join('/')}/ migas`,
      );
      assert.equal(got.productCount, 0);
      assert.equal(got.seo.noindex, true);
    }

    for (const slug of await example.listContentSlugs('es')) {
      const want = (await example.getContentPage('es', slug))!;
      const got = await source.getContentPage('es', slug);
      if (want.kind !== 'guide') {
        assert.equal(got, null, `/guias/${slug}/ (lista o regalo) no se publica sin productos`);
        continue;
      }
      assert.ok(got && got.kind === 'guide', `/guias/${slug}/ existe`);
      assert.equal(got.h1, want.h1);
      assert.deepEqual(got.breadcrumbs, want.breadcrumbs);
      assert.deepEqual(
        got.sections.map((s) => [s.id, s.title, s.paragraphs]),
        want.sections.map((s) => [s.id, s.title, s.paragraphs]),
      );
      assert.deepEqual(got.table?.rows ?? null, want.table?.rows ?? null);
      assert.deepEqual(got.faq, want.faq);
      assert.equal(got.shortAnswer, want.shortAnswer);
    }

    for (const path of await example.listServicePaths('es')) {
      const want = (await example.getServicePage('es', path))!;
      const got = await source.getServicePage('es', path);
      assert.equal(got?.h1, want.h1, `/${path.join('/')}/`);
    }

    const index = await source.getContentIndex('es');
    assert.equal(index.h1, (await example.getContentIndex('es')).h1);
    assert.ok(index.groups.find((g) => g.title === 'Botas')!.links.length >= 5);

    const finder = await source.getBootFinder('es');
    const exampleFinder = await example.getBootFinder('es');
    assert.equal(finder.h1, exampleFinder.h1);
    assert.deepEqual(finder.surfaceLinks, exampleFinder.surfaceLinks);
    assert.deepEqual(finder.breadcrumbs, exampleFinder.breadcrumbs);

    assert.equal((await source.search('es', 'tacos')).synonym, 'botas');
    assert.ok((await source.listSitemapEntries('es')).every((e) => e.noindex));

    // 4) Repetir no crea nada y no pisa lo editado.
    await check`update public.content_revisions r set seo = r.seo || '{"h1": "Editado"}'
      from public.page_translations t where t.id = r.page_translation_id and t.path = 'guias/tacos-fg-ag-mg-tf'`;
    const second = await seedContent(sql, data, { dryRun: false });
    assert.ok(
      Object.values(second.created).every((n) => n === 0),
      'la segunda vez no crea nada',
    );
    source.clear();
    assert.equal((await source.getContentPage('es', 'tacos-fg-ag-mg-tf'))?.h1, 'Editado');

    // 5) La hoja de productos encuentra tipo, categorías y atributo (comprobación, sin guardar).
    const writer = createPostgresWriter(url!);
    try {
      const report = await loadSheet(
        writer,
        [
          [
            'tienda',
            'asin_o_referencia',
            'nombre',
            'tipo',
            'categorias',
            'imagen_url',
            'fuente_datos',
            'atr_surface',
          ],
          [
            'Amazon',
            'B0SEEDTEST',
            'Bota de prueba',
            'bota',
            'botas-de-futbol/ninos; botas-de-futbol',
            'https://m.media-amazon.com/images/I/prueba.jpg',
            'https://www.amazon.es/dp/B0SEEDTEST',
            'Césped artificial (AG)',
          ],
        ],
        { amazonTag: 'prueba-21', brandName: 'Marca', now: new Date() },
        { dryRun: true },
      );
      assert.deepEqual(report.rows[0]?.errors, [], 'la fila de la hoja no da errores');
    } finally {
      await writer.close();
    }

    out(
      'OK  carga inicial del contenido (base vacía falla; --comprobar no escribe; portada, menú, guías, hubs y asistente como los de ejemplo, con "Ejemplo"; repetir no crea ni pisa; la hoja encuentra tipos y categorías)',
    );
  } finally {
    stop();
    await sql.end();
    await check.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
