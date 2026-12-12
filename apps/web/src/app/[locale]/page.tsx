import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { HomeTemplate } from '@/components/templates/HomeTemplate';
import { routing } from '@/i18n/routing';
import { getHomePage } from '@/lib/data/get-home-page';
import { homeJsonLd } from '@/lib/seo/json-ld/home';
import { buildMetadata, withBrand } from '@/lib/seo/metadata';

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

async function load(params: Props['params']) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return { locale, data: await getHomePage(locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, data } = await load(params);
  return buildMetadata({
    seo: data.seo,
    href: { kind: 'home' },
    locale,
  });
}

export default async function HomePage({ params }: Props) {
  const { locale, data } = await load(params);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: homeJsonLd(data, withBrand(data.seo.title), locale) }}
      />
      <HomeTemplate data={data} />
    </>
  );
}
