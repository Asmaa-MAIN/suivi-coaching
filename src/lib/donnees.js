// =====================================================================
//  DONNÉES DE LA CLIENTE
//  Deux façons de les garder, avec exactement la même forme :
//  - useDonneesLocales   : mode démo, dans le téléphone (localStorage)
//  - useDonneesSupabase  : la vraie version, dans la base Supabase,
//                          synchronisée entre appareils et visible par la coach
// =====================================================================
import { useEffect, useRef, useState } from 'react';
import { supabase } from './supabase.js';
import { useStockage, cleDuJour } from './stockage.js';
import { PROFIL_DEFAUT } from '../data/profilDefaut.js';

const JOURNAL_VIDE = { mange: {}, extra: 0 };

// ---------------------------------------------------------------------
//  Mode démo
// ---------------------------------------------------------------------
export function useDonneesLocales() {
  const [profil, setProfil] = useStockage('profil', PROFIL_DEFAUT);
  const [choix, setChoix] = useStockage('choix-repas', {});
  const [journal, setJournal] = useStockage('journal-' + cleDuJour(), JOURNAL_VIDE);
  const [remplacements, setRemplacements] = useStockage('remplacements-exercices', {});
  return {
    pret: true, role: 'cliente', consentement: true,
    profil, setProfil, choix, setChoix, journal, setJournal, remplacements, setRemplacements,
  };
}

// ---------------------------------------------------------------------
//  Version Supabase
// ---------------------------------------------------------------------

// Les noms dans la base (français) <-> les noms utilisés par les écrans
export const VERS_ECRAN = (l) => ({
  name: l.prenom ?? '',
  age: l.age == null ? '' : String(l.age),
  height: l.taille == null ? '' : String(l.taille),
  weight: l.poids == null ? '' : String(l.poids),
  goal: l.poids_vise == null ? '' : String(l.poids_vise),
  act: l.activite, rate: l.rythme, sessions: l.seances,
  where: l.lieu, prio: l.priorite, coach: l.ajust_coach,
});
const nombre = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
const VERS_BASE = (p) => ({
  prenom: p.name || null,
  age: nombre(p.age), taille: nombre(p.height), poids: nombre(p.weight), poids_vise: nombre(p.goal),
  activite: p.act, rythme: p.rate, seances: p.sessions, lieu: p.where, priorite: p.prio,
  // Si une cliente essaie de le changer, la base de données l'en empêche : seule la coach le peut
  ajust_coach: p.coach || 0,
});

/** Appelle "enregistrer" 700 ms après le dernier changement (évite d'écrire à chaque lettre tapée) */
function useEnregistrementDiffere(valeur, enregistrer, actif) {
  const premier = useRef(true);
  useEffect(() => {
    if (!actif) return;
    if (premier.current) { premier.current = false; return; } // pas d'écriture au chargement
    const t = setTimeout(() => enregistrer(valeur), 700);
    return () => clearTimeout(t);
  }, [valeur, actif]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function useDonneesSupabase(idUtilisatrice) {
  const [pret, setPret] = useState(false);
  const [erreur, setErreur] = useState('');
  const [role, setRole] = useState('cliente');
  const [consentement, setConsentement] = useState(null);
  const [profil, setProfil] = useState(PROFIL_DEFAUT);
  const [choix, setChoix] = useState({});
  const [journal, setJournal] = useState(JOURNAL_VIDE);
  const [remplacements, setRemplacements] = useState({});
  const jour = cleDuJour();

  // 1. Chargement au démarrage
  useEffect(() => {
    let annule = false;
    (async () => {
      let [{ data: p, error: e1 }, { data: j, error: e2 }] = await Promise.all([
        supabase.from('profils').select('*').eq('id', idUtilisatrice).maybeSingle(),
        supabase.from('journal').select('mange, extra').eq('cliente', idUtilisatrice).eq('jour', jour).maybeSingle(),
      ]);
      // Compte créé avant la base de données : son profil n'existe pas encore, on le crée
      const { data: { user } } = await supabase.auth.getUser();
      if (!e1 && !p && user?.id === idUtilisatrice) {
        ({ data: p, error: e1 } = await supabase.from('profils')
          .insert({ id: idUtilisatrice, email: user?.email }).select('*').single());
      }
      if (annule) return;
      if (!e1 && !p) e1 = { code: '', message: 'Profil introuvable.' };
      if (e1 || e2) {
        const e = e1 || e2;
        console.error(e);
        // Le détail technique aide à comprendre le problème (ex. table absente)
        setErreur('Impossible de charger tes données. ' + (e.code === '42P01' || e.code === 'PGRST205'
          ? "La base de données n'est pas encore créée dans Supabase."
          : 'Vérifie ta connexion internet.') + ' (' + (e.code || '') + ' ' + (e.message || '') + ')');
        return;
      }
      setRole(p.role);
      setConsentement(p.consentement);
      setProfil(VERS_ECRAN(p));
      setChoix(p.choix_repas || {});
      setRemplacements(p.remplacements || {});
      if (j) setJournal({ mange: j.mange || {}, extra: j.extra || 0 });
      setPret(true);
    })();
    return () => { annule = true; };
  }, [idUtilisatrice, jour]);

  const signalerErreur = (error) => {
    if (error) { console.error(error); setErreur("Pas enregistré. Vérifie ta connexion, puis modifie à nouveau."); }
    else setErreur('');
  };

  // 2. Enregistrements automatiques
  useEnregistrementDiffere(profil, async (p) => {
    const ligne = VERS_BASE(p);
    const { error } = await supabase.from('profils').update(ligne).eq('id', idUtilisatrice);
    signalerErreur(error);
    // Garde aussi le poids du jour, pour la courbe de poids
    if (!error && ligne.poids) {
      await supabase.from('pesees').upsert({ cliente: idUtilisatrice, jour, poids: ligne.poids });
    }
  }, pret);

  useEnregistrementDiffere(choix, async (c) => {
    const { error } = await supabase.from('profils').update({ choix_repas: c }).eq('id', idUtilisatrice);
    signalerErreur(error);
  }, pret);

  useEnregistrementDiffere(remplacements, async (r) => {
    const { error } = await supabase.from('profils').update({ remplacements: r }).eq('id', idUtilisatrice);
    signalerErreur(error);
  }, pret);

  useEnregistrementDiffere(journal, async (j) => {
    const { error } = await supabase.from('journal').upsert({ cliente: idUtilisatrice, jour, mange: j.mange, extra: j.extra || 0 });
    signalerErreur(error);
  }, pret);

  // 3. Consentement RGPD
  const accepterConsentement = async () => {
    const maintenant = new Date().toISOString();
    const { error } = await supabase.from('profils').update({ consentement: maintenant }).eq('id', idUtilisatrice);
    if (error) { signalerErreur(error); return; }
    setConsentement(maintenant);
  };

  return {
    pret, erreur, role, consentement, accepterConsentement,
    profil, setProfil, choix, setChoix, journal, setJournal, remplacements, setRemplacements,
  };
}
