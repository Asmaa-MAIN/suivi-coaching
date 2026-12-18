-- =====================================================================
--  PHOTOS des recettes et des exercices
--  À coller UNE FOIS dans Supabase > SQL Editor > New query, puis « Run ».
-- =====================================================================

-- Une colonne pour l'adresse de la photo
alter table public.recettes  add column if not exists image_url text;
alter table public.exercices add column if not exists image_url text;

-- Un espace de stockage « images », visible par tout le monde (photos de recettes et d'exercices)
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do update set public = true;

-- Seule la coach peut ajouter, remplacer ou supprimer des photos
drop policy if exists "images : la coach ajoute" on storage.objects;
create policy "images : la coach ajoute" on storage.objects for insert to authenticated
  with check (bucket_id = 'images' and public.est_coach());

drop policy if exists "images : la coach modifie" on storage.objects;
create policy "images : la coach modifie" on storage.objects for update to authenticated
  using (bucket_id = 'images' and public.est_coach());

drop policy if exists "images : la coach supprime" on storage.objects;
create policy "images : la coach supprime" on storage.objects for delete to authenticated
  using (bucket_id = 'images' and public.est_coach());

drop policy if exists "images : lecture" on storage.objects;
create policy "images : lecture" on storage.objects for select
  using (bucket_id = 'images');
