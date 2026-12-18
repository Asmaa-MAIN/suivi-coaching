// =====================================================================
//  BOUTON « INSTALLER L'APP » (PWA)
//  - Android / Chrome / Edge : un vrai bouton d'installation
//  - iPhone / iPad : le pas-à-pas avec le bouton Partager de Safari
//  Rien n'est affiché si l'app est déjà installée.
// =====================================================================
import { useEffect, useState } from 'react';

// L'événement d'installation peut arriver avant l'affichage du bouton : on le garde ici
let invitationEnAttente = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invitationEnAttente = e; });
}

const estInstallee = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const estIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export default function InstallerApp() {
  const [invitation, setInvitation] = useState(invitationEnAttente);
  const [installee, setInstallee] = useState(estInstallee());

  useEffect(() => {
    const surInvitation = (e) => { e.preventDefault(); invitationEnAttente = e; setInvitation(e); };
    const surInstallation = () => setInstallee(true);
    window.addEventListener('beforeinstallprompt', surInvitation);
    window.addEventListener('appinstalled', surInstallation);
    return () => {
      window.removeEventListener('beforeinstallprompt', surInvitation);
      window.removeEventListener('appinstalled', surInstallation);
    };
  }, []);

  if (installee) return null;

  const installer = async () => {
    invitation.prompt();
    const { outcome } = await invitation.userChoice;
    if (outcome === 'accepted') setInstallee(true);
    invitationEnAttente = null;
    setInvitation(null);
  };

  return (
    <div className="carte" style={{ gap: 10 }}>
      <div style={{ font: "700 18px/1.2 'Bricolage Grotesque', sans-serif" }}>Installe l'app sur ton téléphone</div>
      {invitation ? (
        <>
          <div style={{ fontSize: 14, color: 'var(--texte-2)' }}>Elle s'ouvrira comme une vraie app, depuis ton écran d'accueil.</div>
          <button type="button" className="btn btn-rose btn-grand" onClick={installer}>Installer l'app</button>
        </>
      ) : estIOS() ? (
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.6 }}>
          <li>Ouvre cette page dans <b>Safari</b>.</li>
          <li>Touche le bouton <b>Partager</b> (le carré avec une flèche vers le haut).</li>
          <li>Choisis <b>« Sur l'écran d'accueil »</b>, puis <b>Ajouter</b>.</li>
        </ol>
      ) : (
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.6 }}>
          <li>Ouvre cette page dans <b>Chrome</b> sur ton téléphone.</li>
          <li>Touche le menu <b>⋮</b> en haut à droite.</li>
          <li>Choisis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.</li>
        </ol>
      )}
    </div>
  );
}
