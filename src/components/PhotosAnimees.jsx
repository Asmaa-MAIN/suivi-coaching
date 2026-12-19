// Montre une ou plusieurs images. S'il y en a plusieurs (départ / arrivée),
// elles défilent en boucle comme une petite animation.
// entiere = true : l'image est montrée en entier (sans être rognée), sur fond blanc.
import { useEffect, useState } from 'react';

export default function PhotosAnimees({ photos, legendes = false, entiere = false }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (photos.length < 2) return;
    // Pas d'animation si le téléphone demande de réduire les mouvements
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % photos.length), 900);
    return () => clearInterval(t);
  }, [photos]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {photos.map((src, n) => (
        <img key={src} src={src} alt="" loading="lazy"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: entiere ? 'contain' : 'cover', background: entiere ? '#fff' : undefined, opacity: n === i ? 1 : 0, transition: 'opacity .25s' }} />
      ))}
      {legendes && photos.length > 1 && (
        <span style={{ position: 'absolute', left: 10, bottom: 10, background: 'rgba(58,18,85,.85)', color: '#fff', fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 999 }}>
          {i === 0 ? 'Départ' : 'Arrivée'}
        </span>
      )}
    </div>
  );
}
