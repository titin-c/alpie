import { useLocale, useTranslations } from 'next-intl';
import type { SummaryPrice } from '@repo/db/catalog-types';
import { cx } from '@repo/ui/cx';
import { formatPriceCents } from '@/lib/format/price';
import { PriceCheck } from '../molecules/PriceCheck';

type PriceProps = {
  price: SummaryPrice;
  /** Datos de ejemplo: nunca una cifra ("00,00 €", como el boceto). */
  isExample: boolean;
  className?: string;
};

/**
 * Precio de un producto en listas (06 §7.2 Precio): "Desde X €" + comprobación, 15 px 600 con
 * cifras tabulares; sin cifra (Amazon sin API): "Precio: consúltalo en Amazon" (14 px 500).
 * Solo precios válidos: el estado viene ya calculado (product_price_summary). Sin directiva: sirve
 * en el servidor y en las filas que pinta el navegador.
 */
export function Price({ price, isExample, className }: PriceProps) {
  const t = useTranslations('Price');
  const locale = useLocale();
  if (price.kind === 'none') return null;
  if (price.kind === 'amazon') {
    return <p className={cx('m-0 text-sm font-medium', className)}>{t('amazonNoFigure')}</p>;
  }
  const figure = isExample ? t('examplePrice') : formatPriceCents(price.fromCents, locale);
  return (
    <p
      className={cx(
        'm-0 flex flex-wrap items-center gap-2 text-product font-semibold tabular',
        className,
      )}
    >
      <span>{t('from', { price: figure })}</span>
      <PriceCheck checkedAt={price.checkedAt} stale={price.status === 'may_have_changed'} />
    </p>
  );
}
