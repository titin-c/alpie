// "Subir hoja" (ronda 11A): lo mismo que `pnpm load:products` (packages/importer), desde el panel.
// 1) Se comprueba la hoja sin guardar nada (--comprobar) y se guarda el archivo con su informe en
//    sheet_uploads. 2) La persona ve los errores fila a fila y confirma. 3) Se carga ese mismo archivo
//    (no otro subido después) y queda en el registro. Como en el comando: las filas de la hoja no
//    cuentan para el límite diario de 20, pero la pausa (a mano o con 10 alertas) sí las frena.
import 'server-only';
import { brand } from '@repo/brand/brand';
import { describeCatalog, type CatalogGuide } from '@repo/importer/sheet/catalog-guide';
import { loadSheet, type LoadReport } from '@repo/importer/sheet/load-sheet';
import { readTable } from '@repo/importer/sheet/read-table';
import { createPostgresWriter } from '@repo/importer/writer/postgres-writer';
import type postgres from 'postgres';
import { getPanelSql } from '../data/panel-sql';
import type { Actor } from '../data/types';

export type SheetUpload = {
  id: string;
  fileName: string;
  createdAt: string;
  createdBy: string;
  status: 'checked' | 'loading' | 'loaded' | 'failed';
  checkReport: LoadReport;
  loadReport: LoadReport | null;
  loadedAt: string | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function databaseUrl() {
  const url = process.env.CATALOG_DATABASE_URL;
  if (!url) throw new Error('Falta CATALOG_DATABASE_URL en el servidor del panel.');
  return url;
}

const parseOptions = () => ({
  amazonTag: process.env.AMAZON_ASSOCIATE_TAG?.trim() || null,
  brandName: brand.name,
});

async function runLoad(
  bytes: Uint8Array,
  fileName: string,
  dryRun: boolean,
  allowMassMissing = false,
) {
  const writer = createPostgresWriter(databaseUrl());
  try {
    return await loadSheet(writer, readTable(fileName, bytes), parseOptions(), {
      dryRun,
      allowMassMissing,
    });
  } finally {
    await writer.close();
  }
}

/** Valores válidos de la hoja (tipos, atributos, categorías y selecciones) según la base (18-qa M2). */
export async function getCatalogGuide(): Promise<CatalogGuide> {
  const writer = createPostgresWriter(databaseUrl());
  try {
    return await describeCatalog(writer);
  } finally {
    await writer.close();
  }
}

/** Un informe con solo el aviso que no deja cargar nada (hoja ilegible). */
const fatalReport = (message: string): LoadReport => ({
  fatal: [message],
  rows: [],
  missing: [],
  publication: null,
  published: 0,
  dryRun: true,
});

/** Paso 1: comprueba sin guardar nada del catálogo y guarda el archivo con su informe. */
export async function checkAndStoreSheet(
  memberId: string,
  fileName: string,
  bytes: Uint8Array,
  sql: postgres.Sql = getPanelSql(),
): Promise<string> {
  let report: LoadReport;
  try {
    report = await runLoad(bytes, fileName, true);
  } catch (error) {
    // readTable: Excel dañado o formato no admitido (el mensaje del importador ya es para el equipo).
    report = fatalReport((error as Error).message);
  }
  const [row] = await sql<{ id: string }[]>`
    insert into public.sheet_uploads (created_by, file_name, content, check_report)
    values (${memberId}, ${fileName}, ${Buffer.from(bytes)},
      ${sql.json(report as unknown as postgres.JSONValue)})
    returning id`;
  return row!.id;
}

export async function getSheetUpload(
  id: string,
  sql: postgres.Sql = getPanelSql(),
): Promise<SheetUpload | null> {
  if (!UUID.test(id)) return null;
  const [row] = await sql<Record<string, unknown>[]>`
    select u.id, u.file_name, u.created_at, u.status, u.check_report, u.load_report, u.loaded_at,
      m.name as created_by
    from public.sheet_uploads u join public.team_members m on m.id = u.created_by
    where u.id = ${id}`;
  if (!row) return null;
  return {
    id: row.id as string,
    fileName: row.file_name as string,
    createdAt: (row.created_at as Date).toISOString(),
    createdBy: row.created_by as string,
    status: row.status as SheetUpload['status'],
    checkReport: row.check_report as LoadReport,
    loadReport: (row.load_report as LoadReport | null) ?? null,
    loadedAt: row.loaded_at ? (row.loaded_at as Date).toISOString() : null,
  };
}

export type ConfirmResult = 'loaded' | 'not_found' | 'already_used' | 'failed';

/**
 * Paso 3: carga exactamente el archivo comprobado. Solo una vez: se marca "cargando" antes de empezar
 * (dos clics o dos personas a la vez no cargan dos veces). Queda en el registro, sin deshacer
 * automático (PENDIENTES §21): lo cargado se corrige con otra hoja o en la cola.
 */
export async function confirmSheetLoad(
  id: string,
  actor: Actor,
  allowMassMissing: boolean,
  sql: postgres.Sql = getPanelSql(),
): Promise<ConfirmResult> {
  if (!UUID.test(id) || !actor.memberId) return 'not_found';
  const [claimed] = await sql<{ file_name: string; content: Buffer }[]>`
    update public.sheet_uploads set status = 'loading', loaded_by = ${actor.memberId}
    where id = ${id} and status = 'checked'
    returning file_name, content`;
  if (!claimed) return (await getSheetUpload(id, sql)) ? 'already_used' : 'not_found';
  try {
    const report = await runLoad(
      new Uint8Array(claimed.content),
      claimed.file_name,
      false,
      allowMassMissing,
    );
    await sql.begin(async (tx) => {
      await tx`
        update public.sheet_uploads
        set status = 'loaded', loaded_at = now(),
          load_report = ${tx.json(report as unknown as postgres.JSONValue)}
        where id = ${id}`;
      await tx`
        insert into public.change_log (actor_kind, actor_member_id, actor_name, action, subject, batch_id)
        values ('person', ${actor.memberId!}, ${actor.name}, 'load_sheet', ${claimed.file_name}, ${id})`;
    });
    return 'loaded';
  } catch (error) {
    console.error('Subir hoja: la carga ha fallado', error);
    await sql`
      update public.sheet_uploads
      set status = 'failed', load_report = ${sql.json(fatalReport((error as Error).message) as unknown as postgres.JSONValue)}
      where id = ${id}`;
    return 'failed';
  }
}
