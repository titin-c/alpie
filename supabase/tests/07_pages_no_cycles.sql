-- F-05: la cadena de páginas padre no puede cerrarse en círculo (seed: hub 2 → subcategoría 3 → ficha 4).
do $$
declare ok boolean;
begin
  -- hub → subcategoría → hub
  begin
    update public.pages set parent_page_id = '00000000-0000-4000-d000-000000000003'
    where id = '00000000-0000-4000-d000-000000000002';
    ok := false;
  exception when check_violation then ok := true;
  end;
  assert ok, 'un ciclo de dos páginas debería fallar';

  -- Ciclo de tres: hub → ficha (nieta) → subcategoría → hub
  begin
    update public.pages set parent_page_id = '00000000-0000-4000-d000-000000000004'
    where id = '00000000-0000-4000-d000-000000000002';
    ok := false;
  exception when check_violation then ok := true;
  end;
  assert ok, 'un ciclo de tres páginas debería fallar';

  -- Cambiar de padre sin cerrar círculo sigue funcionando.
  update public.pages set parent_page_id = '00000000-0000-4000-d000-000000000002'
  where id = '00000000-0000-4000-d000-000000000004';
  update public.pages set parent_page_id = '00000000-0000-4000-d000-000000000003'
  where id = '00000000-0000-4000-d000-000000000004';
  raise notice 'pages_no_cycles: OK';
end;
$$;
