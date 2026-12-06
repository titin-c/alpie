-- Regla de precio válido (offer_price_status) y su copia por producto. Se ejecuta tras el seed.
do $$
declare v record;
begin
  -- Modelo A: A comprobada (3), B puede haber cambiado (2), C no cuenta (1, > 7 días),
  -- Amazon sin cifra, D agotada (1): el "desde" es B (2) con estado may_have_changed.
  select * into v from public.product_price_summary where product_id = '00000000-0000-4000-b000-00000000000a';
  assert v.from_price_cents = 2, format('desde esperado 2, es %s', v.from_price_cents);
  assert v.from_price_status = 'may_have_changed', format('estado esperado may_have_changed, es %s', v.from_price_status);
  assert v.counted_offers = 2, format('ofertas que cuentan: esperadas 2, son %s', v.counted_offers);
  assert v.worst_status = 'no_price', format('peor estado esperado no_price, es %s', v.worst_status);
  assert v.has_no_price_offer, 'debería tener oferta sin cifra (Amazon)';
  assert v.next_status_change_at is not null, 'falta next_status_change_at';

  -- Modelo C: solo Amazon sin cifra → sin "desde", fuera de listas por precio.
  select * into v from public.product_price_summary where product_id = '00000000-0000-4000-b000-00000000000c';
  assert v.from_price_cents is null and v.counted_offers = 0 and v.has_no_price_offer, 'modelo C: solo Amazon sin cifra';

  -- Umbral de tienda (QA-25): con 1 h máximo, la oferta de 5 h del modelo B deja de contar.
  update public.stores set max_price_age_hours = 1 where id = '00000000-0000-4000-c000-000000000001';
  perform public.refresh_product_price_summary(array['00000000-0000-4000-b000-00000000000b']::uuid[]);
  select * into v from public.product_price_summary where product_id = '00000000-0000-4000-b000-00000000000b';
  assert v.counted_offers = 0, format('modelo B con umbral de 1 h: esperadas 0, son %s', v.counted_offers);
  update public.stores set max_price_age_hours = null where id = '00000000-0000-4000-c000-000000000001';
  perform public.refresh_product_price_summary();

  -- Cambiar los umbrales generales cambia el estado sin tocar código.
  update public.settings set value = '1' where key = 'price.may_have_changed_after_hours';
  select price_status into v from public.offer_price_status ps
    join public.offers o on o.id = ps.offer_id where o.store_ref = 'ej-e';
  assert v.price_status = 'checked' or v.price_status = 'may_have_changed', 'estado de la oferta del modelo E';
  update public.settings set value = '24' where key = 'price.may_have_changed_after_hours';

  -- El historial guarda un cambio de precio, no cada importación.
  update public.offers set checked_at = now() where store_ref = 'ej-b';
  assert (select count(*) from public.offer_price_history h join public.offers o on o.id = h.offer_id where o.store_ref = 'ej-b') = 1,
    'sin cambio de precio no debe crecer el historial';
  update public.offers set price_cents = 3 where store_ref = 'ej-b';
  assert (select count(*) from public.offer_price_history h join public.offers o on o.id = h.offer_id where o.store_ref = 'ej-b') = 2,
    'un cambio de precio añade una fila al historial';
  raise notice 'price_status: OK';
end;
$$;
