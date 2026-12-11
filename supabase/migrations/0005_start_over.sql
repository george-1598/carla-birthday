-- "Start over" on the episodes page: wipes the case's progress (the attempt
-- log keeps a 'restart' line so the organiser can see it happened).
create or replace function public.omitb_restart(p_token text)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.omitb_cases where token = p_token) then
    return null;
  end if;
  delete from public.omitb_progress where token = p_token;
  insert into public.omitb_attempts (token, step, answer, correct) values (p_token, 'restart', '', true);
  return public.omitb_state(p_token);
end
$$;

revoke all on function public.omitb_restart(text) from public;
grant execute on function public.omitb_restart(text) to anon, authenticated;
