import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import type { CatalogPageData } from '@repo/db/catalog-types';
import { buttonClassName, ButtonContent } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { getLocale, getTranslations } from 'next-intl/server';
import { Fragment } from 'react';
import { Link } from '@/i18n/navigation';
import { trackId } from '@/lib/analytics/track-id';
import { ExampleTag } from '../atoms/ExampleTag';
import { Breadcrumbs } from '../molecules/Breadcrumbs';
import { Byline } from '../molecules/Byline';
import { CollectionLink } from '../molecules/CollectionLink';
import { PageTitle } from '../molecules/PageTitle';
import { Pagination } from '../molecules/Pagination';
import { ShortAnswer } from '../molecules/ShortAnswer';
import { Subcategories } from '../molecules/Subcategories';
import { Carousel } from '../organisms/carousel/Carousel';
import { FaqSection } from '../organisms/FaqSection';
import { FeatureBlock } from '../organisms/FeatureBlock';
import { ListingProductsLazy as ListingProducts } from '../organisms/listing/ListingProductsLazy';
import { pageOffset } from '@/lib/listing/pagination';
import { listingResultsUrl } from '@/lib/listing/results-url';
import { getPriceCoverage } from '@/lib/data/get-price-coverage';
import { questionOrder } from '@/lib/boot-finder/answers';
import { pricesHidden } from '@/lib/data/price-gate';
import type { AppLocale } from '@/i18n/routing';
import { pageTopic, pageTopicAtStart } from '@/lib/seo/topic';

/** Página del listado que se pinta (1 = la URL sin número; 03 §7.2). */
export type ListingPagination = { page: number; pageCount: number };

/**
 * Listado (08-ui §7.4 PlantillaListado, boceto aprobado): migas, H1 de SEO como único título,
 * subcategorías (fila en el móvil, columna en escritorio; 08-ui 2 A), Filtrar/Ordenar, contador y Compartir, filas, bloque negro hacia el asistente (solo botas),
 * Respuesta corta con firma, "También te puede servir" y preguntas frecuentes.
 * En una página numerada (`/pagina/2/`), `data.products` son los 24 de esa página y "Ver más" sigue
 * desde ahí; las páginas se enlazan junto a "Ver más".
 */
export async function ListingTemplate({
  data,
  pagination = { page: 1, pageCount: 1 },
}: {
  data: CatalogPageData;
  pagination?: ListingPagination;
}) {
  const t = await getTranslations('Listing');
  const locale = (await getLocale()) as AppLocale;
  // Sin precios válidos no se ordena por precio (usuario, 14-12-2026; price-gate.ts).
  const priceSort = !pricesHidden(await getPriceCoverage(locale));
  const exampleTag = <ExampleTag />;
  const typeLabel = data.products[0]?.typeLabel ?? data.productNoun.plural;
  return (
    <>
      <div className="mx-auto max-w-page px-4 pt-4 lg:px-8">
        {/* En la página N, la última miga lleva a la página 1: ya no es la actual. */}
        <Breadcrumbs items={data.breadcrumbs} lastIsCurrent={pagination.page === 1} />
        <PageTitle size="compact" className="mt-2">
          {data.h1}
        </PageTitle>
        {data.subcategories && (
          <Subcategories data={data.subcategories} locale={locale} variant="row" />
        )}
      </div>

      {/* Columna de subcategorías a la izquierda en escritorio (usuario, 12-12-2026, 08-ui 2 A). */}
      <div className="mx-auto max-w-page px-4 lg:flex lg:gap-8 lg:px-8">
        {data.subcategories && (
          <Subcategories data={data.subcategories} locale={locale} variant="column" />
        )}
        <section aria-labelledby="listing-all-title" className="min-w-0 flex-1 pt-2 pb-12 lg:pb-16">
          <h2 id="listing-all-title" className="sr-only">
            {t('allProductsTitle', {
              topic: pageTopicAtStart(data.h1),
              plural: data.productNoun.plural,
              gender: data.productNoun.gender,
            })}
          </h2>
          <ListingProducts
            groups={data.filters}
            products={data.products}
            productCount={data.productCount}
            firstOffset={pageOffset(pagination.page)}
            pagination={
              <Pagination
                basePath={data.path}
                page={pagination.page}
                pageCount={pagination.pageCount}
                locale={locale}
              />
            }
            hasPagination={pagination.pageCount > 1}
            resultsUrl={listingResultsUrl(locale, data.path)}
            noun={data.productNoun}
            isExample={data.products.some((p) => p.isExample)}
            shareTitle={data.h1}
            typeLabel={typeLabel}
            priceSort={priceSort}
          />
        </section>
      </div>

      {data.finderCta && (
        <FeatureBlock background="dark" labelledBy="listing-finder">
          <h2
            id="listing-finder"
            className="m-0 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg"
          >
            {t('finderTitle')}
          </h2>
          <p className="mt-2 mb-4">{t('finderText', { total: questionOrder(priceSort).length })}</p>
          <Link
            href="/boot-finder"
            data-track-id={trackId('listing-finder-cta', 'boot-finder')}
            className={buttonClassName({ blockAction: true })}
          >
            <ButtonContent icon={<Icon icon={ArrowRight} />}>{t('finderCta')}</ButtonContent>
          </Link>
        </FeatureBlock>
      )}

      {data.shortAnswer && (
        <div className="mx-auto max-w-page px-4 pt-12 lg:px-8 lg:pt-16">
          <ShortAnswer
            id="listing-short-answer"
            text={
              <>
                {data.shortAnswerIsExample && exampleTag}
                {data.shortAnswer.text}
              </>
            }
            topic={pageTopic(data.h1)}
            whatToLookAt={data.shortAnswer.whatToLookAt.map((item, i) => (
              <Fragment key={item}>
                {data.shortAnswerIsExample && i === 0 && exampleTag}
                {item}
              </Fragment>
            ))}
          />
          <Byline date={data.dateModified} />
        </div>
      )}

      {data.related.length > 0 && (
        <div className="mx-auto mt-12 max-w-page px-4 lg:mt-16 lg:px-8">
          <Carousel
            id="listing-related"
            title={t('relatedTitle')}
            layout="collections"
            items={data.related.map((item) => (
              <CollectionLink key={item.title} item={item} trackZone="listing-related" />
            ))}
          />
        </div>
      )}

      {data.faq.length > 0 && (
        <div className="mx-auto mt-12 max-w-page px-4 pb-16 lg:mt-16 lg:px-8">
          <FaqSection
            id="listing-faq"
            title={t('faqTitle', { topic: pageTopic(data.h1) })}
            items={data.faq}
            isExample={data.faqIsExample}
          />
        </div>
      )}
    </>
  );
}
