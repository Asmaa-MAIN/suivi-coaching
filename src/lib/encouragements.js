// =====================================================================
//  ENCOURAGEMENTS : les petits mots doux de l'app.
//  Tu peux modifier, ajouter ou retirer des phrases ici : une phrase
//  est tirée au hasard à chaque fois. {prenom} est remplacé par le prénom.
// =====================================================================
import { cleDuJour } from './stockage.js';

// --- Quand on ouvre l'app ---
const BONJOUR = {
  matin: [
    'Bonjour {prenom} ☀️ Nouvelle journée, nouvelle chance de prendre soin de toi.',
    'Coucou {prenom} 🌸 On commence la journée en douceur ?',
    'Bien réveillée {prenom} ? Aujourd\'hui, tu vas être fière de toi ✨',
  ],
  aprem: [
    'Re-coucou {prenom} 💕 Tu gères, continue comme ça !',
    'Hello {prenom} 🌷 Chaque petit pas compte, et tu en fais plein.',
    'Contente de te revoir {prenom} ! On garde le cap ensemble 💪',
  ],
  soir: [
    'Bonsoir {prenom} 🌙 Tu as bien mérité de souffler un peu.',
    'Coucou {prenom} ✨ On fait le point sur ta journée ?',
    'Te revoilà {prenom} 💜 Fière de toi pour aujourd\'hui.',
  ],
};

// --- Quand elle coche un repas ---
const REPAS = {
  breakfast: ['Petit-déj validé ☀️ Ton corps te dit merci !', 'Bien joué, la journée commence du bon pied 🌸'],
  lunch: ['Déjeuner coché 🥗 Tu nourris ton corps avec amour.', 'Miam, et bravo pour ta régularité 💕'],
  snack: ['Collation validée 🍓 Petite pause bien méritée.', 'Parfait, tu tiens le rythme 💪'],
  dinner: ['Dîner coché 🌙 Quelle belle journée tu t\'es offerte.', 'Et voilà le dîner ✨ Tu peux être fière.'],
};

// --- Quand les 4 repas sont cochés ---
const JOURNEE_FINIE = [
  'Journée bouclée {prenom} ! Tu as pris soin de toi du matin au soir. Je suis fière de toi 💖',
  'Les 4 repas sont cochés 🎉 C\'est comme ça qu\'on avance, un jour après l\'autre.',
  'Bravo {prenom} ! Une journée de plus vers ton objectif. Repose-toi bien ce soir 🌙',
];

// --- Sport ---
const EXERCICE_FINI = [
  'Bravo, un de moins 💪', 'Trop forte ! 🔥', 'Yes ! Tu assures ✨', 'Bien joué, respire un coup 🌬️', 'Encore un, tu gères 💕',
];
const DERNIER_EXERCICE = ['Plus qu\'un exercice, tu y es presque ! 🔥', 'Dernier effort, tu vas y arriver 💪'];
const SEANCE_FINIE = [
  'Séance terminée {prenom} ! Ton corps devient plus fort à chaque fois 🏆',
  'Tu l\'as fait 🎉 Hydrate-toi et sois fière de toi, tu le mérites.',
  'Bravo championne 💪 Une séance de plus dans la poche !',
];

// Tire une phrase au hasard et met le prénom
function auHasard(liste, prenom) {
  const phrase = liste[Math.floor(Math.random() * liste.length)];
  return phrase.replace(/ ?\{prenom\}/g, prenom ? ' ' + prenom : '').replace(/^ /, '');
}

export function messageBienvenue(prenom, serie) {
  const h = new Date().getHours();
  const moment = h < 12 ? 'matin' : h < 18 ? 'aprem' : 'soir';
  return {
    titre: auHasard(BONJOUR[moment], prenom),
    texte: serie >= 2 ? `🔥 ${serie} jours d'affilée, ne lâche rien !` : 'Coche tes repas et tes exercices au fil de la journée.',
  };
}
export const messageRepas = (idRepas, prenom) => auHasard(REPAS[idRepas] || EXERCICE_FINI, prenom);
export const messageJourneeFinie = (prenom) => auHasard(JOURNEE_FINIE, prenom);
export const messageExerciceFini = (restants) => auHasard(restants === 1 ? DERNIER_EXERCICE : EXERCICE_FINI);
export const messageSeanceFinie = (prenom) => auHasard(SEANCE_FINIE, prenom);

// =====================================================================
//  SÉRIE : nombre de jours d'affilée où elle a coché quelque chose.
//  Gardé dans le téléphone (localStorage).
// =====================================================================
const CLE_JOURS = 'jours-actifs';

function joursActifs() {
  try { return JSON.parse(localStorage.getItem(CLE_JOURS)) || []; } catch { return []; }
}

/** À appeler quand elle coche un repas ou un exercice */
export function noterJourActif() {
  const jours = joursActifs();
  const aujourdhui = cleDuJour();
  if (!jours.includes(aujourdhui)) {
    try { localStorage.setItem(CLE_JOURS, JSON.stringify(jours.concat(aujourdhui).slice(-60))); } catch { /* rien */ }
  }
}

/** Jours d'affilée jusqu'à aujourd'hui (ou hier, si elle n'a encore rien coché aujourd'hui) */
export function serieActuelle() {
  const jours = new Set(joursActifs());
  const d = new Date();
  if (!jours.has(cleDuJour(d))) d.setDate(d.getDate() - 1);
  let serie = 0;
  while (jours.has(cleDuJour(d))) { serie++; d.setDate(d.getDate() - 1); }
  return serie;
}
