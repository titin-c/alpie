import { Checkbox } from '@repo/ui/checkbox';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SectionTitle } from '@/components/atoms/SectionTitle';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { Breadcrumb } from '@/components/molecules/Breadcrumb';
import { StatusMessage } from '@/components/molecules/StatusMessage';
import { SheetReport, sheetCounts } from '@/components/organisms/SheetReport';
import { requirePermission } from '@/lib/auth/session';
import { getPanelSourceName } from '@/lib/data/panel-source';
import { formatDateTime } from '@/lib/format/time';
import { getSheetUpload } from '@/lib/sheet/sheet-uploads';
import { confirmSheet } from '../actions';

export const metadata: Metadata = { title: 'Comprobación de la hoja' };

const RESULTS = ['loaded', 'already_used', 'failed', 'not_found'] as const;

/**
 * "Subir hoja", pasos 2 y 3: la comprobación fila a fila (nada guardado todavía) y la confirmación.
 * Tras cargar, la misma página muestra el informe de la carga.
 */
export default async function UploadReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ uploadId: string }>;
  searchParams: Promise<{ resultado?: string }>;
}) {
  await requirePermission('load_sheet');
  if (getPanelSourceName() !== 'supabase') notFound();
  const { uploadId } = await params;
  const upload = await getSheetUpload(uploadId);
  if (!upload) notFound();
  const t = await getTranslations('Upload');
  const { resultado } = await searchParams;
  const result = RESULTS.find((r) => r === resultado);
  const check = upload.checkReport;
  const n = sheetCounts(check);
  const held = check.missing.some((m) => !m.marked);
  const canLoad = upload.status === 'checked' && check.fatal.length === 0 && n.loadable > 0;

  return (
    <>
      <Breadcrumb href="/products" label={t('products')} />
      <PageTitle>{upload.status === 'loaded' ? t('loadedTitle') : t('checkTitle')}</PageTitle>
      <p className="m-0 text-sm">
        {t('fileMeta', {
          file: upload.fileName,
          who: upload.createdBy,
          when: formatDateTime(upload.createdAt),
        })}
      </p>
      {result === 'loaded' && <StatusMessage>{t('results.loaded')}</StatusMessage>}
      {result && result !== 'loaded' && (
        <StatusMessage tone="error">{t(`results.${result}`)}</StatusMessage>
      )}

      {upload.status === 'loaded' && upload.loadReport ? (
        <SheetReport report={upload.loadReport} id={upload.id} />
      ) : upload.status === 'failed' && upload.loadReport ? (
        <SheetReport report={upload.loadReport} id={upload.id} />
      ) : (
        <>
          {upload.status === 'checked' && <StatusMessage>{t('nothingSaved')}</StatusMessage>}
          <SheetReport report={check} id={upload.id} />
        </>
      )}

      {canLoad && (
        <section
          aria-labelledby="confirmar"
          className="flex max-w-measure flex-col gap-3 border-t border-text pt-4"
        >
          <SectionTitle id="confirmar">{t('confirmTitle')}</SectionTitle>
          <p className="m-0 text-md font-light">
            {t('confirmText', { loadable: n.loadable, errors: n.errors })}
          </p>
          <form action={confirmSheet} className="flex flex-col gap-3">
            <input type="hidden" name="uploadId" value={upload.id} />
            {held && <Checkbox name="allowMassMissing" label={t('allowMassMissing')} />}
            <div>
              <SubmitButton>{t('confirm', { count: n.loadable })}</SubmitButton>
            </div>
          </form>
        </section>
      )}
      <p className="m-0 text-sm">
        <Link href="/products/upload" className="link-underline">
          {t('another')}
        </Link>
      </p>
    </>
  );
}
