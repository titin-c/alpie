-- Ronda 8, velocidad A3 (docs/pipeline/16-wpo-audit.md; usuario, 13-12-2026, opción A): el resumen de
-- precios por producto en una sola pasada agrupada, en vez de 7 subconsultas correlacionadas por
-- producto (cuadrático: 8.000 productos, 114 s → 0,8 s medido por wpo-agent). Mismo resultado: la regla
-- de precio sigue en las vistas offer_price_status y offer_deal_status. Prueba de igualdad con la
-- versión anterior en supabase/tests/12_price_summary_single_pass.sql.
create or replace function public.refresh_product_price_summary(p_product_ids uuid[] default null)
returns integer
language plpgsql security definer set search_path = '' as $$
declare
  affected integer;
begin
  with target as (
    select p.id from public.products p
    where p_product_ids is null or p.id = any (p_product_ids)
  ),
  -- Las ofertas de los productos objetivo, una sola vez.
  ps as (
    select s.* from public.offer_price_status s
    where s.product_id in (select id from target)
  ),
  -- "Desde": la oferta que cuenta más barata (y, a igual precio, la comprobada más tarde).
  cheapest as (
    select distinct on (product_id) product_id, price_cents, price_status, checked_at
    from ps where counts
    order by product_id, price_cents, checked_at desc
  ),
  per_product as (
    select
      product_id,
      (count(*) filter (where counts))::integer as counted_offers,
      (array['checked', 'may_have_changed', 'not_counted', 'no_price'])[
        max(array_position(array['checked', 'may_have_changed', 'not_counted', 'no_price'], price_status))
      ] as worst_status,
      bool_or(price_status = 'no_price' and availability <> 'out_of_stock') as has_no_price_offer,
      min(next_status_change_at) as next_status_change_at
    from ps
    group by product_id
  ),
  deals as (
    select
      o.product_id,
      bool_or(d.is_deal) as is_deal,
      max(d.discount_pct) filter (where d.is_deal) as discount_pct
    from public.offer_deal_status d
    join public.offers o on o.id = d.offer_id
    where o.product_id in (select id from target)
    group by o.product_id
  )
  insert into public.product_price_summary as s (
    product_id, from_price_cents, from_price_status, from_checked_at, counted_offers, worst_status,
    has_no_price_offer, is_deal, discount_pct, next_status_change_at, refreshed_at
  )
  select
    t.id,
    c.price_cents,
    c.price_status,
    c.checked_at,
    coalesce(pp.counted_offers, 0),
    pp.worst_status,
    coalesce(pp.has_no_price_offer, false),
    coalesce(d.is_deal, false),
    d.discount_pct,
    pp.next_status_change_at,
    now()
  from target t
  left join cheapest c on c.product_id = t.id
  left join per_product pp on pp.product_id = t.id
  left join deals d on d.product_id = t.id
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
revoke execute on function public.refresh_product_price_summary(uuid[]) from public, anon, authenticated;
