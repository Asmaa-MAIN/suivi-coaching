// =====================================================================
//  CONNEXION : e-mail + mot de passe (instantané, sans attendre d'e-mail)
//  - « Se connecter »      : pour celles qui ont déjà un compte
//  - « Créer mon compte »  : inscription en 10 secondes
//  - « Mot de passe oublié » : lien de connexion par e-mail (plus lent)
//  La connexion reste active sur le téléphone : pas besoin de la refaire.
// =====================================================================
import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import InstallerApp from '../components/InstallerApp.jsx';

const MODES = [['connexion', 'Se connecter'], ['inscription', 'Créer mon compte']];

export default function Connexion() {
  const [mode, setMode] = useState('connexion'); // connexion | inscription | oubli | envoye
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [voirMdp, setVoirMdp] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState('');

  const changerMode = (m) => { setMode(m); setMessage(''); };

  const valider = async (e) => {
    e.preventDefault();
    setOccupe(true); setMessage('');
    const identifiants = { email: email.trim(), password: mdp };

    if (mode === 'connexion') {
      const { error } = await supabase.auth.signInWithPassword(identifiants);
      if (error) {
        console.error(error);
        setMessage(error.code === 'email_not_confirmed'
          ? "Ton adresse n'est pas encore confirmée. Clique sur le lien reçu par e-mail."
          : "E-mail ou mot de passe incorrect. Pas encore de mot de passe ? Utilise « Mot de passe oublié ».");
      }
    } else if (mode === 'inscription') {
      const { data, error } = await supabase.auth.signUp({ ...identifiants, options: { emailRedirectTo: window.location.origin } });
      if (error) {
        console.error(error);
        setMessage(error.code === 'user_already_exists'
          ? 'Un compte existe déjà avec cette adresse : connecte-toi.'
          : error.code === 'weak_password' ? 'Mot de passe trop court : 8 caractères minimum.'
          : "L'inscription n'a pas marché. Vérifie ton e-mail et réessaie.");
      } else if (!data.session) {
        // Supabase demande encore de confirmer l'adresse par e-mail
        setMode('envoye');
      }
    } else if (mode === 'oubli') {
      const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false, emailRedirectTo: window.location.origin } });
      if (error) {
        console.error(error);
        setMessage(error.status === 429
          ? 'Trop de demandes. Attends quelques minutes avant de redemander un e-mail.'
          : "L'e-mail n'a pas pu être envoyé. Vérifie ton adresse.");
      } else setMode('envoye');
    }
    setOccupe(false);
    // Si c'est bon, l'app passe toute seule à l'écran suivant
  };

  return (
    <div className="app">
      <main className="contenu" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="pile">
          <div className="carte-heros" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: '#FFB3DA' }}>Ton suivi avec ta coach</div>
            <h1 style={{ margin: 0, font: "700 32px/1.1 'Bricolage Grotesque', sans-serif" }}>Calories, repas et sport, au même endroit.</h1>
          </div>

          {mode === 'envoye' ? (
            <div className="carte">
              <div style={{ fontSize: 15, lineHeight: 1.5 }}>
                On t'a envoyé un e-mail à <b>{email}</b>. Clique sur le lien qu'il contient pour entrer dans l'app.
              </div>
              <div className="petit">Rien reçu ? Regarde dans les spams. L'e-mail peut prendre quelques minutes.</div>
              <button type="button" className="btn btn-contour" onClick={() => changerMode('connexion')}>Retour</button>
            </div>
          ) : (
            <form className="carte" onSubmit={valider}>
              {mode !== 'oubli' ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: 'var(--fond)', borderRadius: 16, padding: 4 }}>
                  {MODES.map(([m, libelle]) => (
                    <button key={m} type="button" aria-pressed={mode === m} onClick={() => changerMode(m)}
                      style={{ height: 44, borderRadius: 12, border: 0, fontSize: 14, fontWeight: 700,
                        background: mode === m ? '#fff' : 'transparent', color: mode === m ? 'var(--rose)' : 'var(--texte-2)',
                        boxShadow: mode === m ? '0 1px 4px rgba(58,18,85,.12)' : 'none' }}>
                      {libelle}
                    </button>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 15, lineHeight: 1.4 }}>
                  Entre ton e-mail : on t'envoie un lien pour entrer dans l'app. Tu pourras ensuite choisir un mot de passe dans ton Profil.
                </div>
              )}

              <label className="champ">Ton adresse e-mail
                <input className="input" type="email" autoComplete="email" required placeholder="prenom@exemple.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>

              {mode !== 'oubli' && (
                <label className="champ">{mode === 'inscription' ? 'Choisis un mot de passe (8 caractères minimum)' : 'Mot de passe'}
                  <div style={{ position: 'relative' }}>
                    <input className="input" type={voirMdp ? 'text' : 'password'} required minLength={mode === 'inscription' ? 8 : undefined}
                      autoComplete={mode === 'inscription' ? 'new-password' : 'current-password'}
                      value={mdp} onChange={(e) => setMdp(e.target.value)} style={{ width: '100%', paddingRight: 92 }} />
                    <button type="button" className="btn btn-lien" onClick={() => setVoirMdp((v) => !v)}
                      style={{ position: 'absolute', right: 2, top: 2, height: 44, fontSize: 13 }}>
                      {voirMdp ? 'Masquer' : 'Afficher'}
                    </button>
                  </div>
                </label>
              )}

              <button type="submit" className="btn btn-rose btn-grand" disabled={occupe}>
                {occupe ? 'Un instant…' : mode === 'connexion' ? 'Me connecter' : mode === 'inscription' ? 'Créer mon compte' : 'Recevoir le lien'}
              </button>

              {mode === 'connexion' && (
                <button type="button" className="btn btn-lien" style={{ alignSelf: 'flex-start' }} onClick={() => changerMode('oubli')}>
                  Mot de passe oublié ?
                </button>
              )}
              {mode === 'oubli' && (
                <button type="button" className="btn btn-lien" style={{ alignSelf: 'flex-start' }} onClick={() => changerMode('connexion')}>
                  Retour
                </button>
              )}
            </form>
          )}

          {message && <div role="alert" style={{ color: 'var(--rose)', fontWeight: 700, fontSize: 14 }}>{message}</div>}

          <InstallerApp />
        </div>
      </main>
    </div>
  );
}
