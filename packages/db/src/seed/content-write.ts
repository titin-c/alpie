/**
 * Escritura de la carga inicial del contenido (plan de content-plan.ts) en una sola transacción. Todo
 * con `on conflict do nothing`: lo que ya existe no se toca. Con `dryRun` se hace igual y se deshace al
 * final (`--comprobar`): el informe dice lo que se crearía sin escribir nada.
 */
import postgres from 'postgres';
import type { Locale } from '../queries/catalog-types';
import type { ExampleContent, ExistingContent, SeedPlan } from './content-plan';
import { planContentSeed } from './content-plan';

export type SeedReport = {
  dryRun: boolean;
  created: Record<string, number>;
  existing: Record<string, number>;
  notes: string[];
};

class DryRunRollback extends Error {}

/**
 * Conexión de una sola sesión. Admite el socket local en la forma de psql
 * (`postgresql:///base?host=/var/run/postgresql`), que postgres.js no lee de la dirección.
 */
export function connect(url: string): postgres.Sql {
  const socket = new URL(url).searchParams.get('host');
  // prepare: false: el pooler de Supabase en modo transacción no admite sentencias preparadas.
  const options = { max: 1, prepare: false, onnotice: () => {} };
  if (socket?.startsWith('/')) {
    const clean = new URL(url);
    clean.searchParams.delete('host');
    return postgres(clean.href, { ...options, host: socket });
  }
  return postgres(url, options);
}

type Tx = postgres.TransactionSql;

async function readExisting(tx: Tx, locale: Locale): Promise<ExistingContent> {
  const [types, attributes, options, pages, menus] = await Promise.all([
    tx<{ id: string; key: string }[]>`select id, key from public.product_types`,
    tx<{ id: string; type_id: string; key: string }[]>`
      select id, type_id, key from public.attribute_definitions`,
    tx<{ id: string; attribute_id: string; value: string }[]>`
      select id, attribute_id, value from public.attribute_options`,
    tx<{ id: string; entity_id: string | null; path: string }[]>`
      select p.id, p.entity_id, t.path from public.pages p
      join public.page_translations t on t.page_id = p.id and t.locale = ${locale}`,
    tx<{ menu: string }[]>`
      select distinct menu from public.navigation_items where locale = ${locale}`,
  ]);
  return {
    typeIds: new Map(types.map((r) => [r.key, r.id])),
    attributeIds: new Map(attributes.map((r) => [`${r.type_id}:${r.key}`, r.id])),
    optionIds: new Map(options.map((r) => [`${r.attribute_id}:${r.value}`, r.id])),
    pages: new Map(pages.map((r) => [r.path, { id: r.id, entityId: r.entity_id }])),
    menus: new Set(menus.map((r) => r.menu)),
  };
}

export async function seedContent(
  sql: postgres.Sql,
  data: ExampleContent,
  options: { dryRun: boolean; locale?: Locale },
): Promise<SeedReport> {
  const locale = options.locale ?? 'es';
  const report: SeedReport = { dryRun: options.dryRun, created: {}, existing: {}, notes: [] };
  const count = (table: string, inserted: number, total: number) => {
    report.created[table] = (report.created[table] ?? 0) + inserted;
    report.existing[table] = (report.existing[table] ?? 0) + total - inserted;
  };
  try {
    await sql.begin(async (tx) => {
      const existing = await readExisting(tx, locale);
      const plan = planContentSeed(data, existing, locale);
      report.notes = plan.notes;
      await write(tx, plan, existing, count);
      if (options.dryRun) throw new DryRunRollback();
    });
  } catch (error) {
    if (!(error instanceof DryRunRollback)) throw error;
  }
  return report;
}

async function write(
  tx: Tx,
  plan: SeedPlan,
  existing: ExistingContent,
  count: (table: string, inserted: number, total: number) => void,
) {
  const locale = plan.locale;
  const json = (value: unknown) => tx.json(value as postgres.JSONValue);

  // Tipos (padres antes que hijos: el plan ya va en ese orden) y sus nombres.
  for (const t of plan.types) {
    const r = await tx`
      insert into public.product_types (id, parent_id, key, size_kind, comparable, price_filter_position)
      values (${t.id}, ${t.parentId}, ${t.key}, ${t.sizeKind}, ${t.comparable}, ${t.priceFilterPosition})
      on conflict do nothing returning id`;
    count('tipos de producto', r.length, 1);
    await tx`
      insert into public.product_type_translations (type_id, locale, name_singular, name_plural, gender)
      values (${t.id}, ${locale}, ${t.noun.singular}, ${t.noun.plural}, ${t.noun.gender})
      on conflict do nothing`;
  }
  for (const a of plan.attributes) {
    const r = await tx`
      insert into public.attribute_definitions
        (id, type_id, key, value_kind, filterable, comparable, in_row, filter_presentation, sort_order)
      values (${a.id}, ${a.typeId}, ${a.key}, 'enum', true, ${a.comparable}, ${a.inRow}, 'checkbox', ${a.sortOrder})
      on conflict do nothing returning id`;
    count('atributos', r.length, 1);
    for (const o of a.options) {
      const ro = await tx`
        insert into public.attribute_options (id, attribute_id, value, sort_order)
        values (${o.id}, ${a.id}, ${o.value}, ${o.sortOrder})
        on conflict do nothing returning id`;
      count('valores de atributos', ro.length, 1);
      await tx`
        insert into public.attribute_option_translations (option_id, locale, label)
        values (${o.id}, ${locale}, ${o.label}) on conflict do nothing`;
    }
  }

  // Consultas guardadas, categorías y colecciones.
  for (const q of plan.queries) {
    const r = await tx`
      insert into public.product_queries (id, name, type_id, filters, max_items)
      values (${q.id}, ${q.name}, ${q.typeId}, ${json(q.filters)}, ${q.maxItems})
      on conflict do nothing returning id`;
    count('consultas guardadas', r.length, 1);
  }
  const ordered = [
    ...plan.categories.filter((c) => !c.parentId),
    ...plan.categories.filter((c) => c.parentId),
  ];
  for (const c of ordered) {
    const r = await tx`
      insert into public.categories (id, parent_id, type_id, kind)
      values (${c.id}, ${c.parentId}, ${c.typeId}, ${c.kind})
      on conflict do nothing returning id`;
    count('categorías', r.length, 1);
  }
  for (const c of plan.collections) {
    const r = await tx`
      insert into public.collections (id, kind, query_id)
      values (${c.id}, ${c.kind}, ${c.queryId})
      on conflict do nothing returning id`;
    count('colecciones', r.length, 1);
  }

  // Páginas: solo las que no existen (por ruta). Revisión publicada de autor `agent` y marca "Ejemplo":
  // el disparador page_translations_check_published lo permite y la web enseña la etiqueta.
  for (const p of plan.pages) {
    if (existing.pages.has(p.path)) {
      count('páginas', 0, 1);
      continue;
    }
    await tx`
      insert into public.pages (id, kind, static_role, entity_id, parent_page_id, requires_prices, is_example)
      values (${p.id}, ${p.kind}, ${p.staticRole}, ${p.entityId}, ${p.parentId}, ${p.requiresPrices}, true)`;
    const date = p.date ? new Date(`${p.date.slice(0, 10)}T00:00:00Z`) : new Date();
    const [translation] = await tx<{ id: string }[]>`
      insert into public.page_translations (page_id, locale, path, date_published, date_modified)
      values (${p.id}, ${locale}, ${p.path}, ${date}, ${date}) returning id`;
    const [revision] = await tx<{ id: string }[]>`
      insert into public.content_revisions (page_translation_id, number, seo, blocks, status, author_kind)
      values (${translation!.id}, 1, ${json(p.seo)}, ${json(p.blocks)}, 'published', 'agent')
      returning id`;
    await tx`
      update public.page_translations set published_revision_id = ${revision!.id}
      where id = ${translation!.id}`;
    count('páginas', 1, 1);
  }

  // Textos de los filtros (pueden enlazar a una guía: van después de las páginas).
  for (const a of plan.attributes) {
    await tx`
      insert into public.attribute_definition_translations
        (attribute_id, locale, label, param, label_note, note, note_link_page_id, note_link_label)
      values (${a.id}, ${locale}, ${a.label}, ${a.param}, ${a.labelNote}, ${a.note},
              ${a.noteLink?.pageId ?? null}, ${a.noteLink?.label ?? null})
      on conflict do nothing`;
  }

  // Menú, pie y accesos del buscador (el plan ya deja fuera los menús que existen).
  for (const n of plan.nav) {
    const r = await tx`
      insert into public.navigation_items
        (id, locale, menu, label, page_id, parent_id, position, photo_key, photo_description, panel_title, all_label)
      values (${n.id}, ${locale}, ${n.menu}, ${n.label}, ${n.pageId}, ${n.parentId}, ${n.position},
              ${n.photoKey}, ${n.photoDescription}, ${n.panelTitle}, ${n.allLabel})
      on conflict do nothing returning id`;
    count('elementos del menú y del pie', r.length, 1);
  }
  for (const s of plan.synonyms) {
    const r = await tx`
      insert into public.search_terms (id, locale, kind, term, variants, position)
      values (${s.id}, ${locale}, 'synonym', ${s.term}, ${s.variants}, ${s.position})
      on conflict do nothing returning id`;
    count('sinónimos del buscador', r.length, 1);
  }
}

export function formatSeedReport(report: SeedReport): string {
  const lines = [
    report.dryRun
      ? 'Comprobación (no se ha escrito nada). Esto es lo que haría la carga:'
      : 'Carga inicial del contenido hecha:',
  ];
  for (const table of Object.keys(report.created)) {
    const created = report.created[table]!;
    const existing = report.existing[table] ?? 0;
    lines.push(
      `- ${table}: ${created} ${report.dryRun ? 'nuevos' : 'creados'}${existing ? `, ${existing} ya estaban (no se tocan)` : ''}`,
    );
  }
  if (report.notes.length) {
    lines.push('', 'Lo que no se lleva (datos de ejemplo o páginas que no están en la base):');
    lines.push(...report.notes.map((n) => `- ${n}`));
  }
  lines.push(
    '',
    'Todas las páginas llevan la marca "Ejemplo". La web de producción no se publica hasta que una persona',
    'revise y publique cada página en el editor del panel (Páginas → la página → Publicar).',
  );
  return lines.join('\n');
}
