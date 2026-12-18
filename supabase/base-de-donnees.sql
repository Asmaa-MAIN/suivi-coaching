-- =====================================================================
--  BASE DE DONNÉES de l'app « Suivi calories et sport »
--  À coller UNE FOIS dans Supabase > SQL Editor > New query, puis « Run ».
--  On peut le relancer sans risque : rien n'est effacé.
-- =====================================================================

-- ---------- 1. PROFILS (une ligne par personne inscrite) ----------
create table if not exists public.profils (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text,
  role          text not null default 'cliente' check (role in ('cliente', 'coach')),
  prenom        text,
  age           numeric,
  taille        numeric,
  poids         numeric,
  poids_vise    numeric,
  activite      text not null default 'light' check (activite in ('sed', 'light', 'mod', 'high')),
  rythme        text not null default 'mid'   check (rythme in ('soft', 'mid', 'firm')),
  seances       int  not null default 3       check (seances between 2 and 6),
  lieu          text not null default 'mixed' check (lieu in ('gym', 'home', 'mixed')),
  priorite      text not null default 'glute' check (priorite in ('glute', 'upper', 'abs', 'bal')),
  ajust_coach   int  not null default 0,            -- en kcal, réglé par la coach
  choix_repas   jsonb not null default '{}'::jsonb, -- recette choisie pour chaque repas
  remplacements jsonb not null default '{}'::jsonb, -- exercices remplacés
  consentement  timestamptz,                        -- date d'acceptation (RGPD)
  cree_le       timestamptz not null default now()
);

-- ---------- 2. JOURNAL (une ligne par cliente et par jour) ----------
create table if not exists public.journal (
  cliente  uuid not null references public.profils (id) on delete cascade,
  jour     date not null,
  mange    jsonb not null default '{}'::jsonb,  -- repas cochés « mangé »
  extra    int   not null default 0,            -- kcal d'extras
  primary key (cliente, jour)
);

-- ---------- 3. POIDS (pour la courbe) ----------
create table if not exists public.pesees (
  cliente  uuid not null references public.profils (id) on delete cascade,
  jour     date not null,
  poids    numeric not null,
  primary key (cliente, jour)
);

-- ---------- 4. RECETTES et EXERCICES (gérés par la coach) ----------
create table if not exists public.recettes (
  id           text primary key default ('r' || floor(extract(epoch from now()) * 1000)::text),
  nom          text not null,
  temps        int  not null default 10,
  repas        text[] not null,               -- breakfast / lunch / snack / dinner
  p            numeric not null,              -- protéines (g) pour 1 portion de base
  c            numeric not null,              -- glucides (g)
  f            numeric not null,              -- lipides (g)
  ingredients  jsonb not null default '[]'::jsonb,
  etapes       jsonb not null default '[]'::jsonb,
  actif        boolean not null default true
);

create table if not exists public.exercices (
  id      text primary key default ('e' || floor(extract(epoch from now()) * 1000)::text),
  muscle  text not null,
  nom     text not null,
  lieu    text not null check (lieu in ('S', 'M', 'B')),  -- salle, maison, les deux
  series  text not null,
  ordre   int  not null default 1000,
  actif   boolean not null default true
);

-- ---------- 5. QUI EST COACH ? ----------
create or replace function public.est_coach() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profils where id = auth.uid() and role = 'coach');
$$;

-- Crée automatiquement le profil quand quelqu'un s'inscrit
create or replace function public.creer_profil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profils (id, email) values (new.id, new.email) on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists a_l_inscription on auth.users;
create trigger a_l_inscription after insert on auth.users
  for each row execute function public.creer_profil();

-- Une cliente ne peut pas se donner le rôle coach ni changer l'ajustement de la coach
create or replace function public.proteger_profil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() est vide quand c'est toi qui lances du SQL dans Supabase : là, tout est permis
  if auth.uid() is not null and not public.est_coach() then
    new.role := old.role;
    new.ajust_coach := old.ajust_coach;
  end if;
  return new;
end; $$;

drop trigger if exists protection on public.profils;
create trigger protection before update on public.profils
  for each row execute function public.proteger_profil();

-- RGPD : une personne peut supprimer son compte et toutes ses données
create or replace function public.supprimer_mon_compte() returns void
language sql security definer set search_path = public as $$
  delete from auth.users where id = auth.uid();
$$;

-- ---------- 6. SÉCURITÉ : chacune ne voit que ses données, la coach voit tout ----------
alter table public.profils   enable row level security;
alter table public.journal   enable row level security;
alter table public.pesees    enable row level security;
alter table public.recettes  enable row level security;
alter table public.exercices enable row level security;

drop policy if exists "profil : moi ou coach" on public.profils;
create policy "profil : moi ou coach" on public.profils for all to authenticated
  using (id = auth.uid() or public.est_coach())
  with check (id = auth.uid() or public.est_coach());

drop policy if exists "journal : moi ou coach" on public.journal;
create policy "journal : moi ou coach" on public.journal for all to authenticated
  using (cliente = auth.uid() or public.est_coach())
  with check (cliente = auth.uid() or public.est_coach());

drop policy if exists "pesees : moi ou coach" on public.pesees;
create policy "pesees : moi ou coach" on public.pesees for all to authenticated
  using (cliente = auth.uid() or public.est_coach())
  with check (cliente = auth.uid() or public.est_coach());

drop policy if exists "recettes : lecture" on public.recettes;
create policy "recettes : lecture" on public.recettes for select to authenticated using (true);
drop policy if exists "recettes : coach" on public.recettes;
create policy "recettes : coach" on public.recettes for all to authenticated
  using (public.est_coach()) with check (public.est_coach());

drop policy if exists "exercices : lecture" on public.exercices;
create policy "exercices : lecture" on public.exercices for select to authenticated using (true);
drop policy if exists "exercices : coach" on public.exercices;
create policy "exercices : coach" on public.exercices for all to authenticated
  using (public.est_coach()) with check (public.est_coach());

-- Accès pour les personnes connectées (les règles ci-dessus filtrent ce qu'elles voient)
grant select, insert, update, delete on public.profils, public.journal, public.pesees, public.recettes, public.exercices to authenticated;
grant execute on function public.supprimer_mon_compte() to authenticated;

-- ---------- 7. CONTENU DE DÉPART ----------
-- Recettes d'exemple (reprises du prototype)
insert into public.recettes (id, nom, temps, repas, p, c, f, ingredients, etapes) values
  ('r1', 'Porridge pomme-cannelle', 10, array['breakfast'], 14, 52, 8, '[["Flocons d''avoine",50,"g"],["Lait d''amande",200,"ml"],["Pomme",1,"pc"],["Yaourt grec 0 %",60,"g"],["Cannelle",1,"c.c."]]'::jsonb, '["Chauffe les flocons avec le lait 3 minutes en remuant.","Ajoute la pomme coupée en dés et la cannelle.","Termine avec le yaourt grec par-dessus."]'::jsonb),
  ('r2', 'Tartines œuf-avocat', 8, array['breakfast'], 18, 30, 20, '[["Pain complet (tranches)",2,"pc"],["Œufs",2,"pc"],["Avocat",0.5,"pc"],["Jus de citron",1,"c.c."]]'::jsonb, '["Fais cuire les œufs au plat ou pochés.","Écrase l''avocat avec le citron et tartine-le sur le pain grillé.","Dépose les œufs dessus, poivre et sel."]'::jsonb),
  ('r3', 'Bowl skyr & fruits rouges', 5, array['breakfast'], 24, 36, 7, '[["Skyr nature",150,"g"],["Fruits rouges",100,"g"],["Granola léger",25,"g"],["Miel",1,"c.c."]]'::jsonb, '["Verse le skyr dans un bol.","Ajoute les fruits rouges et le granola.","Finis avec un filet de miel."]'::jsonb),
  ('r4', 'Poulet-quinoa croquant', 20, array['lunch'], 40, 45, 12, '[["Blanc de poulet",120,"g"],["Quinoa cuit",150,"g"],["Concombre",0.5,"pc"],["Tomates cerises",80,"g"],["Huile d''olive",1,"c.c."]]'::jsonb, '["Fais dorer le poulet en dés 6 à 8 minutes dans la poêle.","Mélange le quinoa avec le concombre et les tomates coupés.","Ajoute le poulet, l''huile d''olive, sel et poivre."]'::jsonb),
  ('r5', 'Wrap thon-crudités', 10, array['lunch'], 30, 38, 10, '[["Tortilla complète",1,"pc"],["Thon au naturel",100,"g"],["Fromage frais léger",30,"g"],["Salade",40,"g"],["Tomate",1,"pc"]]'::jsonb, '["Étale le fromage frais sur la tortilla.","Ajoute le thon émietté, la salade et la tomate en tranches.","Roule bien serré et coupe en deux."]'::jsonb),
  ('r6', 'Omelette aux légumes & pain', 12, array['lunch', 'dinner'], 26, 30, 18, '[["Œufs",3,"pc"],["Poivron",0.5,"pc"],["Épinards frais",60,"g"],["Pain complet (tranche)",1,"pc"],["Fromage râpé léger",20,"g"]]'::jsonb, '["Fais revenir le poivron et les épinards 3 minutes.","Verse les œufs battus, ajoute le fromage et laisse prendre.","Plie l’omelette et sers avec le pain."]'::jsonb),
  ('r7', 'Pâtes crevettes-courgette', 15, array['dinner'], 32, 58, 9, '[["Pâtes complètes (crues)",70,"g"],["Crevettes décortiquées",120,"g"],["Courgette",1,"pc"],["Ail (gousse)",1,"pc"],["Huile d''olive",1,"c.c."]]'::jsonb, '["Cuis les pâtes selon le paquet.","Fais sauter la courgette en rondelles avec l''ail, puis les crevettes 3 minutes.","Mélange avec les pâtes égouttées."]'::jsonb),
  ('r8', 'Bowl saumon-riz', 20, array['dinner'], 34, 48, 18, '[["Pavé de saumon",110,"g"],["Riz basmati cuit",150,"g"],["Edamame",50,"g"],["Concombre",0.5,"pc"],["Sauce soja",1,"c.s."]]'::jsonb, '["Cuis le saumon 8 minutes à la poêle ou au four.","Dresse le riz, les edamame et le concombre en tranches.","Pose le saumon émietté et arrose de sauce soja."]'::jsonb),
  ('r9', 'Chili sin carne express', 20, array['dinner'], 24, 55, 8, '[["Haricots rouges",150,"g"],["Maïs",40,"g"],["Tomates concassées",200,"g"],["Poivron",0.5,"pc"],["Cumin",1,"c.c."]]'::jsonb, '["Fais revenir le poivron en dés 3 minutes.","Ajoute tomates, haricots, maïs et cumin.","Laisse mijoter 12 minutes à feu moyen."]'::jsonb),
  ('r10', 'Yaourt grec & noix', 2, array['snack'], 15, 10, 9, '[["Yaourt grec 0 %",150,"g"],["Noix",15,"g"],["Miel",1,"c.c."]]'::jsonb, '["Verse le yaourt dans un bol.","Ajoute les noix concassées et le miel."]'::jsonb),
  ('r11', 'Pomme & beurre de cacahuète', 2, array['snack'], 5, 25, 8, '[["Pomme",1,"pc"],["Beurre de cacahuète",15,"g"]]'::jsonb, '["Coupe la pomme en quartiers.","Sers avec le beurre de cacahuète pour tremper."]'::jsonb),
  ('r12', 'Smoothie fraise-banane protéiné', 5, array['snack'], 22, 38, 3, '[["Banane",1,"pc"],["Fraises",100,"g"],["Lait d''amande",200,"ml"],["Protéine en poudre",25,"g"]]'::jsonb, '["Mets tous les ingrédients dans un blender.","Mixe 1 minute jusqu’à une texture lisse."]'::jsonb)
on conflict (id) do nothing;

-- Exercices d'exemple (repris du prototype). lieu : S = salle, M = maison, B = les deux
insert into public.exercices (id, muscle, nom, lieu, series, ordre) values
  ('e1', 'Fessiers', 'Hip thrust à la barre', 'S', '4 × 10', 1),
  ('e2', 'Fessiers', 'Fentes bulgares', 'B', '3 × 10 par jambe', 2),
  ('e3', 'Fessiers', 'Soulevé de terre roumain', 'S', '3 × 10', 3),
  ('e4', 'Fessiers', 'Pont fessier', 'M', '4 × 15', 4),
  ('e5', 'Fessiers', 'Kickback à la poulie', 'S', '3 × 12 par jambe', 5),
  ('e6', 'Fessiers', 'Donkey kicks avec élastique', 'M', '3 × 15 par jambe', 6),
  ('e7', 'Fessiers', 'Squat sumo', 'B', '3 × 12', 7),
  ('e8', 'Jambes', 'Presse à cuisses', 'S', '4 × 10', 8),
  ('e9', 'Jambes', 'Squat goblet', 'B', '4 × 12', 9),
  ('e10', 'Jambes', 'Leg extension', 'S', '3 × 12', 10),
  ('e11', 'Jambes', 'Fentes marchées', 'B', '3 × 12 par jambe', 11),
  ('e12', 'Jambes', 'Squat sauté', 'M', '3 × 15', 12),
  ('e13', 'Jambes', 'Chaise murale', 'M', '3 × 40 s', 13),
  ('e14', 'Jambes', 'Leg curl allongé', 'S', '3 × 12', 14),
  ('e15', 'Dos', 'Tirage vertical', 'S', '4 × 10', 15),
  ('e16', 'Dos', 'Rowing haltère', 'B', '3 × 12 par bras', 16),
  ('e17', 'Dos', 'Rowing assis à la poulie', 'S', '3 × 12', 17),
  ('e18', 'Dos', 'Rowing avec élastique', 'M', '3 × 15', 18),
  ('e19', 'Dos', 'Superman au sol', 'M', '3 × 12', 19),
  ('e20', 'Dos', 'Pull-over haltère', 'B', '3 × 12', 20),
  ('e21', 'Pectoraux', 'Développé couché haltères', 'S', '3 × 10', 21),
  ('e22', 'Pectoraux', 'Pompes sur les genoux', 'M', '3 × 10', 22),
  ('e23', 'Pectoraux', 'Pec deck', 'S', '3 × 12', 23),
  ('e24', 'Pectoraux', 'Développé incliné haltères', 'S', '3 × 10', 24),
  ('e25', 'Pectoraux', 'Pompes inclinées sur canapé', 'M', '3 × 12', 25),
  ('e26', 'Pectoraux', 'Écarté au sol avec haltères', 'B', '3 × 12', 26),
  ('e27', 'Pectoraux', 'Développé au sol haltères', 'B', '3 × 12', 27),
  ('e28', 'Épaules', 'Développé épaules haltères', 'B', '3 × 10', 28),
  ('e29', 'Épaules', 'Élévations latérales', 'B', '3 × 15', 29),
  ('e30', 'Épaules', 'Élévations latérales avec bouteilles', 'M', '3 × 15', 30),
  ('e31', 'Épaules', 'Pike push-ups', 'M', '3 × 8', 31),
  ('e32', 'Épaules', 'Développé épaules à la machine', 'S', '3 × 12', 32),
  ('e33', 'Épaules', 'Face pull à la poulie', 'S', '3 × 15', 33),
  ('e34', 'Bras', 'Curl biceps haltères', 'B', '3 × 12', 34),
  ('e35', 'Bras', 'Extension triceps à la poulie', 'S', '3 × 12', 35),
  ('e36', 'Bras', 'Dips sur chaise', 'M', '3 × 12', 36),
  ('e37', 'Bras', 'Curl marteau', 'B', '3 × 12', 37),
  ('e38', 'Bras', 'Kickback triceps', 'M', '3 × 15', 38),
  ('e39', 'Bras', 'Curl biceps avec élastique', 'M', '3 × 15', 39),
  ('e40', 'Bras', 'Curl poulie basse', 'S', '3 × 12', 40),
  ('e41', 'Abdos', 'Gainage planche', 'B', '3 × 30 s', 41),
  ('e42', 'Abdos', 'Crunch inversé', 'M', '3 × 15', 42),
  ('e43', 'Abdos', 'Relevé de jambes suspendu', 'S', '3 × 10', 43),
  ('e44', 'Abdos', 'Mountain climbers', 'M', '3 × 30 s', 44),
  ('e45', 'Abdos', 'Russian twist', 'B', '3 × 20', 45),
  ('e46', 'Abdos', 'Crunch à la poulie', 'S', '3 × 15', 46),
  ('e47', 'Cardio', 'Marche inclinée sur tapis', 'S', '20 min', 47),
  ('e48', 'Cardio', 'Vélo', 'S', '20 min', 48),
  ('e49', 'Cardio', 'Rameur', 'S', '15 min', 49),
  ('e50', 'Cardio', 'Marche rapide dehors', 'M', '30 min', 50),
  ('e51', 'Cardio', 'Corde à sauter', 'M', '10 min', 51),
  ('e52', 'Cardio', 'HIIT à la maison', 'M', '15 min', 52)
on conflict (id) do nothing;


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
