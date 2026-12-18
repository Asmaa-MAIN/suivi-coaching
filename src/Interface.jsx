// =====================================================================
//  INTERFACE : les écrans de l'app et la barre d'onglets.
//  Reçoit les données (profil, choix des repas, journal du jour) déjà
//  chargées, en mode démo ou depuis Supabase.
// =====================================================================
import { useState } from 'react';
import BarreOnglets from './components/BarreOnglets.jsx';
import Profil from './screens/Profil.jsx';
import Aujourdhui from './screens/Aujourdhui.jsx';
import DetailRecette from './screens/DetailRecette.jsx';
import BientotDispo from './screens/BientotDispo.jsx';
import { RECETTES } from './data/recettes.js';
import { REPAS_PAR_ID } from './data/repas.js';
import { calculerPlan } from './lib/calculs.js';

export default function Interface({ donnees, compte }) {
  const { profil, setProfil, choix, setChoix, journal, setJournal, role, erreur } = donnees;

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
    const possibles = RECETTES.filter((r) => r.s.includes(idRepas));
    const actuelle = choix[idRepas] || REPAS_PAR_ID[idRepas].defaut;
    const i = possibles.findIndex((r) => r.id === actuelle);
    choisirRecette(idRepas, possibles[(i + 1) % possibles.length].id);
  };

  const changerOnglet = (id) => { setOnglet(id); setDetail(null); };

  return (
    <div className="app">
      {erreur && (
        <div role="alert" style={{ background: 'var(--rose)', color: '#fff', fontSize: 14, fontWeight: 700, padding: '10px 18px', paddingTop: 'calc(10px + env(safe-area-inset-top))' }}>
          {erreur}
        </div>
      )}

      {/* key : on repart en haut de l'écran à chaque changement d'onglet */}
      <main className="contenu" key={onglet}>
        {onglet === 'today' && (
          <Aujourdhui
            prenom={profil.name} plan={plan} choix={choix}
            journal={journal} setJournal={setJournal}
            remplacerRepas={remplacerRepas}
            ouvrirRecette={(idRecette, idRepas) => setDetail({ idRecette, idRepas })}
          />
        )}
        {onglet === 'recipes' && (
          <BientotDispo titre="Recettes faciles" texte="La liste des recettes arrive à l'étape 4. En attendant, ouvre une recette depuis ton menu du jour avec « Voir la recette »." />
        )}
        {onglet === 'sport' && (
          <BientotDispo titre="Mon programme" texte="Ton programme sportif de la semaine arrive à l'étape 4. Tes choix (séances, lieu, priorité) sont déjà enregistrés dans ton profil." />
        )}
        {onglet === 'profile' && (
          <Profil profil={profil} setProfil={setProfil} plan={plan} estCoach={role === 'coach'} compte={compte} />
        )}
      </main>

      {detail && (
        <DetailRecette
          idRecette={detail.idRecette} idRepas={detail.idRepas} objectif={plan.objectif}
          fermer={() => setDetail(null)}
          choisir={(idRepas, idRecette) => { choisirRecette(idRepas, idRecette); setDetail(null); setOnglet('today'); }}
        />
      )}

      <BarreOnglets actif={detail ? null : onglet} onChange={changerOnglet} />
    </div>
  );
}
