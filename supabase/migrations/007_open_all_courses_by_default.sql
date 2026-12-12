-- Campus ICT4D: ouvrir tous les chapitres aux comptes actifs par défaut.
-- Le super admin peut ensuite fermer individuellement les chapitres depuis Administration > Chapitres ouverts.
insert into public.chapter_open (chapter_id)
select id from public.chapter
on conflict (chapter_id) do nothing;
