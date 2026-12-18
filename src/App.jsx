// =====================================================================
//  APP : choisit quoi afficher.
//  - Supabase pas encore configuré (config.js vide) -> mode démo
//  - pas connectée        -> écran de connexion
//  - pas encore accepté   -> écran de consentement RGPD
//  - sinon                -> l'app
// =====================================================================
import { useEffect, useState } from 'react';
import Interface from './Interface.jsx';
import Connexion from './screens/Connexion.jsx';
import Consentement from './screens/Consentement.jsx';
import { supabase, estConfigure } from './lib/supabase.js';
import { useDonneesLocales, useDonneesSupabase } from './lib/donnees.js';

export default function App() {
  return estConfigure ? <AppConnectee /> : <AppDemo />;
}

function AppDemo() {
  return <Interface donnees={useDonneesLocales()} compte={null} />;
}

function AppConnectee() {
  const [session, setSession] = useState(undefined); // undefined = on ne sait pas encore

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_evenement, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <Chargement />;
  if (!session) return <Connexion />;
  // key : si une autre personne se connecte, tout est rechargé
  return <EspaceCliente key={session.user.id} session={session} />;
}

function EspaceCliente({ session }) {
  const donnees = useDonneesSupabase(session.user.id);
  const deconnecter = () => supabase.auth.signOut();

  // RGPD : supprime le compte et toutes les données (journal, poids...)
  const supprimerCompte = async () => {
    const { error } = await supabase.rpc('supprimer_mon_compte');
    if (error) { console.error(error); return false; }
    await supabase.auth.signOut();
    return true;
  };

  if (!donnees.pret) return <Chargement message={donnees.erreur} />;
  if (!donnees.consentement) return <Consentement accepter={donnees.accepterConsentement} deconnecter={deconnecter} />;
  return <Interface donnees={donnees} compte={{ email: session.user.email, deconnecter, supprimerCompte }} />;
}

function Chargement({ message }) {
  return (
    <div className="app" style={{ alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
      <div style={{ font: "700 22px/1.2 'Bricolage Grotesque', sans-serif" }}>{message ? 'Oups' : 'Chargement…'}</div>
      {message && <div className="sous-titre">{message}</div>}
    </div>
  );
}
