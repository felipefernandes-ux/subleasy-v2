-- Subleasy 2.0: prazo do anúncio passa de 30 para 60 dias.
-- A publicação usa LISTING_DAYS (src/lib/listing-options.ts); a renovação do dono usa esta função.
-- Mude os dois juntos. Não altera o prazo de nenhum anúncio que já existe.
create or replace function public.renew_listing(p_listing_id uuid)
returns timestamp with time zone
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_expires timestamp with time zone;
begin
  perform set_config('subleasy.renewing', 'on', true);

  update public.listings
  set expires_at = greatest(coalesce(expires_at, now()), now()) + interval '60 days'
  where id = p_listing_id
    and owner_id = (select auth.uid())
    and status in ('active', 'paused')
    and published_at is not null
  returning expires_at into v_expires;

  perform set_config('subleasy.renewing', 'off', true);
  return v_expires;
end;
$$;
