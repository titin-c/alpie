import { Ruler } from '@phosphor-icons/react/dist/ssr/Ruler';
import type { GiftPageData } from '@repo/db/catalog-types';
import { Icon } from '@repo/ui/icon';
import { Tag } from '@repo/ui/tag';
import { textLinkClassName } from '@repo/ui/text-link';
import { getTranslations } from 'next-intl/server';
import { ClientMessages } from '@/i18n/client-messages';
import { toLinkHref } from '@/i18n/href';
import { Link } from '@/i18n/navigation';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import { ExampleTag } from '../atoms/ExampleTag';
import { Photo } from '../atoms/Photo';
import { Price } from '../atoms/Price';
import { ProductImage } from '../atoms/ProductImage';
import { Breadcrumbs } from '../molecules/Breadcrumbs';
import { CollectionLink } from '../molecules/CollectionLink';
import { PageTitle } from '../molecules/PageTitle';
import { ProductTags } from '../molecules/ProductTags';
import { ProductTile } from '../molecules/ProductTile';
import { SharePanel } from '../molecules/SharePanel';
import { Carousel } from '../organisms/carousel/Carousel';
import { FaqSection } from '../organisms/FaqSection';
import { FeatureBlock } from '../organisms/FeatureBlock';
import { ProductRow } from '../organisms/ProductRow';
import { GiftIdeasLazy as GiftIdeas } from '../organisms/gifts/GiftIdeasLazy';
import { pageTopic } from '@/lib/seo/topic';

/**
 * Regalos por edad o para quién (boceto 4, 08-ui §2.4; CLAUDE.md): migas, H1 de SEO con Compartir,
 * foto, tramos de precio e ideas con la Ruleta (isla GiftIdeas), "Si no sabes su talla" en negro,
 * "Otras edades y para quién" y preguntas frecuentes. Sin título comercial ni "¿Cuánto quieres
 * gastar?" sobre los tramos (CLAUDE.md, "menos ruido").
 */
export async function GiftTemplate({ data }: { data: GiftPageData }) {
  const t = await getTranslations('Gifts');
  const tSize = await getTranslations('SizeKind');
  const ideas = [
    ...new Map(
      [...data.featured, ...data.sections.flatMap((s) => s.products)].map((p) => [p.id, p]),
    ).values(),
  ];
  return (
    <>
      <div className="mx-auto max-w-page px-4 pt-4 lg:px-8">
        <Breadcrumbs items={data.breadcrumbs} lastIsCurrent />
        {/* Cabecera compacta (boceto .heroe--compacto): la foto, solo en escritorio, a la derecha. */}
        <div className="mt-2 mb-6 flex items-start gap-4 lg:gap-8">
          <div className="flex min-w-0 flex-1 items-start justify-between gap-4">
            <PageTitle size="compact">{data.h1}</PageTitle>
            <div className="shrink-0">
              <SharePanel title={data.h1} trackZone="gifts" />
            </div>
          </div>
          {data.photo && (
            <div className="relative hidden aspect-photo w-hero-photo shrink-0 overflow-hidden lg:block">
              <Photo photo={data.photo} sizes="320px" eager />
            </div>
          )}
        </div>
      </div>

      <ClientMessages extra={['Gifts', 'Carousel']}>
        <GiftIdeas
          tiles={Object.fromEntries(
            ideas.map((p) => [p.id, <ProductTile key={p.id} product={p} />]),
          )}
          rows={Object.fromEntries(
            data.featured.map((p, i) => [
              p.id,
              <ProductRow key={p.id} product={p} priority={i === 0} />,
            ]),
          )}
          rouletteViews={Object.fromEntries(
            ideas
              .filter((p) => data.rouletteIds.includes(p.id))
              .map((p) => [
                p.id,
                {
                  image: (
                    <ProductImage
                      image={p.image}
                      typeLabel={p.typeLabel}
                      sizes="96px"
                      className="size-row-image shrink-0"
                    />
                  ),
                  name: (
                    <Link
                      href={{ pathname: '/product/[slug]', params: { slug: p.slug } }}
                      data-track-id={trackId('gift-roulette', `product-${p.slug}`)}
                      className="text-current no-underline hover:underline"
                    >
                      {p.isExample && <ExampleTag />}
                      {p.name}
                    </Link>
                  ),
                  tags: <ProductTags sizeKind={p.sizeKind} />,
                  price: <Price price={p.price} isExample={p.isExample} />,
                },
              ]),
          )}
          tiers={data.tiers}
          featured={data.featured}
          sections={data.sections}
          rouletteIds={data.rouletteIds}
          rouletteAudience={data.rouletteAudience}
        />
      </ClientMessages>

      {data.sizeGuide && (
        <FeatureBlock background="dark" labelledBy="gift-size-title">
          <h2
            id="gift-size-title"
            className="m-0 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg"
          >
            {t('sizeTitle')}
          </h2>
          <p className="mt-4 mb-0 max-w-measure">
            {t.rich('sizeText', {
              tag: () => <Tag icon={<Icon icon={Ruler} size="sm" />}>{tSize('mustKnow')}</Tag>,
              link: (chunks) => (
                <Link
                  href={toLinkHref(data.sizeGuide!.href)}
                  data-track-id={trackId('gift-size', hrefTrackKey(data.sizeGuide!.href))}
                  className={textLinkClassName()}
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </FeatureBlock>
      )}

      {data.others.length > 0 && (
        <div className="mx-auto mt-12 max-w-page px-4 lg:mt-16 lg:px-8">
          <Carousel
            id="gift-others"
            title={t('othersTitle')}
            layout="collections"
            items={data.others.map((item) => (
              <CollectionLink key={item.title} item={item} trackZone="gift-others" />
            ))}
          />
        </div>
      )}

      {data.faq.length > 0 && (
        <div className="mx-auto mt-12 max-w-page px-4 pb-16 lg:mt-16 lg:px-8">
          <FaqSection
            id="gift-faq"
            title={t('faqTitle', { topic: pageTopic(data.h1) })}
            items={data.faq}
            isExample={data.faqIsExample}
          />
        </div>
      )}
    </>
  );
}
