import type { PhotoKey } from '@repo/db/catalog-types';
import type { ReactNode } from 'react';
import { cx } from '@repo/ui/cx';
import { Photo, PhotoCredit } from '../atoms/Photo';

type FeatureBlockProps = {
  background: 'dark' | 'photo';
  photo?: PhotoKey;
  photoPosition?: 'center' | 'season' | 'feature';
  /** Aire grande arriba (bloques de foto con título grande: temporada, "Cómo elegimos"). */
  tall?: boolean;
  labelledBy?: string;
  children: ReactNode;
};

/**
 * Bloque destacado (06 §7.4): a sangre, contenido en la rejilla (16/32 px); negro o con foto
 * (velo-foto, crédito arriba a la derecha). Dentro, botón primario blanco y foco blanco (contexto
 * oscuro). Nunca listas de productos sobre foto. Dos bloques oscuros seguidos van pegados, sin aire
 * blanco entre ellos (usuario, 08-12-2026): la regla está en el bloque, no en cada página.
 */
export function FeatureBlock({
  background,
  photo,
  photoPosition = 'center',
  tall = false,
  labelledBy,
  children,
}: FeatureBlockProps) {
  const Tag = labelledBy ? 'section' : 'div';
  return (
    <Tag
      aria-labelledby={labelledBy}
      data-dark-section
      className={cx(
        // Pegado al bloque oscuro anterior, sin aire blanco (after-dark, base.css; §18.4).
        'relative mt-8 text-text-on-dark dark-context lg:mt-16 after-dark:mt-0 lg:after-dark:mt-0',
        background === 'dark' ? 'bg-surface-dark' : 'bg-photo-placeholder photo-context',
      )}
    >
      {background === 'photo' && photo && (
        <Photo photo={photo} scrim sizes="100vw" position={photoPosition} />
      )}
      <div
        className={cx(
          'relative z-10 mx-auto max-w-page px-4 lg:px-8',
          tall ? 'pt-24 pb-12 lg:pb-16' : 'py-12 lg:py-16',
        )}
      >
        {children}
      </div>
      {background === 'photo' && photo && <PhotoCredit photo={photo} />}
    </Tag>
  );
}
