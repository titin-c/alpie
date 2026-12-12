'use client';

import { useTranslations } from 'next-intl';
import type { CarouselLabels } from './CarouselTrack';

/** Textos del carrusel en una isla de cliente (necesita el espacio `Carousel` en ClientMessages). */
export function useCarouselLabels(): CarouselLabels {
  const t = useTranslations('Carousel');
  return {
    roleDescription: t('roleDescription'),
    previous: t('previous'),
    next: t('next'),
    pause: t('pause'),
    resume: t('resume'),
    status: t('status', { from: '{from}', to: '{to}', total: '{total}' }),
  };
}
