import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import type { GuidePageData } from '@repo/db/catalog-types';
import { buttonClassName, ButtonContent } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { textLinkClassName } from '@repo/ui/text-link';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import { ExampleTag } from '../atoms/ExampleTag';
import { Photo, PlannedPhoto } from '../atoms/Photo';
import { Breadcrumbs } from '../molecules/Breadcrumbs';
import { Byline } from '../molecules/Byline';
import { CollectionLink } from '../molecules/CollectionLink';
import { Disclosure } from '../molecules/Disclosure';
import { PageTitle } from '../molecules/PageTitle';
import { sectionTitleClassName } from '../molecules/SectionTitle';
import { ProductTile } from '../molecules/ProductTile';
import { ShortAnswer } from '../molecules/ShortAnswer';
import { Carousel } from '../organisms/carousel/Carousel';
import { FaqSection } from '../organisms/FaqSection';
import { FeatureBlock } from '../organisms/FeatureBlock';
import { FinderCta } from '../organisms/FinderCta';
import { GuideTable } from '../organisms/GuideTable';
import { pageTopic } from '@/lib/seo/topic';

const sectionTitle = sectionTitleClassName;

/**
 * Guía (boceto 6, 08-ui §2.6): migas, H1 de SEO, firma, Respuesta corta, "En esta guía", tabla (si
 * hay fuente) y secciones, preguntas frecuentes; a la derecha en escritorio (7/5), foto y botón al
 * catálogo; debajo, el bloque negro hacia el asistente (si lo tiene), el de colecciones y el carrusel
 * de productos.
 * También pinta la página de servicio "Cómo elegimos" (`kind: 'static'`): sin columna ni carruseles.
 */
export async function GuideTemplate({ data }: { data: GuidePageData }) {
  const t = await getTranslations('Guide');
  const exampleTag = <ExampleTag />;
  const toc = [
    ...(data.table ? [{ id: data.table.id, title: data.table.title }] : []),
    ...data.sections.map(({ id, title }) => ({ id, title })),
    ...(data.faq.length > 0
      ? [{ id: 'guide-faq', title: t('faqTitle', { topic: pageTopic(data.h1) }) }]
      : []),
  ];
  return (
    <>
      <div className="mx-auto max-w-page px-4 pt-4 lg:px-8">
        <Breadcrumbs items={data.breadcrumbs} lastIsCurrent />
      </div>
      <div className="mx-auto max-w-page px-4 pb-12 lg:grid lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pb-16">
        <article className="lg:col-span-7">
          <PageTitle size="compact" className="mt-2">
            {data.h1}
          </PageTitle>
          <Byline date={data.dateModified} />
          {data.shortAnswer && (
            <ShortAnswer
              id="guide-short-answer"
              className="my-8"
              text={
                <>
                  {data.shortAnswerIsExample && exampleTag}
                  {data.shortAnswer}
                </>
              }
            />
          )}
          {toc.length > 2 && (
            <nav aria-label={t('tocTitle')}>
              <Disclosure summary={t('tocTitle')} trackId={trackId('guide-toc', 'open')}>
                <ol className="m-0 pl-6">
                  {toc.map((item) => (
                    <li key={item.id} className="py-1">
                      <a
                        href={`#${item.id}`}
                        data-track-id={trackId('guide-toc', item.id)}
                        className={textLinkClassName()}
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </Disclosure>
            </nav>
          )}

          {data.table && (
            <>
              <h2 id={data.table.id} className={sectionTitle}>
                {data.table.title}
              </h2>
              <GuideTable table={data.table} />
            </>
          )}

          {data.sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id} className={sectionTitle}>
                {section.title}
              </h2>
              {section.paragraphs.map((paragraph, i) => (
                <p key={paragraph} className="mt-0 mb-4 max-w-measure">
                  {section.isExample && i === 0 && exampleTag}
                  {paragraph}
                </p>
              ))}
              {section.link && (
                <p className="m-0 max-w-measure">
                  <Link
                    href={toLinkHref(section.link.href)}
                    data-track-id={trackId('guide-section', hrefTrackKey(section.link.href))}
                    className={textLinkClassName({ standalone: true })}
                  >
                    {section.link.label}
                  </Link>
                </p>
              )}
            </section>
          ))}

          {data.faq.length > 0 && (
            <div className="mt-12">
              <FaqSection
                id="guide-faq"
                title={t('faqTitle', { topic: pageTopic(data.h1) })}
                items={data.faq}
                isExample={data.faqIsExample}
              />
            </div>
          )}
        </article>

        {data.aside && (
          <aside
            aria-label={data.aside.cta.label}
            className="mt-12 flex flex-col gap-4 lg:col-span-5 lg:mt-24"
          >
            <div className="relative aspect-photo w-full">
              {data.aside.photo ? (
                // En escritorio la foto lateral queda arriba y es el LCP (aviso de next dev en
                // /guias/tacos-fg-ag-mg-tf/): sin carga diferida, pero sin precarga (en el móvil va abajo).
                <Photo photo={data.aside.photo} sizes="(min-width: 64rem) 40vw, 100vw" eager />
              ) : (
                <PlannedPhoto description={data.aside.photoDescription} fill />
              )}
            </div>
            <Link
              href={toLinkHref(data.aside.cta.href)}
              data-track-id={trackId('guide-aside', hrefTrackKey(data.aside.cta.href))}
              className={buttonClassName({ blockAction: true })}
            >
              <ButtonContent icon={<Icon icon={ArrowRight} />}>
                {data.aside.cta.label}
              </ButtonContent>
            </Link>
          </aside>
        )}
      </div>

      {/* Ronda 14: acceso al asistente (guía de primeras botas); pegado al bloque negro siguiente. */}
      {data.finderCta && (
        <FinderCta id="guide-finder" variant={data.finderCta} trackZone="guide-finder-cta" />
      )}

      {data.collections && (
        <FeatureBlock background="dark">
          <Carousel
            id="guide-collections"
            title={data.collections.title}
            layout="collections"
            onDark
            items={data.collections.items.map((item) => (
              <CollectionLink key={item.title} item={item} onDark trackZone="guide-collections" />
            ))}
          />
        </FeatureBlock>
      )}

      {data.products && data.products.items.length > 0 && (
        <div className="mx-auto max-w-page px-4 py-12 lg:px-8 lg:py-16">
          <Carousel
            id="guide-products"
            title={data.products.title}
            items={data.products.items.map((product) => (
              <ProductTile key={product.id} product={product} />
            ))}
          />
        </div>
      )}
    </>
  );
}
