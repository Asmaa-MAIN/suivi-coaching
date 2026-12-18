// =====================================================================
//  RECETTES d'exemple (reprises du prototype).
//  Plus tard, elles viendront de la base de données et tu pourras
//  ajouter les tiennes depuis l'espace coach.
//
//  n = nom, t = temps (min), s = repas possibles,
//  p / c / f = protéines / glucides / lipides (g) pour 1 portion de base,
//  i = ingrédients [nom, quantité, unité], st = étapes
// =====================================================================
export const RECETTES = [
  { id: 'r1', n: 'Porridge pomme-cannelle', t: 10, s: ['breakfast'], p: 14, c: 52, f: 8,
    i: [["Flocons d'avoine", 50, 'g'], ["Lait d'amande", 200, 'ml'], ['Pomme', 1, 'pc'], ['Yaourt grec 0 %', 60, 'g'], ['Cannelle', 1, 'c.c.']],
    st: ['Chauffe les flocons avec le lait 3 minutes en remuant.', 'Ajoute la pomme coupée en dés et la cannelle.', 'Termine avec le yaourt grec par-dessus.'] },
  { id: 'r2', n: 'Tartines œuf-avocat', t: 8, s: ['breakfast'], p: 18, c: 30, f: 20,
    i: [['Pain complet (tranches)', 2, 'pc'], ['Œufs', 2, 'pc'], ['Avocat', 0.5, 'pc'], ['Jus de citron', 1, 'c.c.']],
    st: ['Fais cuire les œufs au plat ou pochés.', "Écrase l'avocat avec le citron et tartine-le sur le pain grillé.", 'Dépose les œufs dessus, poivre et sel.'] },
  { id: 'r3', n: 'Bowl skyr & fruits rouges', t: 5, s: ['breakfast'], p: 24, c: 36, f: 7,
    i: [['Skyr nature', 150, 'g'], ['Fruits rouges', 100, 'g'], ['Granola léger', 25, 'g'], ['Miel', 1, 'c.c.']],
    st: ['Verse le skyr dans un bol.', 'Ajoute les fruits rouges et le granola.', 'Finis avec un filet de miel.'] },
  { id: 'r4', n: 'Poulet-quinoa croquant', t: 20, s: ['lunch'], p: 40, c: 45, f: 12,
    i: [['Blanc de poulet', 120, 'g'], ['Quinoa cuit', 150, 'g'], ['Concombre', 0.5, 'pc'], ['Tomates cerises', 80, 'g'], ["Huile d'olive", 1, 'c.c.']],
    st: ['Fais dorer le poulet en dés 6 à 8 minutes dans la poêle.', 'Mélange le quinoa avec le concombre et les tomates coupés.', "Ajoute le poulet, l'huile d'olive, sel et poivre."] },
  { id: 'r5', n: 'Wrap thon-crudités', t: 10, s: ['lunch'], p: 30, c: 38, f: 10,
    i: [['Tortilla complète', 1, 'pc'], ['Thon au naturel', 100, 'g'], ['Fromage frais léger', 30, 'g'], ['Salade', 40, 'g'], ['Tomate', 1, 'pc']],
    st: ['Étale le fromage frais sur la tortilla.', 'Ajoute le thon émietté, la salade et la tomate en tranches.', 'Roule bien serré et coupe en deux.'] },
  { id: 'r6', n: 'Omelette aux légumes & pain', t: 12, s: ['lunch', 'dinner'], p: 26, c: 30, f: 18,
    i: [['Œufs', 3, 'pc'], ['Poivron', 0.5, 'pc'], ['Épinards frais', 60, 'g'], ['Pain complet (tranche)', 1, 'pc'], ['Fromage râpé léger', 20, 'g']],
    st: ['Fais revenir le poivron et les épinards 3 minutes.', 'Verse les œufs battus, ajoute le fromage et laisse prendre.', 'Plie l’omelette et sers avec le pain.'] },
  { id: 'r7', n: 'Pâtes crevettes-courgette', t: 15, s: ['dinner'], p: 32, c: 58, f: 9,
    i: [['Pâtes complètes (crues)', 70, 'g'], ['Crevettes décortiquées', 120, 'g'], ['Courgette', 1, 'pc'], ['Ail (gousse)', 1, 'pc'], ["Huile d'olive", 1, 'c.c.']],
    st: ['Cuis les pâtes selon le paquet.', "Fais sauter la courgette en rondelles avec l'ail, puis les crevettes 3 minutes.", 'Mélange avec les pâtes égouttées.'] },
  { id: 'r8', n: 'Bowl saumon-riz', t: 20, s: ['dinner'], p: 34, c: 48, f: 18,
    i: [['Pavé de saumon', 110, 'g'], ['Riz basmati cuit', 150, 'g'], ['Edamame', 50, 'g'], ['Concombre', 0.5, 'pc'], ['Sauce soja', 1, 'c.s.']],
    st: ['Cuis le saumon 8 minutes à la poêle ou au four.', 'Dresse le riz, les edamame et le concombre en tranches.', 'Pose le saumon émietté et arrose de sauce soja.'] },
  { id: 'r9', n: 'Chili sin carne express', t: 20, s: ['dinner'], p: 24, c: 55, f: 8,
    i: [['Haricots rouges', 150, 'g'], ['Maïs', 40, 'g'], ['Tomates concassées', 200, 'g'], ['Poivron', 0.5, 'pc'], ['Cumin', 1, 'c.c.']],
    st: ['Fais revenir le poivron en dés 3 minutes.', 'Ajoute tomates, haricots, maïs et cumin.', 'Laisse mijoter 12 minutes à feu moyen.'] },
  { id: 'r10', n: 'Yaourt grec & noix', t: 2, s: ['snack'], p: 15, c: 10, f: 9,
    i: [['Yaourt grec 0 %', 150, 'g'], ['Noix', 15, 'g'], ['Miel', 1, 'c.c.']],
    st: ['Verse le yaourt dans un bol.', 'Ajoute les noix concassées et le miel.'] },
  { id: 'r11', n: 'Pomme & beurre de cacahuète', t: 2, s: ['snack'], p: 5, c: 25, f: 8,
    i: [['Pomme', 1, 'pc'], ['Beurre de cacahuète', 15, 'g']],
    st: ['Coupe la pomme en quartiers.', 'Sers avec le beurre de cacahuète pour tremper.'] },
  { id: 'r12', n: 'Smoothie fraise-banane protéiné', t: 5, s: ['snack'], p: 22, c: 38, f: 3,
    i: [['Banane', 1, 'pc'], ['Fraises', 100, 'g'], ["Lait d'amande", 200, 'ml'], ['Protéine en poudre', 25, 'g']],
    st: ['Mets tous les ingrédients dans un blender.', 'Mixe 1 minute jusqu’à une texture lisse.'] }
];
