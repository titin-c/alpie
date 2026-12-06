import type { Href } from '@repo/db/catalog-types';

/**
 * Atributo `data-track-id` de los elementos clicables: `{zona}:{destino}`. El destino se calcula
 * del propio enlace (no se escribe a mano), así que si cambia el destino, cambia el identificador
 * en el mismo cambio. En inglés y sin la marca (ARCHITECTURE.md §3). Provisional: lo leerá el
 * catálogo de eventos de GA4 (lib/analytics/events.ts) cuando se programe (PENDIENTES §16).
 */
export function trackId(zone: string, target?: string): string {
  return target ? `${zone}:${slugifyTarget(target)}` : zone;
}

/** Clave estable de un destino interno. */
export function hrefTrackKey(href: Href): string {
  switch (href.kind) {
    case 'home':
      return 'home';
    case 'contentIndex':
      return 'guides';
    case 'content':
      return `guide-${href.slug}`;
    case 'product':
      return `product-${href.slug}`;
    case 'bootFinder':
      return 'boot-finder';
    case 'path':
      return href.path.join('-');
  }
}

/** Para destinos ya convertidos en URL ("/botas-de-futbol/" → "botas-de-futbol"). */
export function slugifyTarget(value: string): string {
  return (
    value
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'home'
  );
}
