import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import type { Crumb, SearchResults, SearchSettings } from '@repo/db/catalog-types';
import { buttonClassName, ButtonContent } from '@repo/ui/button';
import { chipClassName } from '@repo/ui/chip';
import { Icon } from '@repo/ui/icon';
import { textLinkClassName } from '@repo/ui/text-link';
import { getLocale, getTranslations } from 'next-intl/server';
import { brand } from '@repo/brand/brand';
import { Link, getPathname } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import type { AppLocale } from '@/i18n/routing';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import { ExampleTag } from '../atoms/ExampleTag';
import { Overline } from '../atoms/Overline';
import { SearchField } from '../atoms/SearchField';
import { AccessRow } from '../molecules/AccessRow';
import { Breadcrumbs } from '../molecules/Breadcrumbs';
import { PageTitle } from '../molecules/PageTitle';
import { sectionTitleClassName } from '../molecules/SectionTitle';
import { ProductRow } from '../organisms/ProductRow';

/** Productos que se ven antes de "Ver más productos". */
export const SEARCH_FIRST_PRODUCTS = 12;

type SearchTemplateProps = {
  query: string;
  exact: boolean;
  showAll: boolean;
  results: SearchResults | null;
  settings: SearchSettings;
};

const page = 'mx-auto max-w-page px-4 lg:px-8';

/**
 * Resultados `/buscar/?q=` (boceto §9 b; 02-ux F6 y E4). Migas, campo con lo buscado (en el móvil; en
 * escritorio ya lo lleva la cabecera), H1 y contador; línea de sinónimo (usuario, 12-12-2026, 2 A) o de
 * corrección; página destacada en bloque negro a todo el ancho con "Ver la página" (1 A); productos en
 * filas y guías. Sin resultados (E4): "Puede que aún no lo tengamos", "¿Querías decir…?" (solo si hay
 * corrección), "Mira en" y búsquedas populares. Sin búsqueda: el campo y las populares.
 */
export async function SearchTemplate({
  query,
  exact,
  showAll,
  results,
  settings,
}: SearchTemplateProps) {
  const [t, tCommon, tHeader, locale] = await Promise.all([
    getTranslations('Search'),
    getTranslations('Common'),
    getTranslations('SiteHeader'),
    getLocale(),
  ]);
  const searchUrl = (q: string, extra = '') =>
    `${getPathname({ href: '/search', locale: locale as AppLocale })}?q=${encodeURIComponent(q)}${extra}`;
  const crumbs: Crumb[] = [{ label: tCommon('home'), href: { kind: 'home' } }];
  const total = results
    ? results.products.length + results.guides.length + (results.featured ? 1 : 0)
    : 0;
  const empty = Boolean(query) && results !== null && total === 0;
  const title = !query
    ? t('title')
    : empty
      ? t('emptyTitle', { query })
      : t('resultsTitle', { query });

  const popular = (
    <>
      <h2 className={sectionTitleClassName}>
        {t('popular')} {settings.isExample && <ExampleTag />}
      </h2>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {settings.popular.map((term) => (
          <li key={term}>
            <a
              href={searchUrl(term)}
              data-track-id={trackId('search-popular', term)}
              className={chipClassName({ variant: 'secondary', link: true })}
            >
              {term}
            </a>
          </li>
        ))}
      </ul>
    </>
  );

  const parts =
    results && !empty
      ? new Intl.ListFormat(locale, { type: 'conjunction' }).format(
          [
            results.featured ? t('countPages', { count: 1 }) : null,
            results.products.length ? t('countProducts', { count: results.products.length }) : null,
            results.guides.length ? t('countGuides', { count: results.guides.length }) : null,
          ].filter((x): x is string => x !== null),
        )
      : null;
  const products = results
    ? showAll
      ? results.products
      : results.products.slice(0, SEARCH_FIRST_PRODUCTS)
    : [];

  return (
    <>
      <div className={`${page} pt-4`}>
        <Breadcrumbs items={crumbs} lastIsCurrent={false} currentLabel={t('title')} />
        <SearchField
          id="search-page"
          action={getPathname({ href: '/search', locale: locale as AppLocale })}
          label={tHeader('searchLabel', { brand: brand.name })}
          placeholder={tHeader('searchPlaceholder')}
          defaultValue={query}
          className="mt-4 lg:hidden"
        />
        <PageTitle size="compact" id="search-title" className="mt-6">
          {title}
        </PageTitle>
        {parts && <p className="mt-2 mb-0 text-xs text-text-meta">{parts}</p>}
        {results?.synonym && !empty && (
          <p className="mt-2 mb-0 max-w-measure">{t('synonym', { term: results.synonym })}</p>
        )}
        {results?.correction && !empty && (
          <p className="mt-2 mb-0 max-w-measure">
            {t('correction', { term: results.correction })}{' '}
            <a
              href={searchUrl(query, '&exacta=1')}
              data-track-id="search-exact"
              className={textLinkClassName()}
            >
              {t('searchOnly', { query })}
            </a>
          </p>
        )}
        {!query && <p className="mt-2 mb-0 max-w-measure">{t('start')}</p>}
      </div>

      {results?.featured && !empty && (
        <section
          aria-labelledby="search-featured"
          data-dark-section
          className="mt-8 bg-surface-dark py-12 text-text-on-dark dark-context"
        >
          <div className={page}>
            <Overline>{t('featured')}</Overline>
            <h2 id="search-featured" className={`${sectionTitleClassName} mt-2 mb-0`}>
              {results.featured.title}
            </h2>
            <p className="mt-2 mb-6 max-w-measure">{results.featured.description}</p>
            <Link
              href={toLinkHref(results.featured.href)}
              data-track-id={trackId('search-featured', hrefTrackKey(results.featured.href))}
              className={buttonClassName({ variant: 'primary', blockAction: true })}
            >
              <ButtonContent icon={<Icon icon={ArrowRight} />}>{t('seePage')}</ButtonContent>
            </Link>
          </div>
        </section>
      )}

      <div className={`${page} pb-12`}>
        {products.length > 0 && (
          <section aria-labelledby="search-products">
            <h2 id="search-products" className={sectionTitleClassName}>
              {t('products')}
            </h2>
            <ul className="m-0 list-none border-t border-divider p-0">
              {products.map((product, i) => (
                <li key={product.id}>
                  <ProductRow product={product} priority={i < 2} />
                </li>
              ))}
            </ul>
            {!showAll && results && results.products.length > SEARCH_FIRST_PRODUCTS && (
              <a
                href={searchUrl(query, `${exact ? '&exacta=1' : ''}&ver=todos`)}
                data-track-id="search-more-products"
                className={buttonClassName({ variant: 'secondary', className: 'mt-6' })}
              >
                {t('moreProducts')}
              </a>
            )}
          </section>
        )}

        {results && results.guides.length > 0 && (
          <section aria-labelledby="search-guides">
            <h2 id="search-guides" className={sectionTitleClassName}>
              {t('guides')}
            </h2>
            <ul className="m-0 list-none border-t border-divider p-0">
              {results.guides.map((guide) => (
                <li key={guide.title}>
                  <AccessRow
                    title={guide.title}
                    description={guide.description}
                    href={guide.href}
                    trackZone="search-guide"
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        {empty && results && (
          <div className="mt-4">
            <p className="m-0">{t('notYet')}</p>
            {results.didYouMean && (
              <p className="mt-2 mb-0">
                {t.rich('didYouMean', {
                  term: results.didYouMean,
                  link: (chunks) => (
                    <a
                      href={searchUrl(results.didYouMean!)}
                      data-track-id="search-did-you-mean"
                      className={textLinkClassName()}
                    >
                      {chunks}
                    </a>
                  ),
                })}
              </p>
            )}
            {results.related.length > 0 && (
              <>
                <h2 className={sectionTitleClassName}>{t('lookIn')}</h2>
                <ul className="m-0 list-none border-t border-divider p-0">
                  {results.related.map((hit) => (
                    <li key={hit.title}>
                      <AccessRow
                        title={hit.title}
                        description={hit.description}
                        href={hit.href}
                        trackZone="search-related"
                      />
                    </li>
                  ))}
                </ul>
              </>
            )}
            {popular}
          </div>
        )}
        {!query && popular}
      </div>
    </>
  );
}
