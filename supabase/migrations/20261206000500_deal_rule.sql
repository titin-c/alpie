-- Regla de "oferta" (rebaja). Pregunta T1 de 03-seo-strategy; variante elegida por el usuario el
-- 07-12-2026 ("b": prevalece lo que dice la tienda, con un filtro de seguridad):
-- - Oferta = la tienda da en el feed un precio anterior (list_price_cents) más alto que el actual y el
--   descuento sobre ESE precio llega al mínimo (10 %, ajustable en settings sin tocar código).
-- - Se muestra siempre atribuido a la tienda ("Antes X € según Tienda Y"); el precio de referencia es
--   el de la tienda, no uno nuestro.
-- - Filtro de seguridad: NO es oferta si nuestro historial muestra que esa tienda tuvo el producto al
--   mismo precio o más barato en los 30 días anteriores a la bajada (rebaja falsa detectable). Sin
--   historial de esos días, se confía en la tienda.
-- - Solo ofertas que cuentan (precio válido y no agotadas); Amazon sin cifra nunca entra.
-- Pendiente de la revisión legal (PENDIENTES §16).

insert into public.settings (key, value) values
  ('deals.min_discount_pct', '10'),
  ('deals.reference_window_days', '30')
on conflict (key) do nothing;

-- Precio más bajo que vimos en esa tienda en los 30 días anteriores a la bajada (incluido el que regía
-- al empezar esos 30 días). Nulo si no hay historial de esos días. security definer:
-- offer_price_history y settings no tienen política pública y la vista (security_invoker) puede
-- consultarla la web con la clave pública.
create function public.offer_previous_low(p_offer_id uuid, out previous_low_cents integer, out price_since timestamptz)
language sql stable security definer set search_path = '' as $$
  with w as (
    select make_interval(days => coalesce(
      (select (value #>> '{}')::integer from public.settings where key = 'deals.reference_window_days'), 30)) as len
  ),
  cur as (
    -- Desde cuándo rige el precio actual: última fila del historial.
    select h.seen_at as since from public.offer_price_history h
    where h.offer_id = p_offer_id order by h.seen_at desc limit 1
  ),
  prev as (
    select h.price_cents, h.seen_at from public.offer_price_history h, cur
    where h.offer_id = p_offer_id and h.seen_at < cur.since
  )
  select
    (select min(p.price_cents) from prev p, cur, w
     where p.seen_at > cur.since - w.len
        or p.seen_at = (select max(q.seen_at) from prev q where q.seen_at <= cur.since - w.len)),
    (select since from cur);
$$;

create function public.deal_min_discount_pct() returns numeric
language sql stable security definer set search_path = '' as $$
  select coalesce((select (value #>> '{}')::numeric from public.settings where key = 'deals.min_discount_pct'), 10);
$$;

-- ÚNICA regla de "oferta". La usan /ofertas/, los filtros de oferta y product_price_summary.
-- reference_price_cents: el precio anterior de la tienda (se muestra "según Tienda Y").
create or replace view public.offer_deal_status with (security_invoker = true) as
select
  ps.offer_id,
  coalesce(
    ps.counts
    and o.list_price_cents > ps.price_cents
    and round(100.0 * (o.list_price_cents - ps.price_cents) / o.list_price_cents, 1)
        >= public.deal_min_discount_pct()
    and (r.previous_low_cents is null or r.previous_low_cents > ps.price_cents),
    false) as is_deal,
  case when o.list_price_cents > ps.price_cents then o.list_price_cents end as reference_price_cents,
  case when o.list_price_cents > ps.price_cents
    then round(100.0 * (o.list_price_cents - ps.price_cents) / o.list_price_cents, 1)
  end as discount_pct
from public.offer_price_status ps
join public.offers o on o.id = ps.offer_id
cross join lateral public.offer_previous_low(ps.offer_id) r;
