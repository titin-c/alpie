-- DATOS DE EJEMPLO (paso 11). Todo va con is_example = true y nombres "Ejemplo"/"modelo A…":
-- no son productos, tiendas ni precios reales. Los precios son céntimos simbólicos (0,01-0,05 €)
-- para probar el orden y la regla de precio válido; la web nunca los enseña (pinta "00,00 €").
-- Solo para `supabase db reset` en local; nunca en producción.

-- Tipos
insert into public.product_types (id, key, size_kind, comparable) values
  ('00000000-0000-4000-a000-000000000001', 'footwear', 'must_know', false),
  ('00000000-0000-4000-a000-000000000002', 'footwear.boots', 'must_know', true);
update public.product_types set parent_id = '00000000-0000-4000-a000-000000000001'
  where key = 'footwear.boots';
insert into public.product_type_translations (type_id, locale, name_singular, name_plural) values
  ('00000000-0000-4000-a000-000000000001', 'es', 'calzado', 'calzado'),
  ('00000000-0000-4000-a000-000000000002', 'es', 'bota', 'botas');

-- Atributos filtrables de botas
insert into public.attribute_definitions (id, type_id, key, value_kind, filterable, in_row, filter_presentation, comparable, sort_order) values
  ('00000000-0000-4000-a100-000000000001', '00000000-0000-4000-a000-000000000002', 'audience', 'enum', true, false, 'checkbox', true, 1),
  ('00000000-0000-4000-a100-000000000002', '00000000-0000-4000-a000-000000000002', 'surface', 'enum', true, true, 'checkbox', true, 2),
  ('00000000-0000-4000-a100-000000000003', '00000000-0000-4000-a000-000000000002', 'closure', 'enum', true, true, 'checkbox', true, 3);
insert into public.attribute_options (id, attribute_id, value, abbreviation, sort_order) values
  ('00000000-0000-4000-a200-000000000001', '00000000-0000-4000-a100-000000000001', 'girl', null, 1),
  ('00000000-0000-4000-a200-000000000002', '00000000-0000-4000-a100-000000000001', 'boy', null, 2),
  ('00000000-0000-4000-a200-000000000003', '00000000-0000-4000-a100-000000000002', 'ag', 'AG', 1),
  ('00000000-0000-4000-a200-000000000004', '00000000-0000-4000-a100-000000000002', 'fg', 'FG', 2),
  ('00000000-0000-4000-a200-000000000005', '00000000-0000-4000-a100-000000000002', 'tf', 'TF', 3),
  ('00000000-0000-4000-a200-000000000006', '00000000-0000-4000-a100-000000000002', 'ic', 'IC', 4),
  ('00000000-0000-4000-a200-000000000007', '00000000-0000-4000-a100-000000000003', 'laces', null, 1),
  ('00000000-0000-4000-a200-000000000008', '00000000-0000-4000-a100-000000000003', 'velcro', null, 2),
  ('00000000-0000-4000-a200-000000000009', '00000000-0000-4000-a100-000000000003', 'laceless', null, 3);
insert into public.attribute_option_translations (option_id, locale, label) values
  ('00000000-0000-4000-a200-000000000001', 'es', 'Niña (incluye unisex)'),
  ('00000000-0000-4000-a200-000000000002', 'es', 'Niño (incluye unisex)'),
  ('00000000-0000-4000-a200-000000000003', 'es', 'Césped artificial (AG)'),
  ('00000000-0000-4000-a200-000000000004', 'es', 'Hierba natural (FG)'),
  ('00000000-0000-4000-a200-000000000005', 'es', 'Tierra (TF)'),
  ('00000000-0000-4000-a200-000000000006', 'es', 'Pista o pabellón (IC)'),
  ('00000000-0000-4000-a200-000000000007', 'es', 'Con cordones'),
  ('00000000-0000-4000-a200-000000000008', 'es', 'Velcro'),
  ('00000000-0000-4000-a200-000000000009', 'es', 'Sin cordones');

-- Categorías: hub de botas y subcategoría de niños
insert into public.categories (id, parent_id, type_id, kind) values
  ('00000000-0000-4000-a300-000000000001', null, '00000000-0000-4000-a000-000000000002', 'hub'),
  ('00000000-0000-4000-a300-000000000002', '00000000-0000-4000-a300-000000000001', '00000000-0000-4000-a000-000000000002', 'subcategory');

-- Productos de ejemplo (botas de niño A-E), publicados
insert into public.products (id, type_id, name, status, primary_category_id, size_kind, is_example) values
  ('00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-a000-000000000002', 'Ejemplo: bota multitacos de niño, modelo A', 'published', '00000000-0000-4000-a300-000000000002', 'by_age', true),
  ('00000000-0000-4000-b000-00000000000b', '00000000-0000-4000-a000-000000000002', 'Ejemplo: bota de tacos de niña y niño, modelo B', 'published', '00000000-0000-4000-a300-000000000002', 'by_age', true),
  ('00000000-0000-4000-b000-00000000000c', '00000000-0000-4000-a000-000000000002', 'Ejemplo: bota con velcro, modelo C', 'published', '00000000-0000-4000-a300-000000000002', 'by_age', true),
  ('00000000-0000-4000-b000-00000000000d', '00000000-0000-4000-a000-000000000002', 'Ejemplo: bota multitacos, modelo D', 'published', '00000000-0000-4000-a300-000000000002', 'by_age', true),
  ('00000000-0000-4000-b000-00000000000e', '00000000-0000-4000-a000-000000000002', 'Ejemplo: bota ligera de niña y niño, modelo E', 'published', '00000000-0000-4000-a300-000000000002', 'by_age', true),
  -- Borrador: no debe verlo la clave pública
  ('00000000-0000-4000-b000-0000000000ff', '00000000-0000-4000-a000-000000000002', 'Ejemplo: borrador, modelo Z', 'draft', '00000000-0000-4000-a300-000000000002', null, true);

insert into public.product_categories (category_id, product_id)
select c, p from unnest(array['00000000-0000-4000-a300-000000000001', '00000000-0000-4000-a300-000000000002']::uuid[]) c
cross join unnest(array[
  '00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-b000-00000000000b', '00000000-0000-4000-b000-00000000000c',
  '00000000-0000-4000-b000-00000000000d', '00000000-0000-4000-b000-00000000000e'
]::uuid[]) p;

insert into public.product_attribute_values (product_id, attribute_id, value, source) values
  ('00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-a100-000000000002', 'ag', 'ejemplo'),
  ('00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-a100-000000000003', 'laceless', 'ejemplo'),
  ('00000000-0000-4000-b000-00000000000b', '00000000-0000-4000-a100-000000000002', 'fg', 'ejemplo'),
  ('00000000-0000-4000-b000-00000000000b', '00000000-0000-4000-a100-000000000003', 'laces', 'ejemplo'),
  ('00000000-0000-4000-b000-00000000000c', '00000000-0000-4000-a100-000000000002', 'ag', 'ejemplo'),
  ('00000000-0000-4000-b000-00000000000c', '00000000-0000-4000-a100-000000000003', 'velcro', 'ejemplo'),
  ('00000000-0000-4000-b000-00000000000d', '00000000-0000-4000-a100-000000000002', 'tf', 'ejemplo'),
  ('00000000-0000-4000-b000-00000000000d', '00000000-0000-4000-a100-000000000003', 'laces', 'ejemplo'),
  ('00000000-0000-4000-b000-00000000000e', '00000000-0000-4000-a100-000000000002', 'ag', 'ejemplo'),
  ('00000000-0000-4000-b000-00000000000e', '00000000-0000-4000-a100-000000000003', 'laces', 'ejemplo');
insert into public.product_attribute_values (product_id, attribute_id, value, source)
select p, '00000000-0000-4000-a100-000000000001', a, 'ejemplo'
from unnest(array[
  '00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-b000-00000000000b', '00000000-0000-4000-b000-00000000000c',
  '00000000-0000-4000-b000-00000000000d', '00000000-0000-4000-b000-00000000000e'
]::uuid[]) p cross join unnest(array['girl', 'boy']) a;

-- Tiendas de ejemplo (dominios .example, reservados: RFC 2606)
insert into public.stores (id, name, network, kind, is_example) values
  ('00000000-0000-4000-c000-000000000001', 'Tienda de ejemplo A', 'ejemplo', 'affiliate', true),
  ('00000000-0000-4000-c000-000000000002', 'Tienda de ejemplo B', 'ejemplo', 'affiliate', true),
  ('00000000-0000-4000-c000-000000000003', 'Tienda de ejemplo C', 'ejemplo', 'affiliate', true),
  ('00000000-0000-4000-c000-000000000004', 'Amazon (ejemplo)', 'amazon', 'affiliate', true),
  ('00000000-0000-4000-c000-000000000005', 'Tienda de ejemplo D', 'ejemplo', 'affiliate', true);

-- Ofertas del modelo A: comprobada (A), puede haber cambiado (B), no cuenta (C), Amazon sin cifra, agotada (D)
insert into public.offers (product_id, store_id, store_ref, price_cents, affiliate_url, availability, checked_at, last_seen_at, is_example) values
  ('00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-c000-000000000001', 'ej-a', 3, 'https://tienda-a.example/ejemplo-a', 'in_stock', now() - interval '2 hours', now(), true),
  ('00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-c000-000000000002', 'ej-a', 2, 'https://tienda-b.example/ejemplo-a', 'in_stock', now() - interval '3 days', now(), true),
  ('00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-c000-000000000003', 'ej-a', 1, 'https://tienda-c.example/ejemplo-a', 'in_stock', now() - interval '10 days', now(), true),
  ('00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-c000-000000000004', 'ej-a', null, 'https://amazon.example/ejemplo-a', 'unknown', null, now(), true),
  ('00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-c000-000000000005', 'ej-a', 1, 'https://tienda-d.example/ejemplo-a', 'out_of_stock', now() - interval '1 hour', now(), true),
  ('00000000-0000-4000-b000-00000000000b', '00000000-0000-4000-c000-000000000001', 'ej-b', 4, 'https://tienda-a.example/ejemplo-b', 'in_stock', now() - interval '5 hours', now(), true),
  ('00000000-0000-4000-b000-00000000000c', '00000000-0000-4000-c000-000000000004', 'ej-c', null, 'https://amazon.example/ejemplo-c', 'unknown', null, now(), true),
  ('00000000-0000-4000-b000-00000000000d', '00000000-0000-4000-c000-000000000002', 'ej-d', 5, 'https://tienda-b.example/ejemplo-d', 'in_stock', now() - interval '30 hours', now(), true),
  ('00000000-0000-4000-b000-00000000000e', '00000000-0000-4000-c000-000000000003', 'ej-e', 2, 'https://tienda-c.example/ejemplo-e', 'in_stock', now() - interval '1 hour', now(), true);

select public.refresh_product_price_summary();

-- Páginas: portada, hub, subcategoría y la ficha del modelo A, con su revisión publicada
insert into public.pages (id, kind, entity_id, parent_page_id, is_example) values
  ('00000000-0000-4000-d000-000000000001', 'home', null, null, true),
  ('00000000-0000-4000-d000-000000000002', 'hub', '00000000-0000-4000-a300-000000000001', null, true),
  ('00000000-0000-4000-d000-000000000003', 'subcategory', '00000000-0000-4000-a300-000000000002', '00000000-0000-4000-d000-000000000002', true),
  ('00000000-0000-4000-d000-000000000004', 'product', '00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-d000-000000000003', true);
insert into public.page_translations (id, page_id, locale, path, date_published, date_modified) values
  ('00000000-0000-4000-d100-000000000001', '00000000-0000-4000-d000-000000000001', 'es', '', now(), now()),
  ('00000000-0000-4000-d100-000000000002', '00000000-0000-4000-d000-000000000002', 'es', 'botas-de-futbol', now(), now()),
  ('00000000-0000-4000-d100-000000000003', '00000000-0000-4000-d000-000000000003', 'es', 'botas-de-futbol/ninos', now(), now()),
  ('00000000-0000-4000-d100-000000000004', '00000000-0000-4000-d000-000000000004', 'es', 'producto/ejemplo-bota-multitacos-nino-modelo-a', now(), now());
insert into public.content_revisions (id, page_translation_id, number, seo, blocks, status, author_kind) values
  ('00000000-0000-4000-d200-000000000001', '00000000-0000-4000-d100-000000000001', 1,
   '{"title": "Ejemplo: título de portada", "h1": "Ejemplo: H1 de portada"}', '[]', 'published', 'agent'),
  ('00000000-0000-4000-d200-000000000002', '00000000-0000-4000-d100-000000000002', 1,
   '{"title": "Ejemplo: botas de fútbol", "h1": "Botas de fútbol"}', '[{"type": "product_list", "enabled": true}]', 'published', 'agent'),
  ('00000000-0000-4000-d200-000000000003', '00000000-0000-4000-d100-000000000003', 1,
   '{"title": "Ejemplo: botas de fútbol para niños", "h1": "Botas de fútbol para niños"}', '[{"type": "product_list", "enabled": true}]', 'published', 'agent'),
  ('00000000-0000-4000-d200-000000000004', '00000000-0000-4000-d100-000000000004', 1,
   '{"title": "Ejemplo: bota multitacos de niño, modelo A"}', '[]', 'published', 'agent');
update public.page_translations t set published_revision_id = r.id
from public.content_revisions r where r.page_translation_id = t.id and r.status = 'published';

insert into public.redirects (from_path, to_path, status_code, source) values
  ('botas-de-futbol/nino', 'botas-de-futbol/ninos', 301, 'manual');

insert into public.navigation_items (locale, menu, label, page_id, position) values
  ('es', 'main', 'Botas', '00000000-0000-4000-d000-000000000002', 1);
