// =====================================================================
//  ESPACE COACH (visible seulement par la coach)
//  - Mes clientes : la liste, et un clic pour ouvrir l'app d'une cliente
//  - Recettes et Exercices : ajouter les tiens, masquer ceux qui ne servent plus
// =====================================================================
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { VERS_ECRAN } from '../lib/donnees.js';
import { calculerPlan, kcalRecette, fr } from '../lib/calculs.js';
import { cleDuJour } from '../lib/stockage.js';
import Pastilles from '../components/Pastilles.jsx';
import BoutonPhoto from '../components/BoutonPhoto.jsx';
import { photosParDefaut } from '../lib/mediasExercices.js';
import { photoRecetteParDefaut } from '../data/creditsPhotos.js';
import FormRecette from './FormRecette.jsx';
import FormExercice from './FormExercice.jsx';

const SECTIONS = [['clientes', 'Mes clientes'], ['recettes', 'Recettes'], ['exercices', 'Exercices']];

export default function Coach({ ouvrirCliente, rechargerContenu }) {
  const [section, setSection] = useState('clientes');
  return (
    <div className="pile" style={{ gap: 14 }}>
      <div>
        <h1 className="h1" style={{ marginTop: 0 }}>Espace coach</h1>
        <div className="sous-titre">Suis tes clientes et gère ton contenu.</div>
      </div>
      <Pastilles colonnes={3} style={{ fontSize: 13, padding: '6px 4px' }} options={SECTIONS} valeur={section} onChange={setSection} />
      {section === 'clientes' && <ListeClientes ouvrirCliente={ouvrirCliente} />}
      {section === 'recettes' && <GestionRecettes rechargerContenu={rechargerContenu} />}
      {section === 'exercices' && <GestionExercices rechargerContenu={rechargerContenu} />}
    </div>
  );
}

// Petit texte « aujourd'hui / hier / il y a 5 jours »
function depuis(jour) {
  if (!jour) return 'Pas encore de journal';
  const jours = Math.round((new Date(cleDuJour()) - new Date(jour)) / 86400000);
  if (jours <= 0) return "Active aujourd'hui";
  if (jours === 1) return 'Active hier';
  return `Active il y a ${jours} jours`;
}

// ---------------------------------------------------------------------
function ListeClientes({ ouvrirCliente }) {
  const [clientes, setClientes] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    (async () => {
      const [{ data: profils, error: e1 }, { data: journaux, error: e2 }] = await Promise.all([
        supabase.from('profils').select('*').eq('role', 'cliente').order('cree_le', { ascending: false }),
        supabase.from('journal').select('cliente, jour').order('jour', { ascending: false }).limit(2000),
      ]);
      if (e1 || e2) { console.error(e1 || e2); setErreur('Impossible de charger tes clientes.'); return; }
      // Dernier jour d'activité de chaque cliente
      const dernier = {};
      journaux.forEach((j) => { if (!dernier[j.cliente]) dernier[j.cliente] = j.jour; });
      setClientes(profils.map((p) => ({ ligne: p, profil: VERS_ECRAN(p), dernierJour: dernier[p.id] })));
    })();
  }, []);

  if (erreur) return <div role="alert" style={{ color: 'var(--rose)', fontWeight: 700 }}>{erreur}</div>;
  if (!clientes) return <div className="sous-titre">Chargement…</div>;
  if (clientes.length === 0) {
    return (
      <div className="carte" style={{ fontSize: 15, lineHeight: 1.5 }}>
        Aucune cliente inscrite pour l'instant. Envoie-leur le lien de l'app :
        elles s'inscrivent avec leur e-mail et apparaissent ici.
      </div>
    );
  }

  const q = recherche.trim().toLowerCase();
  const visibles = clientes.filter(({ ligne }) => !q || `${ligne.prenom || ''} ${ligne.email || ''}`.toLowerCase().includes(q));

  return (
    <div className="pile-s">
      <input className="input" type="search" placeholder="Rechercher une cliente" aria-label="Rechercher une cliente"
        value={recherche} onChange={(e) => setRecherche(e.target.value)} />
      <div className="petit">{clientes.length} cliente{clientes.length > 1 ? 's' : ''}</div>
      {visibles.map(({ ligne, profil, dernierJour }) => {
        const complet = Boolean(profil.weight);
        const plan = complet ? calculerPlan(profil) : null;
        const nom = ligne.prenom || ligne.email;
        return (
          <button key={ligne.id} type="button" onClick={() => ouvrirCliente({ id: ligne.id, nom })}
            style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', background: '#fff', border: '1.5px solid var(--bordure)', borderRadius: 22, padding: 14, color: 'var(--texte)', width: '100%' }}>
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span className="surtitre">{depuis(dernierJour)}</span>
              <span style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.25, overflowWrap: 'anywhere' }}>{nom}</span>
              <span style={{ fontSize: 13, color: 'var(--texte-2)' }}>
                {complet ? `${fr(profil.weight)} kg → ${fr(profil.goal || profil.weight)} kg` : 'Profil pas encore rempli'}
                {ligne.ajust_coach ? ` · ajustement ${ligne.ajust_coach > 0 ? '+' : '−'}${Math.abs(ligne.ajust_coach)} kcal` : ''}
              </span>
            </span>
            {plan && (
              <span style={{ flex: 'none', textAlign: 'right' }}>
                <span style={{ display: 'block', font: "700 22px/1 'Bricolage Grotesque', sans-serif" }}>{plan.objectif}</span>
                <span className="petit" style={{ display: 'block' }}>kcal/jour</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------
//  Liste générique : recettes ou exercices, avec masquer / réactiver
// ---------------------------------------------------------------------
function useListe(table, ordre) {
  const [liste, setListe] = useState(null);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    supabase.from(table).select('*').order(ordre).then(({ data, error }) => {
      if (error) { console.error(error); setListe([]); return; }
      setListe(data);
    });
  }, [table, ordre, version]);
  return [liste, () => setVersion((v) => v + 1)];
}

function BoutonMasquer({ table, ligne, apres }) {
  const basculer = async () => {
    const { error } = await supabase.from(table).update({ actif: !ligne.actif }).eq('id', ligne.id);
    if (error) console.error(error);
    apres();
  };
  return (
    <button type="button" className="btn btn-contour" style={{ flex: 'none', fontSize: 13 }} onClick={basculer}>
      {ligne.actif ? 'Masquer' : 'Réactiver'}
    </button>
  );
}

const NOM_REPAS = { breakfast: 'Petit-déj', lunch: 'Déjeuner', snack: 'Collation', dinner: 'Dîner' };

function GestionRecettes({ rechargerContenu }) {
  const [liste, recharger] = useListe('recettes', 'nom');
  const [ajout, setAjout] = useState(false);
  const apres = () => { recharger(); rechargerContenu(); };

  if (ajout) return <FormRecette fermer={() => setAjout(false)} apres={apres} />;
  return (
    <div className="pile-s">
      <button type="button" className="btn btn-rose btn-grand" onClick={() => setAjout(true)}>Ajouter une recette</button>
      <div className="petit">Une recette masquée n'est plus proposée à tes clientes. Ajoute une photo pour qu'elles voient à quoi ressemble le plat.</div>
      {!liste ? <div className="sous-titre">Chargement…</div> : liste.map((r) => (
        <div key={r.id} className="carte" style={{ padding: 14, gap: 10, opacity: r.actif ? 1 : 0.55 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="surtitre">{r.repas.map((x) => NOM_REPAS[x]).join(' · ')} · {r.temps} min</div>
            <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.25 }}>{r.nom}</div>
            <div style={{ fontSize: 13, color: 'var(--texte-2)' }}>
              {Math.round(kcalRecette({ p: +r.p, c: +r.c, f: +r.f }))} kcal · P {+r.p} · G {+r.c} · L {+r.f} (portion de base)
            </div>
          </div>
          <BoutonMasquer table="recettes" ligne={r} apres={apres} />
          </div>
          <BoutonPhoto table="recettes" ligne={r} apres={apres} apercu={photoRecetteParDefaut(r.id)} />
        </div>
      ))}
    </div>
  );
}

const NOM_LIEU = { S: 'Salle', M: 'Maison', B: 'Salle et maison' };

function GestionExercices({ rechargerContenu }) {
  const [liste, recharger] = useListe('exercices', 'ordre');
  const [ajout, setAjout] = useState(false);
  const apres = () => { recharger(); rechargerContenu(); };

  if (ajout) return <FormExercice fermer={() => setAjout(false)} apres={apres} />;
  return (
    <div className="pile-s">
      <button type="button" className="btn btn-rose btn-grand" onClick={() => setAjout(true)}>Ajouter un exercice</button>
      <div className="petit">Un exercice masqué n'est plus proposé dans les programmes. Ajoute une photo pour montrer la bonne position.</div>
      {!liste ? <div className="sous-titre">Chargement…</div> : liste.map((e) => (
        <div key={e.id} className="carte" style={{ padding: 14, gap: 10, opacity: e.actif ? 1 : 0.55 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--violet-fonce)' }}>{e.muscle} · {NOM_LIEU[e.lieu]}</div>
            <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.25 }}>{e.nom}</div>
            <div style={{ fontSize: 13, color: 'var(--texte-2)' }}>{e.series}</div>
          </div>
          <BoutonMasquer table="exercices" ligne={e} apres={apres} />
          </div>
          <BoutonPhoto table="exercices" ligne={e} apres={apres} apercu={photosParDefaut(e.id)[0]} />
        </div>
      ))}
    </div>
  );
}
