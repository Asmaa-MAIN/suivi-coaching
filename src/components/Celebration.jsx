// =====================================================================
//  CÉLÉBRATIONS : les bulles d'encouragement et les confettis.
//  N'importe quel écran peut appeler :
//    const feter = useFeter();
//    feter({ titre: 'Bravo !' })                          → petite bulle en haut
//    feter({ titre, texte, grand: true, bouton: 'Merci' }) → grande carte + confettis
// =====================================================================
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const Contexte = createContext(() => {});
export const useFeter = () => useContext(Contexte);

const COULEURS = ['#C8206F', '#6C3FD1', '#FF8CC6', '#E58BB8', '#FFC94D', '#8FD3B6'];
const mouvementsReduits = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function FournisseurCelebration({ children }) {
  const [bulle, setBulle] = useState(null); // petite bulle
  const [carte, setCarte] = useState(null); // grande carte
  const minuteur = useRef(null);

  const feter = useCallback((m) => {
    // Petite vibration sur les téléphones qui le permettent
    if (m.vibrer !== false) try { navigator.vibrate?.(m.grand ? [30, 60, 30] : 25); } catch { /* rien */ }
    if (m.grand) { setBulle(null); setCarte({ ...m, n: Date.now() }); return; }
    clearTimeout(minuteur.current);
    setBulle({ ...m, n: Date.now() });
    minuteur.current = setTimeout(() => setBulle(null), m.duree || 2600);
  }, []);

  useEffect(() => () => clearTimeout(minuteur.current), []);

  return (
    <Contexte.Provider value={feter}>
      {children}

      {bulle && (
        <div key={bulle.n} role="status" className="bulle-encouragement" onClick={() => setBulle(null)}>
          <div style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.3 }}>{bulle.titre}</div>
          {bulle.texte && <div style={{ fontSize: 13, opacity: 0.9, marginTop: 2 }}>{bulle.texte}</div>}
        </div>
      )}

      {carte && (
        <div role="dialog" aria-label={carte.titre} className="fond-celebration" onClick={() => setCarte(null)}>
          {carte.confettis !== false && <Confettis key={carte.n} />}
          <div className="carte-celebration" onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 54, lineHeight: 1 }} aria-hidden="true">{carte.emoji || '🎉'}</div>
            <div style={{ font: "700 23px/1.2 'Bricolage Grotesque', sans-serif" }}>{carte.titre}</div>
            {carte.texte && <div style={{ fontSize: 15, color: 'var(--texte-2)', lineHeight: 1.4 }}>{carte.texte}</div>}
            <button type="button" className="btn btn-rose btn-grand" style={{ width: '100%', marginTop: 6 }} onClick={() => setCarte(null)}>
              {carte.bouton || 'Merci 💖'}
            </button>
          </div>
        </div>
      )}
    </Contexte.Provider>
  );
}

// Pluie de confettis (petits rectangles colorés qui tombent)
function Confettis() {
  if (mouvementsReduits()) return null;
  const morceaux = Array.from({ length: 70 }, (_, i) => ({
    gauche: Math.random() * 100,
    retard: Math.random() * 0.6,
    duree: 1.8 + Math.random() * 1.4,
    taille: 6 + Math.random() * 6,
    couleur: COULEURS[i % COULEURS.length],
    rotation: Math.random() * 360,
    derive: (Math.random() - 0.5) * 120,
  }));
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {morceaux.map((m, i) => (
        <span key={i} className="confetti" style={{
          left: m.gauche + '%', width: m.taille, height: m.taille * 0.45, background: m.couleur,
          animationDelay: m.retard + 's', animationDuration: m.duree + 's',
          '--rotation': m.rotation + 'deg', '--derive': m.derive + 'px',
        }} />
      ))}
    </div>
  );
}
