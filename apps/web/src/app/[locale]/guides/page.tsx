import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ContentIndexTemplate } from '@/components/templates/ContentIndexTemplate';
import { routing } from '@/i18n/routing';
import { getContentIndex } from '@/lib/data/get-content';
import { buildBreadcrumbs } from '@/lib/seo/breadcrumbs';
import { contentIndexJsonLd } from '@/lib/seo/json-ld/content';
import { buildMetadata } from '@/lib/seo/metadata';

// Índice `/guias/` (ARCHITECTURE.md §2): estático, revalidado cada hora.
export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

async function load(params: Props['params']) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return { locale, data: await getContentIndex(locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, data } = await load(params);
  return buildMetadata({ seo: data.seo, href: { kind: 'contentIndex' }, locale });
}

export default async function ContentIndexPage({ params }: Props) {
  const { locale, data } = await load(params);
  const { jsonLd } = buildBreadcrumbs(data.breadcrumbs, locale);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: contentIndexJsonLd(data, data.seo.title, jsonLd, locale),
        }}
      />
      <ContentIndexTemplate data={data} />
    </>
  );
}
