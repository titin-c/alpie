import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SearchTemplate } from '@/components/templates/SearchTemplate';
import { routing } from '@/i18n/routing';
import { cleanQuery, getSearchSettings, searchCatalog } from '@/lib/data/get-search';
import { withBrand } from '@/lib/seo/metadata';

// Resultados del buscador (`/buscar/?q=`; 02-ux F6, boceto §9 b): dependen de la búsqueda, así que se
// pintan al pedirlos (los datos salen de la caché por búsqueda). noindex, follow y bloqueada en
// robots.txt (03 §7.8).
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function load({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const sp = await searchParams;
  return {
    locale,
    query: cleanQuery(sp.q),
    exact: sp.exacta === '1',
    showAll: sp.ver === 'todos',
  };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, query } = await load(props);
  const t = await getTranslations({ locale, namespace: 'Search' });
  return {
    title: { absolute: withBrand(query ? t('resultsTitle', { query }) : t('title')) },
    description: t('metaDescription'),
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage(props: Props) {
  const { locale, query, exact, showAll } = await load(props);
  const [results, settings] = await Promise.all([
    query ? searchCatalog(locale, query, exact) : Promise.resolve(null),
    getSearchSettings(locale),
  ]);
  return (
    <SearchTemplate
      query={query}
      exact={exact}
      showAll={showAll}
      results={results}
      settings={settings}
    />
  );
}
