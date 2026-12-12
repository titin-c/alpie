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

/** Un hueco del pie de páginas ("…"): no es un enlace y no se anuncia. */
export type PageGap = { gap: true; key: string };
export type PageWindowItem = number | PageGap;

/**
 * Con hasta 7 páginas se enlazan todas: caben en el mismo sitio que el pie más largo recortado
 * ("1 · … · 4 · 5 · 6 · … · 13" = 7 huecos), así que recortar no ahorra espacio.
 */
export const PAGINATION_SHOW_ALL = 7;
/** Páginas a cada lado de la actual (ejemplo del usuario: "1 · … · 4 · 5 · 6 · … · 13"). */
const SIBLINGS = 1;

/**
 * Pie de páginas recortado (usuario, 12-12-2026, pregunta 1 de la ronda 3: B): la primera, la última
 * y las vecinas de la actual, con "…" donde se saltan páginas. Un "…" nunca sustituye a una sola
 * página (se enlaza esa página: ocupa lo mismo). Con pocas páginas, todas y sin "…". Google llega a
 * todas saltando de una a otra.
 */
export function pageWindow(page: number, count: number): PageWindowItem[] {
  if (count <= PAGINATION_SHOW_ALL) return Array.from({ length: count }, (_, i) => i + 1);
  const shown = new Set([1, count]);
  for (let n = page - SIBLINGS; n <= page + SIBLINGS; n++) if (n >= 1 && n <= count) shown.add(n);
  const sorted = [...shown].sort((a, b) => a - b);
  const items: PageWindowItem[] = [];
  sorted.forEach((n, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && n - prev === 2) items.push(prev + 1);
    else if (prev !== undefined && n - prev > 2) items.push({ gap: true, key: `gap-${prev}` });
    items.push(n);
  });
  return items;
}

/**
 * Textos de la categoría solo en la página 1 (usuario, 12-12-2026, pregunta 2 de la ronda 3: A): en la
 * página 2 y siguientes no se pintan la Respuesta corta, "También te puede servir" ni las preguntas
 * frecuentes, ni su FAQPage (el JSON-LD sale de los mismos datos). Evita contenido repetido.
 */
export function withFirstPageContent<
  T extends { shortAnswer: unknown; related: unknown[]; faq: unknown[] },
>(data: T, page: number): T {
  if (page <= 1) return data;
  return { ...data, shortAnswer: null, related: [], faq: [] };
}
