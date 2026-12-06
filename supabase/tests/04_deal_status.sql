-- Regla de "oferta" (offer_deal_status, T1 B). Cada caso: una oferta nueva del producto de ejemplo E,
-- con historial creado por el propio trigger (precio con checked_at antiguo y luego la bajada).
do $$
declare
  v record;
  store constant uuid := '00000000-0000-4000-c000-000000000002';
  prod constant uuid := '00000000-0000-4000-b000-00000000000e';
begin
  -- Crea una oferta con estos precios: [precio, días atrás] en orden; el último es el actual (hoy).
  create temporary table cases (ref text, list_price integer, steps integer[][]) on commit drop;
  insert into cases values
    ('deal-ok',      1000, array[[1000, 40], [800, 0]]),   -- 20 % sobre 30 días cubiertos → oferta
    ('deal-short',   1000, array[[1000, 10], [800, 0]]),   -- historial de 10 días → no
    ('deal-small',   1000, array[[1000, 40], [950, 0]]),   -- 5 % → no
    ('deal-nolist',  null, array[[1000, 40], [800, 0]]),   -- sin precio anterior en el feed → no
    ('deal-lowest',  1000, array[[1000, 40], [850, 20], [800, 0]]); -- referencia 850 (la más baja), 5,9 % → no

  for v in select * from cases loop
    insert into public.offers (product_id, store_id, store_ref, price_cents, list_price_cents, affiliate_url,
      availability, checked_at, last_seen_at, is_example)
    values (prod, store, v.ref, v.steps[1][1], v.list_price, 'https://tienda-b.example/' || v.ref,
      'in_stock', now() - make_interval(days => v.steps[1][2]), now(), true);
    for i in 2 .. array_length(v.steps, 1) loop
      update public.offers set price_cents = v.steps[i][1], checked_at = now() - make_interval(days => v.steps[i][2])
      where store_ref = v.ref;
    end loop;
  end loop;

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'deal-ok';
  assert v.is_deal and v.reference_price_cents = 1000 and v.discount_pct = 20.0,
    format('deal-ok: esperado oferta 1000/20, es %s/%s/%s', v.is_deal, v.reference_price_cents, v.discount_pct);

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'deal-short';
  assert not v.is_deal and v.reference_price_cents is null, 'deal-short: menos de 30 días de historial no es oferta';

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'deal-small';
  assert not v.is_deal and v.discount_pct = 5.0, format('deal-small: 5 %% no llega al mínimo (%s)', v.discount_pct);

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'deal-nolist';
  assert not v.is_deal, 'deal-nolist: sin precio anterior del feed no es oferta';

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'deal-lowest';
  assert not v.is_deal and v.reference_price_cents = 850, format('deal-lowest: referencia esperada 850, es %s', v.reference_price_cents);

  -- El mínimo se cambia en settings sin tocar código: con 5 %, deal-small pasa a ser oferta.
  update public.settings set value = '5' where key = 'deals.min_discount_pct';
  assert (select d.is_deal from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'deal-small'),
    'con mínimo 5 %, deal-small es oferta';
  update public.settings set value = '10' where key = 'deals.min_discount_pct';

  -- Agotada: deja de ser oferta.
  update public.offers set availability = 'out_of_stock' where store_ref = 'deal-ok';
  assert not (select d.is_deal from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'deal-ok'),
    'una oferta agotada no es oferta';
  update public.offers set availability = 'in_stock' where store_ref = 'deal-ok';

  -- La copia por producto lo recoge.
  perform public.refresh_product_price_summary(array[prod]);
  select * into v from public.product_price_summary where product_id = prod;
  assert v.is_deal and v.discount_pct = 20.0, format('resumen del producto E: esperado oferta 20, es %s/%s', v.is_deal, v.discount_pct);

  delete from public.offers where store_ref like 'deal-%';
  perform public.refresh_product_price_summary(array[prod]);
  raise notice 'deal_status: OK';
end;
$$;
