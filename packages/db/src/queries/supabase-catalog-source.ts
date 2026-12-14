import type { CatalogSource } from './catalog-source';

/**
 * Fuente real (Supabase). Pendiente de programar cuando exista el proyecto de Supabase: las
 * consultas se escriben contra el esquema de supabase/migrations y los tipos generados
 * (docs/PENDIENTES.md §16). Mientras, falla de forma explícita para no servir datos vacíos como
 * si fueran reales.
 */
function notReady(): never {
  throw new Error(
    'La fuente Supabase aún no está programada (paso 11): quita NEXT_PUBLIC_SUPABASE_URL para usar los datos de ejemplo.',
  );
}

export const supabaseCatalogSource: CatalogSource = {
  getNavigation: async () => notReady(),
  getHomePage: async () => notReady(),
  getCatalogPage: async () => notReady(),
  queryCatalogListing: async () => notReady(),
  listPrebuiltCatalogPaths: async () => notReady(),
  getProductPage: async () => notReady(),
  getComparePage: async () => notReady(),
  getContentPage: async () => notReady(),
  listContentSlugs: async () => notReady(),
  getContentIndex: async () => notReady(),
  getServicePage: async () => notReady(),
  listServicePaths: async () => notReady(),
  getBootFinder: async () => notReady(),
  listSitemapEntries: async () => notReady(),
  search: async () => notReady(),
  getSearchSettings: async () => notReady(),
  getPriceCoverage: async () => notReady(),
  findRedirect: async () => notReady(),
};
