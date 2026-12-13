-- Permisos con la clave pública (rol anon).
set role anon;
do $$
begin
  assert (select count(*) from public.products) = 5, 'anon solo ve los 5 publicados (no el borrador)';
  assert not exists (select 1 from public.products where status = 'draft'), 'anon no ve borradores';
  assert (select count(*) from public.settings) = 0, 'anon no lee settings';
  assert (select count(*) from public.product_price_summary) = 5, 'anon lee el resumen de los publicados';
  assert (select count(*) from public.offer_price_status) > 0, 'anon lee la vista de precio válido';
  begin
    perform public.refresh_product_price_summary();
    assert false, 'anon no puede refrescar el resumen';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.redirects (from_path, to_path, status_code) values ('a', 'b', 301);
    assert false, 'anon no puede escribir';
  exception when insufficient_privilege then null;
  end;
  raise notice 'rls: OK';
end;
$$;
reset role;

-- 13-security M-1: ninguna función security definer de `public` la puede ejecutar la clave pública,
-- salvo las pensadas para ella (lista cerrada).
do $$
declare
  exposed text;
begin
  select string_agg(p.proname, ', ') into exposed
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosecdef
    and has_function_privilege('anon', p.oid, 'execute')
    and p.proname not in ('record_outbound_click');
  assert exposed is null, format('funciones security definer ejecutables por anon en public: %s', exposed);
  raise notice 'security definer fuera de public: OK';
end;
$$;

-- 13-security M-3: la clave pública no lee quién escribe, revisa o redirige.
do $$
begin
  assert not has_column_privilege('anon', 'public.content_revisions', 'author_id', 'select'), 'author_id oculto';
  assert not has_column_privilege('anon', 'public.content_revisions', 'reviewed_by', 'select'), 'reviewed_by oculto';
  assert not has_column_privilege('anon', 'public.content_revisions', 'agent_run_id', 'select'), 'agent_run_id oculto';
  assert not has_column_privilege('anon', 'public.redirects', 'created_by', 'select'), 'created_by oculto';
  assert not has_column_privilege('anon', 'public.page_translations', 'override_reason', 'select'), 'override_reason oculto';
  assert has_column_privilege('anon', 'public.content_revisions', 'blocks', 'select'), 'los bloques sí';
  raise notice 'columnas internas ocultas: OK';
end;
$$;
set role anon;
do $$
begin
  -- Con la clave pública, la vista de indexación sigue funcionando con las columnas permitidas.
  perform count(*) from public.page_indexability;
  perform count(*) from public.offer_deal_status;
end;
$$;
reset role;
