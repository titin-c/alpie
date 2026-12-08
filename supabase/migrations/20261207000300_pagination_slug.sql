-- Paginación rastreable de los listados (usuario, 07-12-2026, pregunta 1 de la ronda 2, A; 03 §7.2):
-- `/{categoria}/pagina/2/`, también en subcategorías (`/botas-de-futbol/ninos/pagina/2/`), secciones
-- (`/nike/pagina/2/`) y, cuando se programe, el índice `/guias/pagina/2/`. Para que nunca choque con
-- una página real, el segmento queda reservado en cualquier nivel de cualquier ruta: ámbito '*' de
-- reserved_slugs (además de 'root' y el slug de un hub). Su forma por idioma vive también en
-- apps/web/src/i18n/routing.ts (paginationSegment); al abrir un idioma se añade aquí.

insert into public.reserved_slugs (locale, scope, slug) values ('es', '*', 'pagina');

-- Igual que en 20261206000300_pages.sql, más la comprobación del ámbito '*' (al final).
create or replace function public.check_page_path() returns trigger
language plpgsql set search_path = '' as $$
declare
  v_kind text;
  v_section text;
  v_prefix text;
  v_depth integer := case when new.path = '' then 0 else array_length(string_to_array(new.path, '/'), 1) end;
  v_reserved text;
begin
  select kind, section into v_kind, v_section from public.pages where id = new.page_id;
  v_prefix := public.section_path_prefix(v_section, new.locale);
  if v_kind = 'home' and new.path <> '' then
    raise exception 'La portada va en la raíz (path vacío)';
  elsif v_kind <> 'home' and new.path = '' then
    raise exception 'Solo la portada puede tener el path vacío';
  elsif v_section = 'catalog' and (v_depth > 2 or split_part(new.path, '/', 1) in ('guias', 'producto')) then
    raise exception 'Path de catálogo no válido: %', new.path;
  elsif v_section in ('content', 'product') and v_prefix is null then
    raise exception 'Falta el prefijo de % para el idioma %', v_section, new.locale;
  elsif v_section in ('content', 'product') and (v_depth <> 2 or split_part(new.path, '/', 1) <> v_prefix) then
    raise exception 'Path de % debe ser %/{slug}: %', v_section, v_prefix, new.path;
  elsif v_section = 'catalog' and v_depth = 1 and exists (
    select 1 from public.reserved_slugs r
    where r.locale = new.locale and r.scope = 'root' and r.slug = new.path
      and v_kind not in ('brand', 'deals', 'bestsellers')
  ) then
    raise exception 'Slug reservado en la raíz: %', new.path;
  end if;

  -- Reservado en cualquier nivel (paginación): ningún segmento de ninguna ruta puede usarlo.
  select r.slug into v_reserved from public.reserved_slugs r
  where r.locale = new.locale and r.scope = '*' and r.slug = any (string_to_array(new.path, '/'))
  limit 1;
  if v_reserved is not null then
    raise exception 'Slug reservado en cualquier nivel (paginación): % en %', v_reserved, new.path;
  end if;
  return new;
end;
$$;
