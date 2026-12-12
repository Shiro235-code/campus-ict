-- Auth profile lifecycle and verified owner bootstrap.
-- The profile row must exist before the client can load a real account.
create or replace function public.sync_auth_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_verified boolean;
  profile_name text;
  profile_section text;
  profile_lang text;
begin
  owner_verified :=
    new.email_confirmed_at is not null
    and lower(coalesce(new.email, '')) = 'albankouyabe@gmail.com';

  if tg_op = 'INSERT' then
    profile_name := left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120);
    profile_section := case new.raw_user_meta_data ->> 'section'
      when 'francophone' then 'francophone'
      when 'anglophone' then 'anglophone'
      else null
    end;
    profile_lang := case when new.raw_user_meta_data ->> 'lang' = 'en' then 'en' else 'fr' end;

    insert into public.profiles (id, full_name, email, lang, section, role, suspended)
    values (
      new.id, profile_name, new.email, profile_lang, profile_section,
      case when owner_verified then 'super_admin' else 'student' end,
      false
    )
    on conflict (id) do update
      set email = excluded.email,
          full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
          lang = excluded.lang,
          section = coalesce(excluded.section, public.profiles.section),
          role = case when owner_verified then 'super_admin' else public.profiles.role end;
  else
    update public.profiles
       set email = new.email,
           role = case when owner_verified then 'super_admin' else role end
     where id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_verified on auth.users;
drop trigger if exists campus_auth_user_profile_sync on auth.users;

create trigger campus_auth_user_profile_sync
after insert or update of email, email_confirmed_at, raw_user_meta_data
on auth.users
for each row execute function public.sync_auth_user_profile();

-- Prevent a signed-in user from changing security-sensitive profile fields.
-- SECURITY DEFINER admin RPCs and the Auth trigger can still perform trusted updates.
create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null and auth.uid() = old.id then
    if new.id is distinct from old.id
       or new.role is distinct from old.role
       or new.suspended is distinct from old.suspended
       or new.email is distinct from old.email then
      raise exception 'Les champs de sécurité du profil ne sont pas modifiables par le propriétaire du compte.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_privileges on public.profiles;
create trigger protect_profile_privileges
before update on public.profiles
for each row execute function public.protect_profile_privileges();

revoke all on function public.sync_auth_user_profile() from public, anon, authenticated;
revoke all on function public.protect_profile_privileges() from public, anon, authenticated;
