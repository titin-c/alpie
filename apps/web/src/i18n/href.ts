import type { Href } from '@repo/db/catalog-types';
import type { getPathname } from './navigation';

/** Tipo de href que aceptan Link y getPathname del enrutado (rutas tipadas de routing.ts). */
type LinkHref = Parameters<typeof getPathname>[0]['href'];

/** Convierte el destino interno que da la base de datos en el href tipado del enrutado. */
export function toLinkHref(href: Href): LinkHref {
  switch (href.kind) {
    case 'home':
      return '/';
    case 'contentIndex':
      return '/guides';
    case 'content':
      return { pathname: '/guides/[slug]', params: { slug: href.slug } };
    case 'product':
      return { pathname: '/product/[slug]', params: { slug: href.slug } };
    case 'bootFinder':
      return '/boot-finder';
    case 'path':
      return { pathname: '/[...path]', params: { path: href.path } };
  }
}
