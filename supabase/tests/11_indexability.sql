-- Indexación por fila de 03 §7.3 (ronda 8, 15-seo B1). Cada caso crea una página real (no de
-- ejemplo) con revisión publicada y comprueba el motivo que da `page_indexability`.
-- Ronda 12: la base ya no deja publicar texto del agente sin aprobar en una página real
-- (15_page_editor.sql); aquí se apaga esa regla para seguir probando la vista con esos casos.
alter table public.page_translations disable trigger page_translations_check_published;
create function pg_temp.mkpage(p_kind text, p_path text, p_author text, p_entity uuid default null,
  p_role text default null) returns uuid
language plpgsql as $$
declare
  v_page uuid := gen_random_uuid();
  v_tr uuid := gen_random_uuid();
  v_rev uuid := gen_random_uuid();
begin
  insert into public.pages (id, kind, entity_id, parent_page_id, static_role)
  values (v_page, p_kind, p_entity,
    case when p_kind in ('guide', 'collection', 'gift', 'player') then '00000000-0000-4000-d000-000000000002'::uuid end,
    p_role);
  insert into public.page_translations (id, page_id, locale, path) values (v_tr, v_page, 'es', p_path);
  insert into public.content_revisions (id, page_translation_id, number, status, author_kind)
  values (v_rev, v_tr, 1, 'published', p_author);
  update public.page_translations set published_revision_id = v_rev where id = v_tr;
  return v_page;
end;
$$;
create function pg_temp.reason(p_page uuid) returns text
language sql as $$ select reason from public.page_indexability where page_id = p_page; $$;
create function pg_temp.indexable(p_page uuid) returns boolean
language sql as $$ select indexable from public.page_indexability where page_id = p_page; $$;

do $$
declare
  type_id constant uuid := '00000000-0000-4000-a000-000000000002';
  store constant uuid := '00000000-0000-4000-c000-000000000002';
  cat uuid := gen_random_uuid();
  coll uuid := gen_random_uuid();
  prods uuid[] := '{}';
  pid uuid;
  pg uuid;
begin
  -- Seis productos reales publicados en una categoría y en una colección curada.
  insert into public.categories (id, type_id, kind) values (cat, type_id, 'hub');
  insert into public.collections (id, kind) values (coll, 'curated');
  for i in 1 .. 6 loop
    insert into public.products (type_id, name, status) values (type_id, 'Prueba indexación ' || i, 'published')
    returning id into pid;
    prods := prods || pid;
  end loop;

  -- Páginas fijas: solo "Cómo elegimos"/afiliación y el índice de guías.
  assert pg_temp.reason(pg_temp.mkpage('static', 'prueba-entrada', 'person', null, 'entry')) = 'static_noindex', 'entrada: noindex';
  assert pg_temp.reason(pg_temp.mkpage('static', 'prueba-legal', 'person', null, 'legal')) = 'static_noindex', 'legal: noindex';
  assert pg_temp.reason(pg_temp.mkpage('static', 'prueba-cuenta', 'person', null, 'service')) = 'static_noindex', 'cuenta: noindex';
  assert pg_temp.indexable(pg_temp.mkpage('static', 'prueba-como-elegimos', 'agent', null, 'about')), 'cómo elegimos: indexable';
  begin
    perform pg_temp.mkpage('static', 'prueba-sin-rol', 'person');
    assert false, 'una página fija sin papel debería fallar';
  exception when check_violation then null;
  end;

  -- Más vendidos: nunca.
  assert pg_temp.reason(pg_temp.mkpage('bestsellers', 'mas-vendidos', 'person')) = 'never_indexed', 'más vendidos: nunca';

  -- Guía: siempre (publicada).
  assert pg_temp.indexable(pg_temp.mkpage('guide', 'guias/prueba-guia', 'agent')), 'guía: indexable';

  -- Hub: texto propio; 6+ productos; con 0 más de 30 días, noindex.
  pg := pg_temp.mkpage('hub', 'prueba-hub', 'person', cat);
  assert pg_temp.reason(pg) = 'empty_30_days', format('hub vacío: %s', pg_temp.reason(pg));
  update public.pages set items_last_seen_at = now() - interval '10 days' where id = pg;
  assert pg_temp.reason(pg) = 'too_few_products', 'hub vacío hace 10 días: aún no es noindex por vacío';
  insert into public.product_categories (category_id, product_id) select cat, unnest(prods[1:5]);
  assert pg_temp.reason(pg) = 'too_few_products', 'hub con 5: pocos';
  update public.page_translations set index_override = 'indexable_by_text', override_reason = 'prueba' where page_id = pg;
  assert pg_temp.reason(pg) = 'override_text' and pg_temp.indexable(pg), 'hub con 5 e "indexable por su texto"';
  update public.page_translations set index_override = 'none', override_reason = null where page_id = pg;
  insert into public.product_categories (category_id, product_id) values (cat, prods[6]);
  assert pg_temp.indexable(pg), 'hub con 6 y texto propio: indexable';
  assert pg_temp.reason(pg_temp.mkpage('hub', 'prueba-hub-agente', 'agent', cat)) = 'no_own_text', 'hub sin texto propio';
  update public.page_translations set index_override = 'force_noindex', override_reason = 'prueba' where page_id = pg;
  assert pg_temp.reason(pg) = 'override_noindex', 'quitar la indexación gana siempre';

  -- Filtro fijo: igual que el hub (6+).
  pg := pg_temp.mkpage('subcategory', 'prueba-hub/filtro', 'person', cat);
  assert pg_temp.indexable(pg), 'subcategoría con 6: indexable';

  -- Colección y regalo: < 3 no se publica, 3-4 noindex, 5+ indexable.
  pg := pg_temp.mkpage('collection', 'guias/prueba-lista', 'agent', coll);
  insert into public.collection_items (collection_id, product_id, position) select coll, prods[i], i from generate_series(1, 2) i;
  assert pg_temp.reason(pg) = 'below_publish_minimum', 'lista con 2';
  insert into public.collection_items (collection_id, product_id, position) select coll, prods[i], i from generate_series(3, 4) i;
  assert pg_temp.reason(pg) = 'too_few_products', 'lista con 4: noindex';
  insert into public.collection_items (collection_id, product_id, position) values (coll, prods[5], 5);
  assert pg_temp.indexable(pg), 'lista con 5: indexable';
  assert pg_temp.indexable(pg_temp.mkpage('gift', 'guias/prueba-regalos', 'agent', coll)), 'regalo con 5: indexable';

  -- Jugador: fuente con fecha y 3+.
  pg := pg_temp.mkpage('player', 'guias/prueba-jugador', 'person', coll);
  assert pg_temp.reason(pg) = 'no_dated_source', 'jugador sin fuente';
  update public.pages set source_url = 'https://fuente.example/bota', source_checked_on = current_date where id = pg;
  assert pg_temp.indexable(pg), 'jugador con fuente y 5 productos';

  -- Ficha: texto propio y oferta activa o botón de Amazon.
  pg := pg_temp.mkpage('product', 'producto/prueba-ficha', 'agent', prods[1]);
  assert pg_temp.reason(pg) = 'no_own_text', 'ficha automática: noindex';
  pg := pg_temp.mkpage('product', 'producto/prueba-ficha-revisada', 'person', prods[2]);
  assert pg_temp.reason(pg) = 'no_active_offer', 'ficha sin oferta activa';
  insert into public.offers (product_id, store_id, store_ref, price_cents, affiliate_url, availability, checked_at, last_seen_at)
  values (prods[2], store, 'prueba-indexacion', 1000, 'https://tienda-b.example/prueba-indexacion', 'in_stock', now(), now());
  perform public.refresh_product_price_summary(array[prods[2]]);
  assert pg_temp.indexable(pg), 'ficha con texto propio y oferta válida';

  -- Ofertas: texto propio; sin ofertas válidas más de 90 días, noindex.
  pg := pg_temp.mkpage('deals', 'prueba-ofertas', 'person', cat);
  assert pg_temp.reason(pg) = 'no_deals_90_days', 'ofertas sin ninguna nunca';
  update public.pages set items_last_seen_at = now() - interval '60 days' where id = pg;
  assert pg_temp.indexable(pg), 'ofertas con la última hace 60 días: sigue indexable';
  update public.product_price_summary set is_deal = true where product_id = prods[2];
  update public.pages set items_last_seen_at = null where id = pg;
  assert pg_temp.indexable(pg), 'ofertas con una oferta válida ahora';
  perform private.mark_pages_with_items();
  assert (select items_last_seen_at is not null from public.pages where id = pg), 'el trabajo diario marca la fecha';

  -- Datos de ejemplo: nunca.
  assert not exists (select 1 from public.page_indexability i join public.pages p on p.id = i.page_id
                     where p.is_example and i.indexable), 'ejemplo: nunca';
  raise notice 'indexability: OK';
end;
$$;

alter table public.page_translations enable trigger page_translations_check_published;
