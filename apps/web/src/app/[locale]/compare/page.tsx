import { brand } from '@repo/brand/brand';
import type { Href } from '@repo/db/catalog-types';
import { textLinkClassName } from '@repo/ui/text-link';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/molecules/Breadcrumbs';
import { StatusMessage } from '@/components/molecules/StatusMessage';
import { CompareView } from '@/components/organisms/compare/CompareView';
import { ClientMessages } from '@/i18n/client-messages';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { parseCompareIds, parseFromPath } from '@/lib/compare/compare-tray';
import { getComparePage } from '@/lib/data/get-compare-page';
import { getPriceCoverage } from '@/lib/data/get-price-coverage';
import { pricesHidden } from '@/lib/data/price-gate';
import { withBrand } from '@/lib/seo/metadata';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ids?: string | string[]; desde?: string | string[] }>;
};

async function load({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const query = await searchParams;
  const ids = parseCompareIds(query.ids);
  const data = ids.length > 0 ? await getComparePage(locale, ids) : null;
  return { locale, data, from: parseFromPath(query.desde) };
}

/**
 * Comparador (`/comparar/?ids=…`; 08-ui "Comparador", boceto 7). noindex (y Disallow en robots.txt):
 * sin texto SEO ni JSON-LD, H1 funcional. Página dinámica: depende de los ids de la URL.
 */
export async function generateMetadata(props: Props): Promise<Metadata> {
  const { data } = await load(props);
  const t = await getTranslations('Compare');
  return {
    title: { absolute: withBrand(data ? t('pageTitle', { plural: data.plural }) : t('compare')) },
    robots: { index: false, follow: true },
  };
}

export default async function ComparePage(props: Props) {
  const { locale, data, from } = await load(props);
  const t = await getTranslations('Compare');
  const tCommon = await getTranslations('Common');
  if (!data) {
    // Enlace sin ningún id válido: no diseñado; provisional, estado de error con enlace a la
    // portada (08-ui, "Para PENDIENTES").
    return (
      <StatusMessage title={t('compare')} text={t('invalidLink')}>
        <title>{`${t('compare')} | ${brand.name}`}</title>
        <Link
          href="/"
          className={textLinkClassName({ standalone: true })}
          data-track-id="compare-invalid-home"
        >
          {tCommon('home')}
        </Link>
      </StatusMessage>
    );
  }
  const addMoreHref: Href = from ? { kind: 'path', path: from } : data.listHref;
  return (
    <div className="mx-auto max-w-page px-4 pt-4 pb-12 lg:px-8">
      <Breadcrumbs items={data.breadcrumbs} lastIsCurrent={false} currentLabel={t('compare')} />
      <div className="mt-4">
        <ClientMessages extra={['Product']}>
          <CompareView
            key={data.products.map(({ product }) => product.id).join(',')}
            data={data}
            addMoreHref={addMoreHref}
            priceRow={!pricesHidden(await getPriceCoverage(locale))}
          />
        </ClientMessages>
      </div>
    </div>
  );
}
