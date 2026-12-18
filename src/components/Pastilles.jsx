// Une rangée de boutons de choix : un seul peut être sélectionné.
// options = [[valeur, libellé, sous-libellé optionnel], ...]
export default function Pastilles({ options, valeur, onChange, colonnes = 2, style }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colonnes}, minmax(0, 1fr))`, gap: 8 }}>
      {options.map(([v, libelle, sous]) => (
        <button
          key={v}
          type="button"
          className="pastille"
          aria-pressed={v === valeur}
          onClick={() => onChange(v)}
          style={style}
        >
          {libelle}
          {sous && <span className="sous">{sous}</span>}
        </button>
      ))}
    </div>
  );
}
