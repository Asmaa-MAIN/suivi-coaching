// =====================================================================
//  CONTENU : recettes et exercices.
//  Mode démo : les listes d'exemple des fichiers data/.
//  Mode connecté : les listes de la base Supabase, que tu pourras
//  enrichir depuis l'espace coach.
// =====================================================================
import { useEffect, useState } from 'react';
import { supabase } from './supabase.js';
import { RECETTES } from '../data/recettes.js';
import { EXERCICES } from '../data/exercices.js';
import { photosParDefaut } from './mediasExercices.js';
import { photoRecetteParDefaut } from '../data/creditsPhotos.js';

// Photos : celle de la coach en priorité, sinon les photos de démonstration
const avecPhotos = (e, imageCoach) => {
  const demo = photosParDefaut(e.id);
  return { ...e, photos: imageCoach ? [imageCoach] : demo };
};

export function useContenu(connecte) {
  const [contenu, setContenu] = useState({ recettes: RECETTES.map((r) => ({ ...r, img: photoRecetteParDefaut(r.id) })), exercices: EXERCICES.map((e) => avecPhotos(e)) });
  const [version, setVersion] = useState(0); // +1 pour recharger après une modification de la coach

  useEffect(() => {
    if (!connecte) return;
    (async () => {
      const [r, e] = await Promise.all([
        supabase.from('recettes').select('*').eq('actif', true).order('id'),
        supabase.from('exercices').select('*').eq('actif', true).order('ordre'),
      ]);
      if (r.error || e.error) { console.error(r.error || e.error); return; } // on garde les exemples
      setContenu({
        // Même forme que data/recettes.js
        recettes: r.data.length ? r.data.map((x) => ({
          id: x.id, n: x.nom, t: x.temps, s: x.repas, p: Number(x.p), c: Number(x.c), f: Number(x.f), i: x.ingredients, st: x.etapes, img: x.image_url || photoRecetteParDefaut(x.id),
        })) : RECETTES.map((r) => ({ ...r, img: photoRecetteParDefaut(r.id) })),
        exercices: e.data.length
          ? e.data.map((x) => avecPhotos({ id: x.id, muscle: x.muscle, nom: x.nom, lieu: x.lieu, series: x.series }, x.image_url))
          : EXERCICES.map((x) => avecPhotos(x)),
      });
    })();
  }, [connecte, version]);

  return { ...contenu, recharger: () => setVersion((v) => v + 1) };
}
