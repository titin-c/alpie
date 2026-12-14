-- 13-security A-2: sin el alta en Amazon Afiliados (ajuste amazon.associates_enrolled = false), la base
-- no deja publicar ofertas reales de Amazon ni publicar un producto que las tenga.
insert into public.stores (id, name, network, is_example)
values ('00000000-0000-4000-c000-0000000000fa', 'Amazon (prueba)', 'amazon', false);
do $$
declare
  denied boolean;
begin
  begin
    insert into public.offers (product_id, store_id, store_ref, affiliate_url, is_example)
    values ('00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-c000-0000000000fa',
            'prueba-amazon', 'https://amazon.example/prueba', false);
    denied := false;
  exception when check_violation then denied := true;
  end;
  assert denied, 'oferta real de Amazon en un producto publicado: rechazada';

  -- En un borrador sí se puede preparar; publicarlo, no.
  insert into public.offers (product_id, store_id, store_ref, affiliate_url, is_example)
  values ('00000000-0000-4000-b000-0000000000ff', '00000000-0000-4000-c000-0000000000fa',
          'prueba-amazon-borrador', 'https://amazon.example/prueba', false);
  begin
    update public.products set status = 'published' where id = '00000000-0000-4000-b000-0000000000ff';
    denied := false;
  exception when check_violation then denied := true;
  end;
  assert denied, 'publicar un producto con oferta real de Amazon: rechazado';

  -- Con el alta, sí.
  update public.settings set value = 'true' where key = 'amazon.associates_enrolled';
  update public.products set status = 'published' where id = '00000000-0000-4000-b000-0000000000ff';
  update public.products set status = 'draft' where id = '00000000-0000-4000-b000-0000000000ff';
  update public.settings set value = 'false' where key = 'amazon.associates_enrolled';
  delete from public.offers where store_id = '00000000-0000-4000-c000-0000000000fa';
  delete from public.stores where id = '00000000-0000-4000-c000-0000000000fa';

  -- 17-qa-final M1, caso 1: tienda real de otra red con una oferta real en un producto publicado;
  -- pasarla a 'amazon' dejaría una oferta real de Amazon publicada: rechazado.
  insert into public.stores (id, name, network, is_example)
  values ('00000000-0000-4000-c000-0000000000fb', 'Tienda (prueba)', 'awin', false);
  insert into public.offers (product_id, store_id, store_ref, affiliate_url, is_example)
  values ('00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-c000-0000000000fb',
          'prueba-red', 'https://tienda.example/prueba', false);
  begin
    update public.stores set network = 'amazon' where id = '00000000-0000-4000-c000-0000000000fb';
    denied := false;
  exception when check_violation then denied := true;
  end;
  assert denied, 'cambiar la red de una tienda a amazon con ofertas reales publicadas: rechazado';
  delete from public.offers where store_id = '00000000-0000-4000-c000-0000000000fb';
  -- Sin ofertas publicadas, sí se puede cambiar.
  update public.stores set network = 'amazon' where id = '00000000-0000-4000-c000-0000000000fb';
  delete from public.stores where id = '00000000-0000-4000-c000-0000000000fb';

  -- Caso 2: la tienda de ejemplo de Amazon (ofertas de ejemplo) deja de ser de ejemplo. Una oferta
  -- real colgada de esa tienda quedaría como oferta real de Amazon publicada: rechazado.
  update public.offers set is_example = false
  where store_id = '00000000-0000-4000-c000-000000000004'
    and product_id = '00000000-0000-4000-b000-00000000000c';
  begin
    update public.stores set is_example = false where id = '00000000-0000-4000-c000-000000000004';
    denied := false;
  exception when check_violation then denied := true;
  end;
  assert denied, 'quitar is_example a la tienda de Amazon con ofertas reales publicadas: rechazado';
  -- Con el alta, sí.
  update public.settings set value = 'true' where key = 'amazon.associates_enrolled';
  update public.stores set is_example = false where id = '00000000-0000-4000-c000-000000000004';
  update public.stores set is_example = true where id = '00000000-0000-4000-c000-000000000004';
  update public.settings set value = 'false' where key = 'amazon.associates_enrolled';
  update public.offers set is_example = true
  where store_id = '00000000-0000-4000-c000-000000000004'
    and product_id = '00000000-0000-4000-b000-00000000000c';
  raise notice 'amazon disclosure: OK';
end;
$$;
