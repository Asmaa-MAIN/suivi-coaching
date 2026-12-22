// =====================================================================
//  INTERFACE : les écrans de l'app et la barre d'onglets.
//  Reçoit les données (profil, choix des repas, journal du jour) déjà
//  chargées, en mode démo ou depuis Supabase.
// =====================================================================
import { useEffect, useRef, useState } from 'react';
import BarreOnglets from './components/BarreOnglets.jsx';
import Profil from './screens/Profil.jsx';
import Aujourdhui from './screens/Aujourdhui.jsx';
import DetailRecette from './screens/DetailRecette.jsx';
import Recettes from './screens/Recettes.jsx';
import Sport from './screens/Sport.jsx';
import Coach from './screens/Coach.jsx';
import { useContenu } from './lib/contenu.js';
import { REPAS_PAR_ID } from './data/repas.js';
import { calculerPlan } from './lib/calculs.js';
import { FournisseurCelebration, useFeter } from './components/Celebration.jsx';
import { messageBienvenue, serieActuelle } from './lib/encouragements.js';
import { cleDuJour } from './lib/stockage.js';

// connecte    : true avec Supabase, false en mode démo
// compte      : { email, deconnecter, supprimerCompte } pour la personne connectée
// estCoach    : la personne connectée est la coach (onglet Coach, ajustement des calories)
// vueCoach    : { nom, retour } quand la coach regarde l'app d'une cliente
// ouvrirCliente : appelé quand la coach choisit une cliente dans sa liste
export default function Interface({ donnees, connecte = false, compte = null, estCoach = false, vueCoach = null, ouvrirCliente }) {
  const { profil, setProfil, choix, setChoix, journal, setJournal, remplacements, setRemplacements, erreur } = donnees;
  const { recettes, exercices, recharger } = useContenu(connecte);

  // Nouvelle cliente sans poids renseigné : on commence par le profil
  const [onglet, setOnglet] = useState(profil.weight ? 'today' : 'profile');
  const [detail, setDetail] = useState(null); // { idRecette, idRepas } quand une recette est ouverte

  const plan = calculerPlan(profil);

  // Choisit une recette pour un repas (et décoche « mangé » pour ce repas)
  const choisirRecette = (idRepas, idRecette) => {
    setChoix((c) => ({ ...c, [idRepas]: idRecette }));
    setJournal((j) => ({ ...j, mange: { ...j.mange, [idRepas]: false } }));
  };

  // « Remplacer » : passe à la recette suivante possible pour ce repas
  const remplacerRepas = (idRepas) => {
    const possibles = recettes.filter((r) => r.s.includes(idRepas));
    const actuelle = choix[idRepas] || REPAS_PAR_ID[idRepas].defaut;
    const i = possibles.findIndex((r) => r.id === actuelle);
    choisirRecette(idRepas, possibles[(i + 1) % possibles.length].id);
  };

  const changerOnglet = (id) => { setOnglet(id); setDetail(null); };

  return (
    <div className="app">
     <FournisseurCelebration>
      {/* Petit mot doux quand elle ouvre l'app (pas quand la coach regarde l'app d'une cliente) */}
      {!vueCoach && <Bienvenue prenom={profil.name} />}

      {erreur && (
        <div role="alert" style={{ background: 'var(--rose)', color: '#fff', fontSize: 14, fontWeight: 700, padding: '10px 18px', paddingTop: 'calc(10px + env(safe-area-inset-top))' }}>
          {erreur}
        </div>
      )}

      {vueCoach && (
        <div style={{ background: 'var(--violet)', color: '#fff', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px 8px 18px', paddingTop: 'calc(8px + env(safe-area-inset-top))' }}>
          <div style={{ flex: 1, fontSize: 14, lineHeight: 1.3 }}>
            Tu vois l'app de <b>{vueCoach.nom}</b>. Tes changements sont enregistrés pour elle.
          </div>
          <button type="button" className="btn" style={{ background: '#fff', color: 'var(--violet-fonce)', border: 0, flex: 'none' }} onClick={vueCoach.retour}>Retour</button>
        </div>
      )}

      {/* key : on repart en haut de l'écran à chaque changement d'onglet */}
      <main className="contenu" key={onglet}>
        {onglet === 'today' && (
          <Aujourdhui
            recettes={recettes} prenom={profil.name} plan={plan} choix={choix}
            journal={journal} setJournal={setJournal}
            remplacerRepas={remplacerRepas}
            ouvrirRecette={(idRecette, idRepas) => setDetail({ idRecette, idRepas })}
          />
        )}
        {onglet === 'recipes' && (
          <Recettes recettes={recettes} objectif={plan.objectif}
            ouvrirRecette={(idRecette, idRepas) => setDetail({ idRecette, idRepas })} />
        )}
        {onglet === 'sport' && (
          <Sport profil={profil} exercices={exercices} remplacements={remplacements} setRemplacements={setRemplacements} />
        )}
        {onglet === 'profile' && (
          <Profil profil={profil} setProfil={setProfil} plan={plan} estCoach={estCoach || !connecte} compte={compte} />
        )}
        {onglet === 'coach' && estCoach && (
          <Coach ouvrirCliente={ouvrirCliente} rechargerContenu={recharger} />
        )}
      </main>

      {detail && (
        <DetailRecette
          recettes={recettes} idRecette={detail.idRecette} idRepas={detail.idRepas} objectif={plan.objectif}
          fermer={() => setDetail(null)}
          choisir={(idRepas, idRecette) => { choisirRecette(idRepas, idRecette); setDetail(null); setOnglet('today'); }}
        />
      )}

      <BarreOnglets actif={detail ? null : onglet} onChange={changerOnglet} avecCoach={estCoach && !vueCoach} />
     </FournisseurCelebration>
    </div>
  );
}

// Message d'accueil : grande carte à la première ouverture de la journée,
// petite bulle les fois suivantes.
function Bienvenue({ prenom }) {
  const feter = useFeter();
  const dejaFait = useRef(false);
  useEffect(() => {
    if (dejaFait.current) return;
    dejaFait.current = true;
    const { titre, texte } = messageBienvenue(prenom, serieActuelle());
    let premiereDuJour = false;
    try {
      premiereDuJour = localStorage.getItem('bienvenue') !== cleDuJour();
      localStorage.setItem('bienvenue', cleDuJour());
    } catch { /* rien */ }
    // Petit délai : on laisse l'écran s'afficher d'abord
    setTimeout(() => feter(premiereDuJour
      ? { grand: true, confettis: false, vibrer: false, emoji: '🌸', titre, texte, bouton: "C'est parti !" }
      : { titre, duree: 3500, vibrer: false }), 500);
  }, [feter, prenom]);
  return null;
}
