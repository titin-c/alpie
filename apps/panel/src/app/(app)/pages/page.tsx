import { pageIndexability } from '@repo/core/indexing/indexability';
import { cx } from '@repo/ui/cx';
import { DataTable } from '@repo/ui/data-table';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Example } from '@/components/atoms/Example';
import { IndexabilityLabel } from '@/components/atoms/IndexabilityLabel';
import { NextPageLink } from '@/components/atoms/NextPageLink';
import { PageTitle } from '@/components/atoms/PageTitle';
import { getPanelSource } from '@/lib/data/panel-source';
import { requireUser } from '@/lib/auth/session';

export const metadata: Metadata = { title: 'Páginas' };

/**
 * Páginas (09b §4): inventario con publicada sí/no e indexable con motivo. Filtro "No indexable".
 * Cada página abre su editor por bloques (ronda 12).
 */
export default async function PagesPage({
  searchParams,
}: {
  searchParams: Promise<{ filtro?: string; desde?: string }>;
}) {
  // Sesión comprobada también en cada página, no solo en el proxy y el layout (13-security M-4).
  await requireUser();
  const t = await getTranslations('Pages');
  const tc = await getTranslations('Common');
  const { filtro, desde } = await searchParams;
  const notIndexable = filtro === 'no-indexables';
  // 50 por página, con el filtro en la fuente (16-wpo A4).
  const page = await getPanelSource().listPages({ notIndexable, after: desde });
  const shown = page.items.map((p) => ({ page: p, index: pageIndexability(p) }));
  const nextHref = page.nextCursor
    ? `/pages?${new URLSearchParams({ ...(notIndexable ? { filtro: 'no-indexables' } : {}), desde: page.nextCursor })}`
    : null;
  const c = (key: string) => t(`columns.${key}`);
  const tab = (href: string, label: string, current: boolean) => (
    <li>
      <Link
        href={href}
        aria-current={current ? 'true' : undefined}
        className={cx(
          'inline-flex min-h-button-md items-center border px-3 text-sm no-underline focus-control',
          current
            ? 'border-action bg-action text-on-action'
            : 'border-text text-text hover:bg-surface-subtle',
        )}
      >
        {label}
      </Link>
    </li>
  );
  return (
    <>
      <PageTitle>{t('title')}</PageTitle>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {tab('/pages', t('showAll'), filtro !== 'no-indexables')}
        {tab('/pages?filtro=no-indexables', t('filterNotIndexable'), filtro === 'no-indexables')}
      </ul>
      {shown.length === 0 ? (
        <p className="m-0 text-md">{t('empty')}</p>
      ) : (
        <DataTable
          id="paginas"
          caption={t('caption')}
          columns={['page', 'kind', 'path', 'published', 'indexable', 'keyword', 'products'].map(c)}
          rows={shown.map(({ page, index }) => ({
            key: page.id,
            header: (
              <Link href={`/pages/${page.id}`} className="link-underline">
                <Example show={page.isExample} />
                {page.title}
              </Link>
            ),
            cells: [
              t(`kinds.${page.kind}`),
              <span key="path" className="break-all">
                {page.path}
              </span>,
              tc(page.published ? 'yes' : 'no'),
              <IndexabilityLabel key="index" value={index} />,
              page.primaryKeyword,
              <span key="n" className="tabular">
                {page.kind === 'guide' ? tc('none') : page.productCount}
              </span>,
            ],
          }))}
        />
      )}
      {nextHref && <NextPageLink href={nextHref} />}
    </>
  );
}
