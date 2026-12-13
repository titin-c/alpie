import { getTranslations } from 'next-intl/server';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import { CaretLeft } from '@phosphor-icons/react/dist/ssr/CaretLeft';
import { Icon } from '@repo/ui/icon';
import type { Crumb } from '@repo/db/catalog-types';
import { Link } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';

type BreadcrumbsProps = {
  items: Crumb[];
  /** La última miga es la página actual (aria-current) o su padre (ficha: la ficha no se repite). */
  lastIsCurrent: boolean;
  /**
   * Página actual sin dirección propia que enlazar (comparador: su URL cambia al quitar productos):
   * se añade al final como texto con aria-current y `lastIsCurrent` debe ser false.
   */
  currentLabel?: string;
};

/**
 * Migas (06 §7.3): nav + ol; 12 px, mayúsculas, +0,04 em, 400; "/" decorativo; la actual con
 * aria-current. Una línea siempre: en móvil se ve solo "‹ nivel anterior", pero el lector de pantalla
 * oye el camino completo (usuario, 07-12-2026, pregunta 4 de 12-testing); con el teclado, cada miga
 * oculta aparece mientras tiene el foco (14-accessibility B2). Único elemento para volver.
 * Los datos salen de lib/seo/breadcrumbs.ts, la misma función que el BreadcrumbList.
 */
export async function Breadcrumbs({ items, lastIsCurrent, currentLabel }: BreadcrumbsProps) {
  const t = await getTranslations('Breadcrumbs');
  const previousIndex = lastIsCurrent ? items.length - 2 : items.length - 1;
  return (
    <nav
      aria-label={t('label')}
      className="text-2xs font-normal uppercase tracking-meta text-text-meta"
    >
      <ol className="m-0 flex list-none flex-nowrap items-center gap-x-1 overflow-hidden p-0 focus-within:flex-wrap">
        {items.map((item, index) => {
          const isCurrent = lastIsCurrent && index === items.length - 1;
          const isPrevious = index === previousIndex;
          return (
            <li
              key={`${index}-${item.label}`}
              className={
                isPrevious
                  ? 'flex items-center gap-x-1'
                  : // 2.4.7 (14-accessibility B2, usuario 13-12-2026, 1 A): la miga oculta del móvil
                    // se ve mientras tiene el foco del teclado, como "Saltar al contenido".
                    'sr-only items-center gap-x-1 focus-within:not-sr-only focus-within:flex lg:not-sr-only lg:flex'
              }
            >
              {index > 0 && (
                <span aria-hidden="true" className="hidden lg:inline">
                  /
                </span>
              )}
              {isPrevious && (
                <span aria-hidden="true" className="inline-flex lg:hidden">
                  <Icon icon={CaretLeft} size="sm" />
                </span>
              )}
              <Link
                href={toLinkHref(item.href)}
                data-track-id={trackId('breadcrumb', hrefTrackKey(item.href))}
                aria-current={isCurrent ? 'page' : undefined}
                className="inline-flex min-h-tag items-center whitespace-nowrap text-current link-underline"
              >
                {item.label}
              </Link>
            </li>
          );
        })}
        {currentLabel && (
          <li className="sr-only items-center gap-x-1 lg:not-sr-only lg:flex">
            <span aria-hidden="true">/</span>
            <span
              aria-current="page"
              className="inline-flex min-h-tag items-center whitespace-nowrap"
            >
              {currentLabel}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}
