-- Imitación mínima de lo que Supabase trae de serie, para validar las migraciones en un Postgres
-- normal cuando no se puede usar `supabase start` (sin Docker). No se usa con Supabase.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end;
$$;
create schema if not exists extensions;
create schema if not exists auth;
create or replace function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
grant usage on schema public, extensions to anon, authenticated, service_role;
-- Como Supabase: permisos de tabla amplios para los roles de la API; RLS decide las filas.
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
