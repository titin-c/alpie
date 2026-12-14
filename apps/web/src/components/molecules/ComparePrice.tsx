import { Warning } from '@phosphor-icons/react/dist/ssr/Warning';
import type { ComparePrice as ComparePriceData, ProductSummary } from '@repo/db/catalog-types';
import { Button } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { InlineAlert } from '@repo/ui/inline-alert';
import { textLinkClassName } from '@repo/ui/text-link';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { trackId } from '@/lib/analytics/track-id';
import { OutboundLink } from '../atoms/OutboundLink';
import { Price } from '../atoms/Price';

type ComparePriceProps = {
  price: ComparePriceData;
  product: Pick<ProductSummary, 'name' | 'slug' | 'isExample'>;
  /** Id de la nota "Enlace de ejemplo…" que describe los botones desactivados de los datos de ejemplo. */
  exampleNoteId: string;
  /**
   * `price` (por defecto): fila "Precio". `buy`: fila "Dónde comprarlo", la que sale mientras la web
   * no tiene precios válidos (usuario, 14-12-2026, opción A): el mismo botón de tienda, sin la línea
   * de precio.
   */
  mode?: 'price' | 'buy';
};

/**
 * Celda de precio del comparador (08-ui "Comparador", PrecioComparar; boceto 7): "Desde X €" con su
 * comprobación (Precio), la tienda más barata en metadato, el botón primario compacto "Ver en la
 * tienda" (salida /ir/{oferta}/) y "Todas las tiendas" (tabla de ofertas de la ficha). Amazon sin
 * API: "Precio: consúltalo en Amazon" + "Ver en Amazon". Agotado: aviso corto + "Ver alternativas".
 * Más de 7 días sin comprobar (usuario, 08-12-2026, 3 A): "Sin precio comprobado" + "Todas las
 * tiendas". Sin directiva: la pinta la isla del comparador.
 * Modo `buy` ("Dónde comprarlo"): sin la línea de precio ni la tienda en metadato; Amazon, solo
 * "Ver en Amazon"; agotado y sin comprobar, igual que en `price` pero sin "Sin precio comprobado".
 */
export function ComparePrice({ price, product, exampleNoteId, mode = 'price' }: ComparePriceProps) {
  const withPrice = mode === 'price';
  const t = useTranslations('Compare');
  const tProduct = useTranslations('Product');
  const productHref = (hash: string) => ({
    pathname: '/product/[slug]' as const,
    params: { slug: product.slug },
    hash,
  });
  const productSr = <span className="sr-only">{t('productSr', { product: product.name })}</span>;
  const allStores = (
    <Link
      href={productHref('offers-title')}
      data-track-id={trackId('compare-all-stores', `product-${product.slug}`)}
      className={textLinkClassName({ standalone: true, className: 'text-sm' })}
    >
      {t('allStores')}
      {productSr}
    </Link>
  );
  const exit = (offerId: string, label: string, storeName: string, sr: string) => (
    <div className={withPrice ? 'mt-2' : undefined}>
      {product.isExample ? (
        <Button
          variant="primary"
          size="md"
          block
          aria-disabled="true"
          aria-describedby={exampleNoteId}
          data-track-id={trackId('offer-example', offerId)}
        >
          {label}
          <span className="sr-only">{sr}</span>
        </Button>
      ) : (
        <OutboundLink
          offerId={offerId}
          label={label}
          storeName={storeName}
          primary
          size="md"
          srLabel={sr}
        />
      )}
    </div>
  );

  switch (price.kind) {
    case 'from':
      return (
        <>
          {withPrice && (
            <>
              <Price price={{ ...price, kind: 'from' }} isExample={product.isExample} />
              <p className="mt-1 mb-0 text-xs text-text-meta">{price.storeName}</p>
            </>
          )}
          {exit(
            price.offerId,
            tProduct('goToStore'),
            price.storeName,
            tProduct('storeProductSr', { store: price.storeName, product: product.name }),
          )}
          {allStores}
        </>
      );
    case 'amazon':
      return (
        <>
          {withPrice && <Price price={{ kind: 'amazon' }} isExample={product.isExample} />}
          {exit(
            price.offerId,
            tProduct('goToAmazon'),
            'Amazon',
            t('productSr', { product: product.name }),
          )}
        </>
      );
    case 'soldOut':
      return (
        <>
          <InlineAlert tone="short" icon={<Icon icon={Warning} size="sm" />}>
            {tProduct('outOfStock')}
          </InlineAlert>
          <Link
            href={productHref('product-alternatives-title')}
            data-track-id={trackId('compare-alternatives', `product-${product.slug}`)}
            className={textLinkClassName({ standalone: true, className: 'text-sm' })}
          >
            {t('seeAlternatives')}
            {productSr}
          </Link>
        </>
      );
    case 'unchecked':
      return (
        <>
          {withPrice && <p className="m-0 text-sm font-medium">{t('unchecked')}</p>}
          {allStores}
        </>
      );
  }
}
