-- Permisos por fila (ARCHITECTURE.md §5.7). La web usa la clave pública (anon): solo lee lo
-- publicado. El panel y el importador escriben con la clave de servicio (que salta RLS) hasta que
-- se programe el acceso del equipo (team_members, PENDIENTES §16). Sin política = sin acceso.

do $$
declare t text;
begin
  foreach t in array array[
    'product_types', 'product_type_translations', 'attribute_definitions', 'attribute_options',
    'attribute_option_translations', 'brands', 'product_models', 'people', 'categories', 'products',
    'product_attribute_values', 'variants', 'product_categories', 'product_queries', 'collections',
    'collection_items', 'settings', 'stores', 'feeds', 'offers', 'offer_price_history',
    'product_price_summary', 'import_runs', 'pages', 'page_translations', 'content_revisions',
    'reserved_slugs', 'redirects', 'navigation_items'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end;
$$;

-- Diccionarios del catálogo: públicos.
do $$
declare t text;
begin
  foreach t in array array[
    'product_types', 'product_type_translations', 'attribute_definitions', 'attribute_options',
    'attribute_option_translations', 'brands', 'product_models', 'people', 'categories',
    'product_queries', 'collections', 'stores', 'redirects', 'navigation_items'
  ] loop
    execute format('create policy public_read on public.%I for select to anon, authenticated using (true)', t);
  end loop;
end;
$$;

-- Productos: solo los publicados (también "ficha básica"). Borradores y retirados, fuera.
create function public.is_visible_product(p_product_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.products where id = p_product_id and status in ('published', 'basic'));
$$;

create policy public_read on public.products for select to anon, authenticated
  using (status in ('published', 'basic'));
create policy public_read on public.product_attribute_values for select to anon, authenticated
  using (public.is_visible_product(product_id));
create policy public_read on public.variants for select to anon, authenticated
  using (public.is_visible_product(product_id));
create policy public_read on public.product_categories for select to anon, authenticated
  using (public.is_visible_product(product_id));
create policy public_read on public.collection_items for select to anon, authenticated
  using (public.is_visible_product(product_id));
create policy public_read on public.offers for select to anon, authenticated
  using (public.is_visible_product(product_id));
create policy public_read on public.product_price_summary for select to anon, authenticated
  using (public.is_visible_product(product_id));

-- Páginas: solo con revisión publicada y sin retirar; de las revisiones, solo la publicada.
create policy public_read on public.pages for select to anon, authenticated
  using (retired_at is null);
create policy public_read on public.page_translations for select to anon, authenticated
  using (published_revision_id is not null);
create policy public_read on public.content_revisions for select to anon, authenticated
  using (status = 'published');

-- settings, feeds, import_runs, offer_price_history y reserved_slugs: sin política pública.
-- Las funciones de escritura y de refresco, solo para el servidor.
revoke execute on function public.refresh_product_price_summary(uuid[]) from public, anon, authenticated;
