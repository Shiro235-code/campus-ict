-- Keep account owners from changing their own role or suspension status.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, lang, section, specialty) on public.profiles to authenticated;

-- Privileged RPCs are available to signed-in users only; each function checks is_super_admin().
revoke all on function public.admin_set_role(uuid, text) from public, anon;
grant execute on function public.admin_set_role(uuid, text) to authenticated;
revoke all on function public.admin_set_suspended(uuid, boolean) from public, anon;
grant execute on function public.admin_set_suspended(uuid, boolean) to authenticated;
revoke all on function public.admin_progress_counts() from public, anon;
grant execute on function public.admin_progress_counts() to authenticated;
