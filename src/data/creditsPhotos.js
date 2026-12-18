// =====================================================================
//  PHOTOS D'ILLUSTRATION DES RECETTES D'EXEMPLE (public/recettes/)
//  Photos libres de Wikimedia Commons. Leur licence demande de citer
//  l'auteur : c'est fait dans Profil > Crédits photos.
//  Une photo ajoutée par la coach remplace toujours celle-ci.
//  (Pas encore de photo libre pour r4, r5, r7 et r11.)
// =====================================================================
export const PHOTOS_RECETTES = {
  r1: { auteur: 'Renee Comet', licence: 'Domaine public', fichier: 'Oatmeal_(1).jpg' },
  r2: { auteur: 'Bex Walton', licence: 'CC BY 2.0', fichier: 'Avocado_toast_at_Voyager_Espresso_(33134505776).jpg' },
  r3: { auteur: 'Arnold Gatilao', licence: 'CC BY 2.0', fichier: 'Granola,_yogurt,_fruit._(16696981528).jpg' },
  r6: { auteur: 'Renee Comet', licence: 'Domaine public', fichier: 'FoodOmelete.jpg' },
  r8: { auteur: 'Aquateamhungerforce', licence: 'CC BY-SA 4.0', fichier: 'Shoyu_and_onion_poke.jpg' },
  r9: { auteur: 'Carstor', licence: 'CC BY-SA 2.5', fichier: 'Bowl_of_chili.jpg' },
  r10: { auteur: 'Rainer Zenz', licence: 'CC BY-SA 3.0', fichier: 'Joghurt.jpg' },
  r12: { auteur: 'rawpixel.com', licence: 'CC0', fichier: 'Kiwi_Smoothie.jpg' },
};

/** Photo d'illustration d'une recette d'exemple, ou null */
export const photoRecetteParDefaut = (id) => (PHOTOS_RECETTES[id] ? `/recettes/${id}.jpg` : null);
