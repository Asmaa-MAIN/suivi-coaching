// =====================================================================
//  ÉCRAN PROFIL : infos de la cliente + son plan calorique.
//  Tout se recalcule dès qu'une info change.
// =====================================================================
import { useState } from 'react';
import Pastilles from '../components/Pastilles.jsx';
import InstallerApp from '../components/InstallerApp.jsx';
import { supabase } from '../lib/supabase.js';
import Credits from './Credits.jsx';
import { RYTHME, fr } from '../lib/calculs.js';

// estCoach : seule la coach voit les boutons − / + de l'ajustement
// compte   : { email, deconnecter, supprimerCompte } quand la cliente est connectée (null en mode démo)
export default function Profil({ profil, setProfil, plan, estCoach = true, compte = null }) {
  // Met à jour un seul champ du profil
  const maj = (cle) => (valeur) => setProfil((p) => ({ ...p, [cle]: valeur }));
  const champ = (cle) => (e) => maj(cle)(e.target.value);

  const [credits, setCredits] = useState(false);
  const coach = profil.coach || 0;
  const texteCoach = (coach > 0 ? '+' : coach < 0 ? '−' : '') + Math.abs(coach) + ' kcal par jour';

  const texteSemaines = plan.perte
    ? `≈ ${plan.semaines} semaines pour passer de ${fr(plan.poids)} à ${fr(plan.vise)} kg, à ${fr(RYTHME[profil.rate])} kg par semaine.`
    : 'Objectif de maintien : ton poids visé est égal ou supérieur à ton poids actuel.';

  return (
    <div className="pile">
      <div>
        <h1 className="h1" style={{ marginTop: 0 }}>Mon profil</h1>
        <div className="sous-titre">Tout se recalcule dès que tu modifies une info.</div>
      </div>

      {/* --- Infos personnelles --- */}
      <div className="carte">
        <label className="champ">Prénom
          <input className="input" type="text" value={profil.name} onChange={champ('name')} />
        </label>
        <div className="grille-2">
          <label className="champ">Âge
            <input className="input" type="number" inputMode="numeric" value={profil.age} onChange={champ('age')} />
          </label>
          <label className="champ">Taille (cm)
            <input className="input" type="number" inputMode="numeric" value={profil.height} onChange={champ('height')} />
          </label>
          <label className="champ">Poids actuel (kg)
            <input className="input" type="number" inputMode="decimal" value={profil.weight} onChange={champ('weight')} />
          </label>
          <label className="champ">Poids visé (kg)
            <input className="input" type="number" inputMode="decimal" value={profil.goal} onChange={champ('goal')} />
          </label>
        </div>
      </div>

      {/* --- Plan calorique (carte prune) --- */}
      <div className="carte-heros" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: '#FFB3DA' }}>Ton plan calorique</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ font: "700 46px/1 'Bricolage Grotesque', sans-serif" }}>{plan.objectif}</span>
          <span style={{ fontSize: 16, color: '#E9D5FF' }}>kcal par jour</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
          <Tuile titre="Métabolisme" valeur={plan.bmr} />
          <Tuile titre="Dépense" valeur={plan.tdee} />
          <Tuile titre="Déficit" valeur={'−' + plan.deficit} />
        </div>
        <div style={{ fontSize: 14, color: '#F3E8FF', lineHeight: 1.4 }}>{texteSemaines}</div>
        {plan.plancherAtteint && (
          <div style={{ fontSize: 13, color: '#FFD3EA' }}>Plancher de sécurité de 1 200 kcal appliqué.</div>
        )}
      </div>

      {/* --- Activité, rythme, ajustement coach --- */}
      <div className="carte" style={{ gap: 14 }}>
        <div>
          <div className="label-groupe">Niveau d'activité au quotidien</div>
          <Pastilles
            options={[['sed', 'Sédentaire'], ['light', 'Légère'], ['mod', 'Modérée'], ['high', 'Très active']]}
            valeur={profil.act} onChange={maj('act')}
          />
        </div>
        <div>
          <div className="label-groupe">Rythme de perte</div>
          <Pastilles
            colonnes={3} style={{ padding: '6px 4px' }}
            options={[['soft', 'Doux', '0,25 kg/sem'], ['mid', 'Modéré', '0,5 kg/sem'], ['firm', 'Soutenu', '0,75 kg/sem']]}
            valeur={profil.rate} onChange={maj('rate')}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>Ajustement de ta coach</div>
            <div style={{ fontSize: 13, color: 'var(--texte-2)' }}>{texteCoach}</div>
          </div>
          {/* Visible seulement pour la coach (et en mode démo) */}
          {estCoach && (
            <div style={{ display: 'flex', gap: 6, flex: 'none' }}>
              <button type="button" className="btn-carre" aria-label="Moins 50 calories" onClick={() => maj('coach')(coach - 50)}>−</button>
              <button type="button" className="btn-carre" aria-label="Plus 50 calories" onClick={() => maj('coach')(coach + 50)}>+</button>
            </div>
          )}
        </div>
      </div>

      {/* --- Entraînements --- */}
      <div className="carte" style={{ gap: 14 }}>
        <div className="surtitre" style={{ letterSpacing: '.06em' }}>Mes entraînements</div>
        <div>
          <div className="label-groupe">Séances par semaine</div>
          <Pastilles
            colonnes={5} style={{ fontSize: 16, padding: 0 }}
            options={[[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']]}
            valeur={profil.sessions} onChange={maj('sessions')}
          />
        </div>
        <div>
          <div className="label-groupe">Où t'entraînes-tu ?</div>
          <Pastilles
            colonnes={3} style={{ padding: '6px 4px' }}
            options={[['gym', 'Salle'], ['home', 'Maison'], ['mixed', 'Les deux']]}
            valeur={profil.where} onChange={maj('where')}
          />
        </div>
        <div>
          <div className="label-groupe">Ma priorité</div>
          <Pastilles
            options={[['glute', 'Fessiers & jambes'], ['upper', 'Haut du corps'], ['abs', 'Ventre'], ['bal', 'Équilibré']]}
            valeur={profil.prio} onChange={maj('prio')}
          />
        </div>
      </div>

      <div className="mention">
        Estimations indicatives (formule Mifflin-St Jeor). Ne remplace pas l'avis d'un professionnel de santé.
      </div>

      <InstallerApp />

      {compte && <MonCompte compte={compte} />}

      <button type="button" className="btn btn-lien" style={{ alignSelf: 'center', color: 'var(--texte-2)', fontSize: 13 }} onClick={() => setCredits(true)}>Crédits photos</button>
      {credits && <Credits fermer={() => setCredits(false)} />}
    </div>
  );
}

// Bloc « Mon compte » : déconnexion et suppression du compte (RGPD)
function MonCompte({ compte }) {
  const [confirmer, setConfirmer] = useState(false);
  const [echec, setEchec] = useState(false);

  const supprimer = async () => {
    const ok = await compte.supprimerCompte();
    if (!ok) setEchec(true);
  };

  return (
    <div className="carte">
      <div className="surtitre" style={{ letterSpacing: '.06em' }}>Mon compte</div>
      <div style={{ fontSize: 14, color: 'var(--texte-2)' }}>Connectée avec {compte.email}</div>
      <ChoisirMotDePasse />
      <button type="button" className="btn btn-contour" onClick={compte.deconnecter}>Me déconnecter</button>
      {!confirmer ? (
        <button type="button" className="btn btn-lien" style={{ alignSelf: 'flex-start' }} onClick={() => setConfirmer(true)}>
          Supprimer mon compte et mes données
        </button>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, background: 'var(--fond)', borderRadius: 16, padding: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>Tout sera effacé définitivement : profil, journal, poids. Tu es sûre ?</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-contour" style={{ flex: 1 }} onClick={() => setConfirmer(false)}>Annuler</button>
            <button type="button" className="btn btn-rose" style={{ flex: 1 }} onClick={supprimer}>Oui, supprimer</button>
          </div>
          {echec && <div role="alert" style={{ color: 'var(--rose)', fontSize: 13, fontWeight: 700 }}>La suppression n'a pas marché. Réessaie ou écris à ta coach.</div>}
        </div>
      )}
    </div>
  );
}

function Tuile({ titre, valeur }) {
  return (
    <div style={{ background: 'var(--prune-2)', borderRadius: 14, padding: 10 }}>
      <div style={{ fontSize: 12, color: '#E9D5FF' }}>{titre}</div>
      <div style={{ fontSize: 17, fontWeight: 700 }}>{valeur}</div>
    </div>
  );
}

// Choisir ou changer son mot de passe (pour se connecter sans attendre d'e-mail)
function ChoisirMotDePasse() {
  const [ouvert, setOuvert] = useState(false);
  const [mdp, setMdp] = useState('');
  const [etat, setEtat] = useState(''); // '', 'ok', ou un message d'erreur

  const enregistrer = async () => {
    if (mdp.length < 8) return setEtat('8 caractères minimum.');
    const { error } = await supabase.auth.updateUser({ password: mdp });
    if (error) { console.error(error); return setEtat("Le mot de passe n'a pas pu être enregistré. Réessaie."); }
    setEtat('ok'); setMdp(''); setOuvert(false);
  };

  if (!ouvert) {
    return (
      <>
        {etat === 'ok' && <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--violet-fonce)' }}>Mot de passe enregistré.</div>}
        <button type="button" className="btn btn-contour" onClick={() => { setOuvert(true); setEtat(''); }}>Choisir mon mot de passe</button>
      </>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <label className="champ">Nouveau mot de passe (8 caractères minimum)
        <input className="input" type="password" autoComplete="new-password" value={mdp} onChange={(e) => setMdp(e.target.value)} />
      </label>
      {etat && etat !== 'ok' && <div role="alert" style={{ color: 'var(--rose)', fontSize: 13, fontWeight: 700 }}>{etat}</div>}
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="btn btn-contour" style={{ flex: 1 }} onClick={() => setOuvert(false)}>Annuler</button>
        <button type="button" className="btn btn-rose" style={{ flex: 1 }} onClick={enregistrer}>Enregistrer</button>
      </div>
    </div>
  );
}
