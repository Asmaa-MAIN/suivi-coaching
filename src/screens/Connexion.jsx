// =====================================================================
//  CONNEXION PAR E-MAIL (sans mot de passe)
//  1. la cliente tape son e-mail  2. elle reçoit un lien  3. elle clique dessus
//  (Pour envoyer un code à la place, il faudra un service d'e-mail perso.)
// =====================================================================
import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import InstallerApp from '../components/InstallerApp.jsx';

export default function Connexion() {
  const [email, setEmail] = useState('');
  const [etape, setEtape] = useState('email'); // 'email' puis 'envoye'
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState('');

  const envoyerLien = async (e) => {
    e.preventDefault();
    setOccupe(true); setMessage('');
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: {
        shouldCreateUser: true,
        // Le lien de l'e-mail ramène vers l'app
        emailRedirectTo: window.location.origin,
      } });
    setOccupe(false);
    if (error) {
      console.error(error);
      setMessage(error.status === 429
        ? 'Trop de demandes. Attends quelques minutes avant de redemander un e-mail.'
        : "L'e-mail n'a pas pu être envoyé. Vérifie ton adresse e-mail.");
      return;
    }
    setEtape('envoye');
  };


  return (
    <div className="app">
      <main className="contenu" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="pile">
          <div className="carte-heros" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: '#FFB3DA' }}>Ton suivi avec ta coach</div>
            <h1 style={{ margin: 0, font: "700 32px/1.1 'Bricolage Grotesque', sans-serif" }}>Calories, repas et sport, au même endroit.</h1>
          </div>

          {etape === 'email' ? (
            <form className="carte" onSubmit={envoyerLien}>
              <label className="champ">Ton adresse e-mail
                <input className="input" type="email" autoComplete="email" required placeholder="prenom@exemple.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <button type="submit" className="btn btn-rose btn-grand" disabled={occupe}>
                {occupe ? 'Envoi…' : 'Recevoir mon lien de connexion'}
              </button>
              <div className="petit">Pas de mot de passe : on t'envoie un lien de connexion par e-mail.</div>
            </form>
          ) : (
            <div className="carte">
              <div style={{ fontSize: 15, lineHeight: 1.5 }}>
                On t'a envoyé un e-mail à <b>{email}</b>.
                Ouvre-le et clique sur le lien : tu arriveras directement dans l'app, connectée.
              </div>
              <div className="petit">Rien reçu ? Regarde dans les spams, puis attends 1 à 2 minutes avant de redemander.</div>
              <button type="button" className="btn btn-contour" onClick={() => { setEtape('email'); setMessage(''); }}>
                Changer d'adresse ou renvoyer l'e-mail
              </button>
            </div>
          )}

          {message && <div role="alert" style={{ color: 'var(--rose)', fontWeight: 700, fontSize: 14 }}>{message}</div>}

          <InstallerApp />
        </div>
      </main>
    </div>
  );
}
