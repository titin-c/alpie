-- Ronda 8, velocidad M4 (docs/pipeline/16-wpo-audit.md; usuario, 13-12-2026, recomendada): la búsqueda
-- preparada del paso 10. Nombre, versión, marca, modelo y tipo, sin tildes, con índice GIN. Antes solo
-- nombre y versión, con tildes: "balon" o "adidas" no encontraban nada.
create extension if not exists unaccent with schema extensions;

-- unaccent() no es immutable (depende del diccionario configurado): envuelta con el diccionario fijo,
-- para poder usarla en un índice y en la columna.
create function private.unaccent_text(p text) returns text
language sql immutable parallel safe strict set search_path = '' as $$
  select extensions.unaccent('extensions.unaccent'::regdictionary, p);
$$;
grant execute on function private.unaccent_text(text) to anon, authenticated, service_role;

/** Texto de búsqueda de un producto: lo mismo para la columna y para la consulta. */
create function private.product_search_document(p_product_id uuid) returns tsvector
language sql stable set search_path = '' as $$
  select to_tsvector('spanish', private.unaccent_text(concat_ws(' ',
    p.name, p.version, b.name, m.name, tt.name_singular, tt.name_plural)))
  from public.products p
  left join public.brands b on b.id = p.brand_id
  left join public.product_models m on m.id = p.model_id
  left join public.product_type_translations tt on tt.type_id = p.type_id and tt.locale = 'es'
  where p.id = p_product_id;
$$;

drop index public.products_search_idx;
alter table public.products drop column search_vector;
alter table public.products add column search_vector tsvector;
create index products_search_idx on public.products using gin (search_vector);

create function private.products_refresh_search() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.products set search_vector = private.product_search_document(new.id) where id = new.id;
  return null;
end;
$$;
create trigger products_search_vector after insert or update of name, version, brand_id, model_id, type_id
  on public.products for each row execute function private.products_refresh_search();

-- Cambiar el nombre de una marca, un modelo o un tipo rehace la búsqueda de sus productos.
create function private.related_refresh_search() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Una rama por tabla: `new` no tiene las mismas columnas en las tres.
  if tg_table_name = 'product_type_translations' then
    update public.products p set search_vector = private.product_search_document(p.id)
    where p.type_id = new.type_id;
  elsif tg_table_name = 'brands' then
    update public.products p set search_vector = private.product_search_document(p.id)
    where p.brand_id = new.id;
  else
    update public.products p set search_vector = private.product_search_document(p.id)
    where p.model_id = new.id;
  end if;
  return null;
end;
$$;
create trigger brands_search_vector after update of name on public.brands
  for each row execute function private.related_refresh_search();
create trigger product_models_search_vector after update of name on public.product_models
  for each row execute function private.related_refresh_search();
create trigger product_type_translations_search_vector after insert or update of name_singular, name_plural
  on public.product_type_translations for each row execute function private.related_refresh_search();

update public.products set search_vector = private.product_search_document(id);

/** Consulta de búsqueda con la misma normalización que la columna. */
create function public.search_query(p_text text) returns tsquery
language sql immutable parallel safe set search_path = '' as $$
  select websearch_to_tsquery('spanish', private.unaccent_text(p_text));
$$;
