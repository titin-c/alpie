/**
 * Comando de carga de productos (guía para el equipo: docs/guia-cargar-productos.md).
 *
 *   pnpm load:products <hoja.xlsx|hoja.csv>         carga la hoja
 *   pnpm load:products <hoja> --comprobar           lo comprueba todo y no guarda nada
 *   pnpm load:products <hoja> --marcar-desaparecidas  permite marcar como no disponibles más de la
 *                                                     mitad de las ofertas de una tienda de una vez
 *   pnpm load:products --tipos                      tipos, atributos y valores, categorías y selecciones
 *   pnpm load:products --plantilla <carpeta>        escribe la plantilla (.xlsx y .csv)
 *
 * Variables de entorno: CATALOG_DATABASE_URL (Postgres del catálogo; nunca en el repositorio) y
 * AMAZON_ASSOCIATE_TAG (etiqueta de afiliado de Amazon; no es secreta, pero no existe hasta el alta).
 * Salida: 0 sin errores; 1 si alguna fila tiene errores (las demás se cargan); 2 si no se pudo cargar.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { brand } from '@repo/brand/brand';
import { loadSheet, type LoadReport } from '../sheet/load-sheet';
import { readTable } from '../sheet/read-table';
import { templateRows } from '../sheet/template';
import { writeCsv, writeXlsx } from '../sheet/write-xlsx';
import { createPostgresWriter } from '../writer/postgres-writer';

/** Salida del comando (la consola solo admite warn y error en el proyecto). */
const out = (text: string) => process.stdout.write(`${text}\n`);

const STATUS: Record<string, string> = {
  draft: 'borrador',
  basic: 'ficha básica',
  published: 'publicada',
  retired: 'retirada',
};

export function formatReport(report: LoadReport): string {
  const lines: string[] = [];
  if (report.fatal.length) {
    lines.push('No se ha cargado nada:', ...report.fatal.map((f) => `  - ${f}`));
    return lines.join('\n');
  }
  if (report.dryRun) lines.push('COMPROBACIÓN: no se ha guardado nada.', '');
  for (const r of report.rows) {
    const who = `Fila ${r.line} (${r.storeName || '¿tienda?'} ${r.ref || '¿referencia?'})`;
    if (r.errors.length) {
      lines.push(`${who}: NO CARGADA`, ...r.errors.map((e) => `    error: ${e}`));
    } else {
      const action =
        r.action === 'created' ? 'creada' : r.action === 'updated' ? 'actualizada' : 'sin cambios';
      const status = r.status ? `, ${STATUS[r.status]}` : '';
      const slug = r.slug ? ` → /producto/${r.slug}/` : '';
      lines.push(`${who}: ${action}${status}${slug}`);
    }
    lines.push(...r.review.map((x) => `    a revisión: ${x}`));
    lines.push(...r.warnings.map((w) => `    aviso: ${w}`));
  }
  for (const m of report.missing) {
    lines.push(
      m.marked
        ? `${m.storeName}: ${m.missing} oferta(s) ya no están en la hoja → marcadas como no disponibles.`
        : `${m.storeName}: ${m.missing} oferta(s) ya no están en la hoja, más de la mitad: NO se han marcado. Si es correcto, repite con --marcar-desaparecidas.`,
    );
  }
  const count = (f: (r: LoadReport['rows'][number]) => boolean) => report.rows.filter(f).length;
  const state = report.publication;
  lines.push(
    '',
    `Resumen: ${count((r) => r.action === 'created')} creadas, ${count((r) => r.action === 'updated')} actualizadas, ` +
      `${count((r) => r.errors.length > 0)} con errores, ${count((r) => r.review.length > 0)} a revisión, ` +
      `${report.autoPublished} publicadas solas hoy en esta carga.`,
  );
  if (state && state.status !== 'running')
    lines.push(
      state.status === 'limit_reached'
        ? 'Publicación automática: límite diario alcanzado (Ajustes del panel).'
        : state.status === 'paused_by_alerts'
          ? `Publicación automática en pausa: ${state.openAlerts} alertas abiertas (umbral ${state.threshold}).`
          : 'Publicación automática en pausa (puesta a mano en el panel).',
    );
  lines.push('Las fichas nuevas quedan sin indexar hasta aprobar su texto propio en el panel.');
  return lines.join('\n');
}

async function main(args: string[]): Promise<number> {
  const flag = (name: string) => args.includes(name);
  if (flag('--plantilla')) {
    const dir = args[args.indexOf('--plantilla') + 1];
    if (!dir) {
      console.error('Indica la carpeta: --plantilla docs/plantillas');
      return 2;
    }
    const rows = templateRows();
    writeFileSync(join(dir, 'productos-plantilla.xlsx'), writeXlsx(rows));
    writeFileSync(join(dir, 'productos-plantilla.csv'), writeCsv(rows));
    out(`Plantilla escrita en ${dir} (productos-plantilla.xlsx y .csv).`);
    return 0;
  }

  const url = process.env.CATALOG_DATABASE_URL;
  if (!url) {
    console.error(
      'Falta la variable CATALOG_DATABASE_URL (dirección de la base de datos del catálogo).',
    );
    return 2;
  }
  const writer = createPostgresWriter(url);
  try {
    if (flag('--tipos')) {
      out(await describeCatalog(writer));
      return 0;
    }
    const file = args.find((a) => !a.startsWith('--'));
    if (!file) {
      console.error('Indica la hoja: pnpm load:products productos.xlsx (o .csv).');
      return 2;
    }
    const table = readTable(basename(file), readFileSync(file));
    const report = await loadSheet(
      writer,
      table,
      { amazonTag: process.env.AMAZON_ASSOCIATE_TAG?.trim() || null, brandName: brand.name },
      { dryRun: flag('--comprobar'), allowMassMissing: flag('--marcar-desaparecidas') },
    );
    out(formatReport(report));
    if (report.fatal.length) return 2;
    return report.rows.some((r) => r.errors.length) ? 1 : 0;
  } catch (error) {
    console.error(`No se ha podido cargar la hoja: ${(error as Error).message}`);
    return 2;
  } finally {
    await writer.close();
  }
}

async function describeCatalog(writer: ReturnType<typeof createPostgresWriter>): Promise<string> {
  const [types, categories, collections] = await Promise.all([
    writer.listTypes(),
    writer.listCategories(),
    writer.listCollections(),
  ]);
  const lines = ['TIPOS (columna "tipo": la clave o el nombre) Y SUS ATRIBUTOS (columnas atr_…)'];
  for (const type of types) {
    lines.push(`- ${type.key}${type.names.length ? ` (${type.names.join(', ')})` : ''}`);
    for (const a of await writer.listAttributes(type.id)) {
      const values = a.options.length
        ? a.options.map((o) => `${o.value} = ${o.label}`).join('; ')
        : a.valueKind === 'boolean'
          ? 'sí / no'
          : a.valueKind === 'number'
            ? 'número'
            : 'texto';
      lines.push(`    atr_${a.key}: ${values}${a.requiresSource ? ' (exige fuente_datos)' : ''}`);
    }
  }
  lines.push('', 'CATEGORÍAS (columna "categorias")', ...categories.map((c) => `- ${c.path}`));
  lines.push(
    '',
    'SELECCIONES HECHAS A MANO (columna "colecciones")',
    ...collections.filter((c) => c.kind === 'curated').map((c) => `- ${c.path}`),
  );
  return lines.join('\n');
}

main(process.argv.slice(2)).then((code) => {
  process.exitCode = code;
});
