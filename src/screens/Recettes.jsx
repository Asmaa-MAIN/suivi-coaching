// =====================================================================
//  ÉCRAN RECETTES : liste filtrable, portions ajustées à l'objectif.
// =====================================================================
import { useState } from 'react';
import { REPAS_PAR_ID } from '../data/repas.js';
import { recettePourRepas } from '../lib/calculs.js';

const FILTRES = [['all', 'Tout'], ['breakfast', 'Petit-déj'], ['lunch', 'Déjeuner'], ['dinner', 'Dîner'], ['snack', 'Collation'], ['fast', '10 min max']];

export default function Recettes({ recettes, objectif, ouvrirRecette }) {
  const [filtre, setFiltre] = useState('all');

  const liste = recettes
    .filter((r) => filtre === 'all' ? true : filtre === 'fast' ? r.t <= 10 : r.s.includes(filtre))
    .map((r) => {
      // Portion calculée pour le repas filtré, sinon pour le premier repas possible de la recette
      const repas = REPAS_PAR_ID[filtre !== 'all' && filtre !== 'fast' ? filtre : r.s[0]];
      return { r, repas, ...recettePourRepas(r, repas, objectif) };
    });

  return (
    <div className="pile" style={{ gap: 14 }}>
      <div>
        <h1 className="h1" style={{ marginTop: 0 }}>Recettes faciles</h1>
        <div className="sous-titre">Les portions sont ajustées à ton objectif calorique.</div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {FILTRES.map(([id, libelle]) => {
          const actif = id === filtre;
          return (
            <button key={id} type="button" aria-pressed={actif} onClick={() => setFiltre(id)}
              style={{ height: 44, padding: '0 16px', borderRadius: 22, fontSize: 14, fontWeight: 700,
                background: actif ? 'var(--rose)' : '#fff', color: actif ? '#fff' : 'var(--texte)',
                border: `1.5px solid ${actif ? 'var(--rose)' : 'var(--bordure-2)'}` }}>
              {libelle}
            </button>
          );
        })}
      </div>

      <div className="pile-s">
        {liste.length === 0 && <div className="sous-titre">Aucune recette pour ce filtre.</div>}
        {liste.map(({ r, repas, kcal, P, C, F }) => (
          <button key={r.id} type="button" onClick={() => ouvrirRecette(r.id, repas.id)}
            style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', background: '#fff', border: '1.5px solid var(--bordure)', borderRadius: 22, padding: 14, color: 'var(--texte)', width: '100%' }}>
            {r.img && <img src={r.img} alt="" loading="lazy" style={{ width: 64, height: 64, borderRadius: 16, objectFit: 'cover', flex: 'none' }} />}
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span className="surtitre">{repas.nom} · {r.t} min</span>
              <span style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.25 }}>{r.n}</span>
              <span style={{ fontSize: 13, color: 'var(--texte-2)' }}>P {P} · G {C} · L {F}</span>
            </span>
            <span style={{ flex: 'none', textAlign: 'right' }}>
              <span style={{ display: 'block', font: "700 22px/1 'Bricolage Grotesque', sans-serif" }}>{kcal}</span>
              <span className="petit" style={{ display: 'block' }}>kcal</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
