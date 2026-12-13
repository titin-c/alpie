import type { ReactNode } from 'react';

/** Lista de campo y valor (dl) en dos columnas en escritorio. */
export function FieldList({
  items,
}: {
  items: { key: string; label: ReactNode; value: ReactNode }[];
}) {
  return (
    <dl className="m-0 grid grid-cols-1 border-t border-divider md:grid-cols-4">
      {items.map((item) => (
        <div key={item.key} className="contents">
          <dt className="md:col-span-1 pt-2 text-sm font-semibold md:border-b md:border-divider md:pb-2">
            {item.label}
          </dt>
          <dd className="m-0 md:col-span-3 border-b border-divider pb-2 text-sm whitespace-pre-line md:pt-2">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
