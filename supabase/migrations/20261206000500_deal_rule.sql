-- Regla de "oferta" (rebaja): respuesta del usuario a T1 de 03-seo-strategy, opción B (06-12-2026).
-- Oferta = la tienda da en el feed un precio anterior más alto (list_price_cents) Y nuestro historial
-- confirma un precio más alto en esa tienda durante los 30 días anteriores a la bajada, con un
-- descuento mínimo (10 %, ajustable en settings sin tocar código).
-- Interpretación prudente (pendiente de la revisión legal, PENDIENTES §16):
-- - Precio de referencia = el MÁS BAJO que tuvo la oferta en los 30 días anteriores a la bajada
--   (incluido el que regía al empezar esos 30 días), como la norma europea de anuncios de rebajas.
-- - El historial tiene que cubrir los 30 días enteros: una oferta con menos historial no es "oferta"
--   (por eso las ofertas tardan hasta 30 días en aparecer desde la primera importación).
-- - El descuento se calcula sobre nuestra referencia, nunca sobre el precio anterior del feed.
-- - Solo ofertas que cuentan (precio válido y no agotadas); Amazon sin cifra nunca entra.

insert into public.settings (key, value) values
  ('deals.min_discount_pct', '10'),
  ('deals.reference_window_days', '30')
on conflict (key) do nothing;

-- Precio de referencia de una oferta. security definer: offer_price_history y settings no tienen
-- política pública y la vista (security_invoker) puede consultarla la web con la clave pública.
create function public.offer_deal_reference(p_offer_id uuid, out reference_price_cents integer, out price_since timestamptz)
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
    case
      -- Cobertura: hace falta una fila de antes del inicio de la ventana (el precio que regía entonces).
      when exists (select 1 from prev, cur, w where prev.seen_at <= cur.since - w.len) then (
        select min(p.price_cents) from prev p, cur, w
        where p.seen_at > cur.since - w.len
           or p.seen_at = (select max(q.seen_at) from prev q where q.seen_at <= cur.since - w.len)
      )
    end,
    (select since from cur);
$$;

create function public.deal_min_discount_pct() returns numeric
language sql stable security definer set search_path = '' as $$
  select coalesce((select (value #>> '{}')::numeric from public.settings where key = 'deals.min_discount_pct'), 10);
$$;

-- ÚNICA regla de "oferta". La usan /ofertas/, los filtros de oferta y product_price_summary.
create or replace view public.offer_deal_status with (security_invoker = true) as
select
  ps.offer_id,
  coalesce(
    ps.counts
    and o.list_price_cents > ps.price_cents
    and r.reference_price_cents > ps.price_cents
    and round(100.0 * (r.reference_price_cents - ps.price_cents) / r.reference_price_cents, 1)
        >= public.deal_min_discount_pct(),
    false) as is_deal,
  case when r.reference_price_cents > ps.price_cents then r.reference_price_cents end as reference_price_cents,
  case when r.reference_price_cents > ps.price_cents
    then round(100.0 * (r.reference_price_cents - ps.price_cents) / r.reference_price_cents, 1)
  end as discount_pct
from public.offer_price_status ps
join public.offers o on o.id = ps.offer_id
cross join lateral public.offer_deal_reference(ps.offer_id) r;
