import { brandSignature } from '@repo/brand/brand';
import { getTranslations } from 'next-intl/server';

/** Firma (06 §7.3): "Actualizado el dd/mm/aaaa · Equipo {marca}" en metadato, con <time>. */
export async function Byline({ date }: { date: string }) {
  const t = await getTranslations('Byline');
  const [y, m, d] = date.split('-');
  return (
    <p className="mt-4 mb-0 text-xs text-text-meta">
      {t.rich('updated', {
        date: `${d}/${m}/${y}`,
        time: (chunks) => <time dateTime={date}>{chunks}</time>,
      })}{' '}
      · {brandSignature}
    </p>
  );
}
