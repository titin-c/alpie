-- Ronda 12 (18-12-2026): editor de páginas por bloques del panel (09b §5.1, §6 y §8.2). La base es la
-- red de seguridad de lo que el panel ya comprueba antes de publicar:
-- 1) textos en nombre de la marca nunca publicados sin una persona (CLAUDE.md, reglas de publicación);
-- 2) una URL = una palabra clave principal (CLAUDE.md, SEO; usuario 08-12-2026);
-- 3) nada de HTML libre en las revisiones (bloques estructurados, solo texto).
-- Pruebas: supabase/tests/15_page_editor.sql y apps/panel/src/lib/data/supabase-panel-source.db-check.ts.

-- Frase principal comparable: sin mayúsculas, tildes ni espacios de más (como normalizeKeyword de
-- packages/core/src/content/keyword.ts).
create function private.normalize_keyword(p text) returns text
language sql immutable parallel safe set search_path = '' as $$
  select nullif(btrim(regexp_replace(lower(private.unaccent_text(coalesce(p, ''))), '\s+', ' ', 'g')), '');
$$;
revoke execute on function private.normalize_keyword(text) from public, anon, authenticated;

create index content_revisions_published_keyword_idx
  on public.content_revisions (private.normalize_keyword(seo->>'keyword'))
  where status = 'published';

-- 3) Sin etiquetas HTML (el mismo patrón que hasHtml de packages/core/src/content/sanitize.ts).
alter table public.content_revisions
  add constraint content_revisions_no_html check (
    seo::text !~* '<\s*/?\s*[a-z!?]' and blocks::text !~* '<\s*/?\s*[a-z!?]'
  );

-- Registro: enviar a revisión y publicar desde el editor son acciones propias.
alter table public.change_log drop constraint change_log_action_check;
alter table public.change_log add constraint change_log_action_check check (action in (
  'approve', 'request_changes', 'discard', 'edit', 'undo', 'settings', 'role', 'auto_publish',
  'load_sheet', 'submit_review', 'publish'
));

-- 1) y 2) al cambiar la revisión publicada de una página.
create function private.check_published_revision() returns trigger
language plpgsql set search_path = '' as $$
declare
  v_rev record;
  v_page record;
  v_keyword text;
  v_owner text;
begin
  if new.published_revision_id is null
    or (tg_op = 'UPDATE' and new.published_revision_id is not distinct from old.published_revision_id) then
    return new;
  end if;
  select r.page_translation_id, r.author_kind, r.approved_by_person, r.seo into v_rev
  from public.content_revisions r where r.id = new.published_revision_id;
  if v_rev.page_translation_id is distinct from new.id then
    raise exception 'La revisión publicada debe ser de esta página e idioma' using errcode = 'check_violation';
  end if;
  select p.kind, p.is_example into v_page from public.pages p where p.id = new.page_id;
  -- Las fichas básicas las publica el importador con datos del feed (CLAUDE.md); los datos de
  -- ejemplo van marcados como tales. Todo lo demás es texto en nombre de la marca.
  if v_page.kind <> 'product' and not v_page.is_example
    and v_rev.author_kind <> 'person' and not v_rev.approved_by_person then
    raise exception 'Texto en nombre de la marca sin aprobación de una persona' using errcode = 'check_violation';
  end if;
  v_keyword := private.normalize_keyword(v_rev.seo->>'keyword');
  if v_keyword is not null then
    -- Dos publicaciones a la vez con la misma principal: la segunda espera a la primera y la ve.
    perform pg_advisory_xact_lock(hashtext('keyword:' || new.locale || ':' || v_keyword));
    select t.path into v_owner
    from public.page_translations t
    join public.content_revisions r on r.id = t.published_revision_id
    join public.pages p on p.id = t.page_id
    where t.locale = new.locale and t.id <> new.id and p.retired_at is null
      and private.normalize_keyword(r.seo->>'keyword') = v_keyword
    limit 1;
    if v_owner is not null then
      raise exception 'La frase principal ya es la de /%/', v_owner using errcode = 'check_violation';
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function private.check_published_revision() from public, anon, authenticated;

create trigger page_translations_check_published before insert or update of published_revision_id
  on public.page_translations for each row execute function private.check_published_revision();
