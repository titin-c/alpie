import { gatePrices } from '@/lib/data/get-price-coverage';
import { getCatalogSource } from '@repo/db/catalog';
import { routing } from '@/i18n/routing';
import { indexable, urlset, xmlResponse } from '@/lib/seo/sitemap';

// Sitemap hijo (03 §7.8): solo URL canónicas indexables, con lastmod.
export const revalidate = 3600;

export async function GET() {
  const locale = routing.defaultLocale;
  const entries = await gatePrices(locale, await getCatalogSource().listSitemapEntries(locale));
  return xmlResponse(urlset(indexable(entries, 'product'), locale));
}
