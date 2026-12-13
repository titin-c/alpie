import type { ReactNode } from 'react';
import { cx } from '../../cx';

const cell = 'border-b border-divider px-3 py-2 text-left align-top';

export type DataTableRow = { key: string; header: ReactNode; cells: ReactNode[] };

type DataTableProps = {
  id: string;
  caption: ReactNode;
  /** Caption solo para lectores de pantalla (cuando el título de la sección ya lo dice). */
  captionHidden?: boolean;
  columns: string[];
  rows: DataTableRow[];
  className?: string;
};

/**
 * Tabla de datos (boceto .tabla-scroll): región con nombre y foco que se desplaza en horizontal en el
 * móvil (WCAG 1.4.10), caption, cabeceras con `scope`. Líneas de 1 px; la de la cabecera, negra.
 * Copia de la de la web para el panel (filas de 40 px, 06 §7.5 "Panel interno"); la web pasa a esta
 * cuando se pueda tocar (PENDIENTES §16).
 */
export function DataTable({
  id,
  caption,
  captionHidden,
  columns,
  rows,
  className,
}: DataTableProps) {
  const captionId = `${id}-caption`;
  return (
    <div
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
      className={cx('relative overflow-x-auto focus-visible:focus-control', className)}
    >
      <table className="w-full border-collapse text-sm">
        <caption
          id={captionId}
          className={cx('pb-2 text-left text-sm font-semibold', captionHidden && 'sr-only')}
        >
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className={cx(
                  cell,
                  'border-text text-2xs font-semibold whitespace-nowrap uppercase tracking-overline',
                )}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row" className={cx(cell, 'font-semibold')}>
                {row.header}
              </th>
              {row.cells.map((value, i) => (
                <td key={`${row.key}-${i}`} className={cell}>
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
