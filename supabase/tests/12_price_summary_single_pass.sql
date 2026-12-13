-- 16-wpo A3: la versión en una sola pasada da exactamente lo mismo que la anterior (7 subconsultas por
-- producto), sobre todas las ofertas que han dejado los tests anteriores (precios válidos, caducados,
-- sin cifra, agotados y ofertas con rebaja). La anterior se copia aquí tal cual, en pg_temp.
create function pg_temp.old_refresh(p_product_ids uuid[] default null)
returns integer
language plpgsql set search_path = '' as $$
declare
  affected integer;
begin
  with target as (
    select p.id from public.products p
    where p_product_ids is null or p.id = any (p_product_ids)
  ),
  ranked as (
    select
      ps.*,
      row_number() over (partition by ps.product_id order by ps.price_cents, ps.checked_at desc) as rn
    from public.offer_price_status ps
    where ps.counts and ps.product_id in (select id from target)
  ),
  agg as (
    select
      t.id as product_id,
      (select r.price_cents from ranked r where r.product_id = t.id and r.rn = 1) as from_price_cents,
      (select r.price_status from ranked r where r.product_id = t.id and r.rn = 1) as from_price_status,
      (select r.checked_at from ranked r where r.product_id = t.id and r.rn = 1) as from_checked_at,
      (select count(*) from ranked r where r.product_id = t.id)::integer as counted_offers,
      (
        select ps.price_status from public.offer_price_status ps
        where ps.product_id = t.id
        order by array_position(array['checked', 'may_have_changed', 'not_counted', 'no_price'], ps.price_status) desc
        limit 1
      ) as worst_status,
      exists (
        select 1 from public.offer_price_status ps
        where ps.product_id = t.id and ps.price_status = 'no_price' and ps.availability <> 'out_of_stock'
      ) as has_no_price_offer,
      coalesce((
        select bool_or(d.is_deal) from public.offer_deal_status d
        join public.offers o on o.id = d.offer_id where o.product_id = t.id
      ), false) as is_deal,
      (
        select max(d.discount_pct) from public.offer_deal_status d
        join public.offers o on o.id = d.offer_id where o.product_id = t.id and d.is_deal
      ) as discount_pct,
      (
        select min(ps.next_status_change_at) from public.offer_price_status ps
        where ps.product_id = t.id
      ) as next_status_change_at
    from target t
  )
  insert into public.product_price_summary as s (
    product_id, from_price_cents, from_price_status, from_checked_at, counted_offers, worst_status,
    has_no_price_offer, is_deal, discount_pct, next_status_change_at, refreshed_at
  )
  select
    product_id, from_price_cents, from_price_status, from_checked_at, counted_offers, worst_status,
    has_no_price_offer, is_deal, discount_pct, next_status_change_at, now()
  from agg
  on conflict (product_id) do update set
    from_price_cents = excluded.from_price_cents,
    from_price_status = excluded.from_price_status,
    from_checked_at = excluded.from_checked_at,
    counted_offers = excluded.counted_offers,
    worst_status = excluded.worst_status,
    has_no_price_offer = excluded.has_no_price_offer,
    is_deal = excluded.is_deal,
    discount_pct = excluded.discount_pct,
    next_status_change_at = excluded.next_status_change_at,
    refreshed_at = excluded.refreshed_at;
  get diagnostics affected = row_count;
  return affected;
end;
$$;

create temporary table summary_new as select * from public.product_price_summary limit 0;
create temporary table summary_old as select * from public.product_price_summary limit 0;

do $$
declare
  n_new integer;
  n_old integer;
  diff integer;
begin
  -- Una rebaja de verdad (como deal-ok de 04_deal_status): 1000 hace 40 días y 800 hoy.
  insert into public.offers (product_id, store_id, store_ref, price_cents, list_price_cents, affiliate_url,
    availability, checked_at, last_seen_at, is_example)
  values ('00000000-0000-4000-b000-00000000000d', '00000000-0000-4000-c000-000000000002', 'resumen-rebaja',
    1000, 1000, 'https://tienda-b.example/resumen-rebaja', 'in_stock', now() - interval '40 days', now(), true);
  update public.offers set price_cents = 800, checked_at = now() where store_ref = 'resumen-rebaja';
  n_new := public.refresh_product_price_summary();
  insert into summary_new select * from public.product_price_summary;
  n_old := pg_temp.old_refresh();
  insert into summary_old select * from public.product_price_summary;
  assert n_new = n_old and n_new > 0, format('mismas filas: %s / %s', n_new, n_old);
  select count(*) into diff from (
    (select product_id, from_price_cents, from_price_status, from_checked_at, counted_offers, worst_status,
            has_no_price_offer, is_deal, discount_pct, next_status_change_at from summary_new
     except
     select product_id, from_price_cents, from_price_status, from_checked_at, counted_offers, worst_status,
            has_no_price_offer, is_deal, discount_pct, next_status_change_at from summary_old)
    union all
    (select product_id, from_price_cents, from_price_status, from_checked_at, counted_offers, worst_status,
            has_no_price_offer, is_deal, discount_pct, next_status_change_at from summary_old
     except
     select product_id, from_price_cents, from_price_status, from_checked_at, counted_offers, worst_status,
            has_no_price_offer, is_deal, discount_pct, next_status_change_at from summary_new)
  ) d;
  assert diff = 0, format('%s filas distintas entre la versión nueva y la anterior', diff);
  assert exists (select 1 from summary_new where is_deal), 'el caso incluye ofertas con rebaja';
  assert exists (select 1 from summary_new where has_no_price_offer), 'el caso incluye ofertas sin cifra';
  -- Con una lista de productos, solo esos.
  assert public.refresh_product_price_summary(array['00000000-0000-4000-b000-00000000000a'::uuid]) = 1,
    'solo el producto pedido';
  raise notice 'price summary single pass: OK (% productos)', n_new;
end;
$$;
