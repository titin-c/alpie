import { useTranslations } from 'next-intl';

/**
 * Esqueleto de carga (08-ui §7.3 Esqueleto; ARCHITECTURE.md §3.1 `Skeleton`). Variante fila (boceto .esq-fila):
 * hueco de imagen y dos líneas grises sobre #F2F2F2, sin animación. El contenedor lleva aria-busy y
 * un texto solo para lectores de pantalla.
 */
export function Skeleton({ kind, rows }: { kind: 'row'; rows: number }) {
  const t = useTranslations('Common');
  return (
    <div
      aria-busy="true"
      data-skeleton={kind}
      className="m-0 p-0 lg:grid lg:grid-cols-2 lg:gap-x-8"
    >
      <p className="sr-only lg:col-span-2">{t('loading')}</p>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="flex items-start gap-4 border-b border-divider py-4 lg:py-6"
        >
          <div className="size-row-image shrink-0 bg-surface-subtle lg:size-row-image-lg" />
          <div className="flex-1">
            <div className="mb-2 h-4 bg-surface-subtle" />
            <div className="h-4 w-3/5 bg-surface-subtle" />
          </div>
        </div>
      ))}
    </div>
  );
}
