-- outbound_clicks: con la clave pública solo se inserta (oferta de un producto publicado), no se lee.
set role anon;
do $$
declare
  visible uuid := (select id from public.offers where store_ref = 'ej-a' order by price_cents limit 1);
  denied boolean;
begin
  insert into public.outbound_clicks (offer_id, page_path)
  values (visible, '/producto/ejemplo-bota-multitacos-nino-modelo-a/');
  insert into public.outbound_clicks (offer_id, page_path) values (visible, null);
  assert (select count(*) from public.outbound_clicks) = 0, 'anon no lee los clics';

  -- Oferta inexistente o sin oferta: no.
  begin
    insert into public.outbound_clicks (offer_id, page_path) values (gen_random_uuid(), '/');
    denied := false;
  exception when insufficient_privilege or foreign_key_violation then denied := true;
  end;
  assert denied, 'anon no registra clics de ofertas que no existen';
  begin
    insert into public.outbound_clicks (offer_id, page_path) values (null, '/');
    denied := false;
  exception when insufficient_privilege then denied := true;
  end;
  assert denied, 'anon no registra clics sin oferta';

  -- Fecha inventada: no.
  begin
    insert into public.outbound_clicks (offer_id, page_path, created_at)
    values (visible, '/', now() - interval '30 days');
    denied := false;
  exception when insufficient_privilege then denied := true;
  end;
  assert denied, 'anon no puede poner otra fecha';

  -- Ruta que no es de la web: no.
  begin
    insert into public.outbound_clicks (offer_id, page_path) values (visible, 'https://otra.example/');
    denied := false;
  exception when check_violation then denied := true;
  end;
  assert denied, 'page_path es solo una ruta de la web';

  -- Ni cambiar ni borrar (sin política: no afecta a ninguna fila).
  update public.outbound_clicks set page_path = '/x';
  delete from public.outbound_clicks;
end;
$$;
reset role;

do $$
begin
  assert (select count(*) from public.outbound_clicks) = 2, 'los dos clics válidos quedan guardados';
  assert not exists (select 1 from public.outbound_clicks where page_path = '/x'), 'anon no los cambia';
  raise notice 'outbound_clicks: OK';
end;
$$;

-- Oferta de un borrador: la web no la enseña, así que tampoco registra su clic.
insert into public.offers (product_id, store_id, store_ref, price_cents, affiliate_url, is_example)
values ('00000000-0000-4000-b000-0000000000ff', '00000000-0000-4000-c000-000000000001', 'ej-z', 1,
  'https://tienda-a.example/ejemplo-z', true);
set role anon;
do $$
declare
  draft_offer uuid;
  denied boolean;
begin
  reset role;
  draft_offer := (select id from public.offers where store_ref = 'ej-z');
  set role anon;
  begin
    insert into public.outbound_clicks (offer_id, page_path) values (draft_offer, '/');
    denied := false;
  exception when insufficient_privilege then denied := true;
  end;
  assert denied, 'anon no registra clics de ofertas de borradores';
end;
$$;
reset role;
