// Les 4 repas de la journée et la part des calories de chacun
// "defaut" = la recette proposée si la cliente n'a rien choisi
export const REPAS = [
  { id: 'breakfast', nom: 'Petit-déjeuner', part: 0.25, defaut: 'r1', pour: 'le petit-déjeuner' },
  { id: 'lunch',     nom: 'Déjeuner',       part: 0.35, defaut: 'r4', pour: 'le déjeuner' },
  { id: 'snack',     nom: 'Collation',      part: 0.10, defaut: 'r10', pour: 'la collation' },
  { id: 'dinner',    nom: 'Dîner',          part: 0.30, defaut: 'r7', pour: 'le dîner' },
];

// Accès rapide par identifiant : REPAS_PAR_ID.lunch
export const REPAS_PAR_ID = Object.fromEntries(REPAS.map((r) => [r.id, r]));
