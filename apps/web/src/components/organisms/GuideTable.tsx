import type { GuideTable as GuideTableData } from '@repo/db/catalog-types';
import { cx } from '@repo/ui/cx';
import { ExampleTag } from '../atoms/ExampleTag';

const cell = 'border-b border-divider px-3 py-3 text-left align-top';

/**
 * Tabla de una guía (boceto 6, .tabla-scroll): región con nombre y foco que se desplaza en
 * horizontal en el móvil (WCAG 1.4.10), caption visible, cabeceras de columna y de fila con
 * `scope`. Sin filas (sin fuente aprobada), se pinta solo la nota: nunca una tabla inventada.
 */
export function GuideTable({ table }: { table: GuideTableData }) {
  const captionId = `${table.id}-caption`;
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
      <div
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
        className="max-w-measure overflow-x-auto focus-visible:focus-control"
      >
        <table className="w-full border-collapse text-sm">
          <caption id={captionId} className="pb-2 text-left text-sm font-semibold">
            {table.caption}
            {table.isExample && (
              <>
                {' '}
                <ExampleTag />
              </>
            )}
          </caption>
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className={cx(
                    cell,
                    'border-text text-2xs font-semibold uppercase tracking-overline',
                  )}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.header}>
                <th scope="row" className={cx(cell, 'font-semibold')}>
                  {row.header}
                </th>
                {row.cells.map((value, i) => (
                  <td key={`${row.header}-${i}`} className={cell}>
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note && <p className="mt-2 max-w-measure text-xs text-text-meta">{table.note}</p>}
    </>
  );
}
