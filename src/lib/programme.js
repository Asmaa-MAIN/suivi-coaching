// =====================================================================
//  PROGRAMME SPORTIF DE LA SEMAINE
//  Reprend la logique du prototype : modèle de séances selon le nombre
//  de séances, lieu (salle / maison / alterné), muscle prioritaire.
// =====================================================================

// Modèles de séances : [titre, muscles travaillés]
const T4 = [['Fessiers & jambes', ['Fessiers', 'Jambes', 'Abdos']], ['Haut du corps', ['Dos', 'Pectoraux', 'Épaules', 'Bras']], ['Fessiers & ischios', ['Fessiers', 'Jambes', 'Cardio']], ['Dos, bras & abdos', ['Dos', 'Bras', 'Abdos']]];
const T5 = T4.concat([['Cardio & gainage', ['Cardio', 'Abdos', 'Fessiers']]]);
const MODELES = {
  2: [['Corps entier A', ['Jambes', 'Dos', 'Pectoraux', 'Abdos']], ['Corps entier B', ['Fessiers', 'Épaules', 'Bras', 'Cardio']]],
  3: [['Bas du corps', ['Fessiers', 'Jambes', 'Abdos']], ['Haut du corps', ['Dos', 'Pectoraux', 'Épaules', 'Bras']], ['Corps entier', ['Fessiers', 'Dos', 'Jambes', 'Cardio']]],
  4: T4, 5: T5, 6: T5.concat([['Corps entier', ['Jambes', 'Pectoraux', 'Dos', 'Épaules']]]),
};
const JOURS = { 2: ['Lun', 'Jeu'], 3: ['Lun', 'Mer', 'Ven'], 4: ['Lun', 'Mar', 'Jeu', 'Sam'], 5: ['Lun', 'Mar', 'Mer', 'Ven', 'Sam'], 6: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'] };
// Muscle mis en avant selon la priorité choisie dans le profil
const PRIORITE = { glute: 'Fessiers', upper: 'Dos', abs: 'Abdos', bal: null };

// Un exercice marqué B (les deux) convient partout
const convient = (lieuExo, lieuSeance) => lieuExo === 'B' || lieuExo === lieuSeance;

/**
 * Construit les séances de la semaine.
 * @param profil         séances, lieu (where), priorité (prio)
 * @param exercices      liste des exercices disponibles
 * @param remplacements  { clé: idExercice } choisis avec « Remplacer »
 */
export function construireProgramme(profil, exercices, remplacements = {}) {
  const modele = MODELES[profil.sessions] || MODELES[3];
  const jours = JOURS[profil.sessions] || JOURS[3];
  const prio = PRIORITE[profil.prio];

  return modele.map(([titre, musclesDeBase], si) => {
    // Lieu de la séance : salle (S), maison (M), ou on alterne
    const lieu = profil.where === 'gym' ? 'S' : profil.where === 'home' ? 'M' : (si % 2 === 0 ? 'S' : 'M');

    // On ajoute le muscle prioritaire s'il manque (avant le cardio)
    const muscles = musclesDeBase.slice();
    if (prio && !muscles.includes(prio) && muscles.length < 4) {
      const iCardio = muscles.indexOf('Cardio');
      if (iCardio >= 0) muscles.splice(iCardio, 0, prio); else muscles.push(prio);
    }

    const exos = [];
    muscles.forEach((muscle) => {
      const possibles = exercices.filter((e) => e.muscle === muscle && convient(e.lieu, lieu)).map((e) => e.id);
      if (possibles.length === 0) return;
      // Cardio : 1 exercice ; muscle prioritaire : 3 ; sinon 2
      const nombre = muscle === 'Cardio' ? 1 : (prio === muscle ? 3 : 2);
      for (let j = 0; j < Math.min(nombre, possibles.length); j++) {
        const cle = `${si}.${muscle}.${j}`;
        let id = remplacements[cle];
        if (!possibles.includes(id)) id = possibles[(si + j) % possibles.length];
        exos.push({ cle, id, muscle, possibles });
      }
    });

    return { titre, jour: jours[si], lieu, exos };
  });
}

/** « Remplacer » : l'exercice suivant du même muscle et du même lieu, pas déjà dans la séance */
export function exerciceSuivant(seance, cle) {
  const actuel = seance.exos.find((e) => e.cle === cle);
  if (!actuel) return null;
  const dejaLa = new Set(seance.exos.map((e) => e.id));
  const { possibles } = actuel;
  const depart = possibles.indexOf(actuel.id);
  for (let n = 1; n <= possibles.length; n++) {
    const candidat = possibles[(depart + n) % possibles.length];
    if (!dejaLa.has(candidat)) return candidat;
  }
  return null;
}
