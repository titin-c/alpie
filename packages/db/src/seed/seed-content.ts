/**
 * Carga inicial del contenido en una base nueva (ronda 13; usuario, 19-12-2026). Pasos para el equipo en
 * docs/guia-carga-inicial.md.
 *
 *   pnpm db:seed-content --comprobar   dice lo que crearía, sin escribir nada
 *   pnpm db:seed-content               lo escribe (se puede repetir: lo que ya existe no se toca)
 *
 * La dirección de la base, solo en la variable CATALOG_DATABASE_URL (nunca en el repositorio).
 */
import { exampleCatalogSource } from '../queries/example-catalog-source';
import { readExampleContent } from './content-plan';
import { connect, formatSeedReport, seedContent } from './content-write';

async function main(args: string[]): Promise<number> {
  const unknown = args.filter((a) => a !== '--comprobar');
  if (unknown.length) {
    console.error(`No entiendo: ${unknown.join(' ')}. Uso: pnpm db:seed-content [--comprobar]`);
    return 2;
  }
  const url = process.env.CATALOG_DATABASE_URL;
  if (!url) {
    console.error(
      'Falta la variable CATALOG_DATABASE_URL (dirección de la base de datos del catálogo, la de Supabase).',
    );
    return 2;
  }
  const sql = connect(url);
  try {
    const data = await readExampleContent(exampleCatalogSource, 'es');
    const report = await seedContent(sql, data, { dryRun: args.includes('--comprobar') });
    process.stdout.write(`${formatSeedReport(report)}\n`);
    return 0;
  } catch (error) {
    const message = (error as Error).message;
    console.error(
      /relation .* does not exist/.test(message)
        ? 'La base no tiene las tablas: aplica antes las migraciones (supabase db push).'
        : `No se ha podido hacer la carga: ${message}`,
    );
    return 1;
  } finally {
    await sql.end();
  }
}

main(process.argv.slice(2)).then((code) => {
  process.exitCode = code;
});
