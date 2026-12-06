-- Catálogo (09-architecture §6.1). Nombres en inglés. Los valores cerrados van como text + check
-- (añadir uno es una migración de una línea, sin tipos enum que bloqueen).
-- Índices de 10-wpo-architecture §2.3.

create extension if not exists unaccent with schema extensions;

-- Tipos de producto, jerárquicos: añadir un tipo = insertar filas (R-MODELO 1).
create table public.product_types (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.product_types (id),
  key text not null unique check (key ~ '^[a-z0-9_]+(\.[a-z0-9_]+)*$'),
  size_kind text not null default 'not_needed' check (size_kind in ('not_needed', 'by_age', 'must_know')),
  comparable boolean not null default false,
  icon text,
  created_at timestamptz not null default now(),
  check (parent_id is distinct from id)
);
create index product_types_parent_idx on public.product_types (parent_id);

create table public.product_type_translations (
  type_id uuid not null references public.product_types (id) on delete cascade,
  locale text not null check (locale in ('es', 'ca', 'gl', 'eu')),
  name_singular text not null,
  name_plural text not null,
  primary key (type_id, locale)
);

-- Atributos por tipo (contrato de datos del design system, 06 §5.0); los hereda el tipo hijo.
create table public.attribute_definitions (
  id uuid primary key default gen_random_uuid(),
  type_id uuid not null references public.product_types (id) on delete cascade,
  key text not null check (key ~ '^[a-z0-9_]+$'),
  value_kind text not null check (value_kind in ('enum', 'number', 'boolean', 'text')),
  unit text,
  filterable boolean not null default false,
  comparable boolean not null default false,
  in_row boolean not null default false,
  requires_source boolean not null default true,
  filter_presentation text check (filter_presentation in ('checkbox', 'radio', 'range')),
  sort_order integer not null default 0,
  unique (type_id, key)
);

create table public.attribute_options (
  id uuid primary key default gen_random_uuid(),
  attribute_id uuid not null references public.attribute_definitions (id) on delete cascade,
  value text not null check (value ~ '^[a-z0-9_-]+$'),
  abbreviation text,
  sort_order integer not null default 0,
  unique (attribute_id, value)
);

create table public.attribute_option_translations (
  option_id uuid not null references public.attribute_options (id) on delete cascade,
  locale text not null check (locale in ('es', 'ca', 'gl', 'eu')),
  label text not null,
  help text,
  primary key (option_id, locale)
);

-- Marcas de producto (no la nuestra).
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  same_as text[] not null default '{}',
  has_section boolean not null default false
);

create table public.product_models (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands (id),
  type_id uuid not null references public.product_types (id),
  name text not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  unique (brand_id, slug)
);

create table public.people (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  same_as text[] not null default '{}'
);

-- Árbol de categorías estable; la principal da miga y canonical.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories (id),
  type_id uuid references public.product_types (id),
  kind text not null check (kind in ('hub', 'subcategory')),
  query_id uuid, -- FK al final del archivo (product_queries se crea después)
  check ((kind = 'hub') = (parent_id is null))
);
create index categories_parent_idx on public.categories (parent_id);

-- Producto = modelo y versión (R-MODELO 2). La indexación se calcula (page_indexability).
create table public.products (
  id uuid primary key default gen_random_uuid(),
  type_id uuid not null references public.product_types (id),
  brand_id uuid references public.brands (id),
  model_id uuid references public.product_models (id),
  name text not null,
  version text,
  status text not null default 'draft' check (status in ('draft', 'basic', 'published', 'retired')),
  primary_category_id uuid references public.categories (id),
  size_kind text check (size_kind in ('not_needed', 'by_age', 'must_know')),
  editorial_score numeric(3, 1) check (editorial_score between 0 and 10),
  retired_at timestamptz,
  successor_id uuid references public.products (id),
  -- Solo para datos de ejemplo (seed): la interfaz los marca con "Ejemplo" y nunca muestra cifras.
  is_example boolean not null default false,
  search_vector tsvector generated always as (
    to_tsvector('spanish', coalesce(name, '') || ' ' || coalesce(version, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'retired') = (retired_at is not null)),
  check (successor_id is distinct from id)
);
create index products_type_status_idx on public.products (type_id, status);
create index products_brand_idx on public.products (brand_id);
create index products_model_idx on public.products (model_id);
create index products_primary_category_idx on public.products (primary_category_id);
create index products_search_idx on public.products using gin (search_vector);

-- Sin fuente, el valor no existe para la interfaz si el atributo lo exige (requires_source).
create table public.product_attribute_values (
  product_id uuid not null references public.products (id) on delete cascade,
  attribute_id uuid not null references public.attribute_definitions (id) on delete cascade,
  value text not null,
  source text,
  confidence numeric(3, 2) check (confidence between 0 and 1),
  primary key (product_id, attribute_id, value)
);
create index product_attribute_values_filter_idx on public.product_attribute_values (attribute_id, value, product_id);
create index product_attribute_values_product_idx on public.product_attribute_values (product_id);

-- Variantes: GTIN por talla y color (QA-04).
create table public.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  size text,
  color text,
  gtin text check (gtin ~ '^[0-9]{8,14}$'),
  asin text check (asin ~ '^[A-Z0-9]{10}$'),
  mpn text,
  sku text
);
create index variants_product_idx on public.variants (product_id);
create index variants_gtin_idx on public.variants (gtin) where gtin is not null;
create index variants_asin_idx on public.variants (asin) where asin is not null;
create index variants_mpn_idx on public.variants (mpn) where mpn is not null;

create table public.product_categories (
  category_id uuid not null references public.categories (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  primary key (category_id, product_id)
);
create index product_categories_product_idx on public.product_categories (product_id);

-- Consultas guardadas ("Selecciones", 09b §6.3). El JSON lo valida @repo/core/product-query.
create table public.product_queries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type_id uuid references public.product_types (id),
  filters jsonb not null default '{}',
  include_ids uuid[] not null default '{}',
  exclude_ids uuid[] not null default '{}',
  sort text not null default 'editorial' check (sort in ('editorial', 'price_asc', 'price_desc', 'discount')),
  max_items integer check (max_items > 0),
  last_count integer,
  last_counted_at timestamptz
);

alter table public.categories
  add constraint categories_query_fk foreign key (query_id) references public.product_queries (id);

-- Colecciones por reglas (consulta) y curadas (lista manual); histéresis de 30 días (QA-16).
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('rule', 'curated')),
  query_id uuid references public.product_queries (id),
  min_publish integer not null default 3,
  min_index integer not null default 5,
  below_threshold_since timestamptz,
  check ((kind = 'rule') = (query_id is not null))
);

create table public.collection_items (
  collection_id uuid not null references public.collections (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  position integer not null,
  reason text,
  primary key (collection_id, product_id)
);

-- Mantiene updated_at.
create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
