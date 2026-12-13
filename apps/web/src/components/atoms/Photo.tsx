import Image, { type StaticImageData } from 'next/image';
import type React from 'react';
import { useTranslations } from 'next-intl';
import type { PhotoKey } from '@repo/db/catalog-types';
import { cx } from '@repo/ui/cx';
import photo101 from '@/assets/photos/unsplash-101.jpg';
import photo102 from '@/assets/photos/unsplash-102.jpg';
import photo103 from '@/assets/photos/unsplash-103.jpg';
import photo120 from '@/assets/photos/unsplash-120.jpg';
import photo125 from '@/assets/photos/unsplash-125.jpg';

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
  /**
   * Sin preload pero sin carga diferida: foto pequeña arriba solo en escritorio (cabecera de regalos),
   * que es el LCP ahí y en el móvil no se ve (un preload la bajaría también en el móvil).
   */
  eager?: boolean;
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
 * el contenido. Se sirve en WebP con next/image. Hueco #262626 mientras carga. Sin crédito encima: los
 * créditos van en un anexo de los textos legales (usuario, 12-12-2026, opción A; las licencias de
 * Unsplash y Pexels no exigen atribución). Datos de cada foto en assets/photos/credits.json.
 */
export function Photo({
  photo,
  scrim = false,
  priority = false,
  eager = false,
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
        loading={priority || eager ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        className="object-cover object-(--photo-position)"
        style={{ '--photo-position': positions[position] } as React.CSSProperties}
      />
    </div>
  );
}

/**
 * Hueco de foto prevista (06 §6: "Foto prevista: …") mientras falta la foto real. Sin `async`: sirve
 * también en islas de cliente (regalos), como Photo.
 */
export function PlannedPhoto({
  description,
  fill = false,
  className,
}: {
  description: string;
  /** Ocupa todo su contenedor (posicionado), como Photo: hueco bajo un texto (FotoCategoria). */
  fill?: boolean;
  className?: string;
}) {
  const t = useTranslations('Common');
  return (
    <span
      aria-hidden="true"
      className={cx(
        'block overflow-hidden bg-surface-subtle',
        fill ? 'absolute inset-0' : 'relative',
        className,
      )}
    >
      {/* El texto se pinta con CSS (content: attr(...)), no como texto del HTML: así no entra en el
          texto de los enlaces ni en lo que lee Google si se publica sin la foto (15-seo M8). */}
      <span
        data-planned-photo={t('plannedPhoto', { description })}
        className="absolute inset-x-3 bottom-3 text-2xs text-text-on-subtle"
      />
    </span>
  );
}

/**
 * Miniatura de una foto de banco (anexo de créditos, 08-ui 4 A: 64 × 48 px). Decorativa: la
 * descripción de la foto va en texto al lado.
 */
export function PhotoThumbnail({ photo }: { photo: PhotoKey }) {
  return (
    <span aria-hidden="true" className="relative block h-12 w-16 shrink-0 bg-photo-placeholder">
      <Image
        src={photos[photo]}
        alt=""
        fill
        sizes="64px"
        quality={60}
        loading="lazy"
        className="object-cover"
      />
    </span>
  );
}
