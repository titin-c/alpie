import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import type { CatalogPageData } from '@repo/db/catalog-types';
import { buttonClassName, ButtonContent } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { getTranslations } from 'next-intl/server';
import { Fragment } from 'react';
import { Link } from '@/i18n/navigation';
import { trackId } from '@/lib/analytics/track-id';
import { ExampleTag } from '../atoms/ExampleTag';
import { Breadcrumbs } from '../molecules/Breadcrumbs';
import { Byline } from '../molecules/Byline';
import { CollectionLink } from '../molecules/CollectionLink';
import { PageTitle } from '../molecules/PageTitle';
import { ShortAnswer } from '../molecules/ShortAnswer';
import { Carousel } from '../organisms/carousel/Carousel';
import { FaqSection } from '../organisms/FaqSection';
import { FeatureBlock } from '../organisms/FeatureBlock';
import { ListingProducts } from '../organisms/listing/ListingProducts';
import { ProductRow } from '../organisms/ProductRow';

/** Filas con imagen sin lazy (LCP del listado, 10-wpo §3). */
const PRIORITY_ROWS = 2;

/**
 * Listado (08-ui §7.4 PlantillaListado, boceto aprobado): migas, H1 de SEO como único título,
 * Filtrar/Ordenar, contador y Compartir, filas, bloque negro hacia el asistente (solo botas),
 * Respuesta corta con firma, "También te puede servir" y preguntas frecuentes.
 * Sin "Comparar" todavía (PENDIENTES §16).
 */
export async function ListingTemplate({ data }: { data: CatalogPageData }) {
  const t = await getTranslations('Listing');
  const exampleTag = <ExampleTag />;
  const typeLabel = data.products[0]?.typeLabel ?? data.productNoun.plural;
  return (
    <>
      <div className="mx-auto max-w-page px-4 pt-4 lg:px-8">
        <Breadcrumbs items={data.breadcrumbs} lastIsCurrent />
        <PageTitle size="compact" className="mt-2">
          {data.h1}
        </PageTitle>
      </div>

      <section
        aria-labelledby="listing-all-title"
        className="mx-auto max-w-page px-4 pt-2 pb-12 lg:px-8 lg:pb-16"
      >
        <h2 id="listing-all-title" className="sr-only">
          {t('allProductsTitle', { plural: data.productNoun.plural })}
        </h2>
        <ListingProducts
          groups={data.filters}
          products={data.products.map(({ id, filterValues, price }) => ({
            id,
            filterValues,
            price,
          }))}
          rows={data.products.map((product, index) => (
            <ProductRow key={product.id} product={product} priority={index < PRIORITY_ROWS} />
          ))}
          noun={data.productNoun}
          isExample={data.products.some((p) => p.isExample)}
          exampleTag={exampleTag}
          shareTitle={data.h1}
          typeLabel={typeLabel}
        />
      </section>

      {data.finderCta && (
        <FeatureBlock background="dark" labelledBy="listing-finder">
          <h2
            id="listing-finder"
            className="m-0 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg"
          >
            {t('finderTitle')}
          </h2>
          <p className="mt-2 mb-4">{t('finderText')}</p>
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
            title={t('faqTitle')}
            items={data.faq}
            isExample={data.faqIsExample}
          />
        </div>
      )}
    </>
  );
}
