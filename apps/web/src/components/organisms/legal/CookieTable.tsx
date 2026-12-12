import { getTranslations } from 'next-intl/server';
import { ExampleTag } from '../../atoms/ExampleTag';
import { PendingValue } from '../../atoms/PendingValue';
import { cookieList } from '@/lib/legal/cookie-list';
import { DataTable } from '../DataTable';

/** Tabla de cookies de /cookies/ (boceto §11): lista "Relleno" hasta la revisión legal. */
export async function CookieTable() {
  const t = await getTranslations('Legal.cookies');
  return (
    <>
      <DataTable
        id="legal-cookie-list"
        caption={
          <>
            {t('tableCaption')} <ExampleTag kind="placeholder" />
          </>
        }
        columns={[t('colName'), t('colPurpose'), t('colDuration'), t('colOwner')]}
        rows={cookieList.map((row) => ({
          key: row.name,
          header: row.name,
          cells: [
            t(row.purpose),
            row.duration ?? <PendingValue label={t('duration')} />,
            t(row.owner),
          ],
        }))}
      />
      <p className="mt-2 max-w-measure text-xs text-text-meta">{t('tableNote')}</p>
    </>
  );
}
