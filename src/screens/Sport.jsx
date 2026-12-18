// =====================================================================
//  ÉCRAN SPORT : le programme de la semaine, séance par séance,
//  avec « Remplacer » sur chaque exercice.
// =====================================================================
import { useState } from 'react';
import { construireProgramme, exerciceSuivant } from '../lib/programme.js';

const NOM_LIEU = { S: 'Salle', M: 'Maison' };

export default function Sport({ profil, exercices, remplacements, setRemplacements }) {
  const [ouverte, setOuverte] = useState(0); // séance dépliée (-1 = aucune)
  const programme = construireProgramme(profil, exercices, remplacements);
  const parId = Object.fromEntries(exercices.map((e) => [e.id, e]));

  const remplacer = (seance, cle) => {
    const id = exerciceSuivant(seance, cle);
    if (id) setRemplacements((r) => ({ ...r, [cle]: id }));
  };

  const ou = profil.where === 'gym' ? 'à la salle' : profil.where === 'home' ? 'à la maison' : 'en alternant salle et maison';

  return (
    <div className="pile" style={{ gap: 14 }}>
      <div>
        <h1 className="h1" style={{ marginTop: 0 }}>Mon programme</h1>
        <div className="sous-titre">{profil.sessions} séances par semaine, {ou}. Remplace un exercice en un clic.</div>
      </div>

      <div className="pile-s">
        {programme.map((seance, si) => {
          const estOuverte = ouverte === si;
          const minutes = 5 + seance.exos.reduce((total, e) => total + (e.muscle === 'Cardio' ? 20 : 8), 0);
          return (
            <div key={si} style={{ background: '#fff', border: '1.5px solid var(--bordure)', borderRadius: 22, overflow: 'hidden' }}>
              <button type="button" aria-expanded={estOuverte} onClick={() => setOuverte(estOuverte ? -1 : si)}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', background: '#fff', border: 0, padding: 14, color: 'var(--texte)' }}>
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span className="surtitre">Séance {si + 1} · {seance.jour}</span>
                  <span style={{ font: "700 19px/1.2 'Bricolage Grotesque', sans-serif" }}>{seance.titre}</span>
                  <span style={{ fontSize: 13, color: 'var(--texte-2)' }}>{NOM_LIEU[seance.lieu]} · ≈ {minutes} min · {seance.exos.length} exercices</span>
                </span>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--violet)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                  style={{ flex: 'none', transform: estOuverte ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}><path d="M6 9l6 6 6-6" /></svg>
              </button>

              {estOuverte && (
                <div style={{ padding: '0 14px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {seance.exos.map((e) => {
                    const exo = parId[e.id];
                    return (
                      <div key={e.cle} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--fond)', borderRadius: 16, padding: '10px 10px 10px 14px' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--violet-fonce)' }}>{e.muscle}</div>
                          <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.25 }}>{exo.nom}</div>
                          <div style={{ fontSize: 13, color: 'var(--texte-2)' }}>{exo.series}</div>
                        </div>
                        <button type="button" className="btn btn-contour" style={{ flex: 'none', fontSize: 13 }} aria-label={`Remplacer ${exo.nom}`}
                          onClick={() => remplacer(seance, e.cle)}>Remplacer</button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
