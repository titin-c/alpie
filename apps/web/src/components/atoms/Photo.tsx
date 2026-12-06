import Image, { type StaticImageData } from 'next/image';
import type React from 'react';
import { getTranslations } from 'next-intl/server';
import type { PhotoKey } from '@repo/db/catalog-types';
import { cx } from '@repo/ui/cx';
import photo101 from '@/assets/photos/unsplash-101.jpg';
import photo102 from '@/assets/photos/unsplash-102.jpg';
import photo103 from '@/assets/photos/unsplash-103.jpg';
import photo120 from '@/assets/photos/unsplash-120.jpg';
import photo125 from '@/assets/photos/unsplash-125.jpg';
import credits from '@/assets/photos/credits.json';

const photos: Record<PhotoKey, StaticImageData> = {
  'unsplash-101': photo101,
  'unsplash-102': photo102,
  'unsplash-103': photo103,
  'unsplash-120': photo120,
  'unsplash-125': photo125,
};

type PhotoProps = {
  photo: PhotoKey;
  /** Velo oscuro (`--photo-scrim`): obligatorio si hay texto encima. */
  scrim?: boolean;
  /** Imagen del LCP: la única con preload de la página (ARCHITECTURE.md §4.9). */
  priority?: boolean;
  sizes: string;
  /** Encuadre de la foto (punto que se conserva al recortar, como en el boceto). */
  position?: 'center' | 'hero' | 'season' | 'feature';
  className?: string;
};

// Encuadre de cada uso, como en el boceto (parámetro del componente, por variable CSS).
const positions = {
  center: '50% 50%',
  hero: '60% 30%',
  season: '45% 55%',
  feature: '30% 50%',
} as const;

/**
 * Foto de banco a sangre (06 §6 y §7.2 Foto). Decorativa (alt vacío): el texto que lleva encima es
 * el contenido. Se sirve en WebP con next/image. Hueco #262626 mientras carga.
 */
export function Photo({
  photo,
  scrim = false,
  priority = false,
  sizes,
  position = 'center',
  className,
}: PhotoProps) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        'absolute inset-0 overflow-hidden bg-photo-placeholder',
        scrim && 'photo-scrim',
        className,
      )}
    >
      <Image
        src={photos[photo]}
        alt=""
        fill
        sizes={sizes}
        quality={60}
        preload={priority}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        className="object-cover object-(--photo-position)"
        style={{ '--photo-position': positions[position] } as React.CSSProperties}
      />
    </div>
  );
}

/** Crédito de la foto (06 §6): "Foto: Autor / Unsplash", 12 px, encima y a la derecha sobre la foto. */
export async function PhotoCredit({
  photo,
  placement = 'top',
}: {
  photo: PhotoKey;
  placement?: 'top' | 'bottom';
}) {
  const t = await getTranslations('Common');
  const credit = credits[photo];
  return (
    <p
      className={cx(
        'absolute right-4 z-(--z-header) m-0 text-right text-2xs text-text-on-dark lg:right-8',
        placement === 'top' ? 'top-3' : 'bottom-2',
      )}
    >
      {t('photoCredit')}{' '}
      <a
        className="link-underline"
        data-track-id="photo-credit-author"
        href={credit.authorUrl}
        rel="noopener"
        target="_blank"
      >
        {credit.author}
      </a>{' '}
      /{' '}
      <a
        className="link-underline"
        data-track-id="photo-credit-source"
        href={credit.photoUrl}
        rel="noopener"
        target="_blank"
      >
        {credit.source}
      </a>
    </p>
  );
}

/** Hueco de foto prevista (06 §6: "Foto prevista: …") mientras falta la foto real. */
export async function PlannedPhoto({
  description,
  className,
}: {
  description: string;
  className?: string;
}) {
  const t = await getTranslations('Common');
  return (
    <span
      aria-hidden="true"
      className={cx('relative block overflow-hidden bg-surface-subtle', className)}
    >
      <span className="absolute inset-x-3 bottom-3 text-2xs text-text-on-subtle">
        {t('plannedPhoto', { description })}
      </span>
    </span>
  );
}
