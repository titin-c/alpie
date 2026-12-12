import { cx } from '@repo/ui/cx';
import { useTranslations } from 'next-intl';

type AffiliateNoteProps = {
  /**
   * footer: la frase general del pie ("…desde nuestros enlaces…"), en todas las páginas.
   * offers: junto a los botones "Ver en la tienda" ("…desde estos enlaces…"), bajo la tabla de
   *   ofertas de la ficha y bajo la tabla del comparador.
   */
  placement: 'footer' | 'offers';
  className?: string;
};

/**
 * Frase de afiliación (LSSI art. 20; PENDIENTES §18.5). Una sola vez por pantalla (usuario,
 * 12-12-2026, ronda 5, pregunta 6 B): si la página pinta la de `offers`, la del pie se oculta
 * (base.css, `[data-affiliate]`). El pie está en el layout y no sabe qué página tiene debajo, así que
 * la variante la decide la propia página al pintar su frase. Sin directiva: servidor y cliente.
 */
export function AffiliateNote({ placement, className }: AffiliateNoteProps) {
  const t = useTranslations(placement === 'footer' ? 'SiteFooter' : 'Product');
  return (
    <p data-affiliate={placement} className={cx('mb-0 text-xs text-text-meta', className)}>
      {t('affiliate')}
    </p>
  );
}
