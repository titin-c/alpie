'use client';

import { ArrowsLeftRight } from '@phosphor-icons/react/dist/ssr/ArrowsLeftRight';
import { Button } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { useTranslations } from 'next-intl';
import { trackId } from '@/lib/analytics/track-id';

type CompareButtonProps = {
  productId: string;
  productName: string;
  pressed: boolean;
  onToggle: () => void;
};

/**
 * "Comparar" de cada fila en el modo comparar (boceto .fila-btn; 08-ui §2.2): botón compacto de
 * contorno con aria-pressed (relleno de negro si está elegido) y el nombre del producto solo para
 * lectores de pantalla. Solo se pinta mientras el modo está activo.
 */
export function CompareButton({ productId, productName, pressed, onToggle }: CompareButtonProps) {
  const t = useTranslations('Compare');
  return (
    <Button
      variant="secondary"
      size="md"
      aria-pressed={pressed}
      icon={<Icon icon={ArrowsLeftRight} />}
      onClick={onToggle}
      data-track-id={trackId(pressed ? 'compare-remove' : 'compare-add', productId)}
    >
      {t('compare')}
      <span className="sr-only">{t('productSr', { product: productName })}</span>
    </Button>
  );
}
