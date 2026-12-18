// =====================================================================
//  DÉTAIL D'UNE RECETTE : ingrédients dosés à la portion de la cliente,
//  étapes, et bouton pour la choisir pour un repas.
// =====================================================================
import { REPAS_PAR_ID } from '../data/repas.js';
import { recettePourRepas, quantiteIngredient, fr } from '../lib/calculs.js';

export default function DetailRecette({ recettes, idRecette, idRepas, objectif, fermer, choisir }) {
  const r = recettes.find((x) => x.id === idRecette);
  if (!r) return null;
  const repas = REPAS_PAR_ID[idRepas] || REPAS_PAR_ID[r.s[0]];
  const v = recettePourRepas(r, repas, objectif);

  return (
    <div className="superpose">
      <div className="pile" style={{ gap: 14 }}>
        <button type="button" onClick={fermer}
          style={{ alignSelf: 'flex-start', height: 44, padding: '0 14px 0 8px', border: 0, background: 'none', color: 'var(--violet-fonce)', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          Retour
        </button>

        {r.img && (
          <img src={r.img} alt={r.n} style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 22, display: 'block' }} />
        )}

        <div>
          <div className="surtitre">{repas.nom} · {r.t} min</div>
          <h1 className="h1" style={{ margin: '4px 0 0', fontSize: 28, lineHeight: 1.15 }}>{r.n}</h1>
          <div className="sous-titre">Portion adaptée à ton objectif : ×{fr(v.facteur)}</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
          <div style={{ background: 'var(--prune)', color: '#fff', borderRadius: 16, padding: 10 }}>
            <div style={{ fontSize: 12, color: '#E9D5FF' }}>Calories</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{v.kcal}</div>
          </div>
          <Macro titre="Prot." valeur={v.P} />
          <Macro titre="Gluc." valeur={v.C} />
          <Macro titre="Lip." valeur={v.F} />
        </div>

        <div className="carte" style={{ gap: 8 }}>
          <h2 className="h3">Ingrédients</h2>
          {r.i.map((ing) => (
            <div key={ing[0]} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 15, padding: '6px 0', borderBottom: '1px solid var(--piste)' }}>
              <span>{ing[0]}</span>
              <span style={{ fontWeight: 700, flex: 'none' }}>{quantiteIngredient(ing, v.facteur)}</span>
            </div>
          ))}
        </div>

        <div className="carte" style={{ gap: 10 }}>
          <h2 className="h3">Préparation</h2>
          {r.st.map((texte, n) => (
            <div key={n} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ flex: 'none', width: 28, height: 28, borderRadius: '50%', background: 'var(--violet-clair)', color: 'var(--violet-fonce)', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n + 1}</span>
              <span style={{ fontSize: 15, lineHeight: 1.4 }}>{texte}</span>
            </div>
          ))}
        </div>

        <div className="pile-s" style={{ gap: 8 }}>
          {r.s.map((idR) => (
            <button key={idR} type="button" className="btn btn-rose btn-grand" onClick={() => choisir(idR, r.id)}>
              Choisir pour {REPAS_PAR_ID[idR].pour}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Macro({ titre, valeur }) {
  return (
    <div style={{ background: '#fff', border: '1.5px solid var(--bordure)', borderRadius: 16, padding: 10 }}>
      <div style={{ fontSize: 12, color: 'var(--texte-2)' }}>{titre}</div>
      <div style={{ fontSize: 18, fontWeight: 700 }}>{valeur} g</div>
    </div>
  );
}
