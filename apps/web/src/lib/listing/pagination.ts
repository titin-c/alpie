import { LISTING_PAGE_SIZE } from '@repo/core/product-query/listing-query';
import type { Href } from '@repo/db/catalog-types';
import { paginationSegment, type AppLocale } from '@/i18n/routing';

/**
 * Paginación rastreable de los listados (usuario, 07-12-2026, pregunta 1 de la ronda 2, A; 03 §7.2):
 * una página estática por tanda de 24, `/{categoria}/pagina/2/` (también en subcategorías y
 * secciones: `/botas-de-futbol/ninos/pagina/2/`, `/nike/pagina/2/`). La página 1 es la URL sin
 * número: `/pagina/1/` redirige a ella. El segmento (`pagina`) es un slug reservado en la base de
 * datos (migración 20261207000300), así que nunca choca con una página real.
 */

/** Número de página válido en la URL: entero positivo sin ceros delante ("2", no "02" ni "0"). */
const PAGE_NUMBER = /^[1-9][0-9]{0,5}$/;

export type PagedPath =
  /** Ruta normal, sin paginación. */
  | { kind: 'plain' }
  /** `/{base}/pagina/{n}/` con un número bien escrito (aún sin comprobar el máximo). */
  | { kind: 'page'; basePath: string[]; page: number }
  /** `/{base}/pagina/{algo}/` con un número mal escrito: 404. */
  | { kind: 'invalid' };

/** Reconoce `/{base}/pagina/{n}/`. La base tiene al menos un segmento (la portada no se pagina). */
export function parsePagedPath(path: string[], locale: AppLocale): PagedPath {
  if (path.length < 3 || path[path.length - 2] !== paginationSegment[locale]) {
    return { kind: 'plain' };
  }
  const number = path[path.length - 1]!;
  if (!PAGE_NUMBER.test(number)) return { kind: 'invalid' };
  return { kind: 'page', basePath: path.slice(0, -2), page: Number(number) };
}

/** Páginas de un listado de `productCount` productos (al menos 1, aunque esté vacío). */
export function pageCount(productCount: number): number {
  return Math.max(1, Math.ceil(productCount / LISTING_PAGE_SIZE));
}

/** Primera fila de la página `page` (1 → 0, 2 → 24…). */
export function pageOffset(page: number): number {
  return (page - 1) * LISTING_PAGE_SIZE;
}

/** Ruta de la página `page` de un listado: la 1 es la ruta sin número. */
export function pagedPath(basePath: string[], page: number, locale: AppLocale): string[] {
  return page <= 1 ? basePath : [...basePath, paginationSegment[locale], String(page)];
}

export function pagedHref(basePath: string[], page: number, locale: AppLocale): Href {
  return { kind: 'path', path: pagedPath(basePath, page, locale) };
}
