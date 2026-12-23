-- Retire the old login-linked public API. Preserve the published games.
revoke all on table public.profiles, public.favorites, public.user_actions from public, anon, authenticated;
revoke insert,update,delete,truncate,references,trigger on public.games from public,anon,authenticated;
drop trigger if exists on_auth_user_created on auth.users;
revoke execute on function public.handle_new_user() from public,anon,authenticated;
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
update public.games set posted_by=null where posted_by is not null;
delete from public.profiles;
