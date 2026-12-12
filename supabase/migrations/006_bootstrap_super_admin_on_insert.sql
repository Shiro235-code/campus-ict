-- Also handle projects where email confirmation is disabled and Auth confirms at INSERT time.
drop trigger if exists on_auth_user_verified_super_admin_insert on auth.users;
create trigger on_auth_user_verified_super_admin_insert
after insert on auth.users
for each row
when (new.email_confirmed_at is not null)
execute function public.assign_initial_super_admin();
