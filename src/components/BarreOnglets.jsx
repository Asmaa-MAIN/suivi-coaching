// Barre d'onglets en bas de l'écran : Aujourd'hui, Recettes, Sport, Profil.
const ONGLETS = [
  { id: 'today', libelle: "Aujourd'hui", icone: <><rect x="3" y="5" width="18" height="16" rx="4" /><path d="M8 3v4M16 3v4M3 10h18" /></> },
  { id: 'recipes', libelle: 'Recettes', icone: <><path d="M3 12h18a9 9 0 0 1-18 0z" /><path d="M8 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4" /></> },
  { id: 'sport', libelle: 'Sport', icone: <path d="M7 6v12M3.5 9v6M17 6v12M20.5 9v6M7 12h10" /> },
  { id: 'profile', libelle: 'Profil', icone: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></> },
];
// Onglet supplémentaire, visible seulement pour la coach
const ONGLET_COACH = { id: 'coach', libelle: 'Coach', icone: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.8.8 3 2.4 3 5.2" /></> };

export default function BarreOnglets({ actif, onChange, avecCoach = false }) {
  const onglets = avecCoach ? [...ONGLETS, ONGLET_COACH] : ONGLETS;
  return (
    <nav className="onglets">
      {onglets.map((o) => (
        <button
          key={o.id}
          type="button"
          className={'onglet' + (o.id === actif ? ' actif' : '')}
          aria-current={o.id === actif ? 'page' : undefined}
          onClick={() => onChange(o.id)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {o.icone}
          </svg>
          {o.libelle}
        </button>
      ))}
    </nav>
  );
}
