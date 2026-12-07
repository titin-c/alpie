-- Clics de salida a tienda por /ir/{oferta}/ (09-architecture §6.4; ARCHITECTURE.md §4.9): la
-- métrica principal de los tres primeros meses. Sin datos personales ni cookies: qué oferta, desde
-- qué página de la web y cuándo. La web escribe con la clave pública (anon), después de responder
-- con la redirección (after()); nadie lee con esa clave.
create table public.outbound_clicks (
  id bigint generated always as identity primary key,
  -- Si la oferta se borra, el clic se conserva para los informes (sin oferta).
  offer_id uuid references public.offers (id) on delete set null,
  -- Solo la ruta de nuestra web (sin dominio ni parámetros); nula si el navegador no la envía.
  page_path text check (page_path ~ '^/' and char_length(page_path) <= 2048),
  created_at timestamptz not null default now()
);
-- 10-wpo §2.3: la tabla crece sin límite; BRIN por fecha (ocupa muy poco) e índice por oferta.
create index outbound_clicks_created_brin on public.outbound_clicks using brin (created_at);
create index outbound_clicks_offer_idx on public.outbound_clicks (offer_id);

alter table public.outbound_clicks enable row level security;

-- Solo insertar, solo para una oferta que la web puede enseñar (producto publicado) y con la hora
-- del momento. Sin política de lectura, cambio ni borrado: los informes, con la clave de servicio.
create policy public_insert on public.outbound_clicks for insert to anon, authenticated
  with check (
    offer_id is not null
    and exists (
      select 1 from public.offers o
      where o.id = offer_id and public.is_visible_product(o.product_id)
    )
    and created_at between now() - interval '1 minute' and now() + interval '1 minute'
  );
