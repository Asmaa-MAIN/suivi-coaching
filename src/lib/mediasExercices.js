// =====================================================================
//  PHOTOS ET VIDÉOS DE DÉMONSTRATION DES EXERCICES
//  Photos : base libre de droits « free-exercise-db » (domaine public),
//  2 photos par exercice (position de départ, position d'arrivée),
//  rangées dans public/exercices/. Une photo ajoutée par la coach
//  remplace toujours celle-ci.
//  Vidéo : recherche YouTube sur le nom de l'exercice.
// =====================================================================

// Exercices d'exemple qui ont des photos de démonstration
const AVEC_PHOTOS = new Set(["e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "e10", "e11", "e12", "e14", "e15", "e16", "e17", "e19", "e20", "e21", "e22", "e23", "e24", "e25", "e26", "e27", "e28", "e29", "e30", "e32", "e33", "e34", "e35", "e36", "e37", "e38", "e40", "e41", "e42", "e43", "e44", "e45", "e46", "e47", "e48", "e49", "e51", "e52"]);

/** Les photos de démonstration d'un exercice : [départ, arrivée], ou [] */
export function photosParDefaut(idExercice) {
  return AVEC_PHOTOS.has(idExercice) ? [`/exercices/${idExercice}-0.jpg`, `/exercices/${idExercice}-1.jpg`] : [];
}

/** Lien vers des vidéos qui montrent l'exercice */
export function lienVideo(nomExercice) {
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${nomExercice} exercice bonne technique`);
}
