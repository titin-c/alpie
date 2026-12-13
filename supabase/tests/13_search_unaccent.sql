-- 16-wpo M4: búsqueda por nombre, marca, modelo y tipo, sin tildes.
do $$
declare
  brand uuid := gen_random_uuid();
  model uuid := gen_random_uuid();
  prod uuid;
begin
  insert into public.brands (id, name, slug) values (brand, 'Marcaprueba', 'marcaprueba');
  insert into public.product_models (id, brand_id, type_id, name, slug)
  values (model, brand, '00000000-0000-4000-a000-000000000002', 'Relámpago', 'relampago');
  insert into public.products (type_id, brand_id, model_id, name, status)
  values ('00000000-0000-4000-a000-000000000002', brand, model, 'Balón de prueba', 'published')
  returning id into prod;
  assert (select search_vector @@ public.search_query('balon') from public.products where id = prod), 'sin tilde';
  assert (select search_vector @@ public.search_query('marcaprueba') from public.products where id = prod), 'por marca';
  assert (select search_vector @@ public.search_query('relampago') from public.products where id = prod), 'por modelo';
  update public.brands set name = 'Otramarca' where id = brand;
  assert (select search_vector @@ public.search_query('otramarca') from public.products where id = prod),
    'al renombrar la marca se rehace';
  assert exists (select 1 from pg_indexes where indexname = 'products_search_idx' and indexdef like '%gin%'), 'índice GIN';
  raise notice 'search unaccent: OK';
end;
$$;
