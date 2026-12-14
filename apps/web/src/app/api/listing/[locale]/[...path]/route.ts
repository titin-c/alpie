import { LISTING_PAGE_SIZE } from '@repo/core/product-query/listing-query';
import { hasLocale } from 'next-intl';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from '@/i18n/routing';
import { getCatalogPage } from '@/lib/data/get-catalog-page';
import { getListingResults } from '@/lib/data/get-listing-results';
import { getPriceCoverage } from '@/lib/data/get-price-coverage';
import { pricesHidden } from '@/lib/data/price-gate';
import { parseBatch, parseState } from '@/lib/listing/filter-state';
import { safeDecodeAll } from '@/lib/routing/safe-decode';

/** La CDN la guarda una hora y la sirve vieja mientras la renueva (como la página del listado). */
const CACHE_CONTROL = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400';

type Context = { params: Promise<{ locale: string; path: string[] }> };

/**
 * Dirección de resultados de un listado (usuario, 07-12-2026, pregunta 2 B): la página estática trae
 * los 24 primeros; al filtrar o pedir "Ver más", el navegador pide aquí la tanda con los mismos
 * parámetros de la URL (`?superficie=ag&orden=precio-asc&desde=24`). Solo lee la URL (nunca cookies
 * ni cabeceras) y la respuesta sale de la caché (unstable_cache + CDN). Los parámetros se validan
 * contra los grupos de filtros de la página: lo desconocido se ignora. noindex y bloqueada en
 * robots.txt (/api/).
 */
export async function GET(request: NextRequest, { params }: Context) {
  const { locale, path } = await params;
  const headers = { 'X-Robots-Tag': 'noindex, nofollow' };
  if (!hasLocale(routing.locales, locale)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404, headers });
  }
  const segments = safeDecodeAll(path);
  if (!segments) return NextResponse.json({ error: 'not_found' }, { status: 404, headers });
  const page = await getCatalogPage(locale, segments);
  if (!page) return NextResponse.json({ error: 'not_found' }, { status: 404, headers });

  const search = request.nextUrl.search;
  const coverage = await getPriceCoverage(locale);
  const { selection, sort } = parseState(search, page.filters, {
    priceSort: !pricesHidden(coverage),
  });
  const { offset, limit } = parseBatch(search, LISTING_PAGE_SIZE);
  try {
    const result = await getListingResults(locale, segments, { selection, sort, offset, limit });
    if (!result) return NextResponse.json({ error: 'not_found' }, { status: 404, headers });
    return NextResponse.json(result, { headers: { ...headers, 'Cache-Control': CACHE_CONTROL } });
  } catch (error) {
    console.error('api/listing: error al consultar', segments.join('/'), error);
    return NextResponse.json(
      { error: 'unavailable' },
      { status: 503, headers: { ...headers, 'Cache-Control': 'no-store' } },
    );
  }
}
