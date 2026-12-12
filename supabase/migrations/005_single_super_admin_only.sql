-- Keep a single Super Admin: the verified bootstrap trigger is the only promotion path.
create or replace function public.admin_set_role(target uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_super_admin() then
    raise exception 'reserved for the super admin';
  end if;
  if new_role <> 'student' then
    raise exception 'the super admin role can only be assigned by the verified bootstrap process';
  end if;
  if target = auth.uid() then
    raise exception 'you cannot change your own role';
  end if;
  update public.profiles set role = 'student' where id = target;
end;
$$;

revoke all on function public.admin_set_role(uuid, text) from public, anon;
grant execute on function public.admin_set_role(uuid, text) to authenticated;
