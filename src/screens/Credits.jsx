// Crédits des photos libres utilisées dans l'app (obligatoire pour leur licence).
import { PHOTOS_RECETTES } from '../data/creditsPhotos.js';
import { RECETTES } from '../data/recettes.js';

export default function Credits({ fermer }) {
  const nom = (id) => RECETTES.find((r) => r.id === id)?.n || id;
  return (
    <div className="superpose">
      <div className="pile" style={{ gap: 14 }}>
        <button type="button" className="btn btn-lien" style={{ alignSelf: 'flex-start', color: 'var(--violet-fonce)', fontSize: 15 }} onClick={fermer}>← Retour</button>
        <h1 className="h1" style={{ marginTop: 0, fontSize: 28 }}>Crédits photos</h1>
        <div className="carte" style={{ fontSize: 14, lineHeight: 1.5 }}>
          <div><b>Exercices</b> : photos de la base « free-exercise-db », dans le domaine public.</div>
          <div><b>Recettes</b> : photos d'illustration de Wikimedia Commons. Le plat montré peut varier un peu de la recette.</div>
        </div>
        <div className="carte" style={{ gap: 8 }}>
          {Object.entries(PHOTOS_RECETTES).map(([id, c]) => (
            <div key={id} style={{ fontSize: 13, lineHeight: 1.4, paddingBottom: 8, borderBottom: '1px solid var(--piste)' }}>
              <b>{nom(id)}</b> : photo de {c.auteur} ({c.licence}),{' '}
              <a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.fichier)}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--violet-fonce)' }}>source</a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
