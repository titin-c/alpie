import { X } from '@phosphor-icons/react/dist/ssr/X';
import type { CompareAttribute, CompareProduct } from '@repo/db/catalog-types';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import { IconButton } from '@repo/ui/icon-button';
import { useTranslations } from 'next-intl';
import type { Ref } from 'react';
import { Link } from '@/i18n/navigation';
import { trackId } from '@/lib/analytics/track-id';
import { ProductImage } from '../../atoms/ProductImage';
import { ComparePrice } from '../../molecules/ComparePrice';

type CompareTableProps = {
  items: CompareProduct[];
  attributes: CompareAttribute[];
  /** Claves de atributo ocultas por "Solo diferencias". */
  hidden: Set<string>;
  plural: string;
  exampleNoteId: string;
  onRemove: (productId: string) => void;
  /** Botones X por producto (el comparador lleva el foco a ellos al quitar o deshacer). */
  removeRef: (productId: string) => Ref<HTMLButtonElement>;
  /** Fila fija de nombres: el comparador mide su alto para scroll-padding-top. */
  headRowRef: Ref<HTMLTableRowElement>;
  /**
   * Fila de precio: solo con precios válidos en la web (usuario, 14-12-2026; price-gate.ts). Sin
   * ellos, en su lugar, fila "Dónde comprarlo" con el botón de tienda (usuario, 14-12-2026, opción A).
   */
  priceRow?: boolean;
};

/** Id de un encabezado: los de producto y fila se citan en `headers` de cada celda. */
const cellId = (kind: 'p' | 'r', key: string) => `compare-${kind}-${key}`;

const cell = 'pr-3 align-top text-left last:pr-0 lg:pr-6';

/**
 * Tabla del comparador (08-ui "Comparador", TablaComparar; boceto 7). `<table>` real, de ancho fijo
 * en el móvil (sin desplazamiento horizontal, 1.4.10) y columnas de 280 px en escritorio
 * (compare-col). Cabecera: fila 1 con imagen y X "Quitar de la comparación: {producto}"; fila 2 con
 * los nombres en `th scope="col"`, fija arriba al desplazar (CabeceraComparar). Un `tbody` por fila
 * de datos con su rótulo en `th scope="rowgroup"` encima de los valores; cada celda lleva
 * `headers="{rótulo} {producto}"`. Primera fila, Precio (PrecioComparar) o, sin precios válidos en la
 * web, "Dónde comprarlo" (solo el botón de tienda); después, los atributos
 * comparables del tipo, con "Sin dato" si falta. Sin directiva: la pinta la isla del comparador.
 */
export function CompareTable({
  items,
  attributes,
  hidden,
  plural,
  exampleNoteId,
  onRemove,
  removeRef,
  headRowRef,
  priceRow = true,
}: CompareTableProps) {
  const t = useTranslations('Compare');
  const rowGroup = (key: string, label: string) => (
    <tr>
      <th
        scope="rowgroup"
        colSpan={items.length}
        id={cellId('r', key)}
        className="border-t border-divider pt-4 pb-2 text-left text-2xs font-semibold uppercase tracking-overline"
      >
        {label}
      </th>
    </tr>
  );
  return (
    <table className="w-full table-fixed border-separate border-spacing-0 lg:w-auto">
      <caption className="sr-only">{t('caption', { count: items.length, plural })}</caption>
      <colgroup>
        {items.map(({ product }) => (
          <col key={product.id} className="lg:w-compare-col" />
        ))}
      </colgroup>
      <thead>
        <tr>
          {items.map(({ product }) => (
            <td key={product.id} className={cell}>
              <div className="flex items-start justify-between gap-1">
                <ProductImage
                  image={product.image}
                  typeLabel={product.typeLabel}
                  sizes="(min-width: 64rem) 96px, 64px"
                  className="size-16 shrink-0 lg:size-24"
                />
                <IconButton
                  ref={removeRef(product.id)}
                  label={t('remove', { product: product.name })}
                  onClick={() => onRemove(product.id)}
                  data-track-id={trackId('compare-remove', `product-${product.slug}`)}
                >
                  <Icon icon={X} />
                </IconButton>
              </div>
            </td>
          ))}
        </tr>
        <tr ref={headRowRef} data-sticky-head>
          {items.map(({ product }) => (
            <th
              key={product.id}
              scope="col"
              id={cellId('p', product.id)}
              className={cx(
                cell,
                'sticky top-0 z-10 border-b border-text bg-background py-2 font-semibold',
                'text-sm lg:text-product',
              )}
            >
              <Link
                href={{ pathname: '/product/[slug]', params: { slug: product.slug } }}
                data-track-id={trackId('compare-product', `product-${product.slug}`)}
                className="text-current no-underline hover:underline"
              >
                {product.name}
              </Link>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {priceRow ? rowGroup('price', t('priceRow')) : rowGroup('buy', t('whereToBuyRow'))}
        <tr>
          {items.map(({ product, price }) => {
            const row = priceRow ? 'price' : 'buy';
            return (
              <td
                key={product.id}
                headers={`${cellId('r', row)} ${cellId('p', product.id)}`}
                className={cx(cell, 'pb-4')}
              >
                <ComparePrice
                  price={price}
                  product={product}
                  exampleNoteId={exampleNoteId}
                  mode={row}
                />
              </td>
            );
          })}
        </tr>
      </tbody>
      {attributes.map(({ key, label }) => (
        <tbody key={key} hidden={hidden.has(key)}>
          {rowGroup(key, label)}
          <tr>
            {items.map(({ product, values }) => {
              const value = values[key] ?? null;
              return (
                <td
                  key={product.id}
                  headers={`${cellId('r', key)} ${cellId('p', product.id)}`}
                  className={cx(cell, 'pb-4 text-sm', value === null && 'text-text-secondary')}
                >
                  {value ?? t('noData')}
                </td>
              );
            })}
          </tr>
        </tbody>
      ))}
    </table>
  );
}
