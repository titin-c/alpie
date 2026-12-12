'use client';

import { Scales } from '@phosphor-icons/react/dist/ssr/Scales';
import { Icon } from '@repo/ui/icon';
import { IconButton } from '@repo/ui/icon-button';
import { useTranslations } from 'next-intl';
import { trackId } from '@/lib/analytics/track-id';

type CompareButtonProps = {
  productId: string;
  productName: string;
  pressed: boolean;
  onToggle: () => void;
};

/**
 * "Comparar" de cada fila (usuario, 08-12-2026, PENDIENTES §18.2): botón de icono de 44 px bajo el
 * corazón de Guardar, siempre visible (ya no hace falta activar un modo Comparar). Icono Phosphor
 * Light "scales" (balanza: comparar pesando dos cosas). Nombre accesible "Comparar: {producto}" (como
 * "Guardar en mi lista: {producto}") y aria-pressed; elegido, relleno de negro con el icono en blanco
 * y foco de anillo separado (como el Botón pulsado). Marcar el primero hace aparecer la bandeja.
 */
export function CompareButton({ productId, productName, pressed, onToggle }: CompareButtonProps) {
  const t = useTranslations('Compare');
  return (
    <IconButton
      label={t('compareProduct', { product: productName })}
      aria-pressed={pressed}
      onClick={onToggle}
      data-track-id={trackId(pressed ? 'compare-remove' : 'compare-add', productId)}
      appearance="toggle"
    >
      <Icon icon={Scales} size="lg" />
    </IconButton>
  );
}
