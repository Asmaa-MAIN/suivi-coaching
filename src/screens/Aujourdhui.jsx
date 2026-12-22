// =====================================================================
//  ÉCRAN AUJOURD'HUI : anneau des calories, macros, menu en 4 repas,
//  case « mangé », bouton « Remplacer », ajout d'un extra.
// =====================================================================
import { useState } from 'react';
import { REPAS } from '../data/repas.js';
import { recettePourRepas, fr } from '../lib/calculs.js';
import { useFeter } from '../components/Celebration.jsx';
import { messageRepas, messageJourneeFinie, noterJourActif } from '../lib/encouragements.js';

const CIRCONFERENCE = 351.86; // périmètre du cercle de l'anneau (rayon 56)

export default function Aujourdhui({ recettes, prenom, plan, choix, journal, setJournal, remplacerRepas, ouvrirRecette }) {
  const [extraSaisi, setExtraSaisi] = useState('');
  const feter = useFeter();

  // Le menu du jour : pour chaque repas, la recette choisie avec sa portion ajustée
  const menu = REPAS.map((repas) => {
    // Recette choisie ; si elle n'existe plus, la recette par défaut ou la première possible
    const recette = recettes.find((r) => r.id === choix[repas.id])
      || recettes.find((r) => r.id === repas.defaut)
      || recettes.find((r) => r.s.includes(repas.id));
    const valeurs = recettePourRepas(recette, repas, plan.objectif);
    return { repas, recette, ...valeurs, mange: !!journal.mange[repas.id] };
  });

  // Totaux de ce qui a été coché « mangé »
  const somme = (cle) => menu.reduce((total, m) => total + (m.mange ? m[cle] : 0), 0);
  const consomme = somme('kcal') + (journal.extra || 0);
  const reste = plan.objectif - consomme;
  const ratio = Math.max(0, Math.min(1, consomme / plan.objectif));

  const macros = [
    { libelle: 'Protéines', actuel: somme('P'), but: plan.proteines, couleur: '#C8206F' },
    { libelle: 'Glucides', actuel: somme('C'), but: plan.glucides, couleur: '#6C3FD1' },
    { libelle: 'Lipides', actuel: somme('F'), but: plan.lipides, couleur: '#E58BB8' },
  ];

  const basculerMange = (idRepas) => {
    const coche = !journal.mange[idRepas];
    setJournal((j) => ({ ...j, mange: { ...j.mange, [idRepas]: coche } }));
    if (!coche) return; // on décoche : pas de message

    // Un petit mot doux à chaque repas, et une fête quand les 4 sont cochés
    noterJourActif();
    const tousCoches = REPAS.every((r) => r.id === idRepas || journal.mange[r.id]);
    if (tousCoches) {
      feter({ grand: true, emoji: '🥳', titre: 'Journée réussie !', texte: messageJourneeFinie(prenom), bouton: 'Merci 💖' });
    } else {
      const restants = REPAS.filter((r) => r.id !== idRepas && !journal.mange[r.id]).length;
      feter({ titre: messageRepas(idRepas, prenom), texte: `Encore ${restants} repas et ta journée est bouclée.` });
    }
  };

  const ajouterExtra = () => {
    const v = parseInt(extraSaisi, 10);
    if (v > 0) {
      setJournal((j) => ({ ...j, extra: (j.extra || 0) + v }));
      setExtraSaisi('');
    }
  };

  // « Jeudi 18 décembre »
  const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const dateAffichee = date.charAt(0).toUpperCase() + date.slice(1);

  return (
    <div className="pile">
      <div>
        <div className="date">{dateAffichee}</div>
        <h1 className="h1">Bonjour {prenom || 'toi'}</h1>
      </div>

      {/* --- Anneau des calories --- */}
      <div className="carte-heros" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ position: 'relative', width: 132, height: 132, flex: 'none' }}>
          <svg viewBox="0 0 140 140" width="132" height="132" aria-hidden="true">
            <circle cx="70" cy="70" r="56" fill="none" stroke="#5A2D7A" strokeWidth="14" />
            <circle cx="70" cy="70" r="56" fill="none" stroke="var(--rose-anneau)" strokeWidth="14" strokeLinecap="round"
              strokeDasharray={`${(ratio * CIRCONFERENCE).toFixed(1)} ${CIRCONFERENCE}`} transform="rotate(-90 70 70)"
              style={{ transition: 'stroke-dasharray .4s ease' }} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ font: "700 30px/1 'Bricolage Grotesque', sans-serif" }}>{Math.abs(reste)}</span>
            <span style={{ fontSize: 12, color: '#E9D5FF', marginTop: 2 }}>{reste >= 0 ? 'kcal restantes' : 'kcal en trop'}</span>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Chiffre titre="Objectif du jour" valeur={plan.objectif + ' kcal'} />
          <Chiffre titre="Déjà mangé" valeur={consomme + ' kcal'} />
        </div>
      </div>

      {/* --- Barres des macros --- */}
      <div className="carte">
        {macros.map((m) => (
          <div key={m.libelle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 500 }}>
              <span>{m.libelle}</span>
              <span style={{ color: 'var(--texte-2)' }}>{m.actuel} / {m.but} g</span>
            </div>
            <div style={{ height: 10, borderRadius: 6, background: 'var(--piste)', marginTop: 6, overflow: 'hidden' }}>
              <div style={{ height: '100%', borderRadius: 6, background: m.couleur, width: Math.min(100, Math.round((100 * m.actuel) / Math.max(1, m.but))) + '%', transition: 'width .4s ease' }} />
            </div>
          </div>
        ))}
      </div>

      {/* --- Menu du jour --- */}
      <div className="pile-s">
        <h2 className="h2">Ton menu du jour</h2>
        {menu.map((m) => (
          <div key={m.repas.id} className="carte" style={{ padding: 14, gap: 10, borderColor: m.mange ? 'var(--rose)' : 'var(--bordure)' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <button
                type="button" aria-label="Marquer comme mangé" aria-pressed={m.mange} className={m.mange ? 'coche-pop' : undefined}
                onClick={() => basculerMange(m.repas.id)}
                style={{ flex: 'none', width: 44, height: 44, borderRadius: '50%', border: '2px solid var(--rose)', background: m.mange ? 'var(--rose)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}
              >
                {m.mange && (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                )}
              </button>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="surtitre">{m.repas.nom}</div>
                <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.25 }}>{m.recette.n}</div>
                <div style={{ fontSize: 13, color: 'var(--texte-2)', marginTop: 2 }}>
                  Portion ×{fr(m.facteur)} · {m.recette.t} min · P {m.P} · G {m.C} · L {m.F}
                </div>
              </div>
              <div style={{ textAlign: 'right', flex: 'none' }}>
                <div style={{ font: "700 20px/1 'Bricolage Grotesque', sans-serif" }}>{m.kcal}</div>
                <div className="petit">kcal</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-doux" style={{ flex: 1 }} onClick={() => ouvrirRecette(m.recette.id, m.repas.id)}>Voir la recette</button>
              <button type="button" className="btn btn-contour" style={{ flex: 1 }} onClick={() => remplacerRepas(m.repas.id)}>Remplacer</button>
            </div>
          </div>
        ))}
      </div>

      {/* --- Extra hors menu --- */}
      <div className="carte-pointillee">
        <div style={{ fontSize: 15, fontWeight: 700 }}>Un extra hors menu ?</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            className="input" style={{ flex: 1 }} type="number" inputMode="numeric"
            placeholder="Calories (kcal)" aria-label="Calories de l'extra"
            value={extraSaisi} onChange={(e) => setExtraSaisi(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && ajouterExtra()}
          />
          <button type="button" className="btn btn-rose" style={{ height: 48, padding: '0 18px', fontSize: 15 }} onClick={ajouterExtra}>Ajouter</button>
        </div>
        {journal.extra > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, color: 'var(--texte-2)' }}>
            <span>{journal.extra} kcal d'extras ajoutées</span>
            <button type="button" className="btn btn-lien" onClick={() => setJournal((j) => ({ ...j, extra: 0 }))}>Effacer</button>
          </div>
        )}
      </div>

      <div className="mention">Estimations indicatives. Ne remplace pas l'avis d'un professionnel de santé.</div>
    </div>
  );
}

function Chiffre({ titre, valeur }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: '#E9D5FF' }}>{titre}</div>
      <div style={{ font: "700 20px/1.1 'Bricolage Grotesque', sans-serif" }}>{valeur}</div>
    </div>
  );
}
