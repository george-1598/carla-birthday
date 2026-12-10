-- "Only Mysteries in the Building": Carla's birthday case.
-- Lives in the advent calendar's Supabase project, so every object is prefixed
-- omitb_ and nothing here touches the calendar's tables.
--
-- No accounts: each player has a case token (the secret part of their link).
-- The tables get no API grants at all; the page only talks to the two
-- security-definer functions below, so the answers, the letter and the
-- voucher never reach the browser before they are earned.

create table if not exists public.omitb_cases (
  token text primary key,
  player_name text not null,
  letter text not null default '',
  voucher jsonb not null default '{}'::jsonb,   -- {title, amount, code, note}
  photos jsonb not null default '{}'::jsonb,    -- {puzzle, george, credits: [..]} storage paths
  created_at timestamptz not null default now()
);

create table if not exists public.omitb_answers (
  step text primary key,
  position int not null unique,
  answer text not null
);

create table if not exists public.omitb_progress (
  token text not null references public.omitb_cases (token) on delete cascade,
  step text not null references public.omitb_answers (step),
  solved_at timestamptz not null default now(),
  primary key (token, step)
);

-- Every attempt, right or wrong, so the organiser can follow along.
create table if not exists public.omitb_attempts (
  id bigint generated always as identity primary key,
  token text not null references public.omitb_cases (token) on delete cascade,
  step text not null,
  answer text not null,
  correct boolean not null,
  at timestamptz not null default now()
);

alter table public.omitb_cases enable row level security;
alter table public.omitb_answers enable row level security;
alter table public.omitb_progress enable row level security;
alter table public.omitb_attempts enable row level security;
revoke all on public.omitb_cases, public.omitb_answers, public.omitb_progress, public.omitb_attempts from anon, authenticated;

insert into public.omitb_answers (step, position, answer) values
  ('search', 1, 'page+bookmark+ribbon'),
  ('cipher', 2, '7'),
  ('photo',  3, 'solved'),
  ('accuse', 4, 'george')
on conflict (step) do update set position = excluded.position, answer = excluded.answer;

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
                   then jsonb_build_object('letter', c.letter, 'voucher', c.voucher) end)
  from public.omitb_cases c
  where c.token = p_token
$$;

create or replace function public.omitb_solve(p_token text, p_step text, p_answer text)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_pos int;
  v_answer text;
  v_ok boolean;
begin
  if not exists (select 1 from public.omitb_cases where token = p_token) then
    return null;
  end if;
  select position, answer into v_pos, v_answer from public.omitb_answers where step = p_step;
  if v_pos is null then
    return null;
  end if;
  -- Episodes open in order.
  if exists (select 1 from public.omitb_answers a
             where a.position < v_pos
               and not exists (select 1 from public.omitb_progress p where p.token = p_token and p.step = a.step)) then
    return jsonb_build_object('ok', false, 'state', public.omitb_state(p_token));
  end if;

  v_ok := lower(btrim(coalesce(p_answer, ''))) = v_answer;
  insert into public.omitb_attempts (token, step, answer, correct) values (p_token, p_step, left(coalesce(p_answer, ''), 200), v_ok);
  if v_ok then
    insert into public.omitb_progress (token, step) values (p_token, p_step) on conflict do nothing;
  end if;
  return jsonb_build_object('ok', v_ok, 'state', public.omitb_state(p_token));
end
$$;

revoke all on function public.omitb_state(text), public.omitb_solve(text, text, text) from public;
grant execute on function public.omitb_state(text), public.omitb_solve(text, text, text) to anon, authenticated;

-- Photos: a public bucket, but objects live under random names that only
-- omitb_state hands out, and there is no policy that lets anyone list them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('omitb', 'omitb', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic'])
on conflict (id) do nothing;
