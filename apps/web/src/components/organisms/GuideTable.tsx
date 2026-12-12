import type { GuideTable as GuideTableData } from '@repo/db/catalog-types';
import { ExampleTag } from '../atoms/ExampleTag';
import { DataTable } from './DataTable';

/**
 * Tabla de una guía (boceto 6): la tabla de datos con caption visible. Sin filas (sin fuente
 * aprobada), se pinta solo la nota: nunca una tabla inventada.
 */
export function GuideTable({ table }: { table: GuideTableData }) {
  if (table.rows.length === 0) {
    return (
      <p className="max-w-measure">
        {table.isExample && <ExampleTag />}
        {table.note}
      </p>
    );
  }
  return (
    <>
      <DataTable
        id={table.id}
        caption={
          <>
            {table.caption}
            {table.isExample && (
              <>
                {' '}
                <ExampleTag />
              </>
            )}
          </>
        }
        columns={table.columns}
        rows={table.rows.map((row) => ({ key: row.header, header: row.header, cells: row.cells }))}
      />
      {table.note && <p className="mt-2 max-w-measure text-xs text-text-meta">{table.note}</p>}
    </>
  );
}
