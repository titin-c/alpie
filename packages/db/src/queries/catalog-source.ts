import type { ListingQuery } from '@repo/core/product-query/listing-query';
import type {
  BootFinderData,
  CatalogListingResult,
  CatalogPageData,
  ContentIndexData,
  ContentPageData,
  GuidePageData,
  SitemapEntry,
  ComparePageData,
  HomePageData,
  Locale,
  NavigationData,
  PriceCoverage,
  ProductPageData,
  ProductSummary,
  RedirectResult,
  SearchResults,
  SearchSettings,
} from './catalog-types';
import { exampleCatalogSource } from './example-catalog-source';
import { supabaseCatalogSource } from './supabase-catalog-source';

/**
 * Lecturas de la web pública. Dos implementaciones con la misma interfaz:
 * - supabaseCatalogSource: la base de datos (cuando existan NEXT_PUBLIC_SUPABASE_URL y la clave pública).
 * - exampleCatalogSource: datos de ejemplo marcados como tales, para trabajar sin cuentas (paso 11).
 */
export type CatalogSource = {
  getNavigation(locale: Locale): Promise<NavigationData>;
  getHomePage(locale: Locale): Promise<HomePageData>;
  /** Resuelve una ruta de catálogo (`/botas-de-futbol/ninos/` → ['botas-de-futbol', 'ninos']). */
  getCatalogPage(locale: Locale, path: string[]): Promise<CatalogPageData | null>;
  /**
   * Listado de una página de catálogo con filtros, orden y tanda (dirección de resultados, cuando la
   * categoría tiene más productos de los que trae la página). Null si la ruta no es de catálogo.
   */
  queryCatalogListing(
    locale: Locale,
    path: string[],
    query: ListingQuery,
  ): Promise<CatalogListingResult | null>;
  /** Rutas de catálogo que se compilan por adelantado (portada, hubs y servicio; ARCHITECTURE.md §4.9). */
  listPrebuiltCatalogPaths(locale: Locale): Promise<string[][]>;
  getProductPage(locale: Locale, slug: string): Promise<ProductPageData | null>;
  /**
   * Comparador: productos por id, en el orden pedido (como mucho 3, CLAUDE.md). Null si ningún id es
   * de un producto que exista.
   */
  getComparePage(locale: Locale, ids: string[]): Promise<ComparePageData | null>;
  /**
   * "Mi lista" (ronda 13): productos visibles por id, en el orden pedido; los que ya no existen (o no
   * se ven) se omiten.
   */
  getProductSummaries(locale: Locale, ids: string[]): Promise<ProductSummary[]>;
  /** Contenido de `/guias/{slug}/` (guía, regalos o lista). */
  getContentPage(locale: Locale, slug: string): Promise<ContentPageData | null>;
  /** Slugs de contenido que se compilan por adelantado (todos los publicados). */
  listContentSlugs(locale: Locale): Promise<string[]>;
  getContentIndex(locale: Locale): Promise<ContentIndexData>;
  /** Página de servicio en la raíz ("Cómo elegimos"), resuelta por [...path] si no es catálogo. */
  getServicePage(locale: Locale, path: string[]): Promise<GuidePageData | null>;
  listServicePaths(locale: Locale): Promise<string[][]>;
  /** Asistente "Encuentra tu bota": candidatos y enlaces (02-ux F5). */
  getBootFinder(locale: Locale): Promise<BootFinderData>;
  /** Sitemap (03 §7.8): todas las páginas con su indexación; la web deja solo las indexables. */
  listSitemapEntries(locale: Locale): Promise<SitemapEntry[]>;
  /**
   * Buscador (02-ux F6): páginas, productos y guías que coinciden con lo escrito, con sinónimos y
   * corrección de faltas. `exact`: sin corregir ("Buscar solo «…»").
   */
  search(locale: Locale, query: string, options?: { exact?: boolean }): Promise<SearchResults>;
  /** Búsquedas populares del buscador abierto y de "sin resultados". */
  getSearchSettings(locale: Locale): Promise<SearchSettings>;
  /** ¿Hay precios válidos en la web y qué páginas dependen de ellos? (usuario, 14-12-2026). */
  getPriceCoverage(locale: Locale): Promise<PriceCoverage>;
  /** Redirección de una ruta que no existe (solo antes de dar 404; ARCHITECTURE.md §4.9). */
  findRedirect(locale: Locale, path: string): Promise<RedirectResult | null>;
};

export type CatalogSourceName = 'supabase' | 'example';

/**
 * Elige la fuente por variables de entorno (ronda 11A): la base de datos si están la dirección y la
 * clave pública de Supabase; si no, los datos de ejemplo (desarrollo, CI y vistas previas). En el
 * despliegue de producción de Vercel sin base, error: la compilación falla
 * (scripts/check-data-source.mjs lo comprueba antes de `next build`) en vez de publicar los ejemplos.
 */
export function getCatalogSourceName(env: NodeJS.ProcessEnv = process.env): CatalogSourceName {
  if (env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return 'supabase';
  if (env.VERCEL_ENV === 'production') throw new Error(MISSING_DATABASE);
  return 'example';
}

export const MISSING_DATABASE =
  'Producción sin base de datos: faltan NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en Vercel (la web no publica los datos de ejemplo).';

export function getCatalogSource(): CatalogSource {
  return getCatalogSourceName() === 'supabase' ? supabaseCatalogSource : exampleCatalogSource;
}

/**
 * Olvida la foto del catálogo que guarda este proceso (un minuto): tras publicar en el panel, la
 * siguiente lectura va a la base (api/revalidate de la web; ronda 12).
 */
export function clearCatalogSnapshot(): void {
  supabaseCatalogSource.clear();
}
