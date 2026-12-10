-- Second reward: a promised OMITB marathon on the home projector. Carla can
-- pencil in a weekend on the ticket once the case is closed.
alter table public.omitb_cases add column if not exists promise jsonb not null default '{}'::jsonb;  -- {title, note}
alter table public.omitb_cases add column if not exists promise_pick text;

create or replace function public.omitb_state(p_token text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'name', c.player_name,
    'solved', coalesce((select jsonb_agg(p.step order by a.position)
                        from public.omitb_progress p join public.omitb_answers a using (step)
                        where p.token = c.token), '[]'::jsonb),
    'photos', c.photos,
    'finale', case when exists (select 1 from public.omitb_progress p where p.token = c.token and p.step = 'accuse')
                   then jsonb_build_object('letter', c.letter, 'voucher', c.voucher,
                                           'promise', c.promise, 'promisePick', c.promise_pick) end)
  from public.omitb_cases c
  where c.token = p_token
$$;

create or replace function public.omitb_pick_weekend(p_token text, p_pick text)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.omitb_progress p where p.token = p_token and p.step = 'accuse') then
    return null;
  end if;
  update public.omitb_cases set promise_pick = left(btrim(p_pick), 100) where token = p_token;
  return public.omitb_state(p_token);
end
$$;

revoke all on function public.omitb_pick_weekend(text, text) from public;
grant execute on function public.omitb_pick_weekend(text, text) to anon, authenticated;

update public.omitb_cases set promise = '{"title":"Season marathon night","note":"A whole season, back to back, on the projector at home. Blankets, snacks and theories included. You pick the weekend."}'::jsonb
where promise = '{}'::jsonb;
