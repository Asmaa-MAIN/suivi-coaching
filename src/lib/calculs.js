// =====================================================================
//  CALCULS : métabolisme, objectif calorique, macros, portions.
//  Reprend exactement la fonction calc() du prototype de design.
//  Estimations indicatives, ce n'est pas un avis médical.
// =====================================================================

// Coefficients d'activité (multiplient le métabolisme de base)
export const ACTIVITE = { sed: 1.2, light: 1.375, mod: 1.55, high: 1.725 };

// Rythme de perte en kg par semaine
export const RYTHME = { soft: 0.25, mid: 0.5, firm: 0.75 };

// En dessous de ce nombre de calories, on ne descend jamais.
export const PLANCHER_KCAL = 1200;

// Écrit un nombre à la française : 0.5 -> "0,5"
export const fr = (x) => String(x).replace('.', ',');

// Arrondit x au multiple de "pas" le plus proche (ex. 5 g, 0,5 pièce)
export const arrondi = (x, pas) => Math.round(x / pas) * pas;

/**
 * Calcule le plan calorique à partir du profil.
 * @param {object} p  le profil (poids, taille, âge, poids visé, activité, rythme, ajustement coach)
 */
export function calculerPlan(p) {
  const poids = parseFloat(p.weight) || 0;
  const taille = parseFloat(p.height) || 0;
  const age = parseFloat(p.age) || 0;
  const vise = parseFloat(p.goal) || poids;

  // Métabolisme de base, formule Mifflin-St Jeor pour une femme
  const bmr = 10 * poids + 6.25 * taille - 5 * age - 161;

  // Dépense de la journée = métabolisme × coefficient d'activité
  const tdee = bmr * (ACTIVITE[p.act] || ACTIVITE.light);

  // Déficit : seulement si elle veut perdre du poids. 0,5 kg/sem -> 550 kcal/jour
  const perte = vise < poids;
  const rythme = RYTHME[p.rate] || RYTHME.mid;
  const deficitVoulu = perte ? Math.round(rythme * 1100) : 0;

  // Objectif arrondi à 10 kcal, plus l'ajustement de la coach (pas de 50 kcal)
  let objectif = Math.round((tdee - deficitVoulu) / 10) * 10 + (p.coach || 0);

  // Plancher de sécurité
  let plancherAtteint = false;
  if (objectif < PLANCHER_KCAL) {
    objectif = PLANCHER_KCAL;
    plancherAtteint = true;
  }

  const deficitReel = Math.max(0, Math.round(tdee - objectif));
  const semaines = perte ? Math.ceil((poids - vise) / rythme) : 0;

  // Macros : protéines 1,6 g/kg, lipides 28 % des calories, glucides = le reste
  const proteines = Math.round(1.6 * poids);
  const lipides = Math.round((objectif * 0.28) / 9);
  const glucides = Math.max(0, Math.round((objectif - 4 * proteines - 9 * lipides) / 4));

  return {
    poids, vise, perte, semaines,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    objectif,
    deficit: deficitReel,
    plancherAtteint,
    proteines, lipides, glucides,
  };
}

// Calories d'une recette (portion de base) à partir de ses macros
export const kcalRecette = (r) => 4 * r.p + 4 * r.c + 9 * r.f;

/**
 * Coefficient de portion : la recette est agrandie ou réduite pour
 * correspondre à la part du repas (ex. déjeuner = 35 % de l'objectif).
 * Limité entre ×0,6 et ×1,8, arrondi à 0,05.
 */
export function facteurPortion(recette, repas, objectif) {
  const f = (objectif * repas.part) / kcalRecette(recette);
  return Math.round(Math.max(0.6, Math.min(1.8, f)) * 20) / 20;
}

/** Valeurs d'une recette pour un repas donné, portion ajustée */
export function recettePourRepas(recette, repas, objectif) {
  const f = facteurPortion(recette, repas, objectif);
  return {
    facteur: f,
    kcal: Math.round(kcalRecette(recette) * f),
    P: Math.round(recette.p * f),
    C: Math.round(recette.c * f),
    F: Math.round(recette.f * f),
  };
}

/** Quantité d'un ingrédient ajustée à la portion, prête à afficher */
export function quantiteIngredient([, qte, unite], f) {
  const v = unite === 'g' || unite === 'ml'
    ? arrondi(qte * f, 5) || 5            // grammes et ml : au 5 près
    : Math.max(0.5, arrondi(qte * f, 0.5)); // pièces, cuillères : à la demi près
  return unite === 'pc' ? fr(v) : fr(v) + ' ' + unite;
}
