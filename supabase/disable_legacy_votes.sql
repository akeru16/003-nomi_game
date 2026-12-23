-- Run after deploying the cast_vote client.
revoke execute on function public.increment_likes(integer),public.decrement_likes(integer),
  public.increment_dislikes(integer),public.decrement_dislikes(integer) from public,anon,authenticated;
notify pgrst,'reload schema';
