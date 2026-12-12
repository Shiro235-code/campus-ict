-- Promote only the designated owner after Supabase Auth confirms the email.
-- No client metadata or browser-side email comparison can grant this role.
create or replace function public.assign_initial_super_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email_confirmed_at is not null
     and lower(coalesce(new.email, '')) = 'albankouyabe@gmail.com'
  then
    update public.profiles
       set role = 'super_admin'
     where id = new.id;
  end if;
  return new;
end;
$$;

revoke all on function public.assign_initial_super_admin() from public, anon, authenticated;

drop trigger if exists on_auth_user_verified_super_admin on auth.users;
create trigger on_auth_user_verified_super_admin
after update of email_confirmed_at on auth.users
for each row
when (new.email_confirmed_at is not null)
execute function public.assign_initial_super_admin();
