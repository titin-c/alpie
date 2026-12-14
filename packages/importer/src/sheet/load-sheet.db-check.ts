/**
 * Prueba de la carga de productos contra Postgres con las migraciones y el seed (la lanza
 * scripts/check-db.mjs sobre su base de usar y tirar, con CATALOG_DATABASE_URL). Cubre: Amazon sin
 * el alta (borrador), idempotencia (dos cargas iguales no duplican), ofertas que desaparecen, casos
 * dudosos a la cola de revisión, otra tienda con precio, comprobación sin guardar y límite diario.
 */
import assert from 'node:assert/strict';
import { loadSheet } from './load-sheet';
import { connect, createPostgresWriter } from '../writer/postgres-writer';

const out = (text: string) => process.stdout.write(`${text}\n`);
const url = process.env.CATALOG_DATABASE_URL;
if (!url) throw new Error('Falta CATALOG_DATABASE_URL');
const sql = connect(url);
const writer = createPostgresWriter(url);
const options = { amazonTag: 'prueba-21', brandName: 'Marca', now: new Date() };

const HEADER = [
  'tienda',
  'asin_o_referencia',
  'nombre',
  'marca',
  'modelo',
  'tipo',
  'categorias',
  'imagen_url',
  'enlace',
  'ean',
  'precio',
  'precio_comprobado',
  'fuente_datos',
  'atr_surface',
];
const amazon = (asin: string, name: string, extra: Partial<Record<string, string>> = {}) => {
  const row: Record<string, string> = {
    tienda: 'Amazon',
    asin_o_referencia: asin,
    nombre: name,
    marca: 'Marca Prueba',
    modelo: 'Modelo 1',
    tipo: 'botas',
    categorias: 'botas-de-futbol/ninos; botas-de-futbol',
    imagen_url: `https://m.media-amazon.com/images/I/${asin}.jpg`,
    fuente_datos: 'https://www.amazon.es/dp/' + asin,
    atr_surface: 'Césped artificial (AG)',
    ...extra,
  };
  return HEADER.map((h) => row[h] ?? '');
};
const count = async (query: string) => Number((await sql.unsafe(query))[0]!.n);

async function main() {
  // 1) Amazon sin el alta: fichas en borrador, con oferta, variante, categorías, atributo y página.
  const sheet = [
    HEADER,
    amazon('B0PRUEBA01', 'Bota prueba uno'),
    amazon('B0PRUEBA02', 'Bota prueba dos'),
  ];
  let report = await loadSheet(writer, sheet, options);
  assert.deepEqual(
    report.rows.map((r) => [r.action, r.status, r.errors]),
    [
      ['created', 'draft', []],
      ['created', 'draft', []],
    ],
  );
  assert.match(report.rows[0]!.warnings.join(' '), /sin el alta/);
  assert.equal(
    await count(
      `select count(*) n from offers o join stores s on s.id = o.store_id where s.network = 'amazon' and not o.is_example and o.image_url like 'https://m.media-amazon.com/%' and o.affiliate_url like '%tag=prueba-21'`,
    ),
    2,
  );
  assert.equal(await count(`select count(*) n from variants where asin like 'B0PRUEBA0_'`), 2);
  assert.equal(
    await count(`select count(*) n from page_translations where path = 'producto/bota-prueba-uno'`),
    1,
  );
  assert.equal(
    await count(
      `select count(*) n from product_attribute_values v join products p on p.id = v.product_id where p.name like 'Bota prueba%' and v.value = 'ag'`,
    ),
    2,
  );

  // 2) Idempotente: la misma hoja otra vez no duplica nada.
  report = await loadSheet(writer, sheet, options);
  assert.deepEqual(
    report.rows.map((r) => r.action),
    ['updated', 'updated'],
  );
  assert.equal(await count(`select count(*) n from products where name like 'Bota prueba%'`), 2);
  assert.equal(await count(`select count(*) n from offers where store_ref like 'B0PRUEBA0_'`), 2);

  // 3) Comprobar sin guardar: no escribe nada.
  report = await loadSheet(writer, [HEADER, amazon('B0PRUEBA03', 'Bota prueba tres')], options, {
    dryRun: true,
  });
  assert.equal(report.rows[0]!.action, 'created');
  assert.equal(await count(`select count(*) n from products where name = 'Bota prueba tres'`), 0);

  // 4) Con el alta: ficha básica (Amazon nunca trae precio). Y la que desaparece de la hoja, no disponible.
  await sql`update settings set value = 'true' where key = 'amazon.associates_enrolled'`;
  report = await loadSheet(writer, [HEADER, amazon('B0PRUEBA01', 'Bota prueba uno')], options);
  assert.equal(report.rows[0]!.status, 'basic');
  assert.deepEqual(report.missing, [{ storeName: 'Amazon', missing: 1, marked: true }]);
  assert.equal(
    await count(
      `select count(*) n from offers where store_ref = 'B0PRUEBA02' and availability = 'out_of_stock'`,
    ),
    1,
  );

  // 5) Datos contradictorios (otra marca para el mismo ASIN) → cola de revisión, sin cambiar la ficha.
  report = await loadSheet(
    writer,
    [HEADER, amazon('B0PRUEBA01', 'Bota prueba uno', { marca: 'Otra Marca' })],
    options,
  );
  assert.match(report.rows[0]!.review.join(' '), /contradictorios/);
  assert.equal(
    await count(
      `select count(*) n from review_queue where reason = 'conflicting_data' and status = 'open'`,
    ),
    1,
  );
  // Repetirla no duplica el aviso.
  await loadSheet(
    writer,
    [HEADER, amazon('B0PRUEBA01', 'Bota prueba uno', { marca: 'Otra Marca' })],
    options,
  );
  assert.equal(
    await count(`select count(*) n from review_queue where reason = 'conflicting_data'`),
    1,
  );

  // 6) Otra tienda dada de alta, con EAN, foto de Amazon no (se avisa), precio y fecha: completa salvo
  //    la foto → ficha básica; con el límite diario a 0, se queda en borrador.
  await sql`insert into stores (name, network, is_example) values ('Tienda Prueba', 'awin', false)`;
  const now = new Date(Date.now() - 3_600_000);
  const madrid = now.toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }).slice(0, 16);
  const other = (ref: string, name: string, ean: string) => {
    const row: Record<string, string> = {
      tienda: 'Tienda Prueba',
      asin_o_referencia: ref,
      nombre: name,
      marca: 'Marca Prueba',
      modelo: 'Modelo 2',
      tipo: 'bota',
      categorias: 'botas-de-futbol',
      enlace: 'https://tienda.example/' + ref,
      ean,
      precio: '24,99',
      precio_comprobado: madrid,
    };
    return HEADER.map((h) => row[h] ?? '');
  };
  report = await loadSheet(writer, [HEADER, other('T-1', 'Bota tienda', '8412345678901')], options);
  assert.deepEqual([report.rows[0]!.status, report.rows[0]!.errors], ['basic', []]);
  assert.equal(
    await count(
      `select count(*) n from product_price_summary s join products p on p.id = s.product_id where p.name = 'Bota tienda' and s.from_price_cents = 2499`,
    ),
    1,
  );
  // La hoja no cuenta para el límite diario (usuario, 14-12-2026, opción A): con el límite a 0 se publica
  // igual, y su registro no suma `autoPublished` (lo que leería el límite del importador de feeds).
  await sql`update settings set value = '0' where key = 'publication.daily_limit'`;
  report = await loadSheet(
    writer,
    [
      HEADER,
      other('T-1', 'Bota tienda', '8412345678901'),
      other('T-2', 'Bota tienda dos', '8412345678902'),
    ],
    options,
  );
  assert.deepEqual([report.rows[1]!.status, report.rows[1]!.warnings], ['basic', []]);
  assert.equal(report.published, 1);
  assert.equal(await count(`select count(*) n from import_runs where stats ? 'autoPublished'`), 0);

  // Las pausas sí se respetan: con tantas alertas abiertas como el umbral (aquí 1), la ficha nueva
  // queda en borrador.
  await sql`update settings set value = '1' where key = 'publication.alert_pause_threshold'`;
  await sql`
    insert into review_queue (kind, entity, reason, created_by_kind)
    values ('import_alert', 'offer', 'pause_test', 'importer')`;
  report = await loadSheet(
    writer,
    [
      HEADER,
      other('T-1', 'Bota tienda', '8412345678901'),
      other('T-2', 'Bota tienda dos', '8412345678902'),
      other('T-4', 'Bota tienda cuatro', '8412345678904'),
    ],
    options,
  );
  assert.equal(report.rows[2]!.status, 'draft');
  assert.match(report.rows[2]!.warnings.join(' '), /pausa por alertas/);
  await sql`delete from review_queue where reason = 'pause_test'`;
  await sql`update settings set value = '10' where key = 'publication.alert_pause_threshold'`;

  // Otra referencia con el mismo EAN: misma ficha, sin cambiarle el nombre.
  report = await loadSheet(
    writer,
    [
      HEADER,
      other('T-1', 'Bota tienda', '8412345678901'),
      other('T-2', 'Bota tienda dos', '8412345678902'),
      other('T-4', 'Bota tienda cuatro', '8412345678904'),
      other('T-3', 'Nombre distinto', '8412345678901'),
    ],
    options,
  );
  assert.match(
    report.rows[3]!.warnings.join(' '),
    /ya existía la ficha "Bota tienda" \(mismo EAN\)/,
  );
  assert.equal(await count(`select count(*) n from products where name = 'Nombre distinto'`), 0);

  // 7) El bloqueo de Amazon de la base sigue mandando: sin el alta, la fila se rechaza y el resto sigue.
  await sql`update settings set value = 'false' where key = 'amazon.associates_enrolled'`;
  await sql`update settings set value = '20' where key = 'publication.daily_limit'`;
  report = await loadSheet(writer, [HEADER, amazon('B0PRUEBA01', 'Bota prueba uno')], options);
  assert.match(report.rows[0]!.errors.join(' '), /base de datos no la acepta: Oferta de Amazon/);

  out(
    'OK  carga de productos por hoja (Amazon, idempotencia, desaparecidas, revisión, sin límite diario, pausa)',
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await writer.close();
    await sql.end();
  });
