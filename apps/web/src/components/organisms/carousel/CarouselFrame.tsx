import type { ReactNode } from 'react';
import { cx } from '@repo/ui/cx';
import { CarouselTrack, type CarouselLabels } from './CarouselTrack';

export type CarouselFrameProps = {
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
  labels: CarouselLabels;
};

/**
 * Marco del Carrusel (06 §7.4, C-01): section con aria-roledescription y nombre, título y pista.
 * Sin directiva ni textos propios: lo usan Carousel (servidor, con sus textos) y las islas de cliente
 * que pintan carruseles (regalos, al elegir un tramo), con los mismos textos.
 */
export function CarouselFrame({
  id,
  title,
  hideTitle = false,
  items,
  layout = 'products',
  onDark = false,
  autoAdvance = false,
  footer,
  labels,
}: CarouselFrameProps) {
  const titleId = `${id}-title`;
  return (
    <section
      aria-roledescription={labels.roleDescription}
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
        labels={labels}
      >
        {items}
      </CarouselTrack>
      {footer}
    </section>
  );
}
