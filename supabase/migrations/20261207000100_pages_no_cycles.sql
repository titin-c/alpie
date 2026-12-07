-- F-05 (12-testing): la cadena de páginas padre no puede cerrarse en círculo (A → B → A), porque las
-- migas se calculan subiendo por ella. El check de pages ya impide que una página sea su propio padre.
create function public.pages_reject_parent_cycle() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.parent_page_id is not null and exists (
    with recursive chain (id, depth) as (
      select new.parent_page_id, 1
      union all
      select p.parent_page_id, c.depth + 1
      from public.pages p join chain c on p.id = c.id
      where p.parent_page_id is not null and c.depth < 100
    )
    select 1 from chain where id = new.id
  ) then
    raise exception 'La página % no puede tener como padre a una de sus páginas hijas (ciclo)', new.id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger pages_no_parent_cycle before insert or update of parent_page_id on public.pages
  for each row execute function public.pages_reject_parent_cycle();
