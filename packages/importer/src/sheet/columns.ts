/**
 * Columnas de la hoja de productos (usuario, 14-12-2026: hoja + comando, Excel y CSV). Los nombres de
 * columna van en castellano llano para el equipo; se comparan sin mayúsculas, tildes ni espacios de
 * más. Guía para el equipo: docs/guia-cargar-productos.md. Plantilla: docs/plantillas/.
 *
 * Además de estas, cada atributo del tipo de producto va en su propia columna `atr_{clave}` (p. ej.
 * `atr_surface`); las claves y sus valores los lista `pnpm load:products --tipos`.
 */
export type ColumnKey =
  | 'store'
  | 'ref'
  | 'name'
  | 'brand'
  | 'model'
  | 'type'
  | 'categories'
  | 'collections'
  | 'imageUrl'
  | 'link'
  | 'ean'
  | 'availability'
  | 'price'
  | 'checkedAt'
  | 'source';

export type ColumnSpec = {
  key: ColumnKey;
  header: string;
  required: boolean;
  /** Qué poner, en una línea (sale en la guía y en la fila de ayuda de la plantilla). */
  help: string;
};

export const COLUMNS: readonly ColumnSpec[] = [
  { key: 'store', header: 'tienda', required: true, help: 'Amazon, o una tienda ya dada de alta.' },
  {
    key: 'ref',
    header: 'asin_o_referencia',
    required: true,
    help: 'En Amazon, el ASIN (10 letras y cifras). En otra tienda, su referencia del producto.',
  },
  { key: 'name', header: 'nombre', required: true, help: 'Nombre del producto, sin opiniones.' },
  { key: 'brand', header: 'marca', required: false, help: 'Marca del fabricante.' },
  { key: 'model', header: 'modelo', required: false, help: 'Modelo del fabricante.' },
  {
    key: 'type',
    header: 'tipo',
    required: true,
    help: 'Tipo de producto (p. ej. "bota"); la lista sale con --tipos.',
  },
  {
    key: 'categories',
    header: 'categorias',
    required: false,
    help: 'Direcciones de las categorías separadas por ";" (la primera es la principal), p. ej. botas-de-futbol/ninos.',
  },
  {
    key: 'collections',
    header: 'colecciones',
    required: false,
    help: 'Direcciones de las selecciones hechas a mano separadas por ";", p. ej. guias/regalos-de-futbol-para-ninos.',
  },
  {
    key: 'imageUrl',
    header: 'imagen_url',
    required: false,
    help: 'En Amazon, la dirección de la imagen de SiteStripe (nunca una foto descargada).',
  },
  {
    key: 'link',
    header: 'enlace',
    required: false,
    help: 'Enlace de afiliado. En Amazon, vacío: se crea con el ASIN y la etiqueta configurada.',
  },
  {
    key: 'ean',
    header: 'ean',
    required: false,
    help: 'Código de barras (8 a 14 cifras), si se sabe.',
  },
  {
    key: 'availability',
    header: 'disponibilidad',
    required: false,
    help: '"en stock", "agotado" o vacío (no se sabe).',
  },
  {
    key: 'price',
    header: 'precio',
    required: false,
    help: 'Solo otras tiendas (en Amazon, siempre vacío): euros, p. ej. 24,99.',
  },
  {
    key: 'checkedAt',
    header: 'precio_comprobado',
    required: false,
    help: 'Fecha y hora en que se miró el precio (hora de Madrid), p. ej. 14/12/2026 10:30.',
  },
  {
    key: 'source',
    header: 'fuente_datos',
    required: false,
    help: 'Dirección de donde salen los atributos (ficha del fabricante o de la tienda).',
  },
];

/** Prefijo de las columnas de atributos del tipo (`atr_surface`). */
export const ATTRIBUTE_PREFIX = 'atr_';

/** Nombre de columna comparable: minúsculas, sin tildes, espacios y guiones como "_". */
export function normalizeHeader(header: string): string {
  return header
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

/** Texto comparable para valores (tipos, opciones): minúsculas y sin tildes. */
export function normalizeValue(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

/** Marca de las filas de ejemplo de la plantilla: nunca se cargan. */
export const EXAMPLE_ROW_MARK = 'EJEMPLO';
