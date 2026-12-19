import type { CatalogWriter } from '../writer/catalog-writer';

/** Un atributo de la hoja (columna `atr_<clave>`) con los valores que admite, ya en texto. */
export type GuideAttribute = { column: string; values: string; requiresSource: boolean };

/** Lo que admite la hoja de productos según la base: tipos con sus atributos, categorías y selecciones. */
export type CatalogGuide = {
  types: { key: string; names: string[]; attributes: GuideAttribute[] }[];
  categories: string[];
  /** Solo las selecciones hechas a mano: las de regla (p. ej. "por menos de 30 €") se llenan solas. */
  collections: string[];
};

/**
 * Valores válidos de las columnas `tipo`, `atr_…`, `categorias` y `colecciones` (ronda 13, 18-qa M2):
 * lo mismo que `pnpm load:products --tipos` y que enseña "Subir hoja" en el panel.
 */
export async function describeCatalog(
  writer: Pick<
    CatalogWriter,
    'listTypes' | 'listAttributes' | 'listCategories' | 'listCollections'
  >,
): Promise<CatalogGuide> {
  const [types, categories, collections] = await Promise.all([
    writer.listTypes(),
    writer.listCategories(),
    writer.listCollections(),
  ]);
  return {
    types: await Promise.all(
      types.map(async (type) => ({
        key: type.key,
        names: type.names,
        attributes: (await writer.listAttributes(type.id)).map((a) => ({
          column: `atr_${a.key}`,
          values: a.options.length
            ? a.options.map((o) => `${o.value} = ${o.label}`).join('; ')
            : a.valueKind === 'boolean'
              ? 'sí / no'
              : a.valueKind === 'number'
                ? 'número'
                : 'texto',
          requiresSource: a.requiresSource,
        })),
      })),
    ),
    categories: categories.map((c) => c.path),
    collections: collections.filter((c) => c.kind === 'curated').map((c) => c.path),
  };
}

/** El mismo contenido en texto, para la terminal (`--tipos`). */
export function formatCatalogGuide(guide: CatalogGuide): string {
  const lines = ['TIPOS (columna "tipo": la clave o el nombre) Y SUS ATRIBUTOS (columnas atr_…)'];
  for (const type of guide.types) {
    lines.push(`- ${type.key}${type.names.length ? ` (${type.names.join(', ')})` : ''}`);
    for (const a of type.attributes) {
      lines.push(`    ${a.column}: ${a.values}${a.requiresSource ? ' (exige fuente_datos)' : ''}`);
    }
  }
  lines.push('', 'CATEGORÍAS (columna "categorias")', ...guide.categories.map((c) => `- ${c}`));
  lines.push(
    '',
    'SELECCIONES HECHAS A MANO (columna "colecciones")',
    ...guide.collections.map((c) => `- ${c}`),
  );
  return lines.join('\n');
}
