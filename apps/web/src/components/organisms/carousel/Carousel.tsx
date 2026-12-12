import { getTranslations } from 'next-intl/server';
import { CarouselFrame, type CarouselFrameProps } from './CarouselFrame';

type CarouselProps = Omit<CarouselFrameProps, 'labels'>;

/**
 * Carrusel (06 §7.4, C-01; un solo componente): section con aria-roledescription y nombre; pista
 * con scroll-snap; pie con posición "1–4 / 8", barra de progreso de 2 px y flechas de 32 px; región
 * de estado "Mostrando 1 a 4 de 8". El contenido va en el HTML del servidor; solo la pista es cliente.
 * En una isla de cliente, CarouselFrame con useCarouselLabels.
 */
export async function Carousel(props: CarouselProps) {
  const t = await getTranslations('Carousel');
  return (
    <CarouselFrame
      {...props}
      labels={{
        roleDescription: t('roleDescription'),
        previous: t('previous'),
        next: t('next'),
        pause: t('pause'),
        resume: t('resume'),
        // Plantilla con los huecos intactos: t.raw no funciona con mensajes precompilados
        // (fallaba en `next dev`); CarouselTrack los rellena.
        status: t('status', { from: '{from}', to: '{to}', total: '{total}' }),
      }}
    />
  );
}
