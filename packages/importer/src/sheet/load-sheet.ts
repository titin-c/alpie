/**
 * Carga de la hoja de productos (usuario, 14-12-2026, opción A del paso 17: hoja + comando).
 * - Comprueba cada fila y explica los errores por fila; nunca inventa datos (sin dato, vacío).
 * - Crea o actualiza fichas y ofertas sin duplicar: la clave es (hoja de la tienda, referencia), y si
 *   la oferta aún no existe, el cruce en cascada de CLAUDE.md (EAN → ASIN) antes de crear una ficha.
 * - Marca como no disponibles las ofertas de esa tienda que ya no están en la hoja.
 * - Reglas de publicación de CLAUDE.md: completa → publicada; faltan datos → ficha básica; dudosa
 *   (texto valorativo, datos contradictorios, precio anómalo) → cola de revisión. Todas noindex hasta
 *   tener texto propio aprobado (lo calcula la base, page_indexability). Salvaguardas: pausa por
 *   alertas y pausa manual (Ajustes del panel). La hoja NO cuenta para el límite diario de publicación
 *   automática: la prepara una persona del equipo (usuario, 14-12-2026, opción A).
 * - Amazon: sin el alta (ajuste amazon.associates_enrolled), sus fichas quedan en borrador; la base
 *   también lo impide (13-security A-2, 17-qa M1).
 */
import { personPreparedState, type PersonPreparedState } from '@repo/core/publication/safeguards';
import { isAnomalousPrice, publicationCase } from '@repo/core/publication/rules';
import { normalizeValue } from './columns';
import { parseRows, type ParseOptions, type ParsedRow } from './parse-rows';
import type { Table } from './read-table';
import type {
  AttributeRecord,
  CatalogWriter,
  ProductStatus,
  StoreRecord,
} from '../writer/catalog-writer';

export type RowOutcome = {
  line: number;
  storeName: string;
  ref: string;
  name: string;
  action: 'created' | 'updated' | 'skipped';
  status: ProductStatus | null;
  slug: string | null;
  review: string[];
  errors: string[];
  warnings: string[];
};

export type StoreMissing = { storeName: string; missing: number; marked: boolean };

export type LoadReport = {
  fatal: string[];
  rows: RowOutcome[];
  missing: StoreMissing[];
  publication: PersonPreparedState | null;
  /** Fichas publicadas en esta carga (no cuentan para el límite diario). */
  published: number;
  dryRun: boolean;
};

export type LoadOptions = {
  /** Comprobar sin guardar nada: se hace todo y se deshace al final. */
  dryRun?: boolean;
  /** Permite marcar como no disponibles más de la mitad de las ofertas de una tienda de una vez. */
  allowMassMissing?: boolean;
};

class DryRunRollback extends Error {}

const YES = new Set(['si', 'sí', 'true', '1', 'verdadero']);
const NO = new Set(['no', 'false', '0', 'falso']);

/** Valor de un atributo según su clase; null si no vale. */
function attributeValue(attr: AttributeRecord, raw: string): string | null {
  const value = normalizeValue(raw);
  switch (attr.valueKind) {
    case 'enum':
      return (
        attr.options.find(
          (o) => normalizeValue(o.value) === value || normalizeValue(o.label) === value,
        )?.value ?? null
      );
    case 'number': {
      const n = Number(raw.replace(',', '.'));
      return Number.isFinite(n) ? String(n) : null;
    }
    case 'boolean':
      return YES.has(value) ? 'true' : NO.has(value) ? 'false' : null;
    default:
      return raw.trim() || null;
  }
}

const outcome = (row: ParsedRow): RowOutcome => ({
  line: row.line,
  storeName: row.storeName,
  ref: row.ref,
  name: row.name,
  action: 'skipped',
  status: null,
  slug: null,
  review: [],
  errors: [...row.errors],
  warnings: [...row.warnings],
});

export async function loadSheet(
  writer: CatalogWriter,
  table: Table,
  parseOptions: ParseOptions,
  options: LoadOptions = {},
): Promise<LoadReport> {
  const parsed = parseRows(table, parseOptions);
  const report: LoadReport = {
    fatal: parsed.fatal,
    rows: parsed.rows.map(outcome),
    missing: [],
    publication: null,
    published: 0,
    dryRun: !!options.dryRun,
  };
  if (parsed.fatal.length) return report;
  if (parsed.rows.length === 0) {
    report.fatal.push('La hoja no tiene filas de productos.');
    return report;
  }

  try {
    await writer.transaction(async (tx) => {
      await applyRows(tx, parsed.rows, report, options);
      if (options.dryRun) throw new DryRunRollback();
    });
  } catch (error) {
    if (!(error instanceof DryRunRollback)) throw error;
  }
  return report;
}

async function applyRows(
  outer: CatalogWriter,
  rows: ParsedRow[],
  report: LoadReport,
  options: LoadOptions,
) {
  const tx = outer;
  const [stores, types, categories, collections, settings, openAlerts] = await Promise.all([
    tx.listStores(),
    tx.listTypes(),
    tx.listCategories(),
    tx.listCollections(),
    tx.getPublicationSettings(),
    tx.countOpenImportAlerts(),
  ]);
  // Sin límite diario (la hoja la prepara una persona); las pausas sí se respetan.
  const state = personPreparedState({
    openAlerts,
    alertPauseThreshold: settings.alertPauseThreshold,
    pausedByPerson: settings.autoPaused,
  });
  report.publication = state;

  const storeByName = new Map(
    stores.filter((s) => !s.isExample).map((s) => [normalizeValue(s.name), s]),
  );
  const typeByName = new Map<string, (typeof types)[number]>();
  for (const type of types) {
    typeByName.set(normalizeValue(type.key), type);
    for (const name of type.names) typeByName.set(normalizeValue(name), type);
  }
  const categoryByPath = new Map(categories.map((c) => [c.path, c]));
  const collectionByPath = new Map(collections.map((c) => [c.path, c]));
  const attributesByType = new Map<string, AttributeRecord[]>();

  // Tiendas y su "feed" de hoja; una ejecución (import_runs) por tienda.
  const feeds = new Map<string, { store: StoreRecord; feedId: string; runId: string }>();
  const seenRefs = new Map<string, string[]>();
  const statsByStore = new Map<string, Record<string, number>>();
  const affected = new Set<string>();

  for (const [i, row] of rows.entries()) {
    const out = report.rows[i]!;
    if (out.errors.length) continue;

    // Tienda
    const storeKey = normalizeValue(row.storeName);
    let store = storeByName.get(storeKey);
    if (!store && row.isAmazon) {
      store = await tx.createAmazonStore();
      storeByName.set(storeKey, store);
    }
    if (!store) {
      out.errors.push(
        `tienda: "${row.storeName}" no está dada de alta (de momento, solo Amazon se crea sola).`,
      );
      continue;
    }
    if (row.isAmazon !== (store.network === 'amazon')) {
      out.errors.push(`tienda: "${row.storeName}" no es de la red de Amazon.`);
      continue;
    }
    let feed = feeds.get(store.id);
    if (!feed) {
      const feedId = await tx.ensureSheetFeed(store.id);
      const run = await tx.startRun(feedId);
      feed = { store, feedId, runId: run.id };
      feeds.set(store.id, feed);
      seenRefs.set(store.id, []);
      // `publishedBySheet`, no `autoPublished`: lo que publica la hoja no cuenta para el límite diario.
      statsByStore.set(store.id, {
        rows: 0,
        created: 0,
        updated: 0,
        errors: 0,
        publishedBySheet: 0,
      });
    }
    seenRefs.get(store.id)!.push(row.ref);

    // Tipo, categorías, selecciones y atributos (datos de la base)
    const type = typeByName.get(normalizeValue(row.type));
    if (!type) {
      out.errors.push(`tipo: "${row.type}" no existe (lista con --tipos).`);
      continue;
    }
    const categoryRecords = row.categories.map((path) => ({ path, c: categoryByPath.get(path) }));
    for (const { path, c } of categoryRecords) {
      if (!c) out.errors.push(`categorias: "${path}" no es una categoría (lista con --tipos).`);
    }
    const collectionIds: string[] = [];
    for (const path of row.collections) {
      const c = collectionByPath.get(path);
      if (!c) out.errors.push(`colecciones: "${path}" no es una selección (lista con --tipos).`);
      else if (c.kind !== 'curated')
        out.errors.push(`colecciones: "${path}" se rellena sola por reglas; quítala de la fila.`);
      else collectionIds.push(c.id);
    }
    let attrs = attributesByType.get(type.id);
    if (!attrs) {
      attrs = await tx.listAttributes(type.id);
      attributesByType.set(type.id, attrs);
    }
    const attributeValues: { attributeId: string; values: string[] }[] = [];
    for (const [key, rawValues] of Object.entries(row.attributes)) {
      const attr = attrs.find((a) => a.key === key);
      if (!attr) {
        out.errors.push(`atr_${key}: no es un atributo de "${row.type}" (lista con --tipos).`);
        continue;
      }
      if (rawValues.length && attr.requiresSource && !row.source) continue; // aviso ya dado
      const values: string[] = [];
      for (const raw of rawValues) {
        const value = attributeValue(attr, raw);
        if (value === null) out.errors.push(`atr_${key}: "${raw}" no es un valor válido.`);
        else values.push(value);
      }
      attributeValues.push({ attributeId: attr.id, values });
    }
    if (out.errors.length) continue;

    const stats = statsByStore.get(store.id)!;
    stats.rows!++;
    try {
      await outer.savepoint(async (tx) => {
        // Cruce en cascada (CLAUDE.md): oferta de la hoja → EAN → ASIN.
        const byOffer = await tx.findByOffer(feed.feedId, row.ref);
        const byEan = row.ean ? await tx.findByEan(row.ean) : null;
        const byAsin = row.isAmazon ? await tx.findByAsin(row.ref) : null;
        const candidates = [byOffer, byEan, byAsin].filter((m) => m !== null);
        const match = candidates[0] ?? null;
        const conflict =
          candidates.some((m) => m.productId !== match?.productId) ||
          (!!match?.brandName &&
            !!row.brand &&
            normalizeValue(match.brandName) !== normalizeValue(row.brand));
        if (match && conflict) {
          await tx.enqueueReview({
            entity: 'product',
            entityId: match.productId,
            reason: 'conflicting_data',
            details: {
              line: row.line,
              store: row.storeName,
              ref: row.ref,
              sheet: { name: row.name, brand: row.brand, ean: row.ean },
              matches: candidates.map((m) => ({
                via: m.via,
                productId: m.productId,
                name: m.name,
                brand: m.brandName,
              })),
            },
          });
          out.review.push('datos contradictorios con una ficha existente: no se ha cambiado nada');
          return;
        }

        const brandId = row.brand ? await tx.upsertBrand(row.brand) : null;
        const modelId =
          brandId && row.model ? await tx.upsertModel(brandId, type.id, row.model) : null;
        const primary = categoryRecords[0]?.c ?? null;
        const input = {
          name: row.name,
          typeId: type.id,
          brandId,
          modelId,
          primaryCategoryId: primary?.id ?? null,
          parentPageId: primary?.pageId ?? null,
        };
        let productId: string;
        let status: ProductStatus;
        // La ficha es de esta fila si ya la cargó esta hoja (misma oferta). Si se encuentra por EAN o
        // ASIN, la ficha ya existía por otra vía: se le añade la oferta sin cambiar sus datos.
        const ownsProduct = !match || match.via === 'offer';
        if (match) {
          productId = match.productId;
          status = match.status;
          if (ownsProduct) await tx.updateProduct(productId, input);
          else
            out.warnings.push(
              `ya existía la ficha "${match.name}" (mismo ${match.via === 'ean' ? 'EAN' : 'ASIN'}): se le añade esta oferta sin cambiar sus datos.`,
            );
          out.action = 'updated';
        } else {
          const created = await tx.createProduct(input);
          productId = created.id;
          status = 'draft';
          out.slug = created.slug;
          out.action = 'created';
        }
        affected.add(productId);
        await tx.upsertVariant(productId, { asin: row.isAmazon ? row.ref : null, ean: row.ean });
        if (ownsProduct) {
          await tx.syncCategories(
            productId,
            categoryRecords.flatMap(({ c }) => (c ? [c.id] : [])),
          );
          await tx.syncCuratedCollections(productId, collectionIds);
          if (attributeValues.length)
            await tx.syncAttributes(productId, attributeValues, row.source);
        }

        // Precio anómalo: no se enseña hasta que una persona lo revise.
        const previous = await tx.findOfferPrice(feed.feedId, row.ref);
        const anomalous = isAnomalousPrice(previous ?? null, row.priceCents);
        await tx.upsertOffer({
          productId,
          storeId: store.id,
          feedId: feed.feedId,
          ref: row.ref,
          link: row.link!,
          imageUrl: row.imageUrl,
          availability: row.availability,
          priceCents: anomalous ? null : row.priceCents,
          checkedAt: anomalous ? null : row.checkedAt,
        });
        if (anomalous) {
          await tx.enqueueReview({
            entity: 'product',
            entityId: productId,
            reason: 'anomalous_price',
            details: {
              line: row.line,
              ref: row.ref,
              previousCents: previous,
              sheetCents: row.priceCents,
            },
          });
          out.review.push(
            'precio anómalo (más del doble o menos de la mitad): se oculta hasta revisarlo',
          );
        }
        if (row.evaluative) {
          await tx.enqueueReview({
            entity: 'product',
            entityId: productId,
            reason: 'evaluative_text',
            details: { line: row.line, name: row.name },
          });
          out.review.push('nombre con opinión: revisar el texto');
        }

        const decision = publicationCase({
          hasEan: !!row.ean,
          hasBrand: !!row.brand,
          hasModel: !!row.model,
          hasImage: !!row.imageUrl,
          hasValidPrice: !anomalous && row.priceCents !== null && row.checkedAt !== null,
          evaluativeText: row.evaluative,
          conflictingData: false,
          anomalousPrice: anomalous,
        });
        const target: ProductStatus = decision === 'publish' ? 'published' : 'basic';
        if (status === 'basic' && target === 'published' && decision !== 'review') {
          // Ya era pública: completarla no es una publicación nueva.
          await tx.setStatus(productId, target);
          status = target;
        } else if (status === 'draft' && decision !== 'review') {
          if (row.isAmazon && !settings.amazonEnrolled) {
            out.warnings.push(
              'Amazon sin el alta en Amazon Afiliados: la ficha queda en borrador hasta el alta.',
            );
          } else if (state.status === 'running') {
            await tx.setStatus(productId, target);
            status = target;
            stats.publishedBySheet!++;
            report.published++;
          } else {
            out.warnings.push(
              state.status === 'paused_by_alerts'
                ? 'publicación en pausa por alertas abiertas: queda en borrador hasta la próxima carga.'
                : 'publicación en pausa (puesta a mano en el panel): queda en borrador.',
            );
          }
        }
        out.status = status;
        stats[out.action === 'created' ? 'created' : 'updated']!++;
      });
    } catch (error) {
      out.action = 'skipped';
      out.status = null;
      out.slug = null;
      out.review = [];
      stats.rows!--;
      out.errors.push(`la base de datos no la acepta: ${(error as Error).message}`);
    }
  }

  // Ofertas que ya no están en la hoja de su tienda: no disponibles (CLAUDE.md, importador, paso 4).
  for (const { store, feedId, runId } of feeds.values()) {
    const missing = await tx.listMissingOffers(feedId, seenRefs.get(store.id)!);
    const total = await tx.countSheetOffers(feedId);
    const tooMany = missing.length > 5 && missing.length * 2 > total;
    const marked = missing.length > 0 && (!tooMany || !!options.allowMassMissing);
    if (marked) {
      await tx.markOffersUnavailable(missing.map((m) => m.id));
      for (const m of missing) affected.add(m.productId);
    }
    if (missing.length)
      report.missing.push({ storeName: store.name, missing: missing.length, marked });
    const stats = statsByStore.get(store.id)!;
    stats.errors = report.rows.filter(
      (r) => r.errors.length && normalizeValue(r.storeName) === normalizeValue(store.name),
    ).length;
    stats.missingMarked = marked ? missing.length : 0;
    await tx.finishRun(runId, 'done', { source: 'sheet', ...stats });
  }
  await tx.refreshPriceSummary([...affected]);
}
