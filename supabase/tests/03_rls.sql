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
