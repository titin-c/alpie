-- Rutas, revisiones e indexación.
do $$
declare ok boolean;
begin
  -- Path que no casa con su sección
  begin
    insert into public.page_translations (page_id, locale, path)
    values ('00000000-0000-4000-d000-000000000004', 'ca', 'botas/ejemplo');
    ok := false;
  exception when others then ok := true;
  end;
  assert ok, 'una ficha sin prefijo para su idioma debería fallar';
  begin
    insert into public.pages (id, kind) values ('00000000-0000-4000-d000-0000000000ab', 'product');
    insert into public.page_translations (page_id, locale, path) values ('00000000-0000-4000-d000-0000000000ab', 'es', 'botas/ejemplo');
    ok := false;
  exception when others then ok := true;
  end;
  assert ok, 'una ficha fuera de producto/{slug} debería fallar';

  -- Slug reservado en la raíz para un hub
  begin
    insert into public.pages (id, kind) values ('00000000-0000-4000-d000-0000000000aa', 'hub');
    insert into public.page_translations (page_id, locale, path) values ('00000000-0000-4000-d000-0000000000aa', 'es', 'buscar');
    ok := false;
  exception when others then ok := true;
  end;
  assert ok, 'un hub en /buscar/ debería fallar';

  -- Como máximo una revisión publicada por página e idioma
  begin
    insert into public.content_revisions (page_translation_id, number, status, author_kind)
    values ('00000000-0000-4000-d100-000000000002', 2, 'published', 'person');
    ok := false;
  exception when unique_violation then ok := true;
  end;
  assert ok, 'dos revisiones publicadas deberían fallar';

  -- Los datos de ejemplo nunca son indexables
  assert not exists (select 1 from public.page_indexability where indexable), 'ninguna página de ejemplo es indexable';
  assert (select reason from public.page_indexability where page_id = '00000000-0000-4000-d000-000000000003') = 'example',
    'motivo esperado: example';
  raise notice 'pages: OK';
end;
$$;
