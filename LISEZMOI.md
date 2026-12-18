# Application « Suivi calories et sport »

Application mobile (PWA) pour tes clientes : profil, plan calorique, menu du jour, recettes et sport.
Le design reprend fidèlement `Design-prototype.html`.

## Où en est-on

| Étape | Contenu | État |
|---|---|---|
| 1 | Profil et calculs (Mifflin-St Jeor, plancher 1 200 kcal, ajustement coach, macros) | ✅ fait |
| 2 | Journal du jour (anneau, macros, 4 repas, « mangé », « Remplacer », extras, détail recette) | ✅ fait |
| 3 | Comptes (e-mail) cliente / coach + base de données Supabase | ✅ fait |
| 4 | Onglets Recettes et Sport | ✅ fait |
| 5 | Espace coach | ✅ fait |
| 6 | Courbe de poids, RGPD, mise en ligne | à faire |

Deux modes :
- **Mode démo** (tant que `src/config.js` est vide) : les données restent dans le téléphone, sans compte.
- **Mode connecté** (quand `src/config.js` contient les infos Supabase) : connexion par code reçu par e-mail,
  consentement RGPD, données enregistrées dans Supabase et synchronisées entre appareils.

Le journal repart à zéro chaque jour ; le profil et les choix de recettes restent.

## Base de données (Supabase)

- `supabase/base-de-donnees.sql` : à coller une fois dans Supabase > SQL Editor, puis « Run ».
  Crée les tables (profils, journal, pesées, recettes, exercices), les règles de sécurité
  (chaque cliente ne voit que ses données, la coach voit tout) et le contenu de départ.
- `supabase/devenir-coach.sql` : à lancer après ta première connexion, pour te donner le rôle coach.

## Tester sur ton ordinateur

1. Installe **Node.js** (version « LTS ») depuis https://nodejs.org, une seule fois.
2. Ouvre l'app **Terminal**, puis tape (une ligne à la fois) :
   ```
   cd ~/Desktop/instagram/application/app
   npm install
   npm run dev
   ```
3. Ouvre l'adresse affichée (`http://localhost:5173`) dans Chrome ou Safari.
   Astuce : dans Chrome, clic droit > Inspecter, puis l'icône téléphone pour voir l'app en format mobile.
4. Sur ton téléphone (même Wi-Fi) : ouvre l'adresse « Network » affichée dans le Terminal.

Pour arrêter : `Ctrl + C` dans le Terminal.

## Où modifier quoi

- `src/styles.css` : couleurs et styles (les couleurs sont en haut du fichier).
- `src/lib/calculs.js` : toutes les formules (métabolisme, déficit, macros, portions).
- `src/data/recettes.js` : les recettes d'exemple.
- `src/data/repas.js` : les 4 repas et leur part des calories.
- `src/screens/` : un fichier par écran (Connexion, Consentement, Profil, Aujourd'hui, Recettes, Sport, Coach, formulaires).
- `src/config.js` : les 2 infos de ton projet Supabase.
- `src/lib/donnees.js` : chargement et enregistrement des données.

## Rappel

Estimations indicatives, ce n'est pas un avis médical.

## Espace coach

Visible seulement si ton profil a le rôle « coach » (onglet Coach en bas).
- **Mes clientes** : la liste, avec leur objectif et leur dernière activité. Touche une cliente pour ouvrir son app :
  tu peux ajuster ses calories (− / + dans Profil), changer ses repas et ses exercices.
- **Recettes / Exercices** : ajoute les tiens, ou masque ceux que tu ne veux plus proposer.
