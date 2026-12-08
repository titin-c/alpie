-- Paginación rastreable (migración 20261207000300): el segmento `pagina` no puede ser el slug de
-- ninguna página, en ningún nivel ni sección, ni siquiera de una marca (que sí puede usar slugs
-- reservados en la raíz).
do $$
declare
  ok boolean;
  v_case record;
begin
  for v_case in
    select * from (values
      ('00000000-0000-4000-d000-0000000000c1'::uuid, 'hub', 'pagina'),
      ('00000000-0000-4000-d000-0000000000c2'::uuid, 'brand', 'pagina'),
      ('00000000-0000-4000-d000-0000000000c3'::uuid, 'subcategory', 'botas-de-futbol/pagina'),
      ('00000000-0000-4000-d000-0000000000c4'::uuid, 'product', 'producto/pagina')
    ) as t (id, kind, path)
  loop
    begin
      insert into public.pages (id, kind) values (v_case.id, v_case.kind);
      insert into public.page_translations (page_id, locale, path) values (v_case.id, 'es', v_case.path);
      ok := false;
    exception when others then ok := true;
    end;
    assert ok, format('una página %s en /%s/ debería fallar', v_case.kind, v_case.path);
  end loop;

  -- Un slug que solo contiene la palabra sigue valiendo (no es el mismo segmento).
  insert into public.pages (id, kind) values ('00000000-0000-4000-d000-0000000000c5', 'subcategory');
  insert into public.page_translations (page_id, locale, path)
  values ('00000000-0000-4000-d000-0000000000c5', 'es', 'botas-de-futbol/paginas-de-prueba');
  delete from public.page_translations where page_id = '00000000-0000-4000-d000-0000000000c5';
  delete from public.pages where id = '00000000-0000-4000-d000-0000000000c5';

  -- Ninguna página existente usa el segmento.
  assert not exists (
    select 1 from public.page_translations t
    where 'pagina' = any (string_to_array(t.path, '/'))
  ), 'ninguna ruta existente puede llevar el segmento pagina';
  raise notice 'pagination slug: OK';
end;
$$;
