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
create function public.submit_game(p_title text, p_description text, p_rules text[], p_tags text[])
returns void language sql security definer set search_path = '' as $$
  insert into public.game_submissions(title, description, rules, tags)
  values (p_title, p_description, p_rules, p_tags);
$$;
revoke all on function public.submit_game(text,text,text[],text[]) from public;
grant execute on function public.submit_game(text,text,text[],text[]) to anon, authenticated;
commit;

-- 運営用。内容を確認し、承認する投稿のIDで 123 を置換して以下だけ実行。
-- with approved as (delete from public.game_submissions where id = 123 returning *)
-- insert into public.games(title, description, rules, tags)
-- select title, description, rules, tags from approved;
