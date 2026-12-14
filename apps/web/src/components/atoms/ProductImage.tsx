import Image from 'next/image';
import type { ProductImage as ProductImageData } from '@repo/db/catalog-types';
import { isAmazonImageUrl } from '@repo/core/security/amazon';
import { cx } from '@repo/ui/cx';

type ProductImageProps = {
  image: ProductImageData | null;
  /** Tipo en mayúsculas pequeñas para el hueco sin foto ("Botas"). */
  typeLabel: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * Imagen de producto sobre #F2F2F2, sin recortar (object-fit: contain; 06 §6). Sin foto: hueco gris
 * con el tipo en mayúsculas pequeñas, 12 px 600 (decorativo: el nombre del producto ya está al lado).
 * Fotos de los feeds o de Amazon (las de Amazon, sin optimizador; ARCHITECTURE.md §4.9).
 */
export function ProductImage({
  image,
  typeLabel,
  sizes,
  priority = false,
  className,
}: ProductImageProps) {
  return (
    <div className={cx('relative bg-surface-subtle', className)}>
      {image ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          preload={priority}
          className="object-contain"
          // Amazon: directa desde sus servidores, sin pasar por el optimizador (nunca una copia).
          unoptimized={isAmazonImageUrl(image.src)}
        />
      ) : (
        <span
          aria-hidden="true"
          className="grid size-full place-items-center p-1 text-center text-2xs font-semibold uppercase tracking-meta text-text-on-subtle"
        >
          {typeLabel}
        </span>
      )}
    </div>
  );
}
