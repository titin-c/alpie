-- Ronda 11A: tablas del panel cerradas a la clave pública, diccionarios nuevos públicos e indexación
-- con texto aprobado por una persona y páginas "tool".
insert into public.team_members (id, name, role) values
  ('00000000-0000-4000-e000-000000000001', 'Prueba', 'admin');
insert into public.change_log (actor_kind, actor_member_id, actor_name, action, subject)
values ('person', '00000000-0000-4000-e000-000000000001', 'Prueba', 'settings', 'Ajustes');
insert into public.search_terms (locale, kind, term, variants) values ('es', 'synonym', 'botas', '{tacos}');

set role anon;
do $$
begin
  begin
    perform 1 from public.team_members;
    assert false, 'anon no lee el equipo';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.change_log;
    assert false, 'anon no lee el registro';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.sheet_uploads;
    assert false, 'anon no lee las hojas subidas';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.review_comments;
    assert false, 'anon no lee los comentarios';
  exception when insufficient_privilege then null;
  end;
  assert (select count(*) from public.search_terms) = 1, 'anon lee los sinónimos';
  perform 1 from public.attribute_definition_translations;
  perform approved_by_person from public.content_revisions;
  raise notice 'live sources (permisos): OK';
end;
$$;
reset role;

do $$
declare
  v_page uuid := gen_random_uuid();
  v_tr uuid := gen_random_uuid();
  v_rev uuid := gen_random_uuid();
  v_prod uuid;
begin
  -- Ficha con texto del agente aprobado por una persona: indexable (con oferta activa).
  insert into public.products (type_id, name, status)
  values ('00000000-0000-4000-a000-000000000002', 'Prueba texto aprobado', 'published') returning id into v_prod;
  insert into public.offers (product_id, store_id, store_ref, price_cents, affiliate_url, availability, checked_at, is_example)
  values (v_prod, '00000000-0000-4000-c000-000000000001', 'prueba-ta', 100, 'https://tienda-a.example/p', 'in_stock', now(), true);
  perform public.refresh_product_price_summary(array[v_prod]);
  insert into public.pages (id, kind, entity_id) values (v_page, 'product', v_prod);
  insert into public.page_translations (id, page_id, locale, path) values (v_tr, v_page, 'es', 'producto/prueba-texto-aprobado');
  insert into public.content_revisions (id, page_translation_id, number, status, author_kind)
  values (v_rev, v_tr, 1, 'published', 'agent');
  update public.page_translations set published_revision_id = v_rev where id = v_tr;
  assert (select reason from public.page_indexability where page_id = v_page) = 'no_own_text', 'agente sin aprobar: no';
  update public.content_revisions set approved_by_person = true where id = v_rev;
  assert (select indexable from public.page_indexability where page_id = v_page), 'agente aprobado por una persona: sí';

  -- Revisión del importador: válida (fichas automáticas) y sin texto propio.
  update public.content_revisions set author_kind = 'importer', approved_by_person = false where id = v_rev;
  assert (select reason from public.page_indexability where page_id = v_page) = 'no_own_text', 'importador: no';

  -- Herramienta (asistente): indexable al publicar.
  v_page := gen_random_uuid(); v_tr := gen_random_uuid(); v_rev := gen_random_uuid();
  insert into public.pages (id, kind, static_role) values (v_page, 'static', 'tool');
  insert into public.page_translations (id, page_id, locale, path) values (v_tr, v_page, 'es', 'encuentra-tu-bota');
  insert into public.content_revisions (id, page_translation_id, number, status, author_kind)
  values (v_rev, v_tr, 1, 'published', 'person');
  update public.page_translations set published_revision_id = v_rev where id = v_tr;
  assert (select indexable from public.page_indexability where page_id = v_page), 'tool: indexable';

  -- Menú en árbol: un grupo sin página bajo una entrada.
  insert into public.navigation_items (id, locale, menu, label, page_id, position)
  values ('00000000-0000-4000-e100-000000000001', 'es', 'main', 'Prueba', '00000000-0000-4000-d000-000000000002', 9);
  insert into public.navigation_items (locale, menu, label, parent_id, position)
  values ('es', 'main', 'Por campo', '00000000-0000-4000-e100-000000000001', 1);
  raise notice 'live sources (indexación y menú): OK';
end;
$$;
