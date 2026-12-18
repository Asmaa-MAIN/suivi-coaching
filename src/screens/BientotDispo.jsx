// Écran provisoire pour les onglets pas encore construits.
export default function BientotDispo({ titre, texte }) {
  return (
    <div className="pile">
      <h1 className="h1" style={{ marginTop: 0 }}>{titre}</h1>
      <div className="carte">
        <div style={{ fontSize: 15, lineHeight: 1.5 }}>{texte}</div>
      </div>
    </div>
  );
}
