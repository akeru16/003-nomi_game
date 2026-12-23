-- Applied after campus.sql. No browser access to internal tables.
create table nomi_internal.rate_secret(secret uuid not null default gen_random_uuid());
insert into nomi_internal.rate_secret default values;
create table nomi_internal.rate_windows (
  bucket text, source bytea, expires timestamptz, hits integer not null,
  primary key(bucket,source,expires)
);
create index rate_expiry on nomi_internal.rate_windows(expires);
create table nomi_internal.ballots (
  game_id integer references public.games(id) on delete cascade,
  token uuid, choice smallint not null check(choice in (-1,1)),
  primary key(game_id,token)
);
alter table nomi_internal.rate_secret enable row level security;
alter table nomi_internal.rate_windows enable row level security;
alter table nomi_internal.ballots enable row level security;
revoke all on nomi_internal.rate_secret,nomi_internal.rate_windows,nomi_internal.ballots from public,anon,authenticated;

create function nomi_internal.take_slot(kind text,span_seconds integer,cap integer)
returns void language plpgsql set search_path='' as $$
declare
  headers jsonb:=nullif(current_setting('request.headers',true),'')::jsonb;
  addr text:=headers->>'cf-connecting-ip';
  until_time timestamptz:=to_timestamp((floor(extract(epoch from now())/span_seconds)+1)*span_seconds);
  fingerprint bytea;
begin
  -- No client-supplied X-Forwarded-For. Missing edge address shares a fallback limit.
  select sha256(convert_to(secret::text || kind || extract(epoch from until_time)::text || coalesce(addr,'shared'),'UTF8'))
    into fingerprint from nomi_internal.rate_secret;
  delete from nomi_internal.rate_windows where expires<=now();
  insert into nomi_internal.rate_windows as w values(kind,fingerprint,until_time,1)
    on conflict(bucket,source,expires) do update set hits=w.hits+1
    where w.hits<cap;
  if not found then raise sqlstate 'PT429' using message='Too many requests'; end if;
end $$;
revoke execute on function nomi_internal.take_slot(text,integer,integer) from public,anon,authenticated;

create function nomi_internal.check_submission()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform nomi_internal.take_slot('submit',3600,5);
  if cardinality(new.rules)>30 or array_ndims(new.rules)<>1 or array_ndims(new.tags)<>1
    or exists(select from unnest(new.rules || new.tags) x where x is null or x !~ '[^[:space:]　]')
    or new.title !~ '[^[:space:]　]' or new.description !~ '[^[:space:]　]'
    or new.university ~ '[[:cntrl:]]' then
    raise sqlstate 'PT400' using message='Invalid submission';
  end if;
  perform pg_advisory_xact_lock(hashtext(new.title), 14);
  if exists(select from public.game_submissions where title=new.title and rules=new.rules) then
    raise sqlstate 'PT409' using message='Already submitted';
  end if;
  return new;
end $$;
revoke execute on function nomi_internal.check_submission() from public,anon,authenticated;
create trigger submission_guard before insert on public.game_submissions
for each row execute function nomi_internal.check_submission();

create or replace function nomi_internal.report_play(p_game integer,p_token uuid)
returns date language plpgsql security definer set search_path='' as $$
declare d date:=(now() at time zone 'Asia/Tokyo')::date;
begin
  insert into nomi_internal.plays values(p_game,d,p_token) on conflict do nothing;
  if found then
    perform nomi_internal.take_slot('play:'||p_game,3600,10);
    perform nomi_internal.take_slot('play',3600,60);
  end if;
  return d;
end $$;

create function nomi_internal.vote(p_game integer,p_token uuid,p_choice integer)
returns table(upvotes integer,downvotes integer)
language plpgsql security definer set search_path='' as $$
declare prior integer;
begin
  if p_choice is null or p_choice not in (-1,0,1) or p_token is null then
    raise sqlstate 'PT400' using message='Invalid vote';
  end if;
  perform nomi_internal.take_slot('vote:'||p_game,3600,20);
  perform nomi_internal.take_slot('vote',3600,90);
  perform 1 from public.games where id=p_game for update;
  if not found then raise sqlstate 'PT404' using message='Missing game'; end if;
  delete from nomi_internal.ballots where game_id=p_game and token=p_token returning choice into prior;
  if p_choice<>0 then
    insert into nomi_internal.ballots values(p_game,p_token,p_choice);
  end if;
  return query update public.games g set
    likes=greatest(0,g.likes+(p_choice=1)::int-coalesce((prior=1)::int,0)),
    dislikes=greatest(0,g.dislikes+(p_choice=-1)::int-coalesce((prior=-1)::int,0))
    where g.id=p_game returning g.likes::integer,g.dislikes::integer;
end $$;
create function public.cast_vote(p_game integer,p_token uuid,p_choice integer)
returns table(upvotes integer,downvotes integer) language sql security invoker set search_path='' as $$
  select * from nomi_internal.vote(p_game,p_token,p_choice);
$$;
create function nomi_internal.view_game(gid integer) returns void language plpgsql security definer set search_path='' as $$
begin
  perform nomi_internal.take_slot('view:'||gid,60,12);
  perform nomi_internal.take_slot('view',60,60);
  update public.games set views=views+1 where id=gid;
  if not found then raise sqlstate 'PT404' using message='Missing game'; end if;
end $$;
create or replace function public.increment_views(game_id integer) returns void language sql security invoker set search_path='' as $$
  select nomi_internal.view_game(game_id);
$$;
revoke all on function public.cast_vote(integer,uuid,integer),nomi_internal.vote(integer,uuid,integer),nomi_internal.view_game(integer),public.increment_views(integer) from public;
grant execute on function public.cast_vote(integer,uuid,integer),nomi_internal.vote(integer,uuid,integer),nomi_internal.view_game(integer),public.increment_views(integer) to anon,authenticated;
notify pgrst,'reload schema';

-- Test the actual anonymous role. Roll back only the test rows and counters.
do $$
declare label text:=gen_random_uuid()::text;
begin
  begin
    set local role anon;
    perform public.submit_game(label,'test',array['a','b'],array['簡単']);
    perform public.submit_campus_game(label,'test',array['c','d'],array['簡単'],null,2,5);
    reset role;
    if (select count(*) from public.game_submissions where title=label)<>2 then
      raise exception 'submission test failed';
    end if;
    raise sqlstate 'Z0001';
  exception when sqlstate 'Z0001' then null;
  end;
end $$;
