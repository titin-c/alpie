-- Ronda 8, seguridad (docs/pipeline/13-security.md; usuario, 13-12-2026: opciones recomendadas).

-- M-1 (F-08): las funciones security definer que usan vistas y políticas salen del esquema expuesto
-- por la API de Supabase (`public` → /rest/v1/rpc/…). `anon` las sigue ejecutando dentro de vistas y
-- políticas (guardan la función por su identificador, no por su nombre), pero ya no por /rpc/.
-- Regla: toda función security definer nueva va en `private` o con `revoke` (prueba en 03_rls.sql).
create schema if not exists private;
grant usage on schema private to anon, authenticated, service_role;
alter function public.price_thresholds() set schema private;
alter function public.offer_previous_low(uuid) set schema private;
alter function public.deal_min_discount_pct() set schema private;
alter function public.is_visible_product(uuid) set schema private;

-- M-3: la clave pública no lee quién del equipo escribe, revisa o redirige (CLAUDE.md: no revelar
-- cuántas personas somos ni quién hace qué). Permisos por columna; el panel lee con su propio acceso.
revoke select on public.content_revisions from anon, authenticated;
grant select (id, page_translation_id, number, seo, blocks, status, author_kind, publish_at, created_at)
  on public.content_revisions to anon, authenticated;
revoke select on public.redirects from anon, authenticated;
grant select (from_path, to_path, status_code, source, created_at)
  on public.redirects to anon, authenticated;
revoke select on public.page_translations from anon, authenticated;
grant select (id, page_id, locale, path, canonical, date_published, date_modified,
  published_revision_id, index_override)
  on public.page_translations to anon, authenticated;

-- B-2: la clave pública no ve páginas, colecciones ni consultas que aún no se han publicado.
drop policy public_read on public.pages;
create policy public_read on public.pages for select to anon, authenticated
  using (
    retired_at is null
    and exists (
      select 1 from public.page_translations t
      where t.page_id = pages.id and t.published_revision_id is not null
    )
  );
drop policy public_read on public.collections;
create policy public_read on public.collections for select to anon, authenticated
  using (exists (
    select 1 from public.pages p where p.kind = 'collection' and p.entity_id = collections.id
  ));
drop policy public_read on public.product_queries;
create policy public_read on public.product_queries for select to anon, authenticated
  using (
    exists (select 1 from public.categories c where c.query_id = product_queries.id)
    or exists (select 1 from public.collections c where c.query_id = product_queries.id)
  );

-- A-2 (usuario, pregunta 2 A): mientras no estemos dados de alta en Amazon Afiliados, la base no deja
-- publicar ofertas reales de Amazon (la web, además, las oculta). El día del alta se cambian a la vez
-- este ajuste y `amazonAssociatesEnrolled` de packages/brand/src/brand.ts.
insert into public.settings (key, value) values ('amazon.associates_enrolled', 'false')
on conflict (key) do nothing;

create function private.amazon_enrolled() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select (value #>> '{}')::boolean from public.settings
                   where key = 'amazon.associates_enrolled'), false);
$$;

create function private.reject_undisclosed_amazon_offer() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.is_example or private.amazon_enrolled() then return new; end if;
  if exists (select 1 from public.stores s where s.id = new.store_id
               and s.network = 'amazon' and not s.is_example)
     and exists (select 1 from public.products p where p.id = new.product_id
                   and p.status in ('published', 'basic')) then
    raise exception 'Oferta de Amazon sin el alta en Amazon Afiliados (ajuste amazon.associates_enrolled)'
      using errcode = 'check_violation',
            hint = 'El día del alta: amazon.associates_enrolled = true y amazonAssociatesEnrolled: true en packages/brand/src/brand.ts.';
  end if;
  return new;
end;
$$;
create trigger offers_amazon_disclosure before insert or update of store_id, product_id, is_example
  on public.offers for each row execute function private.reject_undisclosed_amazon_offer();

create function private.reject_publishing_with_amazon() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status not in ('published', 'basic') or private.amazon_enrolled() then return new; end if;
  if exists (select 1 from public.offers o join public.stores s on s.id = o.store_id
               where o.product_id = new.id and s.network = 'amazon'
                 and not o.is_example and not s.is_example) then
    raise exception 'Producto con ofertas de Amazon sin el alta en Amazon Afiliados (ajuste amazon.associates_enrolled)'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger products_amazon_disclosure before insert or update of status
  on public.products for each row execute function private.reject_publishing_with_amazon();

-- M-2: el clic de salida ya no se inserta directamente en la tabla con la clave pública. Lo guarda
-- una función limitada: solo ofertas que la web enseña, ruta con la forma de las de la web (si no,
-- se guarda sin ruta) y sin repetir la misma oferta en 10 s (bucles de recargas o de curl). No impide
-- el abuso con la clave pública, pero lo acota; el resto, en /ir/ (Sec-Fetch-*) y en el cortafuegos.
drop policy public_insert on public.outbound_clicks;
revoke insert on public.outbound_clicks from anon, authenticated;
create index outbound_clicks_offer_created_idx on public.outbound_clicks (offer_id, created_at desc);

create function public.record_outbound_click(p_offer_id uuid, p_page_path text default null)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  path text := case
    when p_page_path ~ '^/([a-z0-9]+(-[a-z0-9]+)*/)*$' and char_length(p_page_path) <= 2048 then p_page_path
  end;
begin
  if p_offer_id is null or not exists (
    select 1 from public.offers o
    where o.id = p_offer_id and private.is_visible_product(o.product_id)
  ) then
    return false;
  end if;
  if exists (
    select 1 from public.outbound_clicks c
    where c.offer_id = p_offer_id and c.created_at > now() - interval '10 seconds'
  ) then
    return false;
  end if;
  insert into public.outbound_clicks (offer_id, page_path) values (p_offer_id, path);
  return true;
end;
$$;
revoke execute on function public.record_outbound_click(uuid, text) from public;
grant execute on function public.record_outbound_click(uuid, text) to anon, authenticated, service_role;
