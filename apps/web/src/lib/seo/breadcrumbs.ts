import type { Crumb } from '@repo/db/catalog-types';
import type { AppLocale } from '@/i18n/routing';
import { absoluteUrl } from './urls';

/**
 * Migas: la visible (Breadcrumbs) y el BreadcrumbList del JSON-LD salen de esta función, con los
 * mismos datos (ARCHITECTURE.md §5.3; 03 §7.6.1 regla 6).
 * `current`: la página actual, si no está ya en `trail` (fichas: el último nivel es el producto).
 */
export function buildBreadcrumbs(
  trail: Crumb[],
  locale: AppLocale,
  current?: { label: string; url: string },
) {
  const visible = trail;
  const items = [
    ...trail.map((crumb) => ({ name: crumb.label, item: absoluteUrl(crumb.href, locale) })),
    ...(current ? [{ name: current.label, item: current.url }] : []),
  ];
  const jsonLd = {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
  return { visible, jsonLd };
}
