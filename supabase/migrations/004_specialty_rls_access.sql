create or replace function public.can_read_chapter(chap text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when auth.uid() is null then false
    when is_super_admin() then true
    when exists (select 1 from profiles where id = auth.uid() and suspended) then false
    when exists (
      select 1
      from profiles p
      join ue u on u.specialty = p.specialty
      join chapter c on c.ue_slug = u.slug
      where p.id = auth.uid()
        and c.id = chap
        and u.kind = 'specialty'
    ) then true
    else exists (select 1 from chapter_open where chapter_id = chap)
      or exists (
        select 1
        from access_grant g
        join chapter c on c.id = chap
        where g.user_id = auth.uid()
          and (g.scope = 'all' or (g.scope = 'ue' and g.ref = c.ue_slug) or (g.scope = 'chapter' and g.ref = chap))
      )
  end;
$$;

create or replace function public.can_read_ue(slug text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when auth.uid() is null then false
    when is_super_admin() then true
    when exists (select 1 from profiles where id = auth.uid() and suspended) then false
    when exists (
      select 1
      from profiles p
      join ue u on u.specialty = p.specialty
      where p.id = auth.uid()
        and u.slug = slug
        and u.kind = 'specialty'
    ) then true
    else exists (
      select 1 from chapter c
      where c.ue_slug = slug
        and exists (select 1 from chapter_open o where o.chapter_id = c.id)
    )
    or exists (
      select 1 from access_grant g
      where g.user_id = auth.uid()
        and (g.scope = 'all' or (g.scope = 'ue' and g.ref = slug))
    )
    or exists (
      select 1 from access_grant g
      join chapter c on c.id = g.ref
      where g.user_id = auth.uid()
        and g.scope = 'chapter'
        and c.ue_slug = slug
    )
  end;
$$;

revoke all on function public.can_read_chapter(text) from public, anon;
grant execute on function public.can_read_chapter(text) to authenticated;
revoke all on function public.can_read_ue(text) from public, anon;
grant execute on function public.can_read_ue(text) to authenticated;
