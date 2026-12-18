// =====================================================================
//  FORMULAIRE : ajouter un exercice (espace coach)
//  Le muscle doit être l'un de ceux utilisés par les programmes.
// =====================================================================
import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import Pastilles from '../components/Pastilles.jsx';

const MUSCLES = ['Fessiers', 'Jambes', 'Dos', 'Pectoraux', 'Épaules', 'Bras', 'Abdos', 'Cardio'];

export default function FormExercice({ fermer, apres }) {
  const [f, setF] = useState({ muscle: 'Fessiers', nom: '', lieu: 'B', series: '3 × 12' });
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);
  const maj = (cle) => (v) => setF((x) => ({ ...x, [cle]: v }));

  const enregistrer = async (e) => {
    e.preventDefault();
    if (!f.nom.trim()) return setErreur("Donne un nom à l'exercice.");
    if (!f.series.trim()) return setErreur('Indique les séries (ex. 3 × 12 ou 20 min).');
    setOccupe(true); setErreur('');
    const { error } = await supabase.from('exercices').insert({ muscle: f.muscle, nom: f.nom.trim(), lieu: f.lieu, series: f.series.trim() });
    setOccupe(false);
    if (error) { console.error(error); return setErreur("L'exercice n'a pas pu être enregistré. Réessaie."); }
    apres(); fermer();
  };

  return (
    <form className="pile-s" onSubmit={enregistrer}>
      <h2 className="h2">Nouvel exercice</h2>
      <div className="carte" style={{ gap: 14 }}>
        <div>
          <div className="label-groupe">Muscle travaillé</div>
          <Pastilles colonnes={4} style={{ fontSize: 13, padding: '6px 2px' }} options={MUSCLES.map((m) => [m, m])} valeur={f.muscle} onChange={maj('muscle')} />
        </div>
        <label className="champ">Nom de l'exercice
          <input className="input" value={f.nom} onChange={(e) => maj('nom')(e.target.value)} placeholder="Ex. Hip thrust unilatéral" />
        </label>
        <div>
          <div className="label-groupe">Où ?</div>
          <Pastilles colonnes={3} style={{ padding: '6px 4px' }} options={[['S', 'Salle'], ['M', 'Maison'], ['B', 'Les deux']]} valeur={f.lieu} onChange={maj('lieu')} />
        </div>
        <label className="champ">Séries et répétitions
          <input className="input" value={f.series} onChange={(e) => maj('series')(e.target.value)} placeholder="3 × 12 par jambe" />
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
