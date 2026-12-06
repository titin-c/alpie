-- Páginas, revisiones con bloques, redirecciones, slugs reservados y menú (09-architecture §6.3),
-- versión mínima del paso 11: lo que necesitan la portada, los listados y las fichas. Quedan para
-- más adelante preview_tokens, seo_keywords y page_links (PENDIENTES §16).

create table public.pages (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in (
    'home', 'hub', 'subcategory', 'brand', 'deals', 'bestsellers',
    'collection', 'gift', 'player', 'guide', 'static', 'product'
  )),
  section text generated always as (
    case
      when kind in ('hub', 'subcategory', 'brand', 'deals', 'bestsellers') then 'catalog'
      when kind in ('guide', 'collection', 'gift', 'player') then 'content'
      when kind = 'product' then 'product'
      else 'static'
    end
  ) stored,
  -- Entidad de la página según su tipo: categoría (hub, subcategory), colección, producto…
  entity_id uuid,
  parent_page_id uuid references public.pages (id),
  about_person_id uuid references public.people (id),
  about_brand_id uuid references public.brands (id),
  about_product_id uuid references public.products (id),
  about_model_id uuid references public.product_models (id),
  retired_at timestamptz,
  is_example boolean not null default false,
  check (parent_page_id is distinct from id),
  -- Contenido: padre obligatorio (miga temática y enlaces automáticos, 03 §7.1.2).
  check (kind not in ('guide', 'collection', 'gift', 'player') or parent_page_id is not null),
  check (num_nonnulls(about_person_id, about_brand_id, about_product_id, about_model_id) <= 1)
);
create index pages_parent_idx on public.pages (parent_page_id);
create index pages_entity_idx on public.pages (kind, entity_id);

create table public.page_translations (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages (id) on delete cascade,
  locale text not null check (locale in ('es', 'ca', 'gl', 'eu')),
  -- Ruta sin barras inicial ni final ('' = portada; 'botas-de-futbol/ninos'; 'producto/slug').
  path text not null check (path = '' or path ~ '^[a-z0-9]+(-[a-z0-9]+)*(/[a-z0-9]+(-[a-z0-9]+)*)*$'),
  canonical text,
  date_published timestamptz,
  date_modified timestamptz,
  published_revision_id uuid, -- FK tras crear content_revisions
  index_override text not null default 'none' check (index_override in ('none', 'force_noindex', 'indexable_by_text')),
  override_reason text,
  unique (page_id, locale),
  check (index_override = 'none' or override_reason is not null)
);
create unique index page_translations_path_idx on public.page_translations (locale, path);

-- Prefijos por idioma de contenido y fichas (i18n/routing.ts de la web; solo 'es' al lanzar).
create function public.section_path_prefix(p_section text, p_locale text) returns text
language sql immutable set search_path = '' as $$
  select case p_section
    when 'content' then case p_locale when 'es' then 'guias' end
    when 'product' then case p_locale when 'es' then 'producto' end
  end;
$$;

-- El path casa con la sección de su página (09 §6.3): catálogo {hub}/ o {hub}/{filtro}/ o un
-- segmento en la raíz; contenido y fichas {prefijo}/{slug}/; portada ''.
create function public.check_page_path() returns trigger
language plpgsql set search_path = '' as $$
declare
  v_kind text;
  v_section text;
  v_prefix text;
  v_depth integer := case when new.path = '' then 0 else array_length(string_to_array(new.path, '/'), 1) end;
begin
  select kind, section into v_kind, v_section from public.pages where id = new.page_id;
  v_prefix := public.section_path_prefix(v_section, new.locale);
  if v_kind = 'home' and new.path <> '' then
    raise exception 'La portada va en la raíz (path vacío)';
  elsif v_kind <> 'home' and new.path = '' then
    raise exception 'Solo la portada puede tener el path vacío';
  elsif v_section = 'catalog' and (v_depth > 2 or split_part(new.path, '/', 1) in ('guias', 'producto')) then
    raise exception 'Path de catálogo no válido: %', new.path;
  elsif v_section in ('content', 'product') and v_prefix is null then
    raise exception 'Falta el prefijo de % para el idioma %', v_section, new.locale;
  elsif v_section in ('content', 'product') and (v_depth <> 2 or split_part(new.path, '/', 1) <> v_prefix) then
    raise exception 'Path de % debe ser %/{slug}: %', v_section, v_prefix, new.path;
  elsif v_section = 'catalog' and v_depth = 1 and exists (
    select 1 from public.reserved_slugs r
    where r.locale = new.locale and r.scope = 'root' and r.slug = new.path
      and v_kind not in ('brand', 'deals', 'bestsellers')
  ) then
    raise exception 'Slug reservado en la raíz: %', new.path;
  end if;
  return new;
end;
$$;

-- Revisiones: textos SEO y bloques (JSON validado por @repo/core/content).
create table public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  page_translation_id uuid not null references public.page_translations (id) on delete cascade,
  number integer not null,
  seo jsonb not null default '{}',
  blocks jsonb not null default '[]' check (jsonb_typeof(blocks) = 'array'),
  status text not null default 'draft' check (status in (
    'draft', 'in_review', 'changes_requested', 'approved', 'published', 'superseded', 'discarded'
  )),
  author_kind text not null check (author_kind in ('person', 'agent')),
  author_id uuid,
  reviewed_by uuid,
  reviewed_at timestamptz,
  publish_at timestamptz,
  agent_run_id uuid,
  created_at timestamptz not null default now(),
  unique (page_translation_id, number),
  check (jsonb_typeof(seo) = 'object')
);
-- Como máximo una publicada y una en curso por página e idioma (09b §5.1).
create unique index content_revisions_published_idx on public.content_revisions (page_translation_id)
  where status = 'published';
create unique index content_revisions_in_progress_idx on public.content_revisions (page_translation_id)
  where status in ('draft', 'in_review', 'changes_requested', 'approved');
create index content_revisions_status_idx on public.content_revisions (page_translation_id, status);

alter table public.page_translations
  add constraint page_translations_revision_fk foreign key (published_revision_id)
  references public.content_revisions (id);

create table public.reserved_slugs (
  locale text not null check (locale in ('es', 'ca', 'gl', 'eu')),
  scope text not null, -- 'root' o el slug del hub
  slug text not null,
  primary key (locale, scope, slug)
);

create trigger page_translations_check_path before insert or update of path, locale, page_id
  on public.page_translations for each row execute function public.check_page_path();

-- Slugs reservados (09 §6.3 y 03 §7.1): rutas fijas de la app y secciones transversales.
insert into public.reserved_slugs (locale, scope, slug)
select 'es', 'root', s from unnest(array[
  'buscar', 'comparar', 'producto', 'ir', 'encuentra-tu-bota', 'mi-lista', 'seleccion', 'mi-cuenta',
  'carrito', 'pedido', 'guias', 'ofertas', 'mas-vendidos', 'marcas', 'api'
]) as s;

-- Redirecciones (03 §7.9): la web las consulta solo antes del 404.
create table public.redirects (
  from_path text primary key,
  to_path text not null,
  status_code integer not null check (status_code in (301, 308, 410)),
  created_by uuid,
  source text not null default 'manual' check (source in ('manual', 'slug_change', 'retirement')),
  created_at timestamptz not null default now(),
  check (from_path <> to_path)
);

-- Menú y pie como datos (QA-05).
create table public.navigation_items (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('es', 'ca', 'gl', 'eu')),
  menu text not null check (menu ~ '^[a-z0-9_.]+$'), -- 'main', 'footer.0', 'footer.1'…
  label text not null,
  page_id uuid not null references public.pages (id),
  position integer not null,
  unique (locale, menu, position)
);

-- Número de productos publicados de una página de catálogo o colección (09 §6.3, 1.4): de
-- product_queries.last_count si la categoría tiene consulta; si no, recuento directo.
create function public.page_product_count(p_page_id uuid) returns integer
language sql stable set search_path = '' as $$
  select case
    when p.kind in ('hub', 'subcategory') then coalesce(
      (select q.last_count from public.categories c join public.product_queries q on q.id = c.query_id where c.id = p.entity_id),
      (select count(*)::integer from public.product_categories pc
         join public.products pr on pr.id = pc.product_id and pr.status = 'published'
         where pc.category_id = p.entity_id)
    )
    when p.kind = 'collection' then coalesce(
      (select q.last_count from public.collections c join public.product_queries q on q.id = c.query_id where c.id = p.entity_id),
      (select count(*)::integer from public.collection_items ci
         join public.products pr on pr.id = ci.product_id and pr.status = 'published'
         where ci.collection_id = p.entity_id)
    )
  end
  from public.pages p where p.id = p_page_id;
$$;

-- Indexación calculada con motivo (03 §7.3). Versión mínima del paso 11, provisional:
-- - retirada o sin revisión publicada → no; override del equipo → lo que diga;
-- - ficha: solo con texto propio aprobado (revisión publicada de una persona);
-- - hub: 6+ productos o texto propio; subcategoría y colección: 5+;
-- - datos de ejemplo: nunca.
create view public.page_indexability with (security_invoker = true) as
select
  t.page_id,
  t.locale,
  r.indexable,
  r.reason
from public.page_translations t
join public.pages p on p.id = t.page_id
left join public.content_revisions rev on rev.id = t.published_revision_id
cross join lateral (
  select n from (select public.page_product_count(p.id) as n) c
) cnt
cross join lateral (
  select * from (values
    (case
      when p.is_example then false
      when p.retired_at is not null then false
      when rev.id is null then false
      when t.index_override = 'force_noindex' then false
      when t.index_override = 'indexable_by_text' then true
      when p.kind = 'product' then rev.author_kind = 'person'
      when p.kind = 'hub' then coalesce(cnt.n, 0) >= 6 or rev.author_kind = 'person'
      when p.kind in ('subcategory', 'collection') then coalesce(cnt.n, 0) >= 5
      else true
    end,
    case
      when p.is_example then 'example'
      when p.retired_at is not null then 'retired'
      when rev.id is null then 'not_published'
      when t.index_override = 'force_noindex' then 'override_noindex'
      when t.index_override = 'indexable_by_text' then 'override_text'
      when p.kind = 'product' and rev.author_kind <> 'person' then 'no_own_text'
      when p.kind = 'hub' and coalesce(cnt.n, 0) < 6 and rev.author_kind <> 'person' then 'too_few_products'
      when p.kind in ('subcategory', 'collection') and coalesce(cnt.n, 0) < 5 then 'too_few_products'
      else 'ok'
    end)
  ) v(indexable, reason)
) r;
