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
  /** Botón compacto junto al precio (boceto, .fila-pie): "Comparar" en el modo comparar del listado. */
  action?: ReactNode;
};

/**
 * Fila de producto (06 §7.4 FilaProducto, [datos]): imagen sobre #F2F2F2 (72/96 px), nombre 15 px 600
 * (único enlace, área extendida), motivo en metadato, etiquetas, precio + comprobación, Guardar en
 * su columna de 44 px. Líneas de 1 px #D6D6D6. Sin directiva: la pinta el servidor (primera página) y
 * el navegador (filas pedidas a la dirección de resultados), con el mismo HTML.
 */
export function ProductRow({ product, priority = false, action }: ProductRowProps) {
  return (
    <article className="relative flex items-start gap-3 border-b border-divider py-3 lg:gap-3">
      <ProductImage
        image={product.image}
        typeLabel={product.typeLabel}
        sizes="(min-width: 64rem) 96px, 72px"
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
        {action && <div className="relative z-10 mt-2">{action}</div>}
      </div>
      <div className="relative z-10 shrink-0">
        <SaveButton productId={product.id} productName={product.name} />
      </div>
    </article>
  );
}
