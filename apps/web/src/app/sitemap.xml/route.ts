import { gatePrices } from '@/lib/data/get-price-coverage';
import { getCatalogSource } from '@repo/db/catalog';
import { env } from '@/env';
import { routing } from '@/i18n/routing';
import { sitemapIndex, xmlResponse } from '@/lib/seo/sitemap';

// Índice de sitemaps (03 §7.8), regenerado cada hora. Con datos de ejemplo todo es noindex: vacío.
export const revalidate = 3600;

export async function GET() {
  const entries = await gatePrices(
    routing.defaultLocale,
    await getCatalogSource().listSitemapEntries(routing.defaultLocale),
  );
  return xmlResponse(sitemapIndex(entries, env.siteUrl));
}
