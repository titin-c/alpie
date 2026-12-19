import { textLinkClassName } from '@repo/ui/text-link';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/molecules/Breadcrumbs';
import { PageTitle } from '@/components/molecules/PageTitle';
import { EntryLinks } from '@/components/organisms/EntryLinks';
import { ProductRow } from '@/components/organisms/ProductRow';
import { MyListView } from '@/components/organisms/my-list/MyListView';
import { MY_LIST_TITLE_ID, parseSavedIds } from '@/lib/my-list/saved-ids';
import { ClientMessages } from '@/i18n/client-messages';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { getHomePage } from '@/lib/data/get-home-page';
import { getSavedProducts } from '@/lib/data/get-saved-products';
import { withBrand } from '@/lib/seo/metadata';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ids?: string | string[] }>;
};

async function load({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return locale;
}

/**
 * Mi lista (`/mi-lista/?ids=…`; ronda 13, 18-qa P3 A): lo guardado con el corazón, que vive en el
 * dispositivo (fase 1, 02-ux §5). La isla lee la lista y pone sus ids en la URL; esta página pinta las
 * filas de esos ids en el servidor (el mismo ProductRow de los listados, sin enviar su código al
 * navegador). noindex y Disallow en robots.txt: no tiene contenido propio que posicionar.
 */
export async function generateMetadata(props: Props): Promise<Metadata> {
  await load(props);
  const t = await getTranslations('MyList');
  return {
    title: { absolute: withBrand(t('title')) },
    robots: { index: false, follow: true },
  };
}

export default async function MyListPage(props: Props) {
  const locale = await load(props);
  const ids = parseSavedIds((await props.searchParams).ids);
  const [t, tCommon, home, products] = await Promise.all([
    getTranslations('MyList'),
    getTranslations('Common'),
    getHomePage(locale),
    ids.length > 0 ? getSavedProducts(locale, ids) : Promise.resolve([]),
  ]);
  const rows: Record<string, ReactNode> = Object.fromEntries(
    products.map((product, index) => [
      product.id,
      <ProductRow key={product.id} product={product} priority={index < 2} />,
    ]),
  );
  const names = Object.fromEntries(products.map((p) => [p.id, p.name]));
  return (
    <div className="mx-auto max-w-page px-4 pt-4 pb-12 lg:px-8">
      <Breadcrumbs
        items={[{ label: tCommon('home'), href: { kind: 'home' } }]}
        lastIsCurrent={false}
        currentLabel={t('title')}
      />
      <PageTitle id={MY_LIST_TITLE_ID} tabIndex={-1} size="compact" className="mt-4">
        {t('title')}
      </PageTitle>
      <ClientMessages extra={['MyList']}>
        <MyListView
          requestedIds={ids}
          rows={rows}
          names={names}
          // E12 (02-ux §7): accesos para empezar. "Más vendidos" no se publica sin fuente válida
          // (CLAUDE.md); van los tres accesos de la portada (uno es "Para regalar"), como en la 404.
          emptyLinks={
            <>
              <EntryLinks items={home.entryLinks} flush />
              <Link
                href="/"
                className={textLinkClassName({ standalone: true, className: 'mt-4' })}
                data-track-id="my-list-empty-home"
              >
                {tCommon('home')}
              </Link>
            </>
          }
        />
      </ClientMessages>
    </div>
  );
}
