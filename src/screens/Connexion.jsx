// =====================================================================
//  CONNEXION PAR E-MAIL (sans mot de passe)
//  1. la cliente tape son e-mail  2. elle reçoit un code  3. elle le tape
//  Le code marche aussi quand l'app est installée sur l'écran d'accueil.
// =====================================================================
import { useState } from 'react';
import { supabase } from '../lib/supabase.js';

export default function Connexion() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [etape, setEtape] = useState('email'); // 'email' puis 'code'
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState('');

  const envoyerCode = async (e) => {
    e.preventDefault();
    setOccupe(true); setMessage('');
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: {
        shouldCreateUser: true,
        // Si l'e-mail contient un lien au lieu d'un code, le lien ramène ici
        emailRedirectTo: window.location.origin,
      } });
    setOccupe(false);
    if (error) {
      console.error(error);
      setMessage(error.status === 429
        ? 'Trop de demandes. Attends quelques minutes avant de redemander un code.'
        : "Le code n'a pas pu être envoyé. Vérifie ton adresse e-mail.");
      return;
    }
    setEtape('code');
  };

  const verifierCode = async (e) => {
    e.preventDefault();
    setOccupe(true); setMessage('');
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
    setOccupe(false);
    if (error) { console.error(error); setMessage("Ce code ne marche pas ou a expiré. Vérifie-le ou demande un nouveau code."); }
    // si c'est bon, l'app passe toute seule à l'écran suivant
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
            <form className="carte" onSubmit={envoyerCode}>
              <label className="champ">Ton adresse e-mail
                <input className="input" type="email" autoComplete="email" required placeholder="prenom@exemple.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <button type="submit" className="btn btn-rose btn-grand" disabled={occupe}>
                {occupe ? 'Envoi…' : 'Recevoir mon code'}
              </button>
              <div className="petit">Pas de mot de passe : on t'envoie un code par e-mail.</div>
            </form>
          ) : (
            <form className="carte" onSubmit={verifierCode}>
              <div style={{ fontSize: 15, lineHeight: 1.4 }}>
                On t'a envoyé un e-mail à <b>{email}</b> (regarde aussi dans les spams).
                Clique sur le lien qu'il contient, ou tape ici le code s'il y en a un.
              </div>
              <label className="champ">Code reçu par e-mail (si tu en as un)
                <input className="input" type="text" inputMode="numeric" autoComplete="one-time-code" required
                  maxLength={10} placeholder="123456" style={{ letterSpacing: '.2em', fontSize: 20 }}
                  value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
              </label>
              <button type="submit" className="btn btn-rose btn-grand" disabled={occupe}>
                {occupe ? 'Vérification…' : 'Me connecter'}
              </button>
              <button type="button" className="btn btn-lien" style={{ alignSelf: 'flex-start' }} onClick={() => { setEtape('email'); setCode(''); setMessage(''); }}>
                Changer d'adresse ou renvoyer un code
              </button>
            </form>
          )}

          {message && <div role="alert" style={{ color: 'var(--rose)', fontWeight: 700, fontSize: 14 }}>{message}</div>}
        </div>
      </main>
    </div>
  );
}
