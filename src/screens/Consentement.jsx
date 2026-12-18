// =====================================================================
//  CONSENTEMENT RGPD : affiché une seule fois, à la première connexion.
//  Les données de poids et d'alimentation sont des données de santé :
//  il faut un accord clair avant de les enregistrer.
// =====================================================================
import { useState } from 'react';

export default function Consentement({ accepter, deconnecter }) {
  const [coche, setCoche] = useState(false);
  return (
    <div className="app">
      <main className="contenu">
        <div className="pile">
          <h1 className="h1" style={{ marginTop: 0 }}>Avant de commencer</h1>
          <div className="carte" style={{ fontSize: 15, lineHeight: 1.5 }}>
            <div>Pour calculer ton plan et te suivre, l'app enregistre :</div>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>ton âge, ta taille, ton poids et ton objectif ;</li>
              <li>les repas que tu coches et tes extras ;</li>
              <li>tes choix d'entraînement.</li>
            </ul>
            <div>Seules toi et ta coach pouvez voir ces informations. Elles ne sont ni vendues ni partagées.</div>
            <div>Tu peux supprimer ton compte et toutes tes données à tout moment, depuis l'onglet Profil.</div>
            <div className="mention">Les calculs sont des estimations indicatives et ne remplacent pas l'avis d'un professionnel de santé.</div>
          </div>
          <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 15, fontWeight: 500, lineHeight: 1.4, cursor: 'pointer' }}>
            <input type="checkbox" checked={coche} onChange={(e) => setCoche(e.target.checked)}
              style={{ width: 24, height: 24, flex: 'none', accentColor: 'var(--rose)', margin: 0 }} />
            J'accepte que ces informations soient enregistrées pour mon suivi avec ma coach.
          </label>
          <button type="button" className="btn btn-rose btn-grand" disabled={!coche} style={{ opacity: coche ? 1 : 0.5 }} onClick={accepter}>
            Commencer
          </button>
          <button type="button" className="btn btn-lien" onClick={deconnecter}>Me déconnecter</button>
        </div>
      </main>
    </div>
  );
}
