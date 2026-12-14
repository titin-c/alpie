-- 17-qa-final M1: el bloqueo de Amazon (13-security A-2) también vigila la tienda. Sin el alta
-- (amazon.associates_enrolled = false), cambiar `network` a 'amazon' o quitar `is_example` a una
-- tienda de Amazon no puede dejar ofertas reales de Amazon en productos publicados.
create function private.reject_store_change_with_amazon() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.network <> 'amazon' or new.is_example or private.amazon_enrolled() then return new; end if;
  if exists (select 1 from public.offers o join public.products p on p.id = o.product_id
               where o.store_id = new.id and not o.is_example
                 and p.status in ('published', 'basic')) then
    raise exception 'La tienda dejaría ofertas reales de Amazon publicadas sin el alta en Amazon Afiliados (ajuste amazon.associates_enrolled)'
      using errcode = 'check_violation',
            hint = 'El día del alta: amazon.associates_enrolled = true y amazonAssociatesEnrolled: true en packages/brand/src/brand.ts.';
  end if;
  return new;
end;
$$;
create trigger stores_amazon_disclosure before update of network, is_example
  on public.stores for each row execute function private.reject_store_change_with_amazon();
