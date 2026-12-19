import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Breadcrumb } from '@/components/molecules/Breadcrumb';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { StatusMessage } from '@/components/molecules/StatusMessage';
import { SheetGuide } from '@/components/organisms/SheetGuide';
import { requirePermission } from '@/lib/auth/session';
import { getPanelSourceName } from '@/lib/data/panel-source';
import { getCatalogGuide } from '@/lib/sheet/sheet-uploads';

export const metadata: Metadata = { title: 'Subir hoja' };

const ERRORS = ['missing', 'empty', 'too_large', 'bad_type', 'no_database'] as const;

/**
 * "Subir hoja" (ronda 11A), paso 1: elegir el archivo. Se comprueba sin guardar nada y después se ve
 * el resultado fila a fila antes de confirmar la carga (paso 2, [uploadId]/page.tsx).
 */
export default async function UploadPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePermission('load_sheet');
  const t = await getTranslations('Upload');
  const { error } = await searchParams;
  const known = ERRORS.find((e) => e === error);
  const hasDatabase = getPanelSourceName() === 'supabase';
  const guide = hasDatabase ? await getCatalogGuide() : null;
  return (
    <>
      <Breadcrumb href="/products" label={t('products')} />
      <PageTitle>{t('title')}</PageTitle>
      <p className="m-0 max-w-measure text-md font-light">{t('intro')}</p>
      {!hasDatabase ? (
        <StatusMessage>{t('errors.no_database')}</StatusMessage>
      ) : (
        <form
          action="/products/upload/check"
          method="post"
          encType="multipart/form-data"
          className="flex max-w-measure flex-col gap-4"
        >
          {known && <StatusMessage tone="error">{t(`errors.${known}`)}</StatusMessage>}
          <div className="flex flex-col gap-1">
            <label htmlFor="sheet" className="text-sm font-semibold">
              {t('file')}
            </label>
            <p id="sheet-hint" className="m-0 text-xs font-normal">
              {t('fileHint')}
            </p>
            <input
              id="sheet"
              name="sheet"
              type="file"
              required
              accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
              aria-describedby="sheet-hint"
              aria-invalid={known ? true : undefined}
              className="block min-h-control w-full border border-border-control bg-background px-4 py-2 text-md font-light focus-control"
            />
          </div>
          <div>
            <SubmitButton>{t('check')}</SubmitButton>
          </div>
          <p className="m-0 text-sm font-light">{t('rulesNote')}</p>
        </form>
      )}
      {guide && <SheetGuide guide={guide} />}
    </>
  );
}
