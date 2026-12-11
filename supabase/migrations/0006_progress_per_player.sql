-- Progress belongs to whoever is playing (a random id kept in their browser),
-- not to the whole link: "Start over" then wipes only the presser's game, and
-- several people can play the same link side by side.

alter table public.omitb_progress add column if not exists player text not null default '';
alter table public.omitb_progress drop constraint if exists omitb_progress_pkey;
alter table public.omitb_progress add primary key (token, player, step);
alter table public.omitb_attempts add column if not exists player text not null default '';

drop function if exists public.omitb_pick_weekend(text, text);
drop function if exists public.omitb_restart(text);
drop function if exists public.omitb_solve(text, text, text);
drop function if exists public.omitb_state(text);

create or replace function public.omitb_state(p_token text, p_player text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'name', c.player_name,
    'solved', coalesce((select jsonb_agg(p.step order by a.position)
                        from public.omitb_progress p join public.omitb_answers a using (step)
                        where p.token = c.token and p.player = p_player), '[]'::jsonb),
    'photos', c.photos,
    'finale', case when exists (select 1 from public.omitb_progress p
                                where p.token = c.token and p.player = p_player and p.step = 'accuse')
                   then jsonb_build_object('letter', c.letter, 'voucher', c.voucher, 'promise', c.promise) end)
  from public.omitb_cases c
  where c.token = p_token and length(p_player) between 8 and 64
$$;

create or replace function public.omitb_solve(p_token text, p_player text, p_step text, p_answer text)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_pos int;
  v_answer text;
  v_ok boolean;
begin
  if public.omitb_state(p_token, p_player) is null then
    return null;
  end if;
  select position, answer into v_pos, v_answer from public.omitb_answers where step = p_step;
  if v_pos is null then
    return null;
  end if;
  if exists (select 1 from public.omitb_answers a
             where a.position < v_pos
               and not exists (select 1 from public.omitb_progress p
                               where p.token = p_token and p.player = p_player and p.step = a.step)) then
    return jsonb_build_object('ok', false, 'state', public.omitb_state(p_token, p_player));
  end if;

  v_ok := lower(btrim(coalesce(p_answer, ''))) = v_answer;
  insert into public.omitb_attempts (token, player, step, answer, correct)
    values (p_token, p_player, p_step, left(coalesce(p_answer, ''), 200), v_ok);
  if v_ok then
    insert into public.omitb_progress (token, player, step) values (p_token, p_player, p_step) on conflict do nothing;
  end if;
  return jsonb_build_object('ok', v_ok, 'state', public.omitb_state(p_token, p_player));
end
$$;

create or replace function public.omitb_restart(p_token text, p_player text)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
begin
  if public.omitb_state(p_token, p_player) is null then
    return null;
  end if;
  delete from public.omitb_progress where token = p_token and player = p_player;
  insert into public.omitb_attempts (token, player, step, answer, correct) values (p_token, p_player, 'restart', '', true);
  return public.omitb_state(p_token, p_player);
end
$$;

revoke all on function public.omitb_state(text, text), public.omitb_solve(text, text, text, text), public.omitb_restart(text, text) from public;
grant execute on function public.omitb_state(text, text), public.omitb_solve(text, text, text, text), public.omitb_restart(text, text) to anon, authenticated;

-- Progress from before this change had no player; nobody can reach it now.
delete from public.omitb_progress where player = '';
