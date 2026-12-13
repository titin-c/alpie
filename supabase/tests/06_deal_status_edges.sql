-- Bordes de la regla de "oferta" (offer_deal_status; variante del usuario del 07-12-2026 en
-- 20261206000500_deal_rule.sql): precio anterior de la tienda más alto, descuento sobre ESE precio
-- de al menos el mínimo (10 %), y no es oferta si nuestro historial muestra un precio igual o más bajo
-- en los 30 días anteriores a la bajada; sin historial, se confía en la tienda.
-- Paso 12 (testing). Complementa 04_deal_status: descuento justo en el mínimo, igualdad en el filtro
-- de seguridad, precio que regía al empezar la ventana, historial corto, subida de precio, precio
-- caducado o agotado, Amazon sin cifra, ventana y mínimo en settings, resumen por producto y lectura
-- con la clave pública. Se deshace al final.
begin;

do $$
declare
  v record;
  store constant uuid := '00000000-0000-4000-c000-000000000002';
  amazon constant uuid := '00000000-0000-4000-c000-000000000004';
  prod constant uuid := '00000000-0000-4000-b000-00000000000e';
begin
  -- [precio, días atrás] en orden; el último es el actual. Mismo método que 04_deal_status.
  create temporary table edge_cases (ref text, list_price integer, steps integer[][]) on commit drop;
  insert into edge_cases values
    ('edge-10pct',       1000, array[[900, 0]]),                         -- 10,0 % justo sobre la tienda → oferta
    ('edge-9-9pct',      1000, array[[901, 0]]),                         -- 9,9 % → no
    ('edge-equal-low',   1000, array[[800, 25], [1000, 10], [800, 0]]),  -- ya estuvo a 800 (igual) → no
    ('edge-above-low',   1000, array[[801, 25], [1000, 10], [800, 0]]),  -- estuvo a 801 (más caro) → oferta
    ('edge-window-start',1000, array[[800, 31], [1000, 20], [800, 0]]),  -- 800 regía al empezar la ventana → no
    ('edge-short',       1000, array[[1000, 10], [800, 0]]),             -- historial de 10 días, sin bajadas → oferta
    ('edge-on-list',     1000, array[[900, 40], [850, 0]]),              -- descuento sobre la tienda (15 %), no sobre 900
    ('edge-up',          1200, array[[800, 40], [1000, 0]]),             -- subida: ya estuvo más barato → no
    ('edge-list-eq',      800, array[[800, 0]]);                         -- precio anterior = actual → no

  for v in select * from edge_cases loop
    insert into public.offers (product_id, store_id, store_ref, price_cents, list_price_cents, affiliate_url,
      availability, checked_at, last_seen_at, is_example)
    values (prod, store, v.ref, v.steps[1][1], v.list_price, 'https://tienda-b.example/' || v.ref,
      'in_stock', now() - make_interval(days => v.steps[1][2]), now(), true);
    for i in 2 .. coalesce(array_length(v.steps, 1), 1) loop
      update public.offers set price_cents = v.steps[i][1], checked_at = now() - make_interval(days => v.steps[i][2])
      where store_ref = v.ref;
    end loop;
  end loop;

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-10pct';
  assert v.is_deal and v.discount_pct = 10.0 and v.reference_price_cents = 1000,
    format('10 %% justo: oferta, es %s/%s', v.is_deal, v.discount_pct);

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-9-9pct';
  assert not v.is_deal and v.discount_pct = 9.9, format('9,9 %%: no es oferta, es %s/%s', v.is_deal, v.discount_pct);

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-equal-low';
  assert not v.is_deal, 'mismo precio en los 30 días anteriores (igualdad): no es oferta';

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-above-low';
  assert v.is_deal, 'el más bajo de los 30 días (801) está por encima del actual (800): oferta';

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-window-start';
  assert not v.is_deal, 'el precio que regía al empezar la ventana (fijado hace 31 días) cuenta: no es oferta';

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-short';
  assert v.is_deal and v.discount_pct = 20.0, 'historial más corto que la ventana y sin precios más bajos: oferta';

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-on-list';
  assert v.is_deal and v.reference_price_cents = 1000 and v.discount_pct = 15.0,
    format('el descuento se calcula sobre el precio anterior de la tienda: 1000/15, es %s/%s', v.reference_price_cents, v.discount_pct);

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-up';
  assert not v.is_deal, 'subida de precio (antes estuvo más barato): no es oferta';

  select d.* into v from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-list-eq';
  assert not v.is_deal and v.reference_price_cents is null and v.discount_pct is null,
    'precio anterior igual al actual: ni oferta ni descuento';

  -- Precio caducado (> 7 días sin comprobar): deja de ser oferta; "puede haber cambiado" (3 días) sigue.
  update public.offers set checked_at = now() - interval '8 days' where store_ref = 'edge-10pct';
  assert not (select d.is_deal from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-10pct'),
    'precio de hace 8 días: no es oferta';
  update public.offers set checked_at = now() - interval '3 days' where store_ref = 'edge-10pct';
  assert (select d.is_deal from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-10pct'),
    'precio de hace 3 días: sigue siendo oferta';

  -- Amazon sin cifra nunca es oferta, aunque traiga precio anterior.
  insert into public.offers (product_id, store_id, store_ref, price_cents, list_price_cents, affiliate_url, availability, checked_at, is_example)
  values (prod, amazon, 'edge-amazon', null, 1000, 'https://amazon.example/edge', 'in_stock', now(), true);
  assert not (select d.is_deal from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-amazon'),
    'Amazon sin cifra: no es oferta';

  -- La ventana se cambia en settings: con 15 días, el 800 de hace 31 días ya no regía al empezar
  -- (regía 1000, fijado hace 20 días) y pasa a ser oferta.
  update public.settings set value = '15' where key = 'deals.reference_window_days';
  assert (select d.is_deal from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-window-start'),
    'con ventana de 15 días, edge-window-start es oferta';
  update public.settings set value = '30' where key = 'deals.reference_window_days';

  -- Sin las filas de settings: 10 % y 30 días.
  delete from public.settings where key in ('deals.min_discount_pct', 'deals.reference_window_days');
  assert private.deal_min_discount_pct() = 10, 'sin settings: mínimo 10 %';
  assert not (select d.is_deal from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-window-start'),
    'sin settings: ventana de 30 días';
  assert not (select d.is_deal from public.offer_deal_status d join public.offers o on o.id = d.offer_id where o.store_ref = 'edge-9-9pct'),
    'sin settings: 9,9 % no llega';
  insert into public.settings (key, value) values ('deals.min_discount_pct', '10'), ('deals.reference_window_days', '30');

  -- Resumen por producto: el mayor descuento de las ofertas que lo son (edge-short, 20 %), no el de
  -- una que no es oferta (edge-up, 16,7 %, ni edge-equal-low, 20 %).
  delete from public.offers where store_ref = 'edge-short';
  perform public.refresh_product_price_summary(array[prod]);
  select * into v from public.product_price_summary where product_id = prod;
  assert v.is_deal and v.discount_pct = 20.0,
    format('resumen: mayor descuento de las ofertas (edge-above-low, 20), es %s/%s', v.is_deal, v.discount_pct);
  delete from public.offers where store_ref in ('edge-above-low', 'edge-10pct', 'edge-on-list');
  perform public.refresh_product_price_summary(array[prod]);
  assert not (select is_deal from public.product_price_summary where product_id = prod)
    and (select discount_pct from public.product_price_summary where product_id = prod) is null,
    'resumen sin ninguna oferta: no es oferta y sin descuento, aunque alguna fila tenga descuento';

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
