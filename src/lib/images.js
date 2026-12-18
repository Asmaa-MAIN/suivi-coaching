// =====================================================================
//  PHOTOS : réduit la photo (pour qu'elle charge vite sur téléphone),
//  l'envoie dans le stockage Supabase « images », puis enregistre
//  son adresse sur la recette ou l'exercice.
// =====================================================================
import { supabase } from './supabase.js';

/** Réduit une photo à 1200 px de large maximum, en JPEG */
async function reduirePhoto(fichier, largeurMax = 1200) {
  const image = await createImageBitmap(fichier);
  const echelle = Math.min(1, largeurMax / image.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * echelle);
  canvas.height = Math.round(image.height * echelle);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.82));
}

/**
 * Ajoute ou remplace la photo d'une recette ou d'un exercice.
 * @param table 'recettes' ou 'exercices'
 * @returns l'adresse de la photo, ou null si ça n'a pas marché
 */
export async function envoyerPhoto(table, id, fichier) {
  try {
    const photo = await reduirePhoto(fichier);
    const chemin = `${table}/${id}-${Date.now()}.jpg`;
    const { error: e1 } = await supabase.storage.from('images').upload(chemin, photo, { contentType: 'image/jpeg', upsert: true });
    if (e1) throw e1;
    const { data } = supabase.storage.from('images').getPublicUrl(chemin);
    const { error: e2 } = await supabase.from(table).update({ image_url: data.publicUrl }).eq('id', id);
    if (e2) throw e2;
    return data.publicUrl;
  } catch (e) {
    console.error(e);
    return null;
  }
}

/** Retire la photo (l'adresse seulement) */
export async function retirerPhoto(table, id) {
  const { error } = await supabase.from(table).update({ image_url: null }).eq('id', id);
  if (error) console.error(error);
  return !error;
}
