// =====================================================================
//  FORMULAIRE : ajouter une recette (espace coach)
//  Les quantités et macros sont celles d'UNE portion de base :
//  l'app agrandit ou réduit ensuite la portion pour chaque cliente.
// =====================================================================
import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { kcalRecette } from '../lib/calculs.js';

const REPAS = [['breakfast', 'Petit-déj'], ['lunch', 'Déjeuner'], ['snack', 'Collation'], ['dinner', 'Dîner']];
const UNITES = ['g', 'ml', 'pc', 'c.c.', 'c.s.'];

// « Flocons d'avoine ; 50 ; g » -> ["Flocons d'avoine", 50, "g"]
function lireIngredients(texte) {
  return texte.split('\n').map((l) => l.trim()).filter(Boolean).map((ligne) => {
    const [nom, qte, unite] = ligne.split(';').map((x) => (x || '').trim());
    const u = UNITES.includes(unite) ? unite : 'g';
    return [nom, parseFloat(String(qte).replace(',', '.')) || 1, u];
  });
}

export default function FormRecette({ fermer, apres }) {
  const [f, setF] = useState({ nom: '', temps: '10', repas: [], p: '', c: '', l: '', ingredients: '', etapes: '' });
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);
  const champ = (cle) => (e) => setF((x) => ({ ...x, [cle]: e.target.value }));
  const nombre = (v) => parseFloat(String(v).replace(',', '.'));
  const basculerRepas = (id) => setF((x) => ({ ...x, repas: x.repas.includes(id) ? x.repas.filter((r) => r !== id) : [...x.repas, id] }));

  const macrosOk = [f.p, f.c, f.l].every((v) => Number.isFinite(nombre(v)));
  const kcal = macrosOk ? Math.round(kcalRecette({ p: nombre(f.p), c: nombre(f.c), f: nombre(f.l) })) : null;

  const enregistrer = async (e) => {
    e.preventDefault();
    if (!f.nom.trim()) return setErreur('Donne un nom à la recette.');
    if (f.repas.length === 0) return setErreur('Choisis au moins un repas.');
    if (!macrosOk) return setErreur('Remplis les protéines, glucides et lipides (en grammes).');
    setOccupe(true); setErreur('');
    const { error } = await supabase.from('recettes').insert({
      nom: f.nom.trim(),
      temps: parseInt(f.temps, 10) || 10,
      repas: f.repas,
      p: nombre(f.p), c: nombre(f.c), f: nombre(f.l),
      ingredients: lireIngredients(f.ingredients),
      etapes: f.etapes.split('\n').map((l) => l.trim()).filter(Boolean),
    });
    setOccupe(false);
    if (error) { console.error(error); return setErreur("La recette n'a pas pu être enregistrée. Réessaie."); }
    apres(); fermer();
  };

  return (
    <form className="pile-s" onSubmit={enregistrer}>
      <h2 className="h2">Nouvelle recette</h2>
      <div className="carte">
        <label className="champ">Nom de la recette
          <input className="input" value={f.nom} onChange={champ('nom')} placeholder="Ex. Bowl poulet-patate douce" />
        </label>
        <label className="champ">Temps de préparation (min)
          <input className="input" type="number" inputMode="numeric" value={f.temps} onChange={champ('temps')} />
        </label>
        <div>
          <div className="label-groupe">Pour quel(s) repas ?</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
            {REPAS.map(([id, nom]) => (
              <button key={id} type="button" className="pastille" aria-pressed={f.repas.includes(id)} onClick={() => basculerRepas(id)}>{nom}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="carte">
        <div className="label-groupe" style={{ marginBottom: 0 }}>Macros pour 1 portion de base (en g)</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
          <label className="champ">Protéines<input className="input" inputMode="decimal" value={f.p} onChange={champ('p')} /></label>
          <label className="champ">Glucides<input className="input" inputMode="decimal" value={f.c} onChange={champ('c')} /></label>
          <label className="champ">Lipides<input className="input" inputMode="decimal" value={f.l} onChange={champ('l')} /></label>
        </div>
        {kcal !== null && <div style={{ fontSize: 14, fontWeight: 700 }}>≈ {kcal} kcal par portion de base</div>}
      </div>

      <div className="carte">
        <label className="champ">Ingrédients (un par ligne : nom ; quantité ; unité)
          <textarea className="input" rows={5} style={{ height: 'auto', padding: 12, lineHeight: 1.4 }} value={f.ingredients} onChange={champ('ingredients')}
            placeholder={"Blanc de poulet ; 120 ; g\nPatate douce ; 150 ; g\nHuile d'olive ; 1 ; c.c."} />
        </label>
        <div className="petit">Unités possibles : g, ml, pc (pièce), c.c., c.s.</div>
        <label className="champ">Étapes (une par ligne)
          <textarea className="input" rows={4} style={{ height: 'auto', padding: 12, lineHeight: 1.4 }} value={f.etapes} onChange={champ('etapes')}
            placeholder={"Fais cuire la patate douce 15 minutes.\nFais dorer le poulet.\nMélange le tout."} />
        </label>
      </div>

      {erreur && <div role="alert" style={{ color: 'var(--rose)', fontWeight: 700, fontSize: 14 }}>{erreur}</div>}
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="btn btn-contour btn-grand" style={{ flex: 1 }} onClick={fermer}>Annuler</button>
        <button type="submit" className="btn btn-rose btn-grand" style={{ flex: 1 }} disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  );
}
