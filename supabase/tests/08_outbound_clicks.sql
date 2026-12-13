-- outbound_clicks (13-security M-2): con la clave pública no se inserta ni se lee la tabla; el clic se
-- guarda solo con record_outbound_click (oferta visible, ruta de la web, sin repetir en 10 s).
set role anon;
do $$
declare
  visible uuid := (select id from public.offers where store_ref = 'ej-a' order by price_cents limit 1);
  other uuid := (select id from public.offers where store_ref = 'ej-a' order by price_cents desc limit 1);
  denied boolean;
begin
  assert public.record_outbound_click(visible, '/producto/ejemplo-bota-multitacos-nino-modelo-a/'),
    'clic válido guardado';
  assert not public.record_outbound_click(visible, '/'), 'la misma oferta en 10 s no se repite';
  assert (select count(*) from public.outbound_clicks) = 0, 'anon no lee los clics';

  -- Insertar directamente en la tabla: ya no.
  begin
    insert into public.outbound_clicks (offer_id, page_path) values (visible, '/');
    denied := false;
  exception when insufficient_privilege then denied := true;
  end;
  assert denied, 'anon no inserta en la tabla';

  -- Oferta inexistente o sin oferta: no guarda nada.
  assert not public.record_outbound_click(gen_random_uuid(), '/'), 'oferta inexistente';
  assert not public.record_outbound_click(null, '/'), 'sin oferta';

  -- Ruta que no es de la web: se guarda el clic sin ruta.
  if other is not null and other <> visible then
    assert public.record_outbound_click(other, 'https://otra.example/'), 'clic con ruta ajena';
  end if;

  -- Ni cambiar ni borrar.
  update public.outbound_clicks set page_path = '/x';
  delete from public.outbound_clicks;
end;
$$;
reset role;

do $$
begin
  assert (select count(*) from public.outbound_clicks where page_path = '/producto/ejemplo-bota-multitacos-nino-modelo-a/') = 1,
    'el clic válido queda guardado una vez';
  assert not exists (select 1 from public.outbound_clicks where page_path = '/x'), 'anon no los cambia';
  assert not exists (select 1 from public.outbound_clicks where page_path like 'http%'),
    'una ruta ajena no se guarda';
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
begin
  reset role;
  draft_offer := (select id from public.offers where store_ref = 'ej-z');
  set role anon;
  assert not public.record_outbound_click(draft_offer, '/'), 'anon no registra clics de borradores';
end;
$$;
reset role;
