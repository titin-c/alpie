import { cx } from '@repo/ui/cx';
import { getTranslations } from 'next-intl/server';
import { toLinkHref } from '@/i18n/href';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import { pagedHref, pageWindow } from '@/lib/listing/pagination';

type PaginationProps = {
  /** Ruta del listado sin número (`['botas-de-futbol']`). */
  basePath: string[];
  page: number;
  pageCount: number;
  locale: AppLocale;
};

/**
 * Páginas del listado (boceto, listado: "Página 1 · Página 2" junto a "Ver más"; 03 §7.2): enlaces
 * `<a href>` rastreables; con muchas páginas, la primera, la última y las vecinas de la actual, con
 * "…" donde se saltan (usuario, 12-12-2026, ronda 3, pregunta 1: B; `pageWindow`). El "…" no es un
 * enlace y no se anuncia (aria-hidden). Se ve solo el número y el lector oye "Página 4" (usuario, 12-12-2026,
 * ronda 4, pregunta 2: A); cada enlace mide al menos 24 × 24 px. La actual con aria-current y en seminegrita. Texto pequeño (13 px) en negro, como las notas. Cada enlace mide al
 * menos 24 px de alto (WCAG 2.2, 2.5.8). Sin JavaScript: se pinta en el servidor.
 */
export async function Pagination({ basePath, page, pageCount, locale }: PaginationProps) {
  if (pageCount <= 1) return null;
  const t = await getTranslations({ locale, namespace: 'Pagination' });
  const items = pageWindow(page, pageCount);
  return (
    <nav aria-label={t('label')} className="text-xs text-text-meta">
      <ul className="m-0 flex list-none flex-wrap items-center gap-x-1 p-0">
        {items.map((n, i) => {
          const separator = i > 0 && <span aria-hidden="true">·</span>;
          if (typeof n !== 'number') {
            return (
              <li key={n.key} aria-hidden="true" className="flex items-center gap-x-1">
                {separator}
                <span>…</span>
              </li>
            );
          }
          const href = pagedHref(basePath, n, locale);
          return (
            <li key={n} className="flex items-center gap-x-1">
              {separator}
              <Link
                href={toLinkHref(href)}
                aria-current={n === page ? 'page' : undefined}
                data-track-id={trackId('listing-pagination', hrefTrackKey(href))}
                className={cx(
                  'inline-flex min-h-tag min-w-tag items-center justify-center text-current link-underline',
                  n === page && 'font-semibold',
                )}
              >
                <span className="sr-only">{t('pagePrefix')} </span>
                {n}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
