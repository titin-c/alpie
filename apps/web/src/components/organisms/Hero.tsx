import type { PhotoKey } from '@repo/db/catalog-types';
import { Photo, PhotoCredit } from '../atoms/Photo';

type HeroProps = {
  /** H1 de SEO, como antetítulo (06 §3.4). */
  h1: string;
  /** Título comercial, en un <p> (nunca encabezado). */
  commercialTitle: string;
  intro: string;
  photo: PhotoKey;
};

/**
 * Héroe de portada (06 §7.4): foto a sangre con velo, antetítulo H1 blanco (300, mayúsculas,
 * espaciado), título comercial display en mayúsculas y texto de 16 px. La cabecera va encima,
 * transparente (data-header-over-photo), con un oscurecido arriba (boceto aprobado).
 */
export function Hero({ h1, commercialTitle, intro, photo }: HeroProps) {
  return (
    <div
      data-header-over-photo
      data-dark-section
      className="relative flex min-h-hero items-end header-scrim lg:min-h-hero-lg dark-context photo-context"
    >
      <Photo photo={photo} scrim priority sizes="100vw" position="hero" />
      <div className="relative z-10 mx-auto w-full max-w-page px-4 pt-hero-offset pb-8 lg:px-8 lg:pb-12">
        <hgroup className="max-w-hero-text">
          <h1 className="m-0 text-xs font-light uppercase tracking-kicker lg:text-md">{h1}</h1>
          <p className="mt-3 mb-0 text-display font-semibold uppercase tracking-display lg:text-display-lg">
            {commercialTitle}
          </p>
        </hgroup>
        <p className="mt-3 mb-0 max-w-measure text-md">{intro}</p>
      </div>
      <PhotoCredit photo={photo} placement="bottom" />
    </div>
  );
}
