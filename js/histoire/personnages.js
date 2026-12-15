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
};

// Les hommes de main : chauves, tenue de combat noire, batte futuriste.
// Quatre variantes de peau, deux de lunettes, pour que la foule ne soit pas
// trente clones.
const PEAUX_SBIRES = ['#f3caa4', '#d9a17c', '#9a6440', '#c49464'];
export function apparenceSbire(i) {
  return { peau: PEAUX_SBIRES[i % 4], yeux: '#2a1c12', cheveux: ['chauve', '#1a1210', null],
    haut: ['tactique', '#1a1a20', '#2a2a32'], bas: ['treillis', '#16161c', '#24242c'], chaussures: ['rangers', '#0e0e12', '#24242c'],
    lunettes: i % 3 === 1 ? ['visiere', '#14161c', '#ff2a3a'] : null, arme: ['batte', '#2a2e36', i % 2 ? '#35e0ff' : '#f2698c'] };
}
// Les robots dorés de Neegy : l'armure dorée complète, une visière rouge
export function apparenceRobot(i = 0) {
  return { peau: '#8a8e99', yeux: '#ff2a3a', cheveux: null, haut: ['tactique', '#3a3a44', '#2a2a32'], bas: ['treillis', '#3a3a44', '#2a2a32'],
    chaussures: ['rangers', '#2a2a30', '#14161c'], lunettes: ['visiere', '#14161c', '#ff2a3a'],
    armure: [['casque', OR, '#8a5a10'], ['gilet', OR, '#8a5a10'], ['epaulieres', OR, '#8a5a10'], ['gants', OR, '#8a5a10'], ['genouilleres', OR, '#8a5a10'], ['bottes', OR, '#8a5a10']] };
}

export const hdDe = app => persoHeros(app);
export const faceDe = app => portraitHeros(app);
export const faceLeon = () => portraitHD('leon');

// Les persos jouables en versus après le chapitre (Neegy, Don Kirkito) et le
// héros lui-même : leurs dessins sont inscrits parmi les persos HD du jeu.
export function inscrireJouables(heros) {
  enregistrerHD('neegy', donneesHeros(APPARENCES.neegy));
  enregistrerHD('kirkito', donneesHeros(APPARENCES.kirkito));
  if (heros && heros.apparence) enregistrerHD('heros', donneesHeros(heros.apparence));
}
