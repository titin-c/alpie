/**
 * Plantilla de la hoja de productos (docs/plantillas/productos-plantilla.xlsx y .csv). Sin datos
 * inventados: las dos filas de ejemplo llevan "EJEMPLO" en cada celda y el comando las rechaza.
 * Se regenera con `pnpm load:products --plantilla docs/plantillas` al cambiar las columnas.
 */
import { COLUMNS, EXAMPLE_ROW_MARK, type ColumnKey } from './columns';

const amazonRow: Partial<Record<ColumnKey, string>> = {
  store: 'Amazon',
  ref: `${EXAMPLE_ROW_MARK}: ASIN de 10 letras y cifras`,
  name: `${EXAMPLE_ROW_MARK} (borra esta fila): nombre del producto como lo da el fabricante`,
  brand: `${EXAMPLE_ROW_MARK}: marca`,
  model: `${EXAMPLE_ROW_MARK}: modelo`,
  type: `${EXAMPLE_ROW_MARK}: bota`,
  categories: `${EXAMPLE_ROW_MARK}: botas-de-futbol/ninos; botas-de-futbol`,
  imageUrl: `${EXAMPLE_ROW_MARK}: dirección de la imagen de SiteStripe`,
  link: '',
  availability: '',
  price: '',
  checkedAt: '',
  source: `${EXAMPLE_ROW_MARK}: dirección de la ficha de donde salen los datos`,
};

const otherStoreRow: Partial<Record<ColumnKey, string>> = {
  store: `${EXAMPLE_ROW_MARK}: tienda ya dada de alta`,
  ref: `${EXAMPLE_ROW_MARK}: referencia de la tienda`,
  name: `${EXAMPLE_ROW_MARK} (borra esta fila): nombre del producto`,
  type: `${EXAMPLE_ROW_MARK}: balón`,
  link: `${EXAMPLE_ROW_MARK}: enlace de afiliado https://…`,
  ean: `${EXAMPLE_ROW_MARK}: código de barras`,
  availability: `${EXAMPLE_ROW_MARK}: en stock`,
  price: `${EXAMPLE_ROW_MARK}: 24,99`,
  checkedAt: `${EXAMPLE_ROW_MARK}: 14/12/2026 10:30`,
};

/** Cabecera (columnas fijas + una de atributo de muestra) y las dos filas de ejemplo. */
export function templateRows(): string[][] {
  const header = [...COLUMNS.map((c) => c.header), 'atr_surface'];
  const row = (values: Partial<Record<ColumnKey, string>>, attribute: string) => [
    ...COLUMNS.map((c) => values[c.key] ?? ''),
    attribute,
  ];
  return [header, row(amazonRow, `${EXAMPLE_ROW_MARK}: ag`), row(otherStoreRow, '')];
}
