-- À lancer UNE FOIS, après ta première connexion dans l'app,
-- pour te donner le rôle « coach ». Remplace l'e-mail par le tien.
update public.profils set role = 'coach' where email = 'ton-email@exemple.com';
