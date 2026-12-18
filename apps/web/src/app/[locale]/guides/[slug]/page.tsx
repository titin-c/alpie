import type { ContentPageData, GuidePageData, Href } from '@repo/db/catalog-types';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { GiftTemplate } from '@/components/templates/GiftTemplate';
import { NotFoundResponse } from '@/components/templates/NotFoundTemplate';
import { GuideTemplate } from '@/components/templates/GuideTemplate';
import { ListingTemplate } from '@/components/templates/ListingTemplate';
import { routing } from '@/i18n/routing';
import { getContentPage, listContentSlugs } from '@/lib/data/get-content';
import { buildBreadcrumbs } from '@/lib/seo/breadcrumbs';
import { collectionJsonLd, giftJsonLd, guideJsonLd } from '@/lib/seo/json-ld/content';
import { buildMetadata } from '@/lib/seo/metadata';
import { notFoundMetadata } from '@/lib/seo/not-found-metadata';
import { safeDecode } from '@/lib/routing/safe-decode';

// Contenido de `/guias/{slug}/` (ARCHITECTURE.md §2): guías, regalos y listas. Se compilan por
// adelantado (son pocas y muy enlazadas); las nuevas, la primera vez que se piden (ISR).
export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const slugs = await listContentSlugs(params.locale as (typeof routing.locales)[number]);
  return slugs.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(params: Props['params']) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const decoded = safeDecode(slug);
  // Contenido que no existe: la página pinta la 404 (NotFoundResponse; ronda 11B), sin notFound().
  const data = decoded === null ? null : await getContentPage(locale, decoded);
  if (decoded === null || !data) return { locale, missing: true as const };
  return { locale, slug: decoded, data, missing: false as const };
}

const hrefOf = (slug: string): Href => ({ kind: 'content', slug });

const isGuide = (data: ContentPageData): data is GuidePageData =>
  data.kind === 'guide' || data.kind === 'static';

/** Guías y listas son artículos (og:type article; 03 §7.4); regalos, colección. */
const ogTypeOf = (data: ContentPageData) => (data.kind === 'gift' ? 'website' : 'article');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const loaded = await load(params);
  if (loaded.missing) return notFoundMetadata(loaded.locale);
  const { locale, slug, data } = loaded;
  return buildMetadata({ seo: data.seo, href: hrefOf(slug), locale, ogType: ogTypeOf(data) });
}

export default async function ContentPage({ params }: Props) {
  const loaded = await load(params);
  if (loaded.missing) return <NotFoundResponse locale={loaded.locale} />;
  const { locale, slug, data } = loaded;
  const { jsonLd } = buildBreadcrumbs(data.breadcrumbs, locale);
  const title = data.seo.title;
  const graph =
    data.kind === 'gift'
      ? giftJsonLd(data, title, jsonLd, locale)
      : isGuide(data)
        ? guideJsonLd(data, title, jsonLd, locale)
        : collectionJsonLd(data, title, jsonLd, locale, hrefOf(slug));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph }} />
      {data.kind === 'gift' ? (
        <GiftTemplate data={data} />
      ) : isGuide(data) ? (
        <GuideTemplate data={data} />
      ) : (
        <ListingTemplate data={data} />
      )}
    </>
  );
}
