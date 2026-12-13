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
  raise notice 'amazon disclosure: OK';
end;
$$;
