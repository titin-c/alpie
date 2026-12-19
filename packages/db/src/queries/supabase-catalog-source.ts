import type { SupabaseClient } from '@supabase/supabase-js';
import { runListingQuery } from '@repo/core/product-query/listing-query';
import { createPublicServerClient } from '../clients/server-public';
import type { CatalogSource } from './catalog-source';
import type { Locale } from './catalog-types';
import {
  CatalogView,
  buildBootFinder,
  buildCatalogPage,
  buildComparePage,
  buildContentIndex,
  buildContentPage,
  buildHomePage,
  buildNavigation,
  buildPriceCoverage,
  buildProductPage,
  buildSearch,
  buildSearchSettings,
  buildServicePage,
  buildSitemap,
  contentSlugs,
  listingPage,
  listingSummaries,
  prebuiltCatalogPaths,
  searchIndexOf,
  servicePaths,
} from './supabase/build';
import { loadSnapshot } from './supabase/snapshot';

/**
 * Fuente real (Supabase, clave pública; ronda 11A). Lee una foto del catálogo publicado (RLS) y monta
 * las páginas con las mismas reglas que los datos de ejemplo (supabase/build.ts). La foto se guarda
 * un minuto en el proceso (la compilación pide cientos de páginas seguidas); encima está la caché de
 * la web, con la etiqueta `listing` que revalidan el importador y la tarea horaria.
 */
const SNAPSHOT_TTL_MS = 60_000;

export function createSupabaseCatalogSource(
  getClient: () => SupabaseClient | null = createPublicServerClient,
  ttlMs = SNAPSHOT_TTL_MS,
): CatalogSource & { clear(): void } {
  const views = new Map<Locale, { at: number; view: Promise<CatalogView> }>();
  const indexes = new WeakMap<CatalogView, ReturnType<typeof searchIndexOf>>();

  const client = () => {
    const c = getClient();
    if (!c)
      throw new Error(
        'Supabase sin configurar: faltan NEXT_PUBLIC_SUPABASE_URL y la clave pública.',
      );
    return c;
  };

  function view(locale: Locale): Promise<CatalogView> {
    const cached = views.get(locale);
    if (cached && Date.now() - cached.at < ttlMs) return cached.view;
    const next = loadSnapshot(client(), locale).then((snap) => new CatalogView(snap));
    views.set(locale, { at: Date.now(), view: next });
    // Un fallo no se queda guardado: la siguiente petición vuelve a intentarlo.
    next.catch(() => views.delete(locale));
    return next;
  }

  return {
    clear: () => views.clear(),
    getNavigation: async (locale) => buildNavigation(await view(locale)),
    getHomePage: async (locale) => buildHomePage(await view(locale)),
    async getCatalogPage(locale, path) {
      const v = await view(locale);
      const page = v.pageAt(path.join('/'));
      return page && page.section !== 'content' ? buildCatalogPage(v, page) : null;
    },
    async queryCatalogListing(locale, path, query) {
      const v = await view(locale);
      const page = listingPage(v, path);
      const data = page && buildCatalogPage(v, page);
      if (!page || !data) return null;
      return runListingQuery(listingSummaries(v, page), data.filters, query);
    },
    listPrebuiltCatalogPaths: async (locale) => prebuiltCatalogPaths(await view(locale)),
    getProductPage: async (locale, slug) => buildProductPage(await view(locale), slug),
    getComparePage: async (locale, ids) => buildComparePage(await view(locale), ids),
    getProductSummaries: async (locale, ids) =>
      (await view(locale)).summaries(ids.map((id) => ({ id }))),
    getContentPage: async (locale, slug) => buildContentPage(await view(locale), slug),
    listContentSlugs: async (locale) => contentSlugs(await view(locale)),
    getContentIndex: async (locale) => buildContentIndex(await view(locale)),
    getServicePage: async (locale, path) => buildServicePage(await view(locale), path),
    listServicePaths: async (locale) => servicePaths(await view(locale)),
    getBootFinder: async (locale) => buildBootFinder(await view(locale)),
    listSitemapEntries: async (locale) => buildSitemap(await view(locale)),
    async search(locale, query, options) {
      const v = await view(locale);
      let index = indexes.get(v);
      if (!index) {
        index = searchIndexOf(v);
        indexes.set(v, index);
      }
      return buildSearch(v, index, query, options?.exact ?? false);
    },
    getSearchSettings: async (locale) => buildSearchSettings(await view(locale)),
    getPriceCoverage: async (locale) => buildPriceCoverage(await view(locale)),
    async findRedirect(_locale, path) {
      // Solo antes de un 404 (ARCHITECTURE.md §4.9): una consulta por clave primaria, sin la foto.
      const { data, error } = await client()
        .from('redirects')
        .select('to_path, status_code')
        .eq('from_path', path)
        .maybeSingle();
      if (error) throw new Error(`Supabase (redirects): ${error.message}`);
      const row = data as { to_path?: unknown; status_code?: unknown } | null;
      if (!row || typeof row.to_path !== 'string') return null;
      const code = Number(row.status_code);
      return code === 301 || code === 308 || code === 410
        ? { toPath: row.to_path, statusCode: code }
        : null;
    },
  };
}

export const supabaseCatalogSource = createSupabaseCatalogSource();
