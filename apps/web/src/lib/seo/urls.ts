import type { Href } from '@repo/db/catalog-types';
import { getPathname } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import type { AppLocale } from '@/i18n/routing';
import { env } from '@/env';

/** URL absoluta y canónica (con barra final, 03 §7.1) de un destino interno. */
export function absoluteUrl(href: Href, locale: AppLocale): string {
  const path = getPathname({ href: toLinkHref(href), locale });
  const withSlash = path.endsWith('/') ? path : `${path}/`;
  return `${env.siteUrl}${withSlash}`;
}
