-- Ronda 11A (18-12-2026): lo que necesitan las fuentes reales de la web y del panel para dejar los
-- datos de ejemplo el día que exista el proyecto de Supabase (UE). Nada de datos aquí: solo forma.
-- Pruebas: supabase/tests/14_live_sources.sql, packages/db/src/queries/supabase/catalog.db-check.ts y
-- apps/panel/src/lib/data/supabase-panel-source.db-check.ts (los lanza scripts/check-db.mjs).

-- 1) Equipo del panel (09-architecture §6.4). `id` = el usuario de Supabase Auth (auth.users.id); sin
--    clave foránea porque el esquema auth es de Supabase (en local, una imitación sin tablas).
create table public.team_members (
  id uuid primary key,
  name text not null check (char_length(name) between 1 and 120),
  role text not null check (role in ('admin', 'editor')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2) Registro de cambios con deshacer (CLAUDE.md, salvaguardas; 09b §8.3). `effects`: lista de
--    {entity: {kind, id}, before: {...}, after: {...}} con valores simples, como la fuente de ejemplo.
create table public.change_log (
  id uuid primary key default gen_random_uuid(),
  at timestamptz not null default clock_timestamp(),
  actor_kind text not null check (actor_kind in ('person', 'agent', 'importer')),
  actor_member_id uuid references public.team_members (id),
  actor_name text not null,
  action text not null check (action in (
    'approve', 'request_changes', 'discard', 'edit', 'undo', 'settings', 'role', 'auto_publish', 'load_sheet'
  )),
  subject text not null,
  batch_id uuid,
  effects jsonb not null default '[]' check (jsonb_typeof(effects) = 'array'),
  undone_at timestamptz,
  undo_of uuid references public.change_log (id)
);
create index change_log_at_idx on public.change_log (at desc, id desc);
create index change_log_batch_idx on public.change_log (batch_id) where batch_id is not null;
create index change_log_auto_publish_idx on public.change_log (at) where action = 'auto_publish';

-- 3) Cola de revisión: lo propuesto (lo que se publica al aprobar, corregible en el panel) y los
--    comentarios de "Pedir cambios" y "Descartar".
alter table public.review_queue
  add column proposed jsonb not null default '{}' check (jsonb_typeof(proposed) = 'object');
create table public.review_comments (
  id uuid primary key default gen_random_uuid(),
  queue_id uuid not null references public.review_queue (id) on delete cascade,
  author_kind text not null check (author_kind in ('person', 'agent', 'importer')),
  author_member_id uuid references public.team_members (id),
  author_name text not null,
  text text not null check (char_length(text) between 1 and 4000),
  created_at timestamptz not null default clock_timestamp()
);
create index review_comments_queue_idx on public.review_comments (queue_id, created_at);

-- 4) Hojas subidas desde el panel ("Subir hoja"): se guarda el archivo entre la vista previa
--    (--comprobar) y la carga confirmada, para cargar exactamente lo que se vio. Se borran a los 7 días
--    (private.purge_sheet_uploads, la llama la tarea diaria de mantenimiento).
create table public.sheet_uploads (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.team_members (id),
  created_at timestamptz not null default now(),
  file_name text not null check (char_length(file_name) between 1 and 200),
  content bytea not null check (octet_length(content) <= 4 * 1024 * 1024),
  check_report jsonb not null,
  status text not null default 'checked' check (status in ('checked', 'loading', 'loaded', 'failed')),
  loaded_by uuid references public.team_members (id),
  loaded_at timestamptz,
  load_report jsonb
);
create index sheet_uploads_created_idx on public.sheet_uploads (created_at);
create function private.purge_sheet_uploads() returns integer
language sql security definer set search_path = '' as $$
  with gone as (
    delete from public.sheet_uploads where created_at < now() - interval '7 days' returning 1
  )
  select count(*)::integer from gone;
$$;
revoke execute on function private.purge_sheet_uploads() from public, anon, authenticated;
grant execute on function private.purge_sheet_uploads() to service_role;

-- Ajustes del agente de contenido (09b, pregunta 2 = B: 10 páginas nuevas por semana al empezar).
insert into public.settings (key, value) values
  ('agent.paused', 'false'),
  ('agent.weekly_limit', '10')
on conflict (key) do nothing;

-- Equipo, registro, comentarios y hojas: solo el panel (conexión de servidor). Sin política pública.
alter table public.team_members enable row level security;
alter table public.change_log enable row level security;
alter table public.review_comments enable row level security;
alter table public.sheet_uploads enable row level security;
revoke all on public.team_members, public.change_log, public.review_comments, public.sheet_uploads
  from anon, authenticated;

-- 5) Texto aprobado por una persona: una revisión que escribió el agente (o el importador) y aprobó una
--    persona en el panel también es "texto propio aprobado" (CLAUDE.md, SEO). Solo un sí o un no: la
--    clave pública no ve quién ni cuándo (13-security M-3).
alter table public.content_revisions
  add column approved_by_person boolean not null default false;
alter table public.content_revisions drop constraint content_revisions_author_kind_check;
alter table public.content_revisions
  add constraint content_revisions_author_kind_check check (author_kind in ('person', 'agent', 'importer'));
grant select (approved_by_person) on public.content_revisions to anon, authenticated;

-- 6) Lo que la web necesita para pintar desde la base lo mismo que hoy pinta con los datos de ejemplo.
-- 6.1) Nombre del atributo en cada idioma: rótulo del filtro, parámetro de la URL y notas.
create table public.attribute_definition_translations (
  attribute_id uuid not null references public.attribute_definitions (id) on delete cascade,
  locale text not null check (locale in ('es', 'ca', 'gl', 'eu')),
  label text not null,
  -- Parámetro del filtro en la URL ("superficie"); el proxy de la web lo marca noindex.
  param text check (param ~ '^[a-z]+$'),
  label_note text,
  note text,
  -- Enlace de la nota ("Guía de tipos de tacos"): página y texto.
  note_link_page_id uuid references public.pages (id),
  note_link_label text,
  primary key (attribute_id, locale),
  check ((note_link_page_id is null) = (note_link_label is null))
);
alter table public.attribute_definition_translations enable row level security;
create policy public_read on public.attribute_definition_translations for select to anon, authenticated
  using (true);

-- 6.2) Género gramatical del tipo ("las botas", "los balones") y dónde va el filtro de precio entre los
--      de atributo (orden del boceto: campo, cierre, precio, para quién, talla).
alter table public.product_type_translations
  add column gender text not null default 'feminine' check (gender in ('masculine', 'feminine'));
alter table public.product_types add column price_filter_position integer;

-- 6.3) Menú y pie en árbol: entrada del menú → grupos ("Por campo") → enlaces. Un grupo o una
--      columna del pie no tienen página; un enlace sí. Foto del panel del megamenú: clave de la foto de
--      banco (apps/web/src/assets/photos) y su descripción prevista.
alter table public.navigation_items
  add column parent_id uuid references public.navigation_items (id) on delete cascade,
  add column photo_key text check (photo_key ~ '^[a-z0-9-]+$'),
  add column photo_description text,
  add column panel_title text,
  add column all_label text;
alter table public.navigation_items alter column page_id drop not null;
alter table public.navigation_items drop constraint navigation_items_locale_menu_position_key;
create unique index navigation_items_position_idx
  on public.navigation_items (locale, menu, coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid), position);
create index navigation_items_parent_idx on public.navigation_items (parent_id);

-- 6.4) Páginas que solo tienen sentido con precios ("por menos de 30 €", "baratas"): sin ningún
--      precio válido en la web no se publican, no se enlazan ni van al sitemap (usuario, 14-12-2026, A).
alter table public.pages add column requires_prices boolean not null default false;

-- 6.5) Páginas fijas que son herramientas de la web (asistente "Encuentra tu bota", buscador): se
--      indexan como "Cómo elegimos" (03 §3.11: el asistente es indexable al publicar).
alter table public.pages drop constraint pages_static_role_check;
alter table public.pages add constraint pages_static_role_check
  check (static_role in ('entry', 'legal', 'service', 'about', 'index', 'tool'));

-- 6.6) Sinónimos y búsquedas populares del buscador (02-ux F6). Los decide el equipo (PENDIENTES §13).
create table public.search_terms (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('es', 'ca', 'gl', 'eu')),
  kind text not null check (kind in ('synonym', 'popular')),
  -- synonym: forma principal ("botas") y sus variantes ("tacos"); popular: la búsqueda.
  term text not null,
  variants text[] not null default '{}',
  position integer not null default 0,
  check (kind = 'synonym' or variants = '{}')
);
create unique index search_terms_unique_idx on public.search_terms (locale, kind, term);
alter table public.search_terms enable row level security;
create policy public_read on public.search_terms for select to anon, authenticated using (true);

-- 6.7) Ajuste público: la web necesita saber si hay precios válidos sin leer `settings`. Lo da la tabla
--      product_price_summary (ya pública para productos visibles); nada más que añadir aquí.

-- 7) Indexación: texto propio = escrito o aprobado por una persona; las herramientas (tool), como
--    "Cómo elegimos". Resto igual que 20261213000200_indexability.sql.
create or replace view public.page_indexability with (security_invoker = true) as
select
  t.page_id,
  t.locale,
  r.indexable,
  r.reason
from public.page_translations t
join public.pages p on p.id = t.page_id
left join public.content_revisions rev on rev.id = t.published_revision_id
left join public.collections col on p.kind in ('collection', 'gift', 'player') and col.id = p.entity_id
cross join lateral (
  select
    coalesce(public.page_product_count(p.id), 0) as n,
    coalesce(rev.author_kind = 'person' or rev.approved_by_person, false) as own_text,
    coalesce(col.min_index, 5) as list_min,
    coalesce(col.min_publish, 3) as publish_min
) c
cross join lateral (
  select
    case
      when p.is_example then 'example'
      when p.retired_at is not null then 'retired'
      when rev.id is null then 'not_published'
      when t.index_override = 'force_noindex' then 'override_noindex'
      when p.kind = 'bestsellers' then 'never_indexed'
      when p.kind = 'static' and p.static_role not in ('about', 'index', 'tool') then 'static_noindex'
      when p.kind in ('home', 'guide', 'static') then 'ok'
      when p.kind = 'product' and not c.own_text then 'no_own_text'
      when p.kind = 'product'
        and not public.product_has_active_offer(coalesce(p.about_product_id, p.entity_id)) then 'no_active_offer'
      when p.kind = 'product' then 'ok'
      when p.kind = 'deals' and not c.own_text then 'no_own_text'
      when p.kind = 'deals' and not public.page_has_deals(p.id)
        and (p.items_last_seen_at is null or p.items_last_seen_at < now() - interval '90 days') then 'no_deals_90_days'
      when p.kind = 'deals' then 'ok'
      when p.kind in ('hub', 'subcategory', 'brand') and not c.own_text then 'no_own_text'
      when p.kind in ('hub', 'subcategory', 'brand') and c.n = 0
        and (p.items_last_seen_at is null or p.items_last_seen_at < now() - interval '30 days') then 'empty_30_days'
      when p.kind in ('hub', 'subcategory', 'brand') and c.n >= 6 then 'ok'
      when p.kind in ('hub', 'subcategory', 'brand') and t.index_override = 'indexable_by_text' then 'override_text'
      when p.kind in ('hub', 'subcategory', 'brand') then 'too_few_products'
      when p.kind = 'player' and (p.source_url is null or p.source_checked_on is null) then 'no_dated_source'
      when p.kind = 'player' and c.n < 3 then 'too_few_products'
      when p.kind = 'player' then 'ok'
      when p.kind in ('collection', 'gift') and c.n < c.publish_min then 'below_publish_minimum'
      when p.kind in ('collection', 'gift') and c.n < c.list_min then 'too_few_products'
      when p.kind in ('collection', 'gift') then 'ok'
      else 'unknown_kind'
    end as reason
) w
cross join lateral (
  select w.reason in ('ok', 'override_text') as indexable, w.reason
) r;

comment on view public.page_indexability is
  'Indexación por fila de 03 §7.3 (ronda 8; ronda 11A: texto aprobado por una persona y páginas tool).';
