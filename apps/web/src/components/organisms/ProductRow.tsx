import type { ProductSummary } from '@repo/db/catalog-types';
import type { ReactNode } from 'react';
import { trackId } from '@/lib/analytics/track-id';
import { Link } from '@/i18n/navigation';
import { ExampleTag } from '../atoms/ExampleTag';
import { Price } from '../atoms/Price';
import { ProductImage } from '../atoms/ProductImage';
import { SaveButton } from '../atoms/SaveButton';
import { ProductTags } from '../molecules/ProductTags';

type ProductRowProps = {
  product: ProductSummary;
  /** Primeras filas: imagen sin lazy (LCP del listado; 10-wpo §3). */
  priority?: boolean;
  /**
   * Botón de icono bajo el corazón de Guardar: "Comparar" del listado, siempre visible (usuario,
   * 08-12-2026, PENDIENTES §18.2).
   */
  compare?: ReactNode;
};

/**
 * Fila de producto (06 §7.4 FilaProducto, [datos]): imagen sobre #F2F2F2, nombre 15 px 600 (único
 * enlace, área extendida), motivo en metadato, etiquetas, precio + comprobación, Guardar y Comparar
 * en su columna de 44 px.
 * Ronda 4 (usuario, 08-12-2026, §18.2: "imágenes más grandes y filas más separadas"): imagen de 96 px
 * en móvil y 140 px en escritorio (tokens row-image / row-image-lg; ronda 4: 128; ronda 5: 140, 08-ui 3 C) y 24 px de aire
 * arriba y abajo en escritorio; en móvil se queda en 12 px para que quepan casi 3 filas en la primera
 * pantalla (usuario, 12-12-2026, ronda 4, pregunta 3: B), con 16 px entre columnas (antes 12). Líneas de 1 px #D6D6D6. Sin directiva: la pinta el servidor (primera página) y
 * el navegador (filas pedidas a la dirección de resultados), con el mismo HTML.
 */
export function ProductRow({ product, priority = false, compare }: ProductRowProps) {
  return (
    <article className="relative flex items-start gap-4 border-b border-divider py-3 lg:py-6">
      <ProductImage
        image={product.image}
        typeLabel={product.typeLabel}
        sizes="(min-width: 64rem) 140px, 96px"
        priority={priority}
        className="size-row-image shrink-0 lg:size-row-image-lg"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="m-0 text-product font-semibold">
          <Link
            href={{ pathname: '/product/[slug]', params: { slug: product.slug } }}
            data-track-id={trackId('product-row', `product-${product.slug}`)}
            className="text-current no-underline after:absolute after:inset-0 hover:underline"
          >
            {product.isExample && <ExampleTag />}
            {product.name}
          </Link>
        </h3>
        {product.reason && <p className="m-0 text-xs text-text-meta">{product.reason}</p>}
        <ProductTags sizeKind={product.sizeKind} />
        <div className="relative z-10">
          <Price price={product.price} isExample={product.isExample} />
        </div>
      </div>
      <div className="relative z-10 flex shrink-0 flex-col items-end">
        <SaveButton productId={product.id} productName={product.name} />
        {compare}
      </div>
    </article>
  );
}
