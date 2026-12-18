import { brand } from '@repo/brand/brand';
import { longTitleLength, productTitle } from '@repo/core/content/title';
import { productIndexability } from '@repo/core/indexing/indexability';
import { DataTable } from '@repo/ui/data-table';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Example } from '@/components/atoms/Example';
import { IndexabilityLabel } from '@/components/atoms/IndexabilityLabel';
import { NextPageLink } from '@/components/atoms/NextPageLink';
import { PageTitle } from '@/components/atoms/PageTitle';
import { AlertLine } from '@/components/molecules/StatusMessage';
import { getPanelSource } from '@/lib/data/panel-source';
import { requireUser } from '@/lib/auth/session';
import { can } from '@/lib/auth/permissions';
import { buttonClassName } from '@repo/ui/button';

export const metadata: Metadata = { title: 'Productos' };

/**
 * Productos (09b §4): estado de cada ficha (borrador, básica, publicada, retirada) e indexable con
 * motivo. "Pasar a indexable" = aprobar su texto propio en la cola (enlace "Texto en revisión").
 */
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ desde?: string }>;
}) {
  // Sesión comprobada también en cada página, no solo en el proxy y el layout (13-security M-4).
  const user = await requireUser();
  const t = await getTranslations('Products');
  const source = getPanelSource();
  const { desde } = await searchParams;
  // 50 fichas por página y solo las revisiones de esas fichas (16-wpo A4).
  const page = await source.listProducts({ after: desde });
  const products = page.items;
  const queue = (await source.listQueue({ productIds: products.map((p) => p.id) })).items;
  const nextHref = page.nextCursor
    ? `/products?desde=${encodeURIComponent(page.nextCursor)}`
    : null;
  const pendingText = new Map(
    queue.flatMap((q) =>
      q.kind === 'page_revision' && q.target.kind === 'product'
        ? [[q.target.productId, q.id] as const]
        : [],
    ),
  );
  const c = (key: string) => t(`columns.${key}`);
  // Aviso de title largo también en fichas (usuario, 14-12-2026, 2 A; 17-qa B6): el title automático
  // de la ficha con " | {marca}", medido igual que en la web. Se acepta; se acorta a mano si se quiere.
  const longTitle = (name: string) => {
    const length = longTitleLength(productTitle(name), brand.name);
    return length ? (
      <span className="mt-1 block">
        <AlertLine>{t('longTitle', { count: length })}</AlertLine>
      </span>
    ) : null;
  };
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageTitle>{t('title')}</PageTitle>
        {can(user.role, 'load_sheet') && (
          <Link
            href="/products/upload"
            className={buttonClassName({ variant: 'secondary', size: 'md' })}
          >
            {t('upload')}
          </Link>
        )}
      </div>
      {products.length === 0 ? (
        <p className="m-0 text-md">{t('empty')}</p>
      ) : (
        <DataTable
          id="productos"
          caption={t('caption')}
          columns={['product', 'type', 'status', 'indexable', 'offers', 'amazon'].map(c)}
          rows={products.map((p) => {
            const review = pendingText.get(p.id);
            return {
              key: p.id,
              header: (
                <>
                  <Example show={p.isExample} />
                  {p.fields.name}
                  {longTitle(p.fields.name)}
                </>
              ),
              cells: [
                p.fields.typeLabel,
                t(`statuses.${p.status}`),
                <span key="index" className="flex flex-col gap-1">
                  <IndexabilityLabel
                    value={productIndexability({ ...p, hasAmazonButton: p.amazonOffers > 0 })}
                  />
                  {review && (
                    <Link
                      href={`/review/${review}`}
                      className="inline-flex min-h-tag items-center text-xs link-underline"
                    >
                      {t('pendingText')}
                    </Link>
                  )}
                </span>,
                <span key="o" className="tabular">
                  {p.activeOffers}
                </span>,
                <span key="a" className="tabular">
                  {p.amazonOffers}
                </span>,
              ],
            };
          })}
        />
      )}
      {nextHref && <NextPageLink href={nextHref} />}
    </>
  );
}
