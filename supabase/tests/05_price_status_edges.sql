-- Bordes de la regla de precio válido (offer_price_status) y de su copia por producto
-- (refresh_product_price_summary). Paso 12 (testing). Todo dentro de una transacción que se
-- deshace al final: no deja rastro para los archivos siguientes.
-- Dentro de una transacción now() no cambia, así que "now() - interval '24 hours'" es exacto.
begin;

do $$
declare
  v record;
  prod constant uuid := '00000000-0000-4000-b000-0000000000e1';
  s_a constant uuid := '00000000-0000-4000-c000-000000000001';
  s_b constant uuid := '00000000-0000-4000-c000-000000000002';
  s_c constant uuid := '00000000-0000-4000-c000-000000000003';
  s_amz constant uuid := '00000000-0000-4000-c000-000000000004';
  s_d constant uuid := '00000000-0000-4000-c000-000000000005';
begin
  insert into public.products (id, type_id, name, status, primary_category_id, size_kind, is_example)
  values (prod, '00000000-0000-4000-a000-000000000002', 'Ejemplo: producto de pruebas de bordes',
    'published', '00000000-0000-4000-a300-000000000002', 'by_age', true);

  -- Una oferta por caso (store_ref = nombre del caso), todas en la tienda A salvo que se diga.
  insert into public.offers (product_id, store_id, store_ref, price_cents, affiliate_url, availability, checked_at, is_example)
  values
    (prod, s_a, 'edge-24h-exact',     100, 'https://tienda-a.example/e1', 'in_stock', now() - interval '24 hours', true),
    (prod, s_a, 'edge-24h-plus-1s',   100, 'https://tienda-a.example/e2', 'in_stock', now() - interval '24 hours 1 second', true),
    (prod, s_a, 'edge-168h-exact',    100, 'https://tienda-a.example/e3', 'in_stock', now() - interval '168 hours', true),
    (prod, s_a, 'edge-168h-plus-1s',  100, 'https://tienda-a.example/e4', 'in_stock', now() - interval '168 hours 1 second', true),
    (prod, s_a, 'edge-no-checked-at', 100, 'https://tienda-a.example/e5', 'in_stock', null, true),
    (prod, s_a, 'edge-unknown-stock', 100, 'https://tienda-a.example/e6', 'unknown', now() - interval '1 hour', true),
    (prod, s_a, 'edge-out-of-stock',  100, 'https://tienda-a.example/e7', 'out_of_stock', now() - interval '1 hour', true),
    (prod, s_amz, 'edge-amazon-null', null, 'https://amazon.example/e8', 'in_stock', now() - interval '1 hour', true);

  -- 24 h exactas: aún "comprobado" (la regla dice "más de 24 h").
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-24h-exact';
  assert v.price_status = 'checked' and v.counts, format('24 h exactas: esperado checked, es %s', v.price_status);
  assert v.next_status_change_at = now(), 'checked: el cambio de estado es checked_at + 24 h';

  -- Un segundo más: "puede haber cambiado", y sigue contando.
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-24h-plus-1s';
  assert v.price_status = 'may_have_changed' and v.counts, format('24 h + 1 s: esperado may_have_changed, es %s', v.price_status);
  assert v.next_status_change_at = v.checked_at + interval '168 hours', 'may_have_changed: el cambio es checked_at + 7 días';

  -- 168 h exactas: todavía cuenta ("más de 7 días" no cuenta).
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-168h-exact';
  assert v.price_status = 'may_have_changed' and v.counts, format('168 h exactas: esperado may_have_changed, es %s', v.price_status);

  -- Un segundo más: no cuenta y ya no cambia de estado.
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-168h-plus-1s';
  assert v.price_status = 'not_counted' and not v.counts, format('168 h + 1 s: esperado not_counted, es %s', v.price_status);
  assert v.next_status_change_at is null, 'not_counted: sin próximo cambio';

  -- Precio sin fecha de comprobación: no cuenta (nunca se da por comprobado).
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-no-checked-at';
  assert v.price_status = 'not_counted' and not v.counts, format('sin checked_at: esperado not_counted, es %s', v.price_status);

  -- Disponibilidad desconocida con precio reciente: cuenta (solo "agotada" no cuenta).
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-unknown-stock';
  assert v.price_status = 'checked' and v.counts, 'disponibilidad desconocida: cuenta';

  -- Agotada con precio reciente: estado checked pero no cuenta (usuario 07-12-2026, pregunta 3 A).
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-out-of-stock';
  assert v.price_status = 'checked' and not v.counts, 'agotada: estado checked y no cuenta';

  -- Amazon sin cifra: no_price aunque tenga fecha y esté disponible; nunca cuenta.
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-amazon-null';
  assert v.price_status = 'no_price' and not v.counts and v.next_status_change_at is null, 'Amazon sin cifra: no_price, no cuenta';

  -- Umbral por tienda (QA-25), más estricto que el general: 48 h. 24 h sigue siendo el aviso;
  -- a partir de 48 h no cuenta.
  update public.stores set max_price_age_hours = 48 where id = s_a;
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-24h-plus-1s';
  assert v.price_status = 'may_have_changed' and v.next_status_change_at = v.checked_at + interval '48 hours',
    format('tienda con 48 h: 24 h + 1 s puede haber cambiado hasta las 48 h (%s)', v.next_status_change_at);
  update public.offers set checked_at = now() - interval '48 hours 1 second' where store_ref = 'edge-24h-plus-1s';
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-24h-plus-1s';
  assert v.price_status = 'not_counted', format('tienda con 48 h: 48 h + 1 s no cuenta, es %s', v.price_status);

  -- Umbral por tienda por debajo de 24 h (12 h): pasa directamente de comprobado a no contar.
  update public.stores set max_price_age_hours = 12 where id = s_a;
  update public.offers set checked_at = now() - interval '12 hours' where store_ref = 'edge-24h-exact';
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-24h-exact';
  assert v.price_status = 'checked', format('tienda con 12 h: 12 h exactas aún comprobado, es %s', v.price_status);
  update public.offers set checked_at = now() - interval '13 hours' where store_ref = 'edge-24h-exact';
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-24h-exact';
  assert v.price_status = 'not_counted', format('tienda con 12 h: 13 h no cuenta, es %s', v.price_status);

  -- Un umbral de tienda más laxo que el general no amplía la regla general (500 h → siguen 24/168).
  update public.stores set max_price_age_hours = 500 where id = s_a;
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-168h-plus-1s';
  assert v.price_status = 'not_counted', 'umbral de tienda mayor que 7 días: manda la regla general';
  update public.stores set max_price_age_hours = null where id = s_a;

  -- El umbral de una tienda no afecta a otra.
  update public.stores set max_price_age_hours = 1 where id = s_b;
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-unknown-stock';
  assert v.price_status = 'checked', 'el umbral de la tienda B no cambia las ofertas de la tienda A';
  update public.stores set max_price_age_hours = null where id = s_b;

  -- Umbrales generales desde settings, sin tocar código: 48 h y 72 h.
  update public.settings set value = '48' where key = 'price.may_have_changed_after_hours';
  update public.settings set value = '72' where key = 'price.not_counted_after_hours';
  update public.offers set checked_at = now() - interval '30 hours' where store_ref = 'edge-24h-plus-1s';
  update public.offers set checked_at = now() - interval '72 hours' where store_ref = 'edge-168h-exact';
  update public.offers set checked_at = now() - interval '73 hours' where store_ref = 'edge-168h-plus-1s';
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-24h-plus-1s';
  assert v.price_status = 'checked', format('con 48 h, 30 h es comprobado, es %s', v.price_status);
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-168h-exact';
  assert v.price_status = 'may_have_changed', format('con 72 h, 72 h exactas aún cuenta, es %s', v.price_status);
  select ps.* into v from public.offer_price_status ps join public.offers o on o.id = ps.offer_id where o.store_ref = 'edge-168h-plus-1s';
  assert v.price_status = 'not_counted', format('con 72 h, 73 h no cuenta, es %s', v.price_status);
  update public.settings set value = '24' where key = 'price.may_have_changed_after_hours';
  update public.settings set value = '168' where key = 'price.not_counted_after_hours';

  -- Sin las filas de settings se usan 24 h y 168 h (valores de CLAUDE.md), no un umbral vacío.
  delete from public.settings where key in ('price.may_have_changed_after_hours', 'price.not_counted_after_hours');
  assert (select stale_hours from private.price_thresholds()) = 24 and (select drop_hours from private.price_thresholds()) = 168,
    'sin settings: 24 h y 168 h';
  insert into public.settings (key, value) values
    ('price.may_have_changed_after_hours', '24'), ('price.not_counted_after_hours', '168');

  raise notice 'price_status_edges (oferta): OK';
end;
$$;

-- "Desde" con varias tiendas: el más barato de los que cuentan, nunca uno que no cuenta.
do $$
declare
  v record;
  prod constant uuid := '00000000-0000-4000-b000-0000000000e2';
begin
  insert into public.products (id, type_id, name, status, primary_category_id, size_kind, is_example)
  values (prod, '00000000-0000-4000-a000-000000000002', 'Ejemplo: producto de pruebas de varias tiendas',
    'published', '00000000-0000-4000-a300-000000000002', 'by_age', true);

  insert into public.offers (product_id, store_id, store_ref, price_cents, affiliate_url, availability, checked_at, is_example)
  values
    -- La más barata, pero de hace 8 días: no cuenta.
    (prod, '00000000-0000-4000-c000-000000000001', 'multi-old', 500, 'https://tienda-a.example/m1', 'in_stock', now() - interval '8 days', true),
    -- La siguiente, agotada: no cuenta.
    (prod, '00000000-0000-4000-c000-000000000002', 'multi-out', 600, 'https://tienda-b.example/m2', 'out_of_stock', now() - interval '1 hour', true),
    -- Empate a 700: una de hace 2 días y otra de hace 1 hora. Cuentan las dos.
    (prod, '00000000-0000-4000-c000-000000000003', 'multi-stale', 700, 'https://tienda-c.example/m3', 'in_stock', now() - interval '2 days', true),
    (prod, '00000000-0000-4000-c000-000000000005', 'multi-fresh', 700, 'https://tienda-d.example/m4', 'in_stock', now() - interval '1 hour', true),
    -- Más cara, comprobada: cuenta pero no es el "desde".
    (prod, '00000000-0000-4000-c000-000000000001', 'multi-dear', 900, 'https://tienda-a.example/m5', 'in_stock', now() - interval '3 hours', true);

  perform public.refresh_product_price_summary(array[prod]);
  select * into v from public.product_price_summary where product_id = prod;
  assert v.from_price_cents = 700, format('desde esperado 700, es %s', v.from_price_cents);
  -- En el empate gana la comprobación más reciente (el aviso "puede haber cambiado" no sale si hay
  -- otra tienda con el mismo precio comprobado hoy).
  assert v.from_price_status = 'checked', format('empate: estado esperado checked, es %s', v.from_price_status);
  assert v.from_checked_at = now() - interval '1 hour', 'empate: fecha de la comprobación más reciente';
  assert v.counted_offers = 3, format('ofertas que cuentan: esperadas 3, son %s', v.counted_offers);
  assert v.worst_status = 'not_counted', format('peor estado esperado not_counted, es %s', v.worst_status);
  assert not v.has_no_price_offer, 'sin Amazon sin cifra';
  -- El próximo cambio es el más cercano de todas las ofertas: la de hace 3 h pasa a "puede haber
  -- cambiado" dentro de 21 h (antes que la de hace 1 h, en 23 h, y que la de 2 días, en 5 días).
  assert v.next_status_change_at = now() + interval '21 hours',
    format('próximo cambio esperado en 21 h, es %s', v.next_status_change_at - now());

  -- Amazon sin cifra pero agotada: no se anuncia "consúltalo en Amazon".
  insert into public.offers (product_id, store_id, store_ref, price_cents, affiliate_url, availability, checked_at, is_example)
  values (prod, '00000000-0000-4000-c000-000000000004', 'multi-amazon', null, 'https://amazon.example/m6', 'out_of_stock', null, true);
  perform public.refresh_product_price_summary(array[prod]);
  select * into v from public.product_price_summary where product_id = prod;
  assert not v.has_no_price_offer, 'Amazon sin cifra y agotada: no cuenta como "consúltalo en Amazon"';
  assert v.worst_status = 'no_price', 'peor estado: no_price';
  update public.offers set availability = 'unknown' where store_ref = 'multi-amazon';
  perform public.refresh_product_price_summary(array[prod]);
  assert (select has_no_price_offer from public.product_price_summary where product_id = prod),
    'Amazon sin cifra disponible: "consúltalo en Amazon"';

  -- El resumen es una copia: no cambia hasta refrescar, y al refrescar sigue a la vista.
  update public.offers set checked_at = now() - interval '9 days' where store_ref in ('multi-stale', 'multi-fresh', 'multi-dear');
  assert (select from_price_cents from public.product_price_summary where product_id = prod) = 700,
    'sin refrescar, el resumen conserva el valor anterior';
  perform public.refresh_product_price_summary();
  select * into v from public.product_price_summary where product_id = prod;
  assert v.from_price_cents is null and v.from_price_status is null and v.counted_offers = 0,
    format('todas caducadas: sin "desde" (%s, %s)', v.from_price_cents, v.counted_offers);
  -- La agotada (comprobada hace 1 h) sigue cambiando de estado aunque no cuente.
  assert v.next_status_change_at = now() + interval '23 hours', 'todas caducadas: queda el cambio de la agotada';

  -- Producto sin ofertas: fila con todo vacío, no error.
  delete from public.offers where product_id = prod;
  perform public.refresh_product_price_summary(array[prod]);
  select * into v from public.product_price_summary where product_id = prod;
  assert v.from_price_cents is null and v.counted_offers = 0 and v.worst_status is null and not v.is_deal,
    'sin ofertas: resumen vacío';

  -- Refrescar una lista solo toca esos productos y devuelve cuántos.
  assert public.refresh_product_price_summary(array[prod]) = 1, 'refresca 1 producto';
  assert public.refresh_product_price_summary(array[]::uuid[]) = 0, 'lista vacía: 0 productos';

  raise notice 'price_status_edges (varias tiendas): OK';
end;
$$;

rollback;
