// Bouton « Photo » de l'espace coach : choisir une photo dans le téléphone
// (ou en prendre une) pour une recette ou un exercice.
import { useRef, useState } from 'react';
import { envoyerPhoto, retirerPhoto } from '../lib/images.js';

// apercu : photo de démonstration à montrer quand la coach n'a pas encore mis la sienne
export default function BoutonPhoto({ table, ligne, apres, apercu = null }) {
  const champ = useRef(null);
  const [etat, setEtat] = useState(''); // '', 'envoi', 'erreur'

  const choisir = async (e) => {
    const fichier = e.target.files?.[0];
    e.target.value = '';
    if (!fichier) return;
    setEtat('envoi');
    const url = await envoyerPhoto(table, ligne.id, fichier);
    setEtat(url ? '' : 'erreur');
    if (url) apres();
  };

  const retirer = async () => { if (await retirerPhoto(table, ligne.id)) apres(); };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      {ligne.image_url
        ? <img src={ligne.image_url} alt="" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover', flex: 'none' }} />
        : apercu ? <img src={apercu} alt="" title="Photo de démonstration" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover', flex: 'none', opacity: .8 }} />
        : <div style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--piste)', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--texte-2)', fontSize: 11, textAlign: 'center' }}>Pas de photo</div>}
      <input ref={champ} type="file" accept="image/*" hidden onChange={choisir} />
      <button type="button" className="btn btn-doux" style={{ fontSize: 13 }} disabled={etat === 'envoi'} onClick={() => champ.current.click()}>
        {etat === 'envoi' ? 'Envoi…' : ligne.image_url ? 'Changer la photo' : 'Ajouter une photo'}
      </button>
      {ligne.image_url && etat !== 'envoi' && (
        <button type="button" className="btn btn-lien" style={{ fontSize: 13 }} onClick={retirer}>Retirer</button>
      )}
      {etat === 'erreur' && <span role="alert" style={{ color: 'var(--rose)', fontSize: 13, fontWeight: 700 }}>Échec, réessaie</span>}
    </div>
  );
}
