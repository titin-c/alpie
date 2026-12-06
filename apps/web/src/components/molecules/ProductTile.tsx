import type { ProductSummary } from '@repo/db/catalog-types';
import { trackId } from '@/lib/analytics/track-id';
import { Link } from '@/i18n/navigation';
import { ExampleTag } from '../atoms/ExampleTag';
import { Price } from '../atoms/Price';
import { ProductImage } from '../atoms/ProductImage';
import { SaveButton } from '../atoms/SaveButton';
import { ProductTags } from './ProductTags';

/**
 * Tesela (06 §7.3): producto en carrusel. Imagen 1:1 sobre #F2F2F2 con Guardar en la esquina,
 * nombre 15 px 600 (enlace de toda la tesela), motivo en metadato, etiquetas, precio + comprobación.
 */
export function ProductTile({ product }: { product: ProductSummary }) {
  return (
    <article className="relative flex h-full flex-col gap-2">
      <div className="relative">
        <ProductImage
          image={product.image}
          typeLabel={product.typeLabel}
          sizes="(min-width: 64rem) 25vw, 72vw"
          className="aspect-square w-full"
        />
        <div className="absolute top-0 right-0 z-10">
          <SaveButton productId={product.id} productName={product.name} />
        </div>
      </div>
      <h3 className="m-0 text-product font-semibold">
        <Link
          href={{ pathname: '/product/[slug]', params: { slug: product.slug } }}
          data-track-id={trackId('product-tile', `product-${product.slug}`)}
          className="text-current no-underline after:absolute after:inset-0 hover:underline"
        >
          {product.isExample && <ExampleTag />}
          {product.name}
        </Link>
      </h3>
      {product.reason && <p className="m-0 text-xs text-text-meta">{product.reason}</p>}
      <ProductTags sizeKind={product.sizeKind} />
      <div className="relative z-10 mt-auto">
        <Price price={product.price} isExample={product.isExample} />
      </div>
    </article>
  );
}
