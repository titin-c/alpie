-- Ronda 8, SEO B1 (docs/pipeline/15-seo-audit.md): `page_indexability` con una regla por fila de
-- 03 §7.3, igual que la función del panel (packages/core/src/indexing/indexability.ts). Sustituye a la
-- "versión mínima, provisional" del paso 11. Pruebas: supabase/tests/11_indexability.sql.

-- Páginas fijas (03 §7.3): solo "Cómo elegimos", afiliación y el índice de guías se indexan; la entrada
-- de la portada, los legales, la newsletter y la cuenta van en noindex, follow.
alter table public.pages add column static_role text
  check (static_role in ('entry', 'legal', 'service', 'about', 'index'));
update public.pages set static_role = 'service' where kind = 'static' and static_role is null;
alter table public.pages add constraint pages_static_role_required_check
  check ((kind = 'static') = (static_role is not null));

-- Página de jugador (03 §7.3): fuente con fecha de qué bota lleva.
alter table public.pages
  add column source_url text check (source_url ~ '^https://'),
  add column source_checked_on date,
  add constraint pages_source_pair_check check ((source_url is null) = (source_checked_on is null));

-- Última vez que la página tuvo algo que listar (ofertas válidas en /ofertas/, productos en un hub).
-- Lo actualiza private.mark_pages_with_items(), que llama el trabajo diario tras el importador.
alter table public.pages add column items_last_seen_at timestamptz;

-- Recuento también para regalos, jugadores (su colección) y secciones de marca.
create or replace function public.page_product_count(p_page_id uuid) returns integer
language sql stable set search_path = '' as $$
  select case
    when p.kind in ('hub', 'subcategory') then coalesce(
      (select q.last_count from public.categories c join public.product_queries q on q.id = c.query_id where c.id = p.entity_id),
      (select count(*)::integer from public.product_categories pc
         join public.products pr on pr.id = pc.product_id and pr.status = 'published'
         where pc.category_id = p.entity_id)
    )
    when p.kind in ('collection', 'gift', 'player') then coalesce(
      (select q.last_count from public.collections c join public.product_queries q on q.id = c.query_id where c.id = p.entity_id),
      (select count(*)::integer from public.collection_items ci
         join public.products pr on pr.id = ci.product_id and pr.status = 'published'
         where ci.collection_id = p.entity_id)
    )
    when p.kind = 'brand' then
      (select count(*)::integer from public.products pr
         where pr.status = 'published' and pr.brand_id = coalesce(p.about_brand_id, p.entity_id))
  end
  from public.pages p where p.id = p_page_id;
$$;

-- Hay ahora alguna oferta válida en el ámbito de la página de ofertas (toda la web o una categoría).
create function public.page_has_deals(p_page_id uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1
    from public.pages p
    join public.product_price_summary s on s.is_deal
    join public.products pr on pr.id = s.product_id and pr.status = 'published'
    where p.id = p_page_id
      and (p.entity_id is null or exists (
        select 1 from public.product_categories pc
        where pc.product_id = s.product_id and pc.category_id = p.entity_id))
  );
$$;

-- Ficha: al menos una oferta que cuenta (precio válido) o el botón de Amazon sin cifra.
create function public.product_has_active_offer(p_product_id uuid) returns boolean
language sql stable set search_path = '' as $$
  select coalesce((select s.counted_offers > 0 or s.has_no_price_offer
                   from public.product_price_summary s where s.product_id = p_product_id), false);
$$;

create function private.mark_pages_with_items() returns integer
language sql security definer set search_path = '' as $$
  with touched as (
    update public.pages p set items_last_seen_at = now()
    where p.retired_at is null
      and ((p.kind = 'deals' and public.page_has_deals(p.id))
        or (p.kind in ('hub', 'subcategory', 'brand') and coalesce(public.page_product_count(p.id), 0) > 0))
    returning 1
  )
  select count(*)::integer from touched;
$$;
revoke execute on function private.mark_pages_with_items() from public, anon, authenticated;
grant execute on function private.mark_pages_with_items() to service_role;

-- Una fila de 03 §7.3 por tipo. Motivos estables (el panel los traduce).
create or replace view public.page_indexability with (security_invoker = true) as
select
  t.page_id,
  t.locale,
  r.indexable,
  r.reason
from public.page_translations t
join public.pages p on p.id = t.page_id
left join public.content_revisions rev on rev.id = t.published_revision_id
left join public.collections col on p.kind in ('collection', 'gift', 'player') and col.id = p.entity_id
cross join lateral (
  select
    coalesce(public.page_product_count(p.id), 0) as n,
    coalesce(rev.author_kind = 'person', false) as own_text,
    coalesce(col.min_index, 5) as list_min,
    coalesce(col.min_publish, 3) as publish_min
) c
cross join lateral (
  select
    case
      when p.is_example then 'example'
      when p.retired_at is not null then 'retired'
      when rev.id is null then 'not_published'
      when t.index_override = 'force_noindex' then 'override_noindex'
      -- Nunca: más vendidos (navegación) y páginas fijas que no son de servicio público.
      when p.kind = 'bestsellers' then 'never_indexed'
      when p.kind = 'static' and p.static_role not in ('about', 'index') then 'static_noindex'
      when p.kind in ('home', 'guide', 'static') then 'ok'
      -- Ficha: texto propio y una oferta activa o el botón de Amazon.
      when p.kind = 'product' and not c.own_text then 'no_own_text'
      when p.kind = 'product'
        and not public.product_has_active_offer(coalesce(p.about_product_id, p.entity_id)) then 'no_active_offer'
      when p.kind = 'product' then 'ok'
      -- Ofertas: texto propio; sin ofertas válidas más de 90 días, noindex hasta que vuelvan.
      when p.kind = 'deals' and not c.own_text then 'no_own_text'
      when p.kind = 'deals' and not public.page_has_deals(p.id)
        and (p.items_last_seen_at is null or p.items_last_seen_at < now() - interval '90 days') then 'no_deals_90_days'
      when p.kind = 'deals' then 'ok'
      -- Hub, filtro fijo y sección de marca: texto propio y 6+, o "indexable por su texto";
      -- con 0 productos más de 30 días, noindex hasta que vuelvan.
      when p.kind in ('hub', 'subcategory', 'brand') and not c.own_text then 'no_own_text'
      when p.kind in ('hub', 'subcategory', 'brand') and c.n = 0
        and (p.items_last_seen_at is null or p.items_last_seen_at < now() - interval '30 days') then 'empty_30_days'
      when p.kind in ('hub', 'subcategory', 'brand') and c.n >= 6 then 'ok'
      when p.kind in ('hub', 'subcategory', 'brand') and t.index_override = 'indexable_by_text' then 'override_text'
      when p.kind in ('hub', 'subcategory', 'brand') then 'too_few_products'
      -- Jugador: fuente fechada y 3+ productos.
      when p.kind = 'player' and (p.source_url is null or p.source_checked_on is null) then 'no_dated_source'
      when p.kind = 'player' and c.n < 3 then 'too_few_products'
      when p.kind = 'player' then 'ok'
      -- Listas, landings y regalos: 5+ (3-4 publicada en noindex; < 3 no se publica).
      when p.kind in ('collection', 'gift') and c.n < c.publish_min then 'below_publish_minimum'
      when p.kind in ('collection', 'gift') and c.n < c.list_min then 'too_few_products'
      when p.kind in ('collection', 'gift') then 'ok'
      else 'unknown_kind'
    end as reason
) w
cross join lateral (
  select w.reason in ('ok', 'override_text') as indexable, w.reason
) r;

comment on view public.page_indexability is
  'Indexación por fila de 03 §7.3 (ronda 8). Misma regla que packages/core/src/indexing/indexability.ts.';
