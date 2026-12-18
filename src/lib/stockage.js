// =====================================================================
//  STOCKAGE (version provisoire)
//  Pour l'instant les données sont gardées dans le téléphone
//  (localStorage). À l'étape 3, ce fichier sera relié à Supabase pour
//  que tout soit synchronisé entre appareils et visible par la coach.
// =====================================================================
import { useEffect, useState } from 'react';

/** Comme useState, mais la valeur est gardée même après fermeture de l'app. */
export function useStockage(cle, valeurParDefaut) {
  const [valeur, setValeur] = useState(() => {
    try {
      const brut = localStorage.getItem(cle);
      return brut ? { ...valeurParDefaut, ...JSON.parse(brut) } : valeurParDefaut;
    } catch {
      return valeurParDefaut;
    }
  });

  useEffect(() => {
    try { localStorage.setItem(cle, JSON.stringify(valeur)); } catch { /* stockage plein ou bloqué */ }
  }, [cle, valeur]);

  return [valeur, setValeur];
}

/** Date du jour au format AAAA-MM-JJ (sert de clé au journal du jour) */
export function cleDuJour(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
