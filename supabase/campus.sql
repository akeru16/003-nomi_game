-- Apply after submissions.sql. Keep the original RPC working for older clients.
alter table public.games
  add column university text check (length(university) between 2 and 64),
  add column min_players integer check(min_players between 2 and 99),
  add column max_players integer check(max_players between min_players and 99);
alter table public.game_submissions
  add column university text check (length(university) between 2 and 64),
  add column min_players integer check(min_players between 2 and 99),
  add column max_players integer check(max_players between min_players and 99);

-- University attribution is assigned only by moderators, including for legacy accounts.
create policy campus_insert on public.games as restrictive for insert to anon,authenticated with check (university is null);
create policy campus_update on public.games as restrictive for update to anon,authenticated using (university is null) with check (university is null);

create function nomi_internal.submit_campus_game(p_title text,p_description text,p_rules text[],p_tags text[],p_university text,p_min integer,p_max integer)
returns void language sql security definer set search_path='' as $$
  insert into public.game_submissions(title,description,rules,tags,university,min_players,max_players)
  values(p_title,p_description,p_rules,p_tags,nullif(regexp_replace(p_university,'[[:space:]　]+','','g'),''),p_min,p_max);
$$;
create function public.submit_campus_game(p_title text,p_description text,p_rules text[],p_tags text[],p_university text,p_min integer,p_max integer)
returns void language sql security invoker set search_path='' as $$
  select nomi_internal.submit_campus_game(p_title,p_description,p_rules,p_tags,p_university,p_min,p_max);
$$;

create table nomi_internal.plays (
  game_id integer references public.games(id) on delete cascade,
  played_on date,
  token uuid,
  primary key(game_id,played_on,token)
);
alter table nomi_internal.plays enable row level security;
revoke all on nomi_internal.plays from public,anon,authenticated;

create function nomi_internal.report_play(p_game integer,p_token uuid)
returns date language plpgsql security definer set search_path='' as $$
declare d date := (now() at time zone 'Asia/Tokyo')::date;
begin
  insert into nomi_internal.plays values(p_game,d,p_token) on conflict do nothing;
  return d;
end $$;
create function public.report_play(p_game integer,p_token uuid)
returns date language sql security invoker set search_path='' as $$
  select nomi_internal.report_play(p_game,p_token);
$$;

create function nomi_internal.play_counts()
returns table(game_id integer,today bigint,week bigint,total bigint)
language sql stable security definer set search_path='' as $$
  select p.game_id, count(*) filter(where played_on=d),
    count(*) filter(where played_on between d-6 and d), count(*)
  from nomi_internal.plays p cross join (select (now() at time zone 'Asia/Tokyo')::date d) dates
  group by p.game_id;
$$;
create function public.play_counts()
returns table(game_id integer,today bigint,week bigint,total bigint)
language sql stable security invoker set search_path='' as $$
  select * from nomi_internal.play_counts();
$$;
do $$
declare fn regprocedure;
begin
  foreach fn in array array[
    'public.submit_campus_game(text,text,text[],text[],text,integer,integer)'::regprocedure,
    'nomi_internal.submit_campus_game(text,text,text[],text[],text,integer,integer)'::regprocedure,
    'public.report_play(integer,uuid)'::regprocedure,'nomi_internal.report_play(integer,uuid)'::regprocedure,
    'public.play_counts()'::regprocedure,'nomi_internal.play_counts()'::regprocedure
  ] loop
    execute format('revoke all on function %s from public',fn);
    execute format('grant execute on function %s to anon,authenticated',fn);
  end loop;
end $$;
notify pgrst,'reload schema';

-- 承認前に大学名の表記と人数を確認。対象IDを置換してこの部分だけ実行。
-- with approved as (delete from public.game_submissions where id = 123 returning *)
-- insert into public.games(title,description,rules,tags,university,min_players,max_players)
-- select title,description,rules,tags,university,min_players,max_players from approved;
