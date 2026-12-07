-- Bordes de la regla de "oferta" (offer_deal_status, T1 B; migración 20261206000500_deal_rule.sql).
-- Paso 12 (testing). Complementa 04_deal_status: ventana de 30 días exacta, descuento justo en el
-- mínimo, subida artificial antes de la bajada, precio caducado, cambio de la ventana en settings,
-- y que la clave pública puede leer la vista. Se deshace al final.
begin;

do $$
declare
  v record;
  store constant uuid := '00000000-0000-4000-c000-000000000002';
  prod constant uuid := '00000000-0000-4000-b000-00000000000e';
begin
  -- [precio, días atrás] en orden; el último es el actual. Mismo método que 04_deal_status.
  create temporary table edge_cases (ref text, list_price integer, steps integer[][]) on commit drop;
  insert into edge_cases values
    ('edge-30d-exact',  1000, array[[1000, 30], [800, 0]]),             -- historial de 30 días justos → cubre
    ('edge-29d',        1000, array[[1000, 29], [800, 0]]),             -- 29 días → no cubre
    ('edge-10pct',      1000, array[[1000, 40], [900, 0]]),             -- 10,0 % justo → oferta
    ('edge-9-9pct',     1000, array[[1000, 40], [901, 0]]),             -- 9,9 % → no
    ('edge-raise',      1000, array[[800, 40], [1000, 20], [800, 0]]),  -- subida y bajada: referencia 800 → no
    ('edge-up',         1200, array[[800, 40], [1000, 0]]),             -- subida: sin referencia
    ('edge-list-eq',     800, array[[1000, 40], [800, 0]]),             -- precio anterior del feed = actual → no
    ('edge-old-window', 1000, array[[700, 60], [1000, 35], [800, 0]]);  -- lo de antes de la ventana no cuenta: ref 1000

  for v in select * from edge_cases loop
    insert into public.offers (product_id, store_id, store_ref, price_cents, list_price_cents, affiliate_url,
      availability, checked_at, last_seen_at, is_example)
    values (prod, store, v.ref, v.steps[1][1], v.list_price, 'https://tienda-b.example/' || v.ref,
      'in_stock', now() - make_interval(days => v.steps[1][2]), now(), true);
    for i in 2 .. array_length(v.steps, 1) loop
      update public.offers set price_cents = v.steps[i][1], checked_at = now() - make_interval(days => v.steps[i][2])
      where store_ref = v.ref;
    end loop;
  end loop;

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-30d-exact';
  assert v.is_deal and v.reference_price_cents = 1000, format('30 días justos: esperado oferta, es %s/%s', v.is_deal, v.reference_price_cents);

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-29d';
  assert not v.is_deal and v.reference_price_cents is null, '29 días de historial: no es oferta';

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-10pct';
  assert v.is_deal and v.discount_pct = 10.0, format('10 %% justo: oferta, es %s/%s', v.is_deal, v.discount_pct);

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-9-9pct';
  assert not v.is_deal and v.discount_pct = 9.9, format('9,9 %%: no es oferta, es %s/%s', v.is_deal, v.discount_pct);

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-raise';
  assert not v.is_deal and v.reference_price_cents is null and v.discount_pct is null,
    format('subida artificial antes de bajar: la referencia es el mínimo (800), no oferta; es %s/%s', v.is_deal, v.reference_price_cents);

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-up';
  assert not v.is_deal and v.reference_price_cents is null and v.discount_pct is null, 'subida de precio: sin oferta ni descuento';

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-list-eq';
  assert not v.is_deal and v.discount_pct = 20.0, 'precio anterior del feed igual al actual: no es oferta aunque baje en el historial';

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-old-window';
  assert v.is_deal and v.reference_price_cents = 1000,
    format('un precio más bajo de antes de la ventana no cuenta: ref 1000, es %s', v.reference_price_cents);

  -- Precio caducado (> 7 días sin comprobar): deja de ser oferta.
  update public.offers set checked_at = now() - interval '8 days' where store_ref = 'edge-10pct';
  assert not (select d.is_deal from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-10pct'),
    'precio de hace 8 días: no es oferta';
  -- "Puede haber cambiado" (3 días): sigue contando, sigue siendo oferta.
  update public.offers set checked_at = now() - interval '3 days' where store_ref = 'edge-10pct';
  assert (select d.is_deal from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-10pct'),
    'precio de hace 3 días: sigue siendo oferta';

  -- La ventana se cambia en settings: con 20 días, 29 días de historial ya cubren.
  update public.settings set value = '20' where key = 'deals.reference_window_days';
  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-29d';
  assert v.is_deal and v.reference_price_cents = 1000, 'con ventana de 20 días, 29 días de historial cubren';
  update public.settings set value = '30' where key = 'deals.reference_window_days';

  -- Sin las filas de settings: 10 % y 30 días.
  delete from public.settings where key in ('deals.min_discount_pct', 'deals.reference_window_days');
  assert public.deal_min_discount_pct() = 10, 'sin settings: mínimo 10 %';
  assert not (select d.is_deal from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-29d'),
    'sin settings: ventana de 30 días';
  insert into public.settings (key, value) values ('deals.min_discount_pct', '10'), ('deals.reference_window_days', '30');

  -- Producto con varias ofertas: el resumen toma el mayor descuento de las que son oferta.
  perform public.refresh_product_price_summary(array[prod]);
  select * into v from public.product_price_summary where product_id = prod;
  assert v.is_deal and v.discount_pct = 20.0,
    format('resumen: mayor descuento de las ofertas (20 de edge-30d-exact u old-window), es %s/%s', v.is_deal, v.discount_pct);

  raise notice 'deal_status_edges: OK';
end;
$$;

-- La clave pública (anon) puede leer la vista de ofertas sin ver el historial ni settings.
set local role anon;
do $$
begin
  assert (select count(*) from public.offer_deal_status) > 0, 'anon lee offer_deal_status';
  assert (select count(*) from public.offer_price_history) = 0, 'anon no lee el historial de precios';
  raise notice 'deal_status_edges (anon): OK';
end;
$$;
reset role;

rollback;
