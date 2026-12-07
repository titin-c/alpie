import { Check } from '@phosphor-icons/react/dist/ssr/Check';
import { Plus } from '@phosphor-icons/react/dist/ssr/Plus';
import { X } from '@phosphor-icons/react/dist/ssr/X';
import type { ProductPageData } from '@repo/db/catalog-types';
import { Icon } from '@repo/ui/icon';
import { textLinkClassName } from '@repo/ui/text-link';
import { getTranslations } from 'next-intl/server';
import { Fragment, type ReactNode } from 'react';
import { ClientMessages } from '@/i18n/client-messages';
import { slugifyTarget } from '@/lib/analytics/track-id';
import { ExampleTag } from '../atoms/ExampleTag';
import { ProductImage } from '../atoms/ProductImage';
import { SaveButton } from '../atoms/SaveButton';
import { SaveMessage } from '../atoms/SaveMessage';
import { Breadcrumbs } from '../molecules/Breadcrumbs';
import { IndexLink } from '../molecules/IndexLink';
import { PageTitle } from '../molecules/PageTitle';
import { ProductTags } from '../molecules/ProductTags';
import { ProductTile } from '../molecules/ProductTile';
import { SharePanel } from '../molecules/SharePanel';
import { ShortAnswer } from '../molecules/ShortAnswer';
import { Carousel } from '../organisms/carousel/Carousel';
import { FeatureBlock } from '../organisms/FeatureBlock';
import { ProductOffers } from '../organisms/product/ProductOffers';

/** Lista "Sí, si…" / "Mejor otra, si…" del bloque ¿Para quién es? (06 §7.3). */
function ForWhomList({
  id,
  title,
  items,
  icon,
  exampleTag,
}: {
  id: string;
  title: string;
  items: string[];
  icon: typeof Check;
  exampleTag: ReactNode;
}) {
  return (
    <div>
      <h3 id={id} className="m-0 text-sm font-semibold">
        {title}
      </h3>
      <ul aria-labelledby={id} className="mt-2 mb-0 list-none p-0">
        {items.map((item, i) => (
          <li key={item} className="flex items-start gap-2 border-b border-divider py-3">
            <Icon icon={icon} className="mt-1" />
            <span>
              {i === 0 && exampleTag}
              {item}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Ficha (08-ui §7.4 PlantillaFicha, boceto aprobado): migas (sin repetir la ficha), galería, H1 con
 * Guardar y Compartir, etiquetas, Respuesta corta, tabla de ofertas, "¿Para quién es?" en negro,
 * "Datos y fuentes", otras versiones, alternativas y "También está en".
 * Pendientes (PENDIENTES §16): "Qué más suele hacer falta", "¿Te ha ayudado?",
 * "¿El precio no coincide?" y la galería con varias fotos (los datos de ejemplo no traen fotos).
 */
export async function ProductTemplate({ data }: { data: ProductPageData }) {
  const t = await getTranslations('Product');
  const exampleTag = data.isExample ? <ExampleTag /> : null;
  const [firstImage] = data.images;
  return (
    <>
      <div className="mx-auto max-w-page px-4 pt-4 lg:px-8">
        <Breadcrumbs items={data.breadcrumbs} lastIsCurrent={false} />
      </div>

      <div className="mx-auto grid max-w-page gap-6 px-4 pt-4 lg:grid-cols-12 lg:gap-8 lg:px-8">
        <section aria-label={t('photos')} className="lg:col-span-7">
          <ProductImage
            image={firstImage ?? null}
            typeLabel={data.typeLabel}
            sizes="(min-width: 64rem) 55vw, 100vw"
            priority
            className="aspect-square w-full lg:aspect-photo"
          />
          {!firstImage && <p className="sr-only">{t('noPhotos', { type: data.typeLabel })}</p>}
        </section>

        <div className="lg:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <PageTitle className="lg:text-display-lg">
              {exampleTag}
              {data.name}
            </PageTitle>
            <div className="flex shrink-0">
              <SaveButton
                productId={data.productId}
                productName={data.name}
                messageSource="product-page"
              />
              <SharePanel title={data.name} trackZone="product" />
            </div>
          </div>
          <div className="mt-3">
            <ProductTags sizeKind={data.sizeKind} tags={data.tags} withAttributes />
          </div>
          <SaveMessage productId={data.productId} source="product-page" visible className="mt-2" />
          {data.shortAnswer && (
            <ShortAnswer
              id="product-short-answer"
              className="mt-4"
              text={
                <>
                  {exampleTag}
                  {data.shortAnswer}
                </>
              }
            />
          )}
          <ClientMessages extra={['Product', 'SizePicker']}>
            <ProductOffers
              offers={data.offers}
              fromCents={data.fromCents}
              countedStores={data.countedStores}
              isExample={data.isExample}
              sizeKind={data.sizeKind}
              sizes={data.sizes}
              sizeGuide={data.sizeGuide}
            />
          </ClientMessages>
        </div>
      </div>

      {data.forWhom && (
        <FeatureBlock background="dark" labelledBy="product-for-whom">
          <h2
            id="product-for-whom"
            className="m-0 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg"
          >
            {t('forWhomTitle')}
          </h2>
          <div className="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-8">
            <ForWhomList
              id="for-whom-yes"
              title={t('forWhomYes')}
              items={data.forWhom.yes}
              icon={Check}
              exampleTag={exampleTag}
            />
            <ForWhomList
              id="for-whom-no"
              title={t('forWhomNo')}
              items={data.forWhom.no}
              icon={X}
              exampleTag={exampleTag}
            />
          </div>
        </FeatureBlock>
      )}

      {data.facts.length > 0 && (
        <div className="mx-auto mt-12 max-w-page px-4 lg:px-8">
          <details className="group max-w-measure border-b border-text">
            <summary
              data-track-id={`product-facts:${slugifyTarget(data.slug)}`}
              className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-4 py-2 text-title-sm font-semibold focus-inset"
            >
              <h2 className="m-0 text-current">{t('factsTitle')}</h2>
              <span className="transition-transform motion-fast group-open:rotate-45">
                <Icon icon={Plus} />
              </span>
            </summary>
            <dl className="m-0 pb-4">
              {data.facts.map((fact, i) => (
                <Fragment key={fact.label}>
                  <dt className="mt-3 text-xs font-semibold">{fact.label}</dt>
                  <dd className="m-0 text-md">
                    {i === 0 && exampleTag}
                    {fact.value}
                    {fact.sourceUrl && (
                      <>
                        {' · '}
                        <a
                          href={fact.sourceUrl}
                          rel="noopener"
                          target="_blank"
                          data-track-id="product-fact-source"
                          className={textLinkClassName()}
                        >
                          {t('factsSource')}
                        </a>
                      </>
                    )}
                  </dd>
                </Fragment>
              ))}
              <p className="mt-4 mb-0 text-xs text-text-meta">{t('factsNote')}</p>
            </dl>
          </details>
        </div>
      )}

      {data.versions.length > 0 && (
        <div className="mx-auto mt-12 max-w-page px-4 lg:mt-16 lg:px-8">
          <Carousel
            id="product-versions"
            title={t('versionsTitle')}
            items={data.versions.map((p) => (
              <ProductTile key={p.id} product={p} />
            ))}
          />
        </div>
      )}

      {data.alternatives.length > 0 && (
        <div className="mx-auto mt-12 max-w-page px-4 lg:mt-16 lg:px-8">
          <Carousel
            id="product-alternatives"
            title={t('alternativesTitle')}
            items={data.alternatives.map((p) => (
              <ProductTile key={p.id} product={p} />
            ))}
          />
        </div>
      )}

      {data.alsoIn.length > 0 && (
        <section
          aria-labelledby="product-also-in"
          className="mx-auto mt-12 max-w-page px-4 pb-4 lg:mt-16 lg:px-8"
        >
          <h2
            id="product-also-in"
            className="m-0 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg"
          >
            {t('alsoInTitle')}
          </h2>
          <ul className="mt-4 mb-0 grid list-none border-t border-divider p-0 lg:grid-cols-3 lg:border-t-0 lg:border-b lg:pb-6">
            {data.alsoIn.map((link) => (
              <li key={link.label}>
                <IndexLink link={link} trackZone="product-also-in" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
