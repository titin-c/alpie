import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { cx } from '@repo/ui/cx';
import { CarouselTrack } from './CarouselTrack';

type CarouselProps = {
  id: string;
  title: string;
  /** Si el título no se ve (galería de la ficha), el nombre va en aria-label. */
  hideTitle?: boolean;
  items: ReactNode[];
  /** products: 4 por vista en escritorio; collections: 5; gallery: 1 a todo el ancho. */
  layout?: 'products' | 'collections' | 'gallery';
  /** Dentro de un bloque negro: barra verde, controles blancos. */
  onDark?: boolean;
  /** Solo "Ideas por edad" avanza solo (cada 5 s) y lleva Pausar/Reanudar (06 §7.4). */
  autoAdvance?: boolean;
  footer?: ReactNode;
};

/**
 * Carrusel (06 §7.4, C-01; un solo componente): section con aria-roledescription y nombre; pista
 * con scroll-snap; pie con posición "1–4 / 8", barra de progreso de 2 px y flechas de 32 px; región
 * de estado "Mostrando 1 a 4 de 8". El contenido va en el HTML del servidor; solo la pista es cliente.
 */
export async function Carousel({
  id,
  title,
  hideTitle = false,
  items,
  layout = 'products',
  onDark = false,
  autoAdvance = false,
  footer,
}: CarouselProps) {
  const t = await getTranslations('Carousel');
  const titleId = `${id}-title`;
  return (
    <section
      aria-roledescription={t('roleDescription')}
      aria-labelledby={hideTitle ? undefined : titleId}
      aria-label={hideTitle ? title : undefined}
      className={cx(onDark && 'dark-context')}
    >
      {!hideTitle && (
        <h2
          id={titleId}
          className="mt-0 mb-4 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg"
        >
          {title}
        </h2>
      )}
      <CarouselTrack
        id={id}
        layout={layout}
        onDark={onDark}
        autoAdvance={autoAdvance}
        labels={{
          previous: t('previous'),
          next: t('next'),
          pause: t('pause'),
          resume: t('resume'),
          // Plantilla con los huecos intactos: t.raw no funciona con mensajes precompilados
          // (fallaba en `next dev`); CarouselTrack los rellena.
          status: t('status', { from: '{from}', to: '{to}', total: '{total}' }),
        }}
      >
        {items}
      </CarouselTrack>
      {footer}
    </section>
  );
}
