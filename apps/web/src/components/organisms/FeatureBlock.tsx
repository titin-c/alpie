import type { PhotoKey } from '@repo/db/catalog-types';
import type { ReactNode } from 'react';
import { Photo } from '../atoms/Photo';
import { featureBlockClassName, featureBlockInnerClassName } from './feature-block-classes';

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
 * (velo-foto; créditos en el anexo legal). Dentro, botón primario blanco y foco blanco (contexto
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
      className={featureBlockClassName(background)}
    >
      {background === 'photo' && photo && (
        <Photo photo={photo} scrim sizes="100vw" position={photoPosition} />
      )}
      <div className={featureBlockInnerClassName(tall)}>{children}</div>
    </Tag>
  );
}
