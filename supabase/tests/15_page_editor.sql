-- Ronda 12: editor de páginas por bloques. Lo que la base hace por su cuenta, aunque el panel falle:
-- sin aprobación de una persona no se publica texto de marca; una principal por URL; nada de HTML.
do $$
declare
  v_guide uuid := gen_random_uuid();
  v_tr uuid := gen_random_uuid();
  v_other uuid := gen_random_uuid();
  v_tr2 uuid := gen_random_uuid();
  v_agent uuid := gen_random_uuid();
  v_person uuid := gen_random_uuid();
  v_dup uuid := gen_random_uuid();
  v_agent2 uuid := gen_random_uuid();
  v_ok boolean;
begin
  insert into public.pages (id, kind, parent_page_id) values
    (v_guide, 'guide', '00000000-0000-4000-d000-000000000002'),
    (v_other, 'guide', '00000000-0000-4000-d000-000000000002');
  insert into public.page_translations (id, page_id, locale, path) values
    (v_tr, v_guide, 'es', 'guias/prueba-editor'),
    (v_tr2, v_other, 'es', 'guias/prueba-editor-otra');

  -- 1) Texto del agente sin aprobar: no se publica en una página real.
  insert into public.content_revisions (id, page_translation_id, number, seo, status, author_kind)
  values (v_agent, v_tr, 1, '{"h1": "Talla de balón", "keyword": "Talla de Balón"}', 'draft', 'agent');
  begin
    update public.page_translations set published_revision_id = v_agent where id = v_tr;
    assert false, 'texto del agente sin aprobar no se publica';
  exception when check_violation then null;
  end;
  -- Aprobado por una persona: sí.
  update public.content_revisions set approved_by_person = true where id = v_agent;
  update public.page_translations set published_revision_id = v_agent where id = v_tr;
  update public.content_revisions set status = 'published' where id = v_agent;

  -- 2) La misma principal (con otras tildes y mayúsculas) en otra página: no se publica.
  insert into public.content_revisions (id, page_translation_id, number, seo, status, author_kind)
  values (v_dup, v_tr2, 1, '{"h1": "Otra", "keyword": "  talla de  balon "}', 'draft', 'person');
  begin
    update public.page_translations set published_revision_id = v_dup where id = v_tr2;
    assert false, 'principal repetida no se publica';
  exception when check_violation then null;
  end;
  -- Con otra principal, sí; y una revisión de otra página no vale como publicada de esta.
  update public.content_revisions set seo = '{"h1": "Otra", "keyword": "talla de guantes"}' where id = v_dup;
  update public.page_translations set published_revision_id = v_dup where id = v_tr2;
  update public.content_revisions set status = 'published' where id = v_dup;
  begin
    insert into public.content_revisions (id, page_translation_id, number, status, author_kind)
    values (v_person, v_tr2, 2, 'draft', 'person');
    update public.page_translations set published_revision_id = v_person where id = v_tr;
    assert false, 'revisión de otra página';
  exception when check_violation then null;
  end;
  insert into public.content_revisions (id, page_translation_id, number, status, author_kind)
  values (v_person, v_tr2, 2, 'draft', 'person');
  -- Retirar la página libera su principal.
  update public.pages set retired_at = now() where id = v_guide;
  update public.content_revisions set seo = '{"h1": "Otra", "keyword": "talla de balón"}' where id = v_person;
  update public.content_revisions set status = 'superseded' where id = v_dup;
  update public.page_translations set published_revision_id = v_person where id = v_tr2;

  -- 3) Nada de HTML en una revisión.
  begin
    insert into public.content_revisions (page_translation_id, number, blocks, status, author_kind)
    values (v_tr2, 3, '[{"type": "intro", "text": "<script>x</script>"}]', 'discarded', 'person');
    assert false, 'HTML en los bloques';
  exception when check_violation then null;
  end;
  insert into public.content_revisions (page_translation_id, number, blocks, status, author_kind)
  values (v_tr2, 3, '[{"type": "intro", "text": "menos de <30 €"}]', 'discarded', 'person');

  -- Una página de ejemplo sí se publica con texto del agente: va marcada "Ejemplo" en la web.
  update public.pages set is_example = true where id = v_other;
  insert into public.content_revisions (id, page_translation_id, number, seo, status, author_kind)
  values (v_agent2, v_tr2, 4, '{"h1": "Ejemplo"}', 'discarded', 'agent');
  update public.page_translations set published_revision_id = v_agent2 where id = v_tr2;
  select published_revision_id = v_agent2 into v_ok from public.page_translations where id = v_tr2;
  assert v_ok, 'ejemplo con texto del agente';
  assert private.normalize_keyword('  Botas de  Fútbol NIÑOS ') = 'botas de futbol ninos', 'normaliza';
  assert private.normalize_keyword('   ') is null, 'vacía = sin principal';
  raise notice 'editor de páginas: OK';
end;
$$;
