import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { NextResponse, type NextRequest } from 'next/server';
import { getPathname } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import { routing } from '@/i18n/routing';
import { hrefTrackKey } from '@/lib/analytics/track-id';
import { cleanQuery, searchCatalog } from '@/lib/data/get-search';
import { formatPriceCents } from '@/lib/format/price';

const CACHE_CONTROL = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400';

export type Suggestion = {
  label: string;
  url: string;
  trackKey: string;
  detail?: string;
  example?: boolean;
};
export type SuggestionsResponse = {
  pages: Suggestion[];
  products: Suggestion[];
  guides: Suggestion[];
};

type Context = { params: Promise<{ locale: string }> };

/**
 * Sugerencias del buscador de la cabecera (02-ux F6, boceto §9 a): desde 2 letras, hasta 3 páginas,
 * 3 productos (con su "Desde" o "Precio: consúltalo en Amazon") y 2 guías. Solo lee la URL; sale de la
 * caché. noindex y bloqueada en robots.txt (/api/). Lo escrito no se guarda en ningún sitio.
 */
export async function GET(request: NextRequest, { params }: Context) {
  const { locale } = await params;
  const headers = { 'X-Robots-Tag': 'noindex, nofollow' };
  if (!hasLocale(routing.locales, locale)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404, headers });
  }
  const query = cleanQuery(request.nextUrl.searchParams.get('q'));
  if (query.length < 2) {
    return NextResponse.json(
      { pages: [], products: [], guides: [] } satisfies SuggestionsResponse,
      {
        headers: { ...headers, 'Cache-Control': CACHE_CONTROL },
      },
    );
  }
  try {
    const [results, tPrice] = await Promise.all([
      searchCatalog(locale, query, false),
      getTranslations({ locale, namespace: 'Price' }),
    ]);
    const url = (href: Parameters<typeof toLinkHref>[0]) =>
      getPathname({ href: toLinkHref(href), locale });
    const body: SuggestionsResponse = {
      pages: results.pages.slice(0, 3).map((hit) => ({
        label: hit.title,
        url: url(hit.href),
        trackKey: hrefTrackKey(hit.href),
      })),
      products: results.products.slice(0, 3).map((product) => {
        const href = { kind: 'product' as const, slug: product.slug };
        const price = product.price;
        const detail =
          price.kind === 'amazon'
            ? tPrice('amazonNoFigure')
            : price.kind === 'from'
              ? tPrice('from', {
                  price: product.isExample
                    ? tPrice('examplePrice')
                    : formatPriceCents(price.fromCents, locale),
                })
              : undefined;
        return {
          label: product.name,
          url: url(href),
          trackKey: hrefTrackKey(href),
          detail,
          example: product.isExample,
        };
      }),
      guides: results.guides.slice(0, 2).map((hit) => ({
        label: hit.title,
        url: url(hit.href),
        trackKey: hrefTrackKey(hit.href),
      })),
    };
    return NextResponse.json(body, { headers: { ...headers, 'Cache-Control': CACHE_CONTROL } });
  } catch (error) {
    console.error('api/search: error al buscar', error);
    return NextResponse.json(
      { error: 'unavailable' },
      { status: 503, headers: { ...headers, 'Cache-Control': 'no-store' } },
    );
  }
}
