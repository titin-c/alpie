import { cx } from '@repo/ui/cx';
import { getTranslations } from 'next-intl/server';
import { toLinkHref } from '@/i18n/href';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import { pagedHref } from '@/lib/listing/pagination';

type PaginationProps = {
  /** Ruta del listado sin número (`['botas-de-futbol']`). */
  basePath: string[];
  page: number;
  pageCount: number;
  locale: AppLocale;
};

/**
 * Páginas del listado (boceto, listado: "Página 1 · Página 2" junto a "Ver más"; 03 §7.2): enlaces
 * `<a href>` rastreables a todas las páginas, también a la anterior y la siguiente; la actual con
 * aria-current y en seminegrita. Texto pequeño (13 px) en negro, como las notas. Cada enlace mide al
 * menos 24 px de alto (WCAG 2.2, 2.5.8). Sin JavaScript: se pinta en el servidor.
 */
export async function Pagination({ basePath, page, pageCount, locale }: PaginationProps) {
  if (pageCount <= 1) return null;
  const t = await getTranslations({ locale, namespace: 'Pagination' });
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  return (
    <nav aria-label={t('label')} className="text-xs text-text-meta">
      <ul className="m-0 flex list-none flex-wrap items-center gap-x-1 p-0">
        {pages.map((n) => {
          const href = pagedHref(basePath, n, locale);
          return (
            <li key={n} className="flex items-center gap-x-1">
              {n > 1 && <span aria-hidden="true">·</span>}
              <Link
                href={toLinkHref(href)}
                aria-current={n === page ? 'page' : undefined}
                data-track-id={trackId('listing-pagination', hrefTrackKey(href))}
                className={cx(
                  'inline-flex min-h-tag items-center text-current link-underline',
                  n === page && 'font-semibold',
                )}
              >
                {t('page', { page: n })}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
