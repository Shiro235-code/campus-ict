-- Campus ICT4D : schéma, droits d'accès (RLS) et stockage des documents.
-- À exécuter une fois dans Supabase > SQL Editor, puis supabase/seed.sql.

create extension if not exists pgcrypto;

/* ---------- Programme (copie en base des UE et chapitres, pour les clés étrangères) ---------- */
create table if not exists ue (
  slug text primary key,
  code text not null,
  kind text not null check (kind in ('common','specialty','project')),
  specialty text check (specialty in ('security','networks','swmobile')),
  weight numeric not null,
  position int not null
);
create table if not exists chapter (
  id text primary key,
  ue_slug text not null references ue(slug) on delete cascade,
  position int not null
);

/* ---------- Comptes ---------- */
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  lang text not null default 'fr' check (lang in ('fr','en')),
  section text check (section in ('francophone','anglophone')),
  specialty text check (specialty in ('security','networks','swmobile')),
  role text not null default 'student' check (role in ('student','super_admin')),
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, email, lang, section)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data->>'full_name', ''), 120),
    new.email,
    case when new.raw_user_meta_data->>'lang' = 'en' then 'en' else 'fr' end,
    case new.raw_user_meta_data->>'section'
      when 'francophone' then 'francophone' when 'anglophone' then 'anglophone' else null end
  );
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

/* ---------- Droits ---------- */
create table if not exists access_grant (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  scope text not null check (scope in ('all','ue','chapter')),
  ref text,
  granted_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  check ((scope = 'all' and ref is null) or (scope <> 'all' and ref is not null))
);
create unique index if not exists access_grant_unique on access_grant (user_id, scope, coalesce(ref, ''));

create table if not exists chapter_open (
  chapter_id text primary key references chapter(id) on delete cascade
);

/* ---------- Progression ---------- */
create table if not exists progress (
  user_id uuid not null references profiles(id) on delete cascade,
  chapter_id text not null references chapter(id) on delete cascade,
  validated_at timestamptz not null default now(),
  primary key (user_id, chapter_id)
);

/* ---------- Documents et cours ---------- */
create table if not exists document (
  id uuid primary key default gen_random_uuid(),
  ue_slug text not null references ue(slug) on delete cascade,
  chapter_id text references chapter(id) on delete set null,
  kind text not null check (kind in ('course','td','tp','corrige','exam')),
  lang text not null default 'fr' check (lang in ('fr','en','any')),
  title text not null,
  visibility text not null default 'visible' check (visibility in ('visible','source')),
  storage_path text not null,
  mime text,
  size_bytes bigint,
  version int not null default 1,
  uploaded_by uuid references profiles(id),
  created_at timestamptz not null default now()
);
create table if not exists document_version (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references document(id) on delete cascade,
  version int not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);
create table if not exists lesson (
  chapter_id text primary key references chapter(id) on delete cascade,
  blocks jsonb not null,
  status text not null default 'draft' check (status in ('draft','published')),
  updated_at timestamptz not null default now()
);
create table if not exists admin_log (
  id bigserial primary key,
  actor uuid references profiles(id),
  action text not null,
  target text,
  created_at timestamptz not null default now()
);

/* ---------- Fonctions de droits (security definer : elles lisent sans être bloquées par la RLS) ---------- */
create or replace function is_super_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'super_admin' and not suspended);
$$;

create or replace function can_read_chapter(chap text) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when auth.uid() is null then false
    when is_super_admin() then true
    when exists (select 1 from profiles where id = auth.uid() and suspended) then false
    else exists (select 1 from chapter_open where chapter_id = chap)
      or exists (
        select 1 from access_grant g join chapter c on c.id = chap
        where g.user_id = auth.uid()
          and (g.scope = 'all' or (g.scope = 'ue' and g.ref = c.ue_slug) or (g.scope = 'chapter' and g.ref = chap))
      )
  end;
$$;

create or replace function can_read_ue(slug text) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when auth.uid() is null then false
    when is_super_admin() then true
    when exists (select 1 from profiles where id = auth.uid() and suspended) then false
    else exists (select 1 from chapter c where c.ue_slug = slug and exists (select 1 from chapter_open o where o.chapter_id = c.id))
      or exists (select 1 from access_grant g where g.user_id = auth.uid() and (g.scope = 'all' or (g.scope = 'ue' and g.ref = slug)))
      or exists (select 1 from access_grant g join chapter c on c.id = g.ref where g.user_id = auth.uid() and g.scope = 'chapter' and c.ue_slug = slug)
  end;
$$;

-- Actions réservées au super admin, passées par des fonctions pour ne jamais exposer l'écriture directe du rôle.
create or replace function admin_set_role(target uuid, new_role text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_super_admin() then raise exception 'réservé au super admin'; end if;
  if new_role not in ('student','super_admin') then raise exception 'rôle inconnu'; end if;
  if target = auth.uid() then raise exception 'tu ne peux pas changer ton propre rôle'; end if;
  update profiles set role = new_role where id = target;
end $$;

create or replace function admin_set_suspended(target uuid, value boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_super_admin() then raise exception 'réservé au super admin'; end if;
  if target = auth.uid() then raise exception 'tu ne peux pas suspendre ton propre compte'; end if;
  update profiles set suspended = value where id = target;
end $$;

create or replace function admin_progress_counts() returns table (user_id uuid, n bigint)
language sql stable security definer set search_path = public as $$
  select p.user_id, count(*) from progress p where is_super_admin() group by p.user_id;
$$;

/* ---------- RLS ---------- */
alter table ue enable row level security;
alter table chapter enable row level security;
alter table profiles enable row level security;
alter table access_grant enable row level security;
alter table chapter_open enable row level security;
alter table progress enable row level security;
alter table document enable row level security;
alter table document_version enable row level security;
alter table lesson enable row level security;
alter table admin_log enable row level security;

create policy "programme lisible" on ue for select using (true);
create policy "programme lisible" on chapter for select using (true);

create policy "profil : soi ou super admin" on profiles for select using (id = auth.uid() or is_super_admin());
create policy "profil : modifier le sien" on profiles for update using (id = auth.uid()) with check (id = auth.uid());
-- Un étudiant ne peut modifier que ces colonnes : jamais role ni suspended.
revoke update on profiles from authenticated, anon;
grant update (full_name, lang, section, specialty) on profiles to authenticated;

create policy "droits : les siens ou super admin" on access_grant for select using (user_id = auth.uid() or is_super_admin());
create policy "droits : écriture super admin" on access_grant for insert with check (is_super_admin());
create policy "droits : suppression super admin" on access_grant for delete using (is_super_admin());

create policy "ouverts : lisibles" on chapter_open for select using (auth.uid() is not null);
create policy "ouverts : écriture super admin" on chapter_open for all using (is_super_admin()) with check (is_super_admin());

-- ATTENTION : en attendant la validation serveur des quiz, un étudiant peut inscrire sa propre progression
-- (uniquement sur les chapitres qu'il a le droit de lire). À remplacer par une fonction qui corrige le quiz.
create policy "progression : lire la sienne ou super admin" on progress for select using (user_id = auth.uid() or is_super_admin());
create policy "progression : ajouter la sienne" on progress for insert with check (user_id = auth.uid() and can_read_chapter(chapter_id));
create policy "progression : retirer la sienne" on progress for delete using (user_id = auth.uid());
create policy "progression : super admin" on progress for all using (is_super_admin()) with check (is_super_admin());

create policy "documents : lecture selon droits" on document for select using (
  is_super_admin() or (visibility = 'visible' and (
    (chapter_id is not null and can_read_chapter(chapter_id)) or (chapter_id is null and can_read_ue(ue_slug))))
);
create policy "documents : écriture super admin" on document for all using (is_super_admin()) with check (is_super_admin());
create policy "versions : super admin" on document_version for all using (is_super_admin()) with check (is_super_admin());

create policy "cours : lecture selon droits" on lesson for select using (is_super_admin() or (status = 'published' and can_read_chapter(chapter_id)));
create policy "cours : écriture super admin" on lesson for all using (is_super_admin()) with check (is_super_admin());

create policy "journal : super admin" on admin_log for select using (is_super_admin());
create policy "journal : écriture super admin" on admin_log for insert with check (is_super_admin());

/* ---------- Stockage privé des documents ---------- */
insert into storage.buckets (id, name, public, file_size_limit)
values ('documents', 'documents', false, 52428800)
on conflict (id) do nothing;

create policy "fichiers : lecture selon droits" on storage.objects for select using (
  bucket_id = 'documents' and (
    is_super_admin() or exists (
      select 1 from document d where d.storage_path = storage.objects.name and d.visibility = 'visible'
        and ((d.chapter_id is not null and can_read_chapter(d.chapter_id)) or (d.chapter_id is null and can_read_ue(d.ue_slug)))))
);
create policy "fichiers : dépôt super admin" on storage.objects for insert with check (bucket_id = 'documents' and is_super_admin());
create policy "fichiers : modification super admin" on storage.objects for update using (bucket_id = 'documents' and is_super_admin());
create policy "fichiers : suppression super admin" on storage.objects for delete using (bucket_id = 'documents' and is_super_admin());
