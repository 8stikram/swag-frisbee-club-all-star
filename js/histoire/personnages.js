// ---------------------------------------------------------------------------
// LA DISTRIBUTION DU CHAPITRE 1 : chaque personnage est composé avec les
// pièces du héros (heros-hd.js), sauf Léon qui est le Léon HD du roster.
//
// Le caïd du toit est un personnage INVENTÉ, Don Kirkito : le texte d'origine
// nommait une personne réelle ; son apparence ici est inventée (costard bleu).
// ---------------------------------------------------------------------------
import { persoHeros, portraitHeros, donneesHeros } from './heros-hd.js';
import { enregistrerHD, portraitHD } from '../render/hd/persos-hd.js';

const OR = '#e8b830', OR2 = '#c8901c';

export const APPARENCES = {
  // NEEGY : la statuette dorée qu'il a envoyée (chauve à une mèche, long nez,
  // dents de lapin, grande oreille, pull et short, grosses chaussures)
  neegy: { peau: OR, yeux: OR2, cheveux: null, haut: ['pull', OR, OR2], bas: ['short', OR, OR2],
    chaussures: ['neegy', OR, OR2], masque: ['neegy', OR, OR2] },
  // DON KIRKITO : costard bleu, cheveux plaqués, fusil
  kirkito: { peau: '#d9a17c', yeux: '#3a2414', cheveux: ['plaque', '#1a1210', null],
    haut: ['chemise_cravate', '#f2f2f4', '#c8302a'], veste: ['costume', '#2a4ab0', '#1a2a6a'], bas: ['costume', '#2a4ab0', '#1a2a6a'],
    chaussures: ['derbies', '#1a1210', '#000000'], lunettes: ['solaires', '#14161c', '#3a2a10'], arme: ['fusil', '#2a2a30', '#6a4a2a'] },
  // LA FUSION : le costard de Kirkito, la tête dorée de Neegy
  fusion: { peau: OR, yeux: '#ff5340', cheveux: null, haut: ['chemise_cravate', '#f2f2f4', '#ffd83a'], veste: ['costume', '#2a4ab0', '#ffd83a'],
    bas: ['costume', '#2a4ab0', '#1a2a6a'], chaussures: ['derbies', '#1a1210', '#000000'], masque: ['neegy', OR, OR2] },
  policier: { peau: '#c49464', yeux: '#2a1c12', cheveux: ['court', '#1a1210', null], haut: ['uniforme', '#2a3a6a', '#e0b040'],
    bas: ['cargo', '#1e2440', '#14161c'], chaussures: ['rangers', '#14161c', '#2a2a30'], chapeau: ['police', '#1e2440', '#e0b040'] },
  concierge: { peau: '#f3caa4', yeux: '#5a3a22', cheveux: ['raie', '#9a9a9a', null], pilosite: ['moustache', '#9a9a9a', null],
    haut: ['chemise', '#e8e0c8', '#8a6a3a'], veste: ['gilet', '#6a2a2a', '#3a1414'], bas: ['costume', '#3a3a44', '#2a2a30'],
    chaussures: ['derbies', '#2a1c12', '#000000'], lunettes: ['rondes', '#8a6a3a', '#cfe6f6'] },
  sansabri: { peau: '#9a6440', yeux: '#2a1c12', cheveux: ['dreads', '#3a2a1a', null], pilosite: ['barbe_longue', '#4a3a2a', null],
    haut: ['sweat', '#5a5a4a', '#3a3a2a'], veste: ['manteau', '#5a4a30', '#3a2e1e'], bas: ['jogging', '#3a3a40', '#2a2a30'],
    chaussures: ['baskets', '#5a5a5a', '#3a3a3a'], chapeau: ['bonnet', '#6a2a2a', '#4a1a1a'] },
  femme: { peau: '#f3caa4', yeux: '#2f9a6a', cheveux: ['long_ondule', '#8a3a1a', '#e0a060'], haut: ['chemise', '#f2698c', '#ffffff'], bas: ['jupe', '#2a3a6a', '#1a2a4a'], chaussures: ['baskets', '#ffffff', '#f2698c'] },
  // ---- Chapitre 4 : LA TRIADE (Marco, Alberto, Edouard) et leur monde ----
  // MARCO : le narcoleptique, les lunettes d'Alphonse (cyan) sur le nez
  marco: { peau: '#e8b48a', yeux: '#3a2414', cheveux: ['court', '#2a1a12', null], haut: ['sweat', '#5a6270', '#35e0ff'], bas: ['jogging', '#2a2e38', '#5a6270'],
    chaussures: ['baskets', '#f4f4f6', '#35e0ff'], lunettes: ['carrees', '#35e0ff', '#1a8aa8'], pilosite: ['bouc', '#2a1a12', null] },
  // ALBERTO : le cow-boy du grappin, hamster Bulldozer sur l'épaule
  alberto: { peau: '#d9a17c', yeux: '#2a5a2a', cheveux: ['court', '#1a1210', null], haut: ['chemise', '#c8302a', '#f2e0b0'], veste: ['gilet', '#6a4a2a', '#3a2614'],
    bas: ['jean', '#2a4a7a', '#1a2a4a'], chaussures: ['rangers', '#4a3020', '#2a1a10'], chapeau: ['cowboy', '#8a5a2a', '#3a2614'], pilosite: ['moustache', '#1a1210', null] },
  // EDOUARD : le révolutionnaire de Bobigny
  edouard: { peau: '#8a5a3a', yeux: '#2a1a12', cheveux: ['afro_court', '#120c0a', null], haut: ['tshirt', '#d8262c', '#ffd83a'], veste: ['survetement', '#1a1a20', '#f4f4f6'],
    bas: ['jogging', '#1a1a20', '#f4f4f6'], chaussures: ['baskets', '#f4f4f6', '#d8262c'], bandeau: ['bandana', '#d8262c', '#f4f4f6'] },
  // la cheffe des Rakkors
  rakkor: { peau: '#b8805a', yeux: '#ffd83a', cheveux: ['tresses', '#1a1210', '#ffd83a'], haut: ['debardeur', '#a8542a', '#ffd83a'], armure: ['epaulieres', '#e0b040', '#8a6a20'],
    bas: ['treillis', '#7a4a2a', '#4a2a14'], chaussures: ['rangers', '#4a3020', '#2a1a10'] },
  // la fusion d'Alberto et de la cheffe : TAUREAU NOIR 76
  taureau76: { peau: '#c8906a', yeux: '#ff5340', cheveux: ['rase', '#e8e8ec', null], haut: ['tactique', '#1a1a24', '#d8262c'], veste: ['perfecto', '#1a1a24', '#e0b040'],
    bas: ['treillis', '#2a2a34', '#1a1a24'], chaussures: ['rangers', '#1a1a20', '#0a0a10'], lunettes: ['visiere', '#ff5340', '#8a1a10'], armure: ['epaulieres', '#e0b040', '#8a6a20'], chapeau: ['cowboy', '#1a1a24', '#e0b040'] },
  // la tête brûlée aux tresses bleues, sur sa roquette
  jinx: { peau: '#f3d8c8', yeux: '#f2698c', cheveux: ['tresses', '#3a7aff', '#7ab0ff'], haut: ['debardeur', '#1a1a24', '#f2698c'], bas: ['short', '#7a3aa0', '#3a1a5a'],
    chaussures: ['montantes', '#1a1a24', '#f2698c'] },
  // MRFEAST (le rêve de Marco) et LA BOÎTE ROUGE : des parodies
  mrfeast: { peau: '#f3caa4', yeux: '#2f7fe0', cheveux: ['raie', '#5a3a1a', null], haut: ['sweat', '#1a6aff', '#f4f4f6'], bas: ['jean', '#2a3a5a', '#1a2a4a'], chaussures: ['baskets', '#f4f4f6', '#1a6aff'] },
  batisseur: { peau: '#f0c8a0', yeux: '#3a2414', cheveux: ['court', '#3a2414', null], haut: ['tshirt', '#d8262c', '#f4f4f6'], veste: ['gilet', '#ff8a1a', '#ffd83a'], bas: ['cargo', '#4a4e58', '#2a2e38'],
    chaussures: ['rangers', '#6a4a2a', '#3a2614'], chapeau: ['casquette', '#d8262c', '#f4f4f6'], pilosite: ['barbe', '#3a2414', null] },
  hurleur: { peau: '#f3caa4', yeux: '#3a2414', cheveux: ['meche_haute', '#2a1a12', null], haut: ['sweat', '#ffd83a', '#1a1a20'], bas: ['jogging', '#1a1a20', '#ffd83a'], chaussures: ['baskets', '#1a1a20', '#ffd83a'] },
  pompeur: { peau: '#e8b48a', yeux: '#2a5a2a', cheveux: ['rase', '#c8a060', null], haut: ['debardeur', '#f4f4f6', '#d8262c'], bas: ['short', '#d8262c', '#8a1a10'], chaussures: ['baskets', '#f4f4f6', '#d8262c'], pilosite: ['barbe', '#c8a060', null] },
};

// Les hommes de main : le gang de Kirkito. Ses couleurs (bleu roi et or) sur des
// tenues de rue dépareillées : doudoune, débardeur, teddy, chemise à fleurs,
// perfecto, maillot, blouson, costard. Huit dégaines qui tournent, quatre
// peaux, deux couleurs de batte : la foule n'est pas trente clones.
const PEAUX_SBIRES = ['#f3caa4', '#d9a17c', '#9a6440', '#c49464', '#7a4a2a'];
const BL = '#2a4ab0', BL2 = '#1a2a6a', JA = '#ffd83a', NO = '#16161c';
const DEGAINES = [
  { haut: ['sweat', BL, JA], veste: ['doudoune', BL2, JA], bas: ['baggy', '#2a3048', JA], chaussures: ['baskets', '#f2f2f4', BL], chapeau: ['casquette_envers', NO, JA] },
  { haut: ['debardeur', '#f2f2f4', null], bas: ['jogging', BL2, JA], chaussures: ['montantes', NO, JA], bandeau: ['bandana', BL, JA], pilosite: ['bouc', '#1a1210', null] },
  { haut: ['tshirt', NO, BL], veste: ['teddy', BL, JA], bas: ['jean', '#2a3a5a', JA], chaussures: ['baskets', NO, '#f2f2f4'], masque: ['cagoule', NO, BL] },
  { haut: ['hawai', BL2, JA], bas: ['cargo', '#2a2a34', BL], chaussures: ['rangers', '#0e0e12', '#24242c'], lunettes: ['aviateur', '#c8a050', '#3a2a10'], pilosite: ['barbe', '#1a1210', null] },
  { haut: ['debardeur', '#f2f2f4', null], veste: ['perfecto', BL, JA], bas: ['techpant', BL2, JA], chaussures: ['montantes', NO, JA], lunettes: ['solaires', '#14161c', JA] },
  { haut: ['maillot', BL, JA], bas: ['short', NO, JA], chaussures: ['baskets', '#f2f2f4', BL], bandeau: ['serre_tete', JA, BL], lunettes: ['wayfarer', '#14161c', '#3a2a10'] },
  { haut: ['sweat', NO, JA], veste: ['blouson', BL, JA], bas: ['jogging', NO, BL], chaussures: ['baskets', BL, '#f2f2f4'], chapeau: ['bonnet', BL, JA] },
  { haut: ['chemise_cravate', '#f2f2f4', BL], veste: ['costume', BL2, JA], bas: ['costume', BL2, NO], chaussures: ['derbies', '#1a1210', '#000000'], lunettes: ['solaires', '#14161c', JA] },
];
export function apparenceSbire(i) {
  return { peau: PEAUX_SBIRES[i % 5], yeux: '#2a1c12', cheveux: ['chauve', '#1a1210', null],
    veste: null, lunettes: null, masque: null, bandeau: null, chapeau: null, pilosite: null,
    ...structuredClone(DEGAINES[i % DEGAINES.length]),
    arme: ['batte', '#2a2e36', i % 2 ? JA : '#35e0ff'] };
}
// Le COSTAUD : le cogneur du gang, gilet pare-balles doré, épaulières, bandana
export function apparenceCostaud(i = 0) {
  return { peau: PEAUX_SBIRES[(i + 2) % 5], yeux: '#2a1c12', cheveux: ['chauve', '#1a1210', null], pilosite: i % 2 ? ['barbe', '#1a1210', null] : ['bouc', '#1a1210', null],
    haut: ['debardeur', '#f2f2f4', null], bas: ['treillis', BL2, NO], chaussures: ['rangers', '#0e0e12', '#24242c'],
    bandeau: ['bandana', BL, JA], lunettes: ['solaires', '#14161c', JA],
    armure: [['gilet', BL, JA], ['epaulieres', JA, '#8a5a10'], ['gants', NO, JA]] };
}
// Le LANCEUR : il reste loin et jette des bouteilles (cagoule, sweat du gang)
export function apparenceLanceur(i = 0) {
  return { peau: PEAUX_SBIRES[(i + 1) % 5], yeux: '#2a1c12', cheveux: ['chauve', '#1a1210', null],
    haut: ['sweat', BL, JA], bas: ['cargo', '#2a2a34', BL], chaussures: ['baskets', '#f2f2f4', BL], masque: ['cagoule', NO, JA] };
}
// Le RAPIDE : petit, nerveux, tenue de sport, lunettes de ski
export function apparenceRapide(i = 0) {
  return { peau: PEAUX_SBIRES[(i + 3) % 5], yeux: '#2a1c12', cheveux: ['chauve', '#1a1210', null],
    haut: ['maillot', JA, BL], bas: ['short', BL, JA], chaussures: ['baskets', JA, BL], lunettes: ['ski', '#14161c', '#35e0ff'],
    bandeau: ['serre_tete', BL, JA], arme: ['batte', '#2a2e36', '#35e0ff'] };
}
// Les robots dorés de Neegy : armure dorée complète, deux modèles qui alternent
// (masque-plaque à fentes rouges, ou visière laser)
let nRobot = 0;
const ARMURE_OR = [['casque', OR, '#8a5a10'], ['gilet', OR, '#8a5a10'], ['epaulieres', OR, '#8a5a10'], ['gants', OR, '#8a5a10'], ['genouilleres', OR, '#8a5a10'], ['bottes', OR, '#8a5a10']];
export function apparenceRobot(i = nRobot++) {
  return i % 2
    ? { peau: OR, yeux: '#ff2a3a', cheveux: null, haut: ['tactique', '#3a3a44', '#ff2a3a'], bas: ['techpant', '#3a3a44', '#ff2a3a'],
      chaussures: ['rangers', '#2a2a30', '#14161c'], lunettes: ['visiere', '#14161c', '#ff2a3a'], armure: structuredClone(ARMURE_OR.filter(a => a[0] !== 'genouilleres')) }
    : { peau: '#8a8e99', yeux: '#ff2a3a', cheveux: null, haut: ['tactique', '#2a2a34', JA], bas: ['treillis', '#2a2a34', '#1a1a20'],
      chaussures: ['rangers', '#2a2a30', '#14161c'], masque: ['hockey', OR, '#ff2a3a'], armure: structuredClone(ARMURE_OR) };
}

export const hdDe = app => persoHeros(app);
export const faceDe = app => portraitHeros(app);
export const faceLeon = () => portraitHD('leon');

// Les persos jouables en versus après le chapitre (Neegy, Don Kirkito) et le
// héros lui-même : leurs dessins sont inscrits parmi les persos HD du jeu.
export function inscrireJouables(heros) {
  enregistrerHD('neegy', donneesHeros(APPARENCES.neegy));
  enregistrerHD('kirkito', donneesHeros(APPARENCES.kirkito));
  enregistrerHD('maia', donneesHeros(APPARENCES.femme));
  if (heros && heros.apparence) enregistrerHD('heros', donneesHeros(heros.apparence));
}
