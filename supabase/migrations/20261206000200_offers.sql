-- Ofertas e importación (09-architecture §6.2) y la ÚNICA regla de precio válido (QA-08):
-- vista offer_price_status. product_price_summary es una copia de su resultado, nunca otra regla.

create table public.settings (
  key text primary key check (key ~ '^[a-z0-9_.]+$'),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Umbrales del precio válido (CLAUDE.md): más de 24 h → "puede haber cambiado"; más de 7 días → no cuenta.
insert into public.settings (key, value) values
  ('price.may_have_changed_after_hours', '24'),
  ('price.not_counted_after_hours', '168');

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  -- Red de afiliación o 'amazon' (Amazon sin API: sin cifra, fuera de filtros y orden por precio).
  network text not null,
  -- Umbral propio si un programa exige menos de 7 días (QA-25).
  max_price_age_hours integer check (max_price_age_hours > 0),
  kind text not null default 'affiliate' check (kind in ('affiliate', 'own')),
  is_example boolean not null default false
);

create table public.feeds (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id),
  network text not null,
  url text not null,
  etag text,
  last_modified text,
  last_imported_at timestamptz,
  active boolean not null default true
);

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  variant_id uuid references public.variants (id) on delete set null,
  store_id uuid not null references public.stores (id),
  feed_id uuid references public.feeds (id),
  store_ref text,
  -- Nulo: sin cifra (Amazon sin API).
  price_cents integer check (price_cents >= 0),
  list_price_cents integer check (list_price_cents >= 0),
  currency text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  affiliate_url text not null check (affiliate_url ~ '^https://'),
  availability text not null default 'unknown' check (availability in ('in_stock', 'out_of_stock', 'unknown')),
  checked_at timestamptz,
  last_seen_at timestamptz,
  is_example boolean not null default false
);
create unique index offers_feed_ref_idx on public.offers (feed_id, store_ref);
create index offers_product_idx on public.offers (product_id);
create index offers_feed_seen_idx on public.offers (feed_id, last_seen_at);
create index offers_checked_idx on public.offers (checked_at);

-- Historial: una fila por cambio de precio, no por importación (base de la regla de oferta).
create table public.offer_price_history (
  offer_id uuid not null references public.offers (id) on delete cascade,
  price_cents integer not null,
  seen_at timestamptz not null default now(),
  primary key (offer_id, seen_at)
);
create index offer_price_history_offer_idx on public.offer_price_history (offer_id, seen_at desc);

create function public.record_offer_price() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.price_cents is not null
     and (tg_op = 'INSERT' or new.price_cents is distinct from old.price_cents) then
    insert into public.offer_price_history (offer_id, price_cents, seen_at)
    values (new.id, new.price_cents, coalesce(new.checked_at, now()))
    on conflict do nothing;
  end if;
  return new;
end;
$$;
create trigger offers_price_history after insert or update of price_cents on public.offers
  for each row execute function public.record_offer_price();

-- Umbrales leídos de settings. security definer: las vistas (security_invoker) las consulta la
-- web con la clave pública, que no lee settings directamente.
create function public.price_thresholds(out stale_hours integer, out drop_hours integer)
language sql stable security definer set search_path = '' as $$
  select
    coalesce((select (value #>> '{}')::integer from public.settings where key = 'price.may_have_changed_after_hours'), 24),
    coalesce((select (value #>> '{}')::integer from public.settings where key = 'price.not_counted_after_hours'), 168);
$$;

-- ÚNICA regla de precio válido. La usan listas, filtros, orden, "desde", asistente, tabla de
-- ofertas, consultas guardadas y JSON-LD (directamente o a través de product_price_summary).
-- counts: cuenta para "desde", listas, filtros y datos estructurados. Decisión del usuario (11-dev, pregunta 3, A):
-- una oferta agotada no cuenta aunque su precio sea reciente.
create view public.offer_price_status with (security_invoker = true) as
with t as (select * from public.price_thresholds()),
o as (
  select
    o.id as offer_id,
    o.product_id,
    o.store_id,
    o.price_cents,
    o.availability,
    o.checked_at,
    make_interval(hours => least(t.stale_hours, coalesce(s.max_price_age_hours, t.stale_hours))) as stale_after,
    make_interval(hours => least(t.drop_hours, coalesce(s.max_price_age_hours, t.drop_hours))) as drop_after
  from public.offers o
  join public.stores s on s.id = o.store_id
  cross join t
)
select
  offer_id,
  product_id,
  store_id,
  price_cents,
  availability,
  checked_at,
  status as price_status,
  status in ('checked', 'may_have_changed') and availability <> 'out_of_stock' as counts,
  case status
    when 'checked' then checked_at + stale_after
    when 'may_have_changed' then checked_at + drop_after
  end as next_status_change_at
from (
  select
    o.*,
    case
      when o.price_cents is null then 'no_price'
      when o.checked_at is null then 'not_counted'
      when now() - o.checked_at <= o.stale_after then 'checked'
      when now() - o.checked_at <= o.drop_after then 'may_have_changed'
      else 'not_counted'
    end as status
  from o
) x;

-- ÚNICA regla de "oferta" (rebaja). La regla exacta depende de la pregunta T1 de 03, sin
-- responder: hasta entonces ninguna oferta es "oferta" (opción más prudente; PENDIENTES §16).
create view public.offer_deal_status with (security_invoker = true) as
select
  ps.offer_id,
  false as is_deal,
  null::integer as reference_price_cents,
  null::numeric as discount_pct
from public.offer_price_status ps;

-- Copia por producto del resultado de las vistas. La rellena solo refresh_product_price_summary.
create table public.product_price_summary (
  product_id uuid primary key references public.products (id) on delete cascade,
  from_price_cents integer,
  -- Estado y fecha de la oferta que da el "desde" (para "puede haber cambiado" en las filas).
  from_price_status text check (from_price_status in ('checked', 'may_have_changed')),
  from_checked_at timestamptz,
  counted_offers integer not null default 0,
  worst_status text check (worst_status in ('checked', 'may_have_changed', 'not_counted', 'no_price')),
  -- Tiene oferta de Amazon sin cifra: "Precio: consúltalo en Amazon".
  has_no_price_offer boolean not null default false,
  is_deal boolean not null default false,
  discount_pct numeric,
  next_status_change_at timestamptz,
  refreshed_at timestamptz not null default now()
);
create index product_price_summary_from_idx on public.product_price_summary (from_price_cents);
create index product_price_summary_deal_idx on public.product_price_summary (is_deal, discount_pct desc);
create index product_price_summary_next_idx on public.product_price_summary (next_status_change_at);

-- p_product_ids nulo: todos (al cambiar los umbrales). Devuelve las filas actualizadas.
create function public.refresh_product_price_summary(p_product_ids uuid[] default null)
returns integer
language plpgsql security definer set search_path = '' as $$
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

-- Ejecuciones del importador: una a la vez por feed; continuación con paused_reason = time_limit.
create table public.import_runs (
  id uuid primary key default gen_random_uuid(),
  feed_id uuid not null references public.feeds (id),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running', 'done', 'failed', 'paused')),
  stats jsonb not null default '{}',
  paused_reason text
);
create index import_runs_feed_idx on public.import_runs (feed_id, started_at desc);
create unique index import_runs_one_running_idx on public.import_runs (feed_id) where status = 'running';
