-- Apply once in Supabase SQL Editor. No public access to pending submissions.
begin;
create table public.game_submissions (
  id bigint generated always as identity primary key,
  title text not null check (length(trim(title)) between 1 and 80),
  description text not null check (length(trim(description)) between 1 and 480),
  rules text[] not null check (cardinality(rules) between 2 and 800 and length(array_to_string(rules, '')) <= 1600),
  tags text[] not null check (cardinality(tags) between 1 and 12 and tags <@ array['大人数','少人数','理不尽','簡単','難しい','道具なし','マイナー','定番','リズム','オリジナル','心理戦']),
  created_at timestamptz not null default now()
);
alter table public.game_submissions enable row level security;
revoke all on public.game_submissions from public, anon, authenticated;
create schema nomi_internal;
revoke all on schema nomi_internal from public, anon, authenticated;
grant usage on schema nomi_internal to anon, authenticated;

-- Only this fixed insert needs owner rights. Submissions may be anonymous.
create function nomi_internal.enqueue_game(p_title text, p_description text, p_rules text[], p_tags text[])
returns void language sql security definer set search_path = '' as $$
  insert into public.game_submissions(title, description, rules, tags)
  values (p_title, p_description, p_rules, p_tags);
$$;
revoke all on function nomi_internal.enqueue_game(text,text,text[],text[]) from public;
grant execute on function nomi_internal.enqueue_game(text,text,text[],text[]) to anon, authenticated;

create function public.submit_game(p_title text, p_description text, p_rules text[], p_tags text[])
returns void language sql security invoker set search_path = '' as $$
  select nomi_internal.enqueue_game(p_title,p_description,p_rules,p_tags);
$$;
revoke all on function public.submit_game(text,text,text[],text[]) from public;
grant execute on function public.submit_game(text,text,text[],text[]) to anon, authenticated;
-- Newly created queue is empty. Check access as the same role used by the site.
set local role anon;
select public.submit_game('nomi-smoke-test', '受付テスト', array['準備','終了'], array['簡単']);
reset role;

do $$
begin
  if (select count(*) from public.game_submissions where title = 'nomi-smoke-test') <> 1 then
    raise exception 'Anonymous submission failed';
  end if;
  if exists (
    select 1 from (values ('anon'), ('authenticated')) as roles(role_name)
    where has_table_privilege(role_name, 'public.game_submissions', 'SELECT,INSERT,UPDATE,DELETE')
       or not has_function_privilege(role_name, 'public.submit_game(text,text,text[],text[])', 'EXECUTE')
  ) then
    raise exception 'Unexpected submission permissions';
  end if;
  delete from public.game_submissions where title = 'nomi-smoke-test';
end $$;
notify pgrst, 'reload schema';
commit;
select 'Submission checks passed' as result;

-- 大学名・人数を含む承認手順は campus.sql 末尾を参照。
