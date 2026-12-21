import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import type { HomePageData } from '@repo/db/catalog-types';
import { buttonClassName, ButtonContent } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { textLinkClassName } from '@repo/ui/text-link';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import { ExampleTag } from '../atoms/ExampleTag';
import { CollectionLink } from '../molecules/CollectionLink';
import { ProductTile } from '../molecules/ProductTile';
import { Carousel } from '../organisms/carousel/Carousel';
import { EntryLinks } from '../organisms/EntryLinks';
import { FaqSection } from '../organisms/FaqSection';
import { FeatureBlock } from '../organisms/FeatureBlock';
import { FinderCta } from '../organisms/FinderCta';
import { Hero } from '../organisms/Hero';

/**
 * Portada (08-ui, boceto aprobado): héroe con foto y cabecera transparente; accesos; temporada
 * ("Regalos") sobre foto; "Por tipo de producto" sobre blanco; acceso al asistente en negro (ronda 14),
 * pegado a "Ideas por edad", también en negro, con avance
 * automático; "Nuestra selección"; "Por presupuesto"; "Cómo comparamos…" sobre foto; preguntas
 * frecuentes sobre blanco (03 §14.5-14.6).
 */
export async function HomeTemplate({ data }: { data: HomePageData }) {
  const t = await getTranslations('Home');
  return (
    <>
      <Hero
        h1={data.h1}
        commercialTitle={data.commercialTitle}
        intro={data.intro}
        photo={data.heroPhoto}
      />
      <EntryLinks items={data.entryLinks} />

      {data.season && (
        <FeatureBlock
          background="photo"
          photo={data.season.photo}
          photoPosition="season"
          tall
          labelledBy="home-season"
        >
          <h2
            id="home-season"
            className="m-0 text-section-title font-semibold uppercase tracking-title lg:text-page-title-lg"
          >
            {data.season.title}
          </h2>
          <p className="mt-2 mb-0">{data.season.text}</p>
          <Link
            href={toLinkHref(data.season.href)}
            data-track-id={trackId('home-season-cta', hrefTrackKey(data.season.href))}
            className={buttonClassName({ className: 'mt-4' })}
          >
            <ButtonContent icon={<Icon icon={ArrowRight} />}>{data.season.ctaLabel}</ButtonContent>
          </Link>
        </FeatureBlock>
      )}

      <div className="mx-auto mt-8 max-w-page px-4 lg:mt-16 lg:px-8">
        <Carousel
          id="home-product-types"
          title={t('productTypesTitle')}
          layout="collections"
          items={data.productTypes.map((item) => (
            <CollectionLink key={item.title} item={item} trackZone="home-product-types" />
          ))}
        />
      </div>

      {/* Ronda 14 (usuario, 21-12-2026, B): acceso al asistente tras "Por tipo de producto"; va pegado
          a "Ideas por edad" (dos oscuros seguidos, sin aire blanco). */}
      {data.finderCta && <FinderCta id="home-finder" variant="home" trackZone="home-finder-cta" />}

      <FeatureBlock background="dark">
        <Carousel
          id="home-ideas"
          title={t('ideasTitle')}
          layout="collections"
          onDark
          autoAdvance
          items={data.ideas.map((item) => (
            <CollectionLink key={item.title} item={item} trackZone="home-ideas" onDark />
          ))}
        />
      </FeatureBlock>

      <div className="mx-auto mt-8 max-w-page px-4 lg:mt-16 lg:px-8">
        <Carousel
          id="home-selection"
          title={t('selectionTitle')}
          items={data.selection.map((product) => (
            <ProductTile key={product.id} product={product} />
          ))}
          footer={
            <p className="mt-4 mb-0">
              <Link
                href={toLinkHref(data.howWeChoose.href)}
                data-track-id={trackId(
                  'home-ideas-how-we-choose',
                  hrefTrackKey(data.howWeChoose.href),
                )}
                className={textLinkClassName({ standalone: true })}
              >
                {t('howWeChooseLink')}
              </Link>
            </p>
          }
        />
      </div>

      {/* Sin precios válidos, sin enlaces por presupuesto (usuario, 14-12-2026; price-gate.ts). */}
      {data.budget.length > 0 && (
        <div className="mx-auto mt-8 max-w-page px-4 lg:mt-16 lg:px-8">
          <Carousel
            id="home-budget"
            title={t('budgetTitle')}
            layout="collections"
            items={data.budget.map((item) => (
              <CollectionLink key={item.title} item={item} trackZone="home-budget" />
            ))}
          />
        </div>
      )}

      <FeatureBlock
        background="photo"
        photo={data.howWeChoose.photo}
        photoPosition="feature"
        tall
        labelledBy="home-how"
      >
        <h2
          id="home-how"
          className="m-0 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg"
        >
          {data.howWeChoose.title}
        </h2>
        <p className="mt-3 mb-0 max-w-measure">
          {data.howWeChoose.textIsExample && <ExampleTag />}
          {data.howWeChoose.text}
        </p>
        <Link
          href={toLinkHref(data.howWeChoose.href)}
          data-track-id={trackId('home-how-we-choose', hrefTrackKey(data.howWeChoose.href))}
          className={textLinkClassName({ standalone: true })}
        >
          {data.howWeChoose.linkLabel}
        </Link>
      </FeatureBlock>

      {data.faq.length > 0 && (
        <div className="mx-auto mt-12 max-w-page px-4 lg:mt-16 lg:px-8">
          <FaqSection
            id="home-faq"
            title={data.faqTitle}
            items={data.faq}
            isExample={data.faqIsExample}
            questionHeadings
          />
        </div>
      )}
    </>
  );
}
