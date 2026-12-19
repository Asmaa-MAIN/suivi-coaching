// =====================================================================
//  ILLUSTRATIONS ET VIDÉOS DES EXERCICES
//  Illustrations : 1 image par exercice (position de départ + position
//  d'arrivée côte à côte, muscle travaillé en rouge), fournies par la
//  coach, rangées dans public/exercices/eN.jpg.
//  Une photo ajoutée par la coach dans l'onglet Coach remplace toujours celle-ci.
//  Vidéo : recherche YouTube sur le nom de l'exercice.
// =====================================================================

// Les exercices d'exemple e1 à e52 ont tous une illustration
const NB_ILLUSTRATIONS = 52;

/** L'illustration d'un exercice : [image], ou [] s'il n'en a pas */
export function photosParDefaut(idExercice) {
  const n = Number(String(idExercice).replace(/^e/, ''));
  return n >= 1 && n <= NB_ILLUSTRATIONS ? [`/exercices/${idExercice}.jpg`] : [];
}

/** Lien vers des vidéos qui montrent l'exercice */
export function lienVideo(nomExercice) {
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${nomExercice} exercice bonne technique`);
}
