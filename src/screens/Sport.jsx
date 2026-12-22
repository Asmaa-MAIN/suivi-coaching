// =====================================================================
//  ÉCRAN SPORT : le programme de la semaine, séance par séance,
//  avec « Remplacer » sur chaque exercice et une case « fait » qui
//  encourage et montre l'exercice suivant.
// =====================================================================
import { useState } from 'react';
import { construireProgramme, exerciceSuivant } from '../lib/programme.js';
import { lienVideo } from '../lib/mediasExercices.js';
import PhotosAnimees from '../components/PhotosAnimees.jsx';
import { useFeter } from '../components/Celebration.jsx';
import { useStockage, cleDuJour } from '../lib/stockage.js';
import { messageExerciceFini, messageSeanceFinie, noterJourActif } from '../lib/encouragements.js';

// Lundi de la semaine en cours : les cases « fait » repartent à zéro chaque lundi
function cleSemaine() {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return cleDuJour(d);
}

const NOM_LIEU = { S: 'Salle', M: 'Maison' };

export default function Sport({ profil, exercices, remplacements, setRemplacements }) {
  const [ouverte, setOuverte] = useState(0); // séance dépliée (-1 = aucune)
  const [photo, setPhoto] = useState(null); // { img, nom } quand une photo est agrandie
  const programme = construireProgramme(profil, exercices, remplacements);
  const parId = Object.fromEntries(exercices.map((e) => [e.id, e]));
  const feter = useFeter();
  // Exercices faits cette semaine : { clé: true } (gardé dans le téléphone)
  const [faits, setFaits] = useStockage('sport-faits-' + cleSemaine(), {});

  // Le prochain exercice pas encore fait d'une séance
  const prochain = (seance, sauf = null, f = faits) => seance.exos.find((x) => x.cle !== sauf && !f[x.cle]);

  const basculerFait = (seance, cle) => {
    const coche = !faits[cle];
    const nouveaux = { ...faits, [cle]: coche };
    setFaits(nouveaux);
    if (!coche) return;
    noterJourActif();

    const suivant = prochain(seance, cle, nouveaux);
    if (!suivant) {
      feter({ grand: true, emoji: '🏆', titre: 'Séance terminée !', texte: messageSeanceFinie(profil.name), bouton: 'Trop fière de moi 💪' });
      return;
    }
    const restants = seance.exos.filter((x) => !nouveaux[x.cle]).length;
    feter({ titre: messageExerciceFini(restants), texte: `Prochain : ${parId[suivant.id]?.nom}` });
    // On fait défiler l'écran jusqu'à l'exercice suivant
    setTimeout(() => document.getElementById('exo-' + suivant.cle)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 350);
  };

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
          const nbFaits = seance.exos.filter((x) => faits[x.cle]).length;
          const minutes = 5 + seance.exos.reduce((total, e) => total + (e.muscle === 'Cardio' ? 20 : 8), 0);
          return (
            <div key={si} style={{ background: '#fff', border: '1.5px solid var(--bordure)', borderRadius: 22, overflow: 'hidden' }}>
              <button type="button" aria-expanded={estOuverte} onClick={() => setOuverte(estOuverte ? -1 : si)}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', background: '#fff', border: 0, padding: 14, color: 'var(--texte)' }}>
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span className="surtitre">Séance {si + 1} · {seance.jour}</span>
                  <span style={{ font: "700 19px/1.2 'Bricolage Grotesque', sans-serif" }}>{seance.titre}</span>
                  <span style={{ fontSize: 13, color: 'var(--texte-2)' }}>
                    {NOM_LIEU[seance.lieu]} · ≈ {minutes} min · {nbFaits === seance.exos.length
                      ? <b style={{ color: 'var(--rose)' }}>Terminée ✓</b>
                      : nbFaits > 0 ? <b style={{ color: 'var(--violet)' }}>{nbFaits} / {seance.exos.length} faits</b> : `${seance.exos.length} exercices`}
                  </span>
                </span>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--violet)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                  style={{ flex: 'none', transform: estOuverte ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}><path d="M6 9l6 6 6-6" /></svg>
              </button>

              {estOuverte && (
                <div style={{ padding: '0 14px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {seance.exos.map((e) => {
                    const exo = parId[e.id];
                    const fait = !!faits[e.cle];
                    const aSuivre = !fait && e.cle === prochain(seance)?.cle;
                    return (
                      <div key={e.cle} id={'exo-' + e.cle}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, background: fait ? '#fff' : 'var(--fond)', borderRadius: 16, padding: 10,
                          border: '1.5px solid ' + (fait ? 'var(--rose)' : aSuivre ? 'var(--violet)' : 'transparent'), transition: 'border-color .3s, background .3s' }}>
                        {/* Case « fait » : un encouragement et on passe au suivant */}
                        <button type="button" aria-label={`Exercice fait : ${exo.nom}`} aria-pressed={fait} className={fait ? 'coche-pop' : undefined}
                          onClick={() => basculerFait(seance, e.cle)}
                          style={{ flex: 'none', width: 40, height: 40, borderRadius: '50%', border: '2px solid var(--rose)', background: fait ? 'var(--rose)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                          {fait && (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                          )}
                        </button>
                        {/* Illustration de l'exercice : touche pour la voir en grand */}
                        <button type="button" aria-label={`Comment faire : ${exo.nom}`} onClick={() => setPhoto(exo)}
                          style={{ flex: 'none', width: 72, height: 52, padding: 0, border: 0, borderRadius: 12, overflow: 'hidden', background: exo.photos.length ? '#fff' : 'var(--violet-clair)', color: 'var(--violet-fonce)', fontSize: 11, fontWeight: 700, opacity: fait ? 0.6 : 1 }}>
                          {exo.photos.length ? <PhotosAnimees photos={exo.photos} entiere /> : 'Vidéo'}
                        </button>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: aSuivre ? 'var(--violet)' : 'var(--violet-fonce)' }}>
                            {e.muscle}{aSuivre && ' · À toi !'}
                          </div>
                          <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.25, textDecoration: fait ? 'line-through' : 'none', textDecorationColor: 'var(--rose)' }}>{exo.nom}</div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                            <span style={{ fontSize: 13, color: 'var(--texte-2)' }}>{exo.series}</span>
                            <button type="button" className="btn btn-lien" style={{ height: 30, fontSize: 13, padding: '0 4px' }} aria-label={`Remplacer ${exo.nom}`}
                              onClick={() => remplacer(seance, e.cle)}>Remplacer</button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Fiche « comment faire » : illustration en grand + lien vers des vidéos */}
      {photo && (
        <div role="dialog" aria-label={photo.nom} onClick={() => setPhoto(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 20, background: 'rgba(30, 8, 45, .88)', padding: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div onClick={(ev) => ev.stopPropagation()}
            style={{ width: '100%', maxWidth: 440, background: '#fff', borderRadius: 28, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, color: 'var(--texte)' }}>
            {photo.photos.length > 0 && (
              <div style={{ borderRadius: 20, overflow: 'hidden', aspectRatio: '5 / 3', background: '#fff', border: '1px solid var(--piste)' }}>
                <PhotosAnimees photos={photo.photos} legendes entiere />
              </div>
            )}
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--violet-fonce)' }}>{photo.muscle}</div>
              <div style={{ font: "700 22px/1.2 'Bricolage Grotesque', sans-serif" }}>{photo.nom}</div>
              <div style={{ fontSize: 14, color: 'var(--texte-2)' }}>{photo.series}</div>
            </div>
            <a href={lienVideo(photo.nom)} target="_blank" rel="noopener noreferrer" className="btn btn-rose btn-grand"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, textDecoration: 'none' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              Voir des vidéos de l'exercice
            </a>
            <button type="button" className="btn btn-contour" onClick={() => setPhoto(null)}>Fermer</button>
          </div>
        </div>
      )}
    </div>
  );
}
