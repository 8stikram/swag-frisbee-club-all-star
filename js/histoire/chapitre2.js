// ---------------------------------------------------------------------------
// CHAPITRE 2 — « LES GARDIENS DU CH'NORD ».
//
// Neegy s'est réveillé : la femme du héros a été emmenée dans le Nord, au
// sommet du Beffroi Éternel, gardé par les Quatre Gardiens Éternels — la
// Bière, le VAFC, le Maroilles, et le plus fort, la Fricadelle. Des hommes au
// masque d'or leur ont fait croire que le héros était un kidnappeur.
//
// Ton : « Bienvenue chez les Ch'tis », mais sombre et mélangé à Naruto (des
// Kage, des Susano, mille ans de pluie). Tout le monde parle ch'ti, biloute.
//
// Six salles : la gare, la rue des corons (le Géant), l'estaminet (Gardien de
// la Bière), le stade (Gardien du VAFC), les caves (Gardien du Maroilles), le
// Beffroi (Gardien Éternel de la Fricadelle, trois phases). Il devient un allié
// et monte à bord ; les trois autres deviennent jouables en versus.
// ---------------------------------------------------------------------------
import { cadre, cadrePerso, ralenti, onomato, choc } from './cinema.js';
import { debloquerPouvoir } from './pouvoirs.js';
import { M, ajouterPnj, ajouterEnnemi, ajouterProp, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, onde, texteFlottant, blesserJoueur, cibleProche, son, selonGroupe, SUSANO, ton, dessinerLameSusano } from './moteur.js';
import { L, parler, cine, marcher, attendre, entrerSalle } from './contexte.js';
import { APPARENCES, hdDe, faceDe } from './personnages.js';
import { objectif, titreSalle, fondu, toast, barreBoss } from './ui.js';
import { DESSINS_PROPS, propDessine, propCaisse, logoUmbra } from './chapitre1.js';
import { SALLE_VAISSEAU } from './vaisseau.js';
import { portraitHD } from '../render/hd/persos-hd.js';
import { susanooLibre } from '../render/susanoo.js';
import { prechargerHD } from './decors-hd/index.js';
import * as DGA from './decors-hd/gare.js';
import * as DCO from './decors-hd/coron.js';
import * as DES from './decors-hd/estaminet.js';
import * as DST from './decors-hd/stade.js';
import * as DCA from './decors-hd/cave.js';

const B = [50, 206, 910, 540];
export const SALLES = {
  gare: { id: 'gare', decor: 'gare', bornes: B, depart: [90, 420], sortie: [870, 300, 960, 520], texteSortie: 'CORONS ►', titre: 'GARE DE BRUMECOURT-LA-DRACHE', sous: 'SALLE 1',
    cassables: [['bouteilles', 210, 520], ['cartons', 330, 280], ['poubelle', 620, 280], ['bouteilles', 760, 540]] },
  coron: { id: 'coron', decor: 'coron', bornes: B, depart: [80, 420], sortie: [800, 196, 900, 228], texteSortie: '▲ ESTAMINET', titre: 'RUE DES CORONS', sous: 'SALLE 2',
    cassables: [['poubelle', 200, 280], ['cartons', 470, 540], ['cartons', 600, 280], ['bouteilles', 860, 520]] },
  estaminet: { id: 'estaminet', decor: 'estaminet', bornes: [50, 250, 910, 540], depart: [120, 470], sortie: [60, 236, 170, 262], texteSortie: '▲ VERS L\'STADE', titre: 'ESTAMINET « AU BILOUTE ÉTERNEL »', sous: 'SALLE 3 · GARDIEN DE LA BIÈRE',
    cassables: [['bouteilles', 120, 300], ['cartons', 860, 300], ['bouteilles', 860, 520]] },
  stade: { id: 'stade', decor: 'stade', bornes: [50, 250, 910, 540], depart: [100, 470], sortie: [860, 236, 950, 262], texteSortie: '▲ TUNNEL', titre: 'STADE DU HAINAUT', sous: 'SALLE 4 · GARDIEN DU VAFC',
    cassables: [['borne', 120, 290], ['borne', 840, 290]] },
  cave: { id: 'cave', decor: 'cave', bornes: [50, 250, 910, 540], depart: [100, 470], sortie: [830, 236, 940, 262], texteSortie: '▲ L\'ESCALIER', titre: 'CAVES D\'AFFINAGE', sous: 'SALLE 5 · GARDIEN DU MAROILLES',
    cassables: [['cartons', 110, 300], ['cartons', 850, 520], ['cartons', 470, 540]] },
  beffroi: { id: 'beffroi', decor: 'beffroi', bornes: [50, 250, 910, 540], depart: [480, 520], titre: 'LE BEFFROI ÉTERNEL', sous: 'SALLE 6 · GARDIEN ÉTERNEL DE LA FRICADELLE' },
};
SALLES.vaisseau_cine = { ...SALLE_VAISSEAU, id: 'vaisseau_cine' };
// Les vraies dimensions des décors larges (BORNES/OBSTACLES en pieds, SORTIE en centre)
for (const [id, m] of Object.entries({ gare: DGA, coron: DCO, estaminet: DES, stade: DST, cave: DCA })) {
  const S = SALLES[id];
  if (m.LARGEUR) S.largeur = m.LARGEUR;
  if (m.BORNES) S.bornes = [m.BORNES[0], m.BORNES[1] - 48, m.BORNES[2], m.BORNES[3] - 48];
  if (m.OBSTACLES) S.murs = m.OBSTACLES;
  if (m.SORTIE) S.sortie = m.SORTIE;
}
// les objets qui cassent, répartis le long des salles larges
SALLES.gare.cassables.push(['cartons', 1120, 300], ['bouteilles', 1500, 520], ['poubelle', 1990, 290], ['cartons', 2200, 520]);
SALLES.coron.cassables = [['poubelle', 200, 280], ['cartons', 470, 540], ['bouteilles', 900, 300], ['cartons', 1500, 520], ['poubelle', 2120, 280], ['cartons', 2390, 540], ['cartons', 2520, 280], ['bouteilles', 2780, 520]];
SALLES.stade.cassables = [['borne', 640, 290], ['borne', 1200, 290], ['borne', 1560, 290], ['borne', 2280, 290]];
SALLES.cave.cassables = [['cartons', 360, 300], ['cartons', 1100, 520], ['cartons', 1550, 300], ['cartons', 2290, 520], ['cartons', 1910, 540]];
SALLES.estaminet.cassables.push(['bouteilles', 1080, 520]);
export const ORDRE = ['gare', 'coron', 'estaminet', 'stade', 'cave', 'beffroi'];
export const BOSS_FINAL = 'beffroi';

// ---- LES GENS DU CH'NORD -------------------------------------------------------------
const CHARBON = ['#4a4448', '#5a5258', '#3e383c', '#6a5e60'];
// Les GUEULES NOIRES : des mineurs revenus de la fosse, casque, bleu de chauffe,
// visage noir de charbon, yeux de braise. Ils cognent à la pioche.
function apparenceMineur(i) {
  return { peau: CHARBON[i % 4], yeux: '#ff7a2a', cheveux: ['chauve', '#1a1210', null],
    haut: ['tactique', '#2a3a5a', '#1a2440'], bas: ['treillis', '#2a3a5a', '#1a2440'], chaussures: ['rangers', '#2a2420', '#14100e'],
    masque: i % 3 === 1 ? ['kakashi', '#1a1a1e', '#000000'] : null, pilosite: i % 3 === 2 ? ['moustache', '#1a1210', null] : null,
    armure: [['casque', '#c8a020', '#5a4810']], arme: ['batte', '#5a3a1e', '#8a8a90'] };
}
// Les PÊCHEURS de Boulogne en ciré jaune : ils lancent des harengs saurs
function apparencePecheur(i) {
  return { peau: ['#e8a888', '#d99070', '#c88060'][i % 3], yeux: '#2a1c12', cheveux: ['court', '#8a8a8a', null],
    haut: ['pull', '#2a3a5a', '#1a2440'], veste: ['manteau', '#f0c020', '#a88010'], bas: ['cargo', '#2a3040', '#1a1e2a'],
    chaussures: ['montantes', '#1a1a1e', '#f0c020'], chapeau: ['bob', '#f0c020', '#a88010'], pilosite: ['barbe_longue', '#9a9a9a', null] };
}
// Les SUPPORTERS du VAFC : maillot rouge et blanc, bandana, yeux rouges
function apparenceSupporter(i) {
  return { peau: ['#f3caa4', '#e8b090', '#d9a17c'][i % 3], yeux: '#ff3a4a', cheveux: [['rase', 'court', 'crete'][i % 3], '#2a1c12', null],
    haut: ['maillot', '#e8283a', '#f4f4f6'], bas: ['short', '#f4f4f6', '#e8283a'], chaussures: ['baskets', '#e8283a', '#f4f4f6'],
    bandeau: ['bandana', i % 2 ? '#f4f4f6' : '#e8283a', '#e8283a'], arme: i % 2 ? ['batte', '#e8283a', '#f4f4f6'] : null };
}
// Les BUVEURS de l'estaminet : ils jettent leurs bouteilles
function apparenceBuveur(i) {
  return { peau: ['#e8a090', '#d98070'][i % 2], yeux: '#2a1c12', cheveux: ['chauve', '#1a1210', null], pilosite: ['moustache', '#6a4a2a', null],
    haut: ['chemise', '#e8e0c8', '#8a6a3a'], veste: ['gilet', '#5a3a1e', '#3a2410'], bas: ['jean', '#2a3048', '#1a1e30'],
    chaussures: ['derbies', '#2a1c12', '#000000'], chapeau: ['casquette', '#3a3a44', '#2a2a30'] };
}
// Le GÉANT : un géant de carnaval du Nord, armure, barbe, couronne de casque
function apparenceGeant() {
  return { peau: '#d9a17c', yeux: '#1a1210', cheveux: ['long_ondule', '#3a2a1a', null], pilosite: ['barbe_longue', '#3a2a1a', null],
    haut: ['chemise', '#7a1e2a', '#3a0a10'], bas: ['costume', '#3a2a4a', '#1a1424'], chaussures: ['rangers', '#1a1410', '#0a0806'],
    armure: [['casque', '#8a8e99', '#3a3e48'], ['gilet', '#8a8e99', '#3a3e48'], ['epaulieres', '#c8a020', '#5a4810'], ['gants', '#3a3e48', '#1a1e28']] };
}
const MEME = { peau: '#f3caa4', yeux: '#2a1c12', cheveux: ['chignon', '#c8c8c8', null], haut: ['pull', '#6a2a4a', '#3a1428'],
  veste: ['manteau', '#3a3048', '#1e1828'], bas: ['jupe', '#2a2a34', '#1a1a20'], chaussures: ['derbies', '#2a1c12', '#000000'], lunettes: ['rondes', '#8a6a3a', '#cfe6f6'] };
const QUINQUIN = { peau: '#f3caa4', yeux: '#2a5a8a', cheveux: ['bol', '#c8902a', null], haut: ['pull', '#2a6ab0', '#1a4a80'],
  bas: ['short', '#5a4a3a', '#3a2e22'], chaussures: ['baskets', '#c8c0a8', '#6a6050'], chapeau: ['bonnet', '#c82a2a', '#ffffff'] };

// Les visages des dialogues
const GENS = {
  meme: () => ({ qui: 'MÉMÉ DU QUAI', face: faceDe(MEME), couleur: '#6a2a4a', droite: true }),
  quinquin: () => ({ qui: 'P\'TIT QUINQUIN', face: faceDe(QUINQUIN), couleur: '#2a6ab0', droite: true }),
  mineur: () => ({ qui: 'GUEULE NOIRE', face: faceDe(apparenceMineur(0)), couleur: '#3a3a44', droite: true }),
  geant: () => ({ qui: 'L\'GÉANT GAYANT', face: faceDe(apparenceGeant()), couleur: '#7a1e2a', droite: true }),
  biere: () => ({ qui: 'GARDIEN DE LA BIÈRE', face: portraitHD('biere'), couleur: '#b87418', droite: true }),
  vafc: () => ({ qui: 'GARDIEN DU VAFC', face: portraitHD('vafc'), couleur: '#c81e30', droite: true }),
  maroilles: () => ({ qui: 'GARDIEN DU MAROILLES', face: portraitHD('maroilles'), couleur: '#a8561a', droite: true }),
  fricadelle: () => ({ qui: 'GARDIEN ÉTERNEL DE LA FRICADELLE', face: portraitHD('fricadelle'), couleur: '#c24f9a', droite: true }),
};
const memo = new Map();
const G_ = k => { if (!memo.has(k)) memo.set(k, GENS[k]()); return memo.get(k); };
const D = (k, texte, plus) => L(G_(k), texte, plus);

// ---- Les ennemis ---------------------------------------------------------------------
let nM = 0, nA = 0;
const mineur = (x, y, o = {}) => ajouterEnnemi({ type: 'gangster', x, y, hd: hdDe(apparenceMineur(nM++)), entree: true, couleur: '#ff7a2a', ...o });
const supporter = (x, y, o = {}) => ajouterEnnemi({ type: 'rapide', x, y, hd: hdDe(apparenceSupporter(nA++)), entree: true, couleur: '#ff3a4a', ...o });
const pecheur = (x, y, o = {}) => ajouterEnnemi({ type: 'lanceur', x, y, hd: hdDe(apparencePecheur(nA++)), entree: true, couleur: '#f0c020', projForme: 'hareng', projCouleur: '#c8a050', ...o });
const buveur = (x, y, o = {}) => ajouterEnnemi({ type: 'lanceur', x, y, hd: hdDe(apparenceBuveur(nA++)), entree: true, couleur: '#3a9a5a', projForme: 'bouteille', projCouleur: '#3a9a5a', ...o });
const geant = (x, y, o = {}) => ajouterEnnemi({ type: 'costaud', x, y, hd: hdDe(apparenceGeant()), entree: true, couleur: '#ff9a2a', ...o });
const FABRIQUE = { g: mineur, r: supporter, l: pecheur, b: buveur, c: geant };
const MAX_DEBOUT = 8;
const debout = () => M.ennemis.filter(e => !e.mort).length;
function composer(v) {
  const l = [];
  for (const [k, n] of Object.entries(v)) for (let i = 0; i < selonGroupe(n); i++) l.push(k);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
async function lacher($, v, ou, pause = 170) {
  const l = composer(v);
  for (const k of l) {
    await $(quand(() => debout() < MAX_DEBOUT));
    const [x, y] = ou(k); FABRIQUE[k](x, y); await $(attendre(pause));
  }
  return l.length;
}
// autour de ce que voit la caméra (les salles larges défilent)
const vue = () => { const b = M.salle.bornes, cx = M.cam.cx ?? 480; return { b, cx, g: Math.max(b[0], cx - 450), d: Math.min(b[2], cx + 450) }; };
const bords = () => {
  const { b, g, d } = vue(), r = Math.random(), y = () => b[1] + 30 + Math.random() * (b[3] - b[1] - 40);
  if (r < .35) return [d, y()];
  if (r < .7) return [g, y()];
  return [g + 80 + Math.random() * Math.max(10, d - g - 160), b[1] - 10];
};
const haut = () => { const { b, g, d } = vue(); return [g + 40 + Math.random() * Math.max(10, d - g - 80), b[1] - 20]; };
// La vie d'un boss : un peu plus par joueur en plus
// quelqu'un de l'équipe a dépassé x
const passe = x => quand(() => M.joueurs.some(q => !q.mort && q.x > x));
const vieBoss = base => base * selonGroupe(10) / 10;

// ---- LE SUSANO DES GARDIENS ----------------------------------------------------------
// Dans le dos du Gardien, pieds derrière les siens ; le bras qui porte l'arme
// se lève pendant que le coup se prépare, puis s'abat.
SUSANO.dessiner = (g, e, t, theme) => {
  const k = Math.min(1, e.susForce ?? 1);
  if (k <= 0) return;
  susanooLibre(g, e.x - 18 * e.face, e.y + 48, e.face, t, theme, e.sabre ?? -1.15 + Math.sin(t * 1.3) * .08, e.trace || 0, k, e.susEchelle || 1);
};
// La zone d'un coup de Susano, au sol : elle se remplit, puis le coup tombe.
// Dessinée par un accessoire NOMMÉ : la coop la montre aussi aux coéquipiers.
Object.assign(DESSINS_PROPS, {
  zoneCoup(g, p, t, x0, y0, x1, y1, larg, coul, t0, duree, a0 = 0, a1 = 1) {
    // le Susanoo du Gardien est bleu ciel : la zone et la lame prennent sa couleur
    const cs = '#6ac8ff';
    const k = Math.min(1, (t - t0) / duree), a = Math.atan2(y1 - y0, x1 - x0), L2 = Math.hypot(x1 - x0, y1 - y0);
    const u0 = L2 * a0, u1 = L2 * a1, kk = Math.max(u0, Math.min(u1, L2 * k)), h = larg / 2, uc = t - t0 - duree;
    const ux = (x1 - x0) / (L2 || 1), uy = (y1 - y0) / (L2 || 1), lw = larg * .55 * .85;
    g.save(); g.translate(x0, y0); g.rotate(a); g.scale(1, .55);
    if (uc >= 0) {
      // le coup : l'entaille au sol (fente blanche qui noircit), les fissures, l'onde qui s'écarte
      const v = Math.max(0, 1 - uc / .45), e = uc / .45 * 50;
      if (v > 0) {
        g.globalAlpha = Math.min(1, v * 1.6); g.fillStyle = '#10182a'; g.fillRect(u0, -6, u1 - u0, 12);
        g.globalAlpha = v; g.fillStyle = '#ffffff'; g.fillRect(u0, -3, u1 - u0, 6); g.fillStyle = ton(cs, .4); g.fillRect(u0, -8, u1 - u0, 2); g.fillRect(u0, 6, u1 - u0, 2);
        g.fillStyle = '#10182a';
        for (let q = u0 + 20; q < u1; q += 46) { const s1 = Math.sin(q * 12.9898) * 43758.5453 % 1, dir = s1 > 0 ? 1 : -1; for (let s = 0; s < 6; s++) g.fillRect(q + s * 4 * dir, (s1 > .5 || s1 < -.5 ? 1 : -1) * (6 + s * 5), 4, 4); }
        g.globalAlpha = v * .9;
        for (let u = u0; u < u1; u += 16) { g.fillStyle = '#ffffff'; g.fillRect(u, -h - 6 - e, 8, 4); g.fillStyle = ton(cs, .45); g.fillRect(u + 8, h + 2 + e, 8, 4); }
        for (let i = 0; i < 6; i++) { const ex = u0 + (u1 - u0) * ((i + .5) / 6), ey = (i % 2 ? 1 : -1) * (10 + uc * (130 + 20 * i)); g.fillStyle = i % 2 ? ton(cs, .5) : '#ffffff'; g.fillRect(ex, ey - 3, 2, 6); }
      }
      g.restore();
      // la lame plantée, qui s'efface (dessinée une fois, par le premier morceau)
      if (a0 === 0 && v > 0) dessinerLameSusano(g, x0 - ux * 60, y0 - uy * 60 - 6, x1 + ux * 10, y1 + uy * 10 - 6, lw, cs, v, t);
      return;
    }
    g.globalAlpha = .14 + .06 * Math.sin(t * 30); g.fillStyle = cs; g.fillRect(u0, -h, u1 - u0, larg);
    g.globalAlpha = .28; if (kk > u0) g.fillRect(u0, -h, kk - u0, larg);
    // l'ombre de la lame au sol, qui se précise
    g.globalAlpha = .2 + .35 * k; g.fillStyle = '#0c1430'; g.fillRect(u0, -h * .32, u1 - u0, h * .64);
    // le bord : des tirets qui filent vers la cible (blancs juste avant le coup)
    g.globalAlpha = .95; g.fillStyle = k > .75 && Math.floor(t * 16) % 2 ? '#ffffff' : cs;
    for (let u = u0 - 16 + (t * 80) % 16; u < u1; u += 16) { const ua = Math.max(u0, u), ub = Math.min(u1, u + 8); if (ub > ua) { g.fillRect(ua, -h, ub - ua, 4); g.fillRect(ua, h - 4, ub - ua, 4); } }
    if (a0 === 0) g.fillRect(0, -h, 4, larg);
    if (a1 === 1) g.fillRect(L2 - 4, -h, 4, larg);
    g.restore();
    // la lame spectrale se forme au-dessus de la zone et descend (dessinée par le premier morceau)
    if (a0 === 0) { const lev = (1 - k) * 70 + 14; dessinerLameSusano(g, x0 - ux * 60, y0 - uy * 60 - lev, x1 + ux * 10, y1 + uy * 10 - lev, lw, cs, .25 + .65 * k * k, t); }
  },

  // le halo d'un sceau à briser (les âmes des Gardiens, au Beffroi)
  cercleSceau(g, p, t, x, y, coul) {
    g.save(); g.globalAlpha = .35 + .2 * Math.sin(t * 4); g.strokeStyle = coul; g.lineWidth = 3;
    g.beginPath(); g.ellipse(x, y, 70, 22, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(x, y, 52, 16, t, 0, Math.PI * 2); g.stroke(); g.restore();
  },
});

// Un coup de Susano : vise le joueur le plus proche, montre la zone, frappe.
function preparerCoup(e, { long = 440, larg = 70, degats = 18, delai = .85, coul = '#ff7fd0' } = {}) {
  const j = cibleProche(e); if (!j) return;
  const x0 = e.x, y0 = e.y + 40;
  const n = Math.hypot(j.x - x0, j.y + 40 - y0) || 1;
  const x1 = x0 + (j.x - x0) / n * long, y1 = y0 + (j.y + 40 - y0) / n * long;
  const props = [];
  for (let i = 0; i < 3; i++) {
    const mx = x0 + (x1 - x0) * (i + .5) / 3, my = y0 + (y1 - y0) * (i + .5) / 3;
    props.push(propDessine('zoneCoup', [x0, y0, x1, y1, larg, coul, M.temps, delai, i / 3, (i + 1) / 3], { x: mx, y: my + 70, sol: true }));
  }
  e.coup = { t: 0, delai, x0, y0, x1, y1, larg, degats, coul, props, fait: false };
  e.face = x1 >= x0 ? 1 : -1;
  son('special');
}
function majCoup(e, dt) {
  e.trace = Math.max(0, (e.trace || 0) - dt * 2.2);
  const c = e.coup;
  if (!c) { if (e.sabre !== undefined) { e.sabre -= dt * 3; if (e.sabre <= -1.15) e.sabre = undefined; } return; }
  c.t += dt;
  if (!c.fait) e.sabre = -1.1 - .6 * Math.min(1, c.t / c.delai);
  if (!c.fait && c.t >= c.delai) {
    c.fait = true; e.sabre = .9; e.trace = 1;
    // le dessin garde l'image du coup un instant (aucun effet de jeu)
    { const l = c.props; setTimeout(() => retirer(l), 450); }
    M.secousse = Math.max(M.secousse, 12); M.flash = .12; M.flashCouleur = c.coul;
    son('bigbounce');
    for (let k = 0; k <= 6; k++) eclat(c.x0 + (c.x1 - c.x0) * k / 6, c.y0 - 20 + (c.y1 - c.y0) * k / 6, c.coul, 6, 200);
    onde((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2 - 20, c.coul, 90, .4);
    const dx = c.x1 - c.x0, dy = c.y1 - c.y0, L2 = dx * dx + dy * dy;
    for (const j of M.joueurs) {
      if (j.mort) continue;
      const px = j.x, py = j.y + 40;
      const k = Math.max(0, Math.min(1, ((px - c.x0) * dx + (py - c.y0) * dy) / L2));
      if (Math.hypot(px - (c.x0 + dx * k), py - (c.y0 + dy * k)) < c.larg / 2 + 12) blesserJoueur(c.degats, e, j);
    }
  }
  if (c.t >= c.delai + .45) e.coup = null;
}
function annulerCoup(e) {
  if (e.coup) { retirer(e.coup.props); e.coup = null; }
}
function retirer(l) { for (const p of l) { const i = M.props.indexOf(p); if (i >= 0) M.props.splice(i, 1); } }

// Un Gardien : il dérive dans la moitié haute, tire selon son trésor, et une
// fois son Susano levé, frappe avec. cfg : vitesse, tir(e, v), cadence,
// coup (réglages du coup de Susano), cadenceCoup, fonce (charge façon costaud).
function versJoueur(e) { const j = cibleProche(e) || M.joueur; const dx = j.x - e.x, dy = j.y - 12 - (e.y - 24), d = Math.hypot(dx, dy) || 1; return { x: dx / d, y: dy / d, d }; }
function iaGardien(e, dt, cfg) {
  majCoup(e, dt);
  const j = cibleProche(e); if (!j || !M.controle) return;
  if (e.stun > 0) return;
  if (!e.coup) e.face = j.x >= e.x ? 1 : -1;
  // la charge (VAFC, Fricadelle) : on la voit venir, puis il fonce
  if (e.fonce) {
    e.fonce.t += dt;
    if (e.fonce.t < .55) { e.charging = true; e.charge = e.fonce.t / .55; e.forceFr = 'throw'; e.dep = { x: 0, y: 0 }; return; }
    e.charging = false; e.forceFr = 'dash'; e.dashT = .1;
    e.dep = { x: e.fonce.dx * 600, y: e.fonce.dy * 600 };
    for (const p of M.joueurs) if (!e.fonce.touche && !p.mort && Math.hypot(p.x - e.x, p.y - e.y) < 60) { e.fonce.touche = true; blesserJoueur(cfg.degatsFonce || 16, e, p); }
    if (e.fonce.t > 1.05) { e.fonce = null; e.forceFr = null; e.cd = .6; }
    return;
  }
  if (!e.charging && !e.coup) {
    if (!(e.but && Math.hypot(e.but.x - e.x, e.but.y - e.y) > 12)) { const { g, d } = vue(); e.but = { x: g + 110 + Math.random() * Math.max(10, d - g - 220), y: 290 + Math.random() * 150 }; }
    const n = Math.hypot(e.but.x - e.x, e.but.y - e.y) || 1;
    e.dep = { x: (e.but.x - e.x) / n * cfg.vitesse, y: (e.but.y - e.y) / n * cfg.vitesse };
  }
  // le Susano frappe à son rythme, à part des tirs
  if (e.susano && !e.coup) {
    e.coupCd = (e.coupCd ?? 1.2) - dt;
    if (e.coupCd <= 0) { e.coupCd = cfg.cadenceCoup * (.8 + Math.random() * .4); preparerCoup(e, cfg.coup); }
  }
  if (e.cd > 0 || e.coup) return;
  if (cfg.fonce && Math.random() < cfg.fonce) {
    const v = versJoueur(e);
    e.fonce = { t: 0, dx: v.x, dy: v.y, touche: false };
    son('dash');
    return;
  }
  e.charging = true; e.charge = 0; e.forceFr = 'throw'; e.cd = 99;
  setTimeout(() => {
    if (!M.ennemis.includes(e)) return;
    if (e.mort || e.invuln) { e.charging = false; e.forceFr = null; e.cd = 1; return; }
    cfg.tir(e, versJoueur(e));
    son('throw'); e.charging = false; e.forceFr = null; e.throwPoseT = .28;
    e.cd = cfg.cadence * (.8 + Math.random() * .5) / (e.susano ? 1.2 : 1);
  }, 380);
}
const eventail = (e, v, n, ecart, vit, o) => {
  const a0 = Math.atan2(v.y, v.x);
  for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * ecart; tirEnnemi({ x: e.x + v.x * 30, y: e.y - 24, vx: Math.cos(a) * vit, vy: Math.sin(a) * vit, ...o }); }
};
const couronne = (e, n, vit, o, dec = 0) => {
  for (let i = 0; i < n; i++) { const a = dec + i / n * Math.PI * 2; tirEnnemi({ x: e.x, y: e.y - 24, vx: Math.cos(a) * vit, vy: Math.sin(a) * vit * .8, ...o }); }
};
// Le réveil du Susano : flash, bannière, il monte dans son dos
async function reveil($, e, theme, cri, coul) {
  e.invuln = true; e.charging = false; e.forceFr = null; annulerCoup(e);
  for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  cine(true);
  await $(parler([D(theme === 'fricadelle' ? 'fricadelle' : theme, cri)]));
  M.flash = 1; M.flashCouleur = coul; M.secousse = 16; son('sixpaths');
  e.fx = 'susano_' + theme; e.susForce = 0; e.susano = true;
  texteFlottant(e.x, e.y - 120, 'SUSANO !', coul, 26);
  for (let i = 0; i < 12; i++) { e.susForce = (i + 1) / 12; await $(attendre(50)); }
  cine(false);
  e.invuln = false; e.cd = .8; e.coupCd = .6;
}
function gardien(ck, nom, vie, x = 480, y = 300) {
  const e = ajouterEnnemi({ type: 'boss', boss: true, x, y, hd: null, ck, face: -1, vie, entree: false, lourd: true, rayon: 36, nom, invuln: true });
  e.ia = () => { };
  return e;
}

// ---- LA CINÉMATIQUE D'OUVERTURE (le vaisseau, Neegy réveillé) -------------------------
async function ouverture($) {
  prechargerHD(ORDRE);
  const j = entrerSalle(SALLES.vaisseau_cine);
  cine(true);
  j.x = 480; j.y = 440; j.face = 1;
  const leon = ajouterPnj({ ck: 'leon', x: 300, y: 400, face: 1, nom: 'LÉON', couleurNom: '#9fe8ff' });
  const neegy = ajouterPnj({ x: 700, y: 410, hd: hdDe(APPARENCES.neegy), face: -1, nom: 'NEEGY' });
  // plan large du pont, puis la caméra glisse doucement vers Neegy
  cadre(480, 300, .95, 9); await $(attendre(60));
  await $(fondu(false));
  cadre(640, 400, 1.35, .35);
  await $(parler([
    L(null, 'Le vaisseau. Trois jours plus tard. Neegy s\'est levé de son lit, un bandage autour de sa tête dorée.'),
  ]));
  cadre(null);
  await $(parler([
    L('neegy', 'Le train de nuit. Celui qui monte d\'Aeropolis vers le Nord. Ils l\'ont mise dedans, j\'en suis sûr.'),
    L('leon', 'Le Ch\'Nord ? Personne n\'y va. Il y pleut depuis mille ans. Ils appellent ça la Grande Drache.'),
    L('neegy', 'Là-bas, quatre Gardiens Éternels protègent le pays. Des moines-guerriers. Chacun garde un trésor sacré : la Bière, le VAFC, le Maroilles…'),
  ]));
  // « …et la Fricadelle. » : gros plan lent, le temps ralentit
  cadrePerso(neegy, 2.1, 1.6); ralenti(.4, 1200); await $(attendre(400));
  await $(parler([L('neegy', '…et la Fricadelle.')]));
  cadrePerso(j, 1.9, 2.5);
  await $(parler([L('heros', 'La… fricadelle ?')]));
  cadrePerso(neegy, 1.7, 2);
  await $(parler([L('neegy', 'Ne ris pas. Le Gardien de la Fricadelle a rasé une armée entière avec une saucisse.')]));
  choc(12, '#ff9a2a', .5); onomato('BAOUM !', neegy.x, neegy.y - 130, '#ff9a2a', 30);
  await $(parler([L('neegy', 'Si ta femme est au Nord, elle est dans son Beffroi.')]));
  cadre(null);
  await $(parler([L('neegy', 'Et les masques d\'or sont passés avant toi. Ils leur ont sûrement raconté que le méchant, c\'était…')]));
  cadrePerso(j, 2.3, 3); choc(8); ralenti(.3, 900);
  await $(parler([L('neegy', '*…toi*.')]));
  cadre(480, 300, .95, .5);
  await $(parler([L('leon', 'Alors on y va. Prends un parapluie.')]));
  await $(attendre(600));
  await $(fondu(true));
  cadre(null);
}

// ---- SALLE 1 : LA GARE ----------------------------------------------------------------
async function gare($) {
  const S = SALLES.gare;
  const j = entrerSalle(S);
  propCaisse(860, 520);
  const meme = ajouterPnj({ x: 560, y: 250, hd: hdDe(MEME), face: -1, nom: 'MÉMÉ DU QUAI' });
  cine(true);
  j.x = 60; j.y = 430;
  cadre(480, 260, 1.4, 9); await $(attendre(60));
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  // le train freine : l'image tremble, un éclair, puis la caméra recule sur le quai
  choc(9, '#cfe0ff', .6); son('dash');
  cadre(480, 300, 1, .3);
  await $(parler([L(null, 'Le train de nuit s\'arrête dans un grincement. Il drache. Il drache depuis mille ans.')]));
  M.flash = .7; M.flashCouleur = '#e8f0ff';
  cadrePerso(j, 1.3, .8);
  await $(marcher(j, 380, 380, 170));
  cadre(null);
  j.face = 1;
  await $(parler([
    D('meme', 'Ah ben t\'v\'là, biloute ! Un étranger ! Ichi, un étranger, i braie deux fois, hein : quand i rintre, et quand i r\'part.'),
    L('heros', 'Je cherche ma femme. Elle est passée par ici ?'),
    D('meme', 'Ta femme ? Ch\'est p\'têt\' bin la dame qu\'ils ont montée au Beffroi, biloute. Avec des gins au masque d\'or, tout luisants, hein.'),
    D('meme', 'Mais pour monter, faut passer les Quatre Gardiens, biloute. Et les Gueules Noires, ch\'est leurs gins. I sont r\'montés d\'la fosse, et i sont pas contints, hein.'),
    D('meme', 'Tiens, v\'là qu\'i z\'arrivent. Mi j\'rintre, j\'ai mes frites su\' l\'feu, biloute !'),
  ]));
  await $(marcher(meme, 1010, 240, 220));
  meme.cache = true;
  cine(false);
  const VAGUES = [{ g: 4 }, { g: 3, l: 2 }, { g: 5, l: 2 }];
  const TOTAL = VAGUES.reduce((n, v) => n + Object.values(v).reduce((a, k) => a + selonGroupe(k), 0), 0);
  let venus = 0;
  const majObj = () => objectif(`Gueules Noires : ${M.ennemis.filter(e => e.mort).length} / ${TOTAL}`);
  for (let v = 0; v < VAGUES.length; v++) {
    if (v === 1) toast('Des pêcheurs en ciré jaune… ils lancent des harengs !', '#f0c020');
    venus += await lacher($, VAGUES[v], bords);
    await $(quand(() => { majObj(); return debout() <= (venus >= TOTAL ? 0 : 2); }));
  }
  await $(tousVaincus());
  cine(true); objectif('');
  const m = ajouterPnj({ x: 760, y: 330, hd: hdDe(apparenceMineur(1)), face: -1, nom: 'GUEULE NOIRE', forceFr: 'dive', diveDown: .3 });
  await $(marcher(j, 690, 340, 300)); j.face = 1;
  await $(parler([
    D('mineur', 'Les masques d\'or… i nous ont dit qu\'tu v\'nais, biloute… Les Gardiens… i z\'ont jamais perdu, hein… jamais in mille ans…'),
    L('heros', 'Il y a un début à tout.'),
  ]));
  m.cache = true;
  cine(false);
  objectif('Longe la voie de garage ►');
  await $(passe(1000));
  toast('« CH\'EST NOUS L\'CHARBON, BILOUTE ! » — i sortent des wagons !', '#ff7a2a');
  objectif('Les Gueules Noires sautent des wagons !');
  const W_ = DGA.WAGONS || [[1060, 172], [1210, 169], [1360, 172]];
  await $(lacher($, { g: 3, l: 1 }, () => { const w = W_[Math.floor(Math.random() * W_.length)]; return [w[0] + (Math.random() - .5) * 60, SALLES.gare.bornes[1] - 10]; }, 260));
  await $(tousVaincus());
  objectif('Continue vers l\'poste d\'aiguillage ►');
  await $(passe(1550));
  toast('LA DRACHE ! Les pêcheurs en ciré sortent d\'sous l\'pluie !', '#f0c020');
  objectif('Repousse les pêcheurs');
  await $(lacher($, { l: 2, g: 2 }, bords));
  await $(tousVaincus());
  ouvrirSortie();
  objectif('Va vers les corons ►');
  await $(sortir());
}

// ---- SALLE 2 : LA RUE DES CORONS -------------------------------------------------------
async function coron($) {
  const S = SALLES.coron;
  const j = entrerSalle(S);
  propCaisse(120, 300);
  let parle = false;
  ajouterPnj({ x: 330, y: 240, hd: hdDe(QUINQUIN), face: 1, nom: 'P\'TIT QUINQUIN', invite: 'PARLER', taille: .72,
    async parler() {
      cine(true);
      await $(parler([
        D('quinquin', 'Ti t\'vas au Beffroi ? T\'es un brin fou, biloute ! R\'garde l\'terril, là-bas : ch\'est les quatre têtes des Gardiens, taillées dins l\'charbon, hein.'),
        D('quinquin', 'L\'plus grosse, au milieu, ch\'est l\'Fricadelle. Min père i dit qu\'il a rasé une armée avec une saucisse. Une vraie, hein, pas une d\'supermarché.'),
        D('quinquin', 'L\'Gardien d\'la Bière, i t\'attind à l\'estaminet. Ti tiens pas l\'alcool, toi, biloute, cha s\'voit tout d\'suite.'),
      ]));
      parle = true; cine(false);
    } });
  cine(false);
  objectif('Avance dans la rue');
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(passe(260));
  objectif('Les Gueules Noires sortent des corons !');
  await $(lacher($, { g: 4, l: 1 }, bords));
  await $(quand(() => debout() <= 2));
  await $(lacher($, { g: 3, l: 2 }, bords));
  await $(tousVaincus());
  objectif('Traverse la ducasse ►');
  await $(passe(900));
  toast('« LA DUCASSE, CH\'EST À NOUS, BILOUTE ! » — des supporters sur les chevaux d\'bois !', '#ff3a4a');
  await $(lacher($, { r: 3, g: 1 }, bords));
  await $(tousVaincus());
  objectif('Va jusqu\'à l\'estaminet ►');
  await $(passe(2150));
  // le Géant
  await $(attendre(500));
  M.secousse = 10; son('bigbounce');
  const gayant = geant(Math.min(2700, (M.cam.cx ?? 2300) + 380), 260, { nom: 'L\'GÉANT GAYANT', vie: selonGroupe(1) * 280, taille: 1.6, degats: 22, credits: [50, 80] });
  cine(true);
  await $(attendre(900));
  await $(parler([
    D('geant', 'MI, J\'SUIS L\'GÉANT, BILOUTE ! ET TI, T\'ES TIOT ! TIOT COMME UNE FRITE, HEIN !'),
    L(null, 'Quand il gonfle, il va charger : écarte-toi, puis frappe pendant qu\'il souffle.'),
  ]));
  cine(false);
  await $(lacher($, { g: 2 }, bords, 400));
  M.boss = gayant;
  objectif('Bats le Géant');
  await $(quand(() => { barreBoss('L\'GÉANT GAYANT', gayant.vie / gayant.vieMax); return gayant.mort; }));
  barreBoss(null); M.boss = null;
  await $(tousVaincus());
  cine(true);
  await $(parler([L(null, 'Le Géant s\'effondre dans la berdouille. Au fond de la rue, l\'enseigne de l\'estaminet grésille.'), L('heros', 'Au Biloute Éternel… On y va.')]));
  cine(false);
  ouvrirSortie();
  objectif(parle ? 'Entre à l\'estaminet' : 'Entre à l\'estaminet (le P\'tit Quinquin a peut-être quelque chose à dire)');
  await $(sortir());
}

// ---- SALLE 3 : L'ESTAMINET (le Gardien de la Bière) -------------------------------------
async function estaminet($) {
  const S = SALLES.estaminet;
  const j = entrerSalle(S);
  const VIE = vieBoss(720);
  const e = gardien('biere', 'GARDIEN DE LA BIÈRE', VIE, 600, 290);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(marcher(j, 300, 440, 150)); j.face = 1;
  await $(parler([
    D('biere', 'Bienvenue à l\'estaminet, biloute. Ichi, on rintre pas sans payer s\'tournée, hein.'),
    L('heros', 'Je cherche ma femme.'),
    D('biere', 'Ta femme ? Ch\'est ti, l\'kidnappeu qu\'on nous a annoncé, biloute ! Les masques d\'or nous ont prévenus : un étranger va v\'nir voler la Dame du Beffroi.'),
    L('heros', 'Quoi ? C\'est MA femme ! Ce sont eux qui l\'ont enlevée !'),
    D('biere', 'Quo qu\'te dis ? Bah, on va régler cha à l\'ancienne, biloute. Tournée générale… d\'gnons !'),
  ]));
  cine(false);
  M.boss = e; e.invuln = false;
  objectif('Bats le Gardien de la Bière');
  const cfg = {
    vitesse: 110, cadence: 1.25,
    tir: (e, v) => eventail(e, v, e.susano ? 5 : 3, .3, 330, { degats: 11, r: 11, couleur: '#e09a2a', forme: 'chope' }),
    cadenceCoup: 2.6, coup: { long: 470, larg: 80, degats: 20, delai: .95, coul: '#ffb02e' },
  };
  e.ia = (e, dt) => iaGardien(e, dt, cfg);
  // la tournée générale : des buveurs arrivent du comptoir
  let tournee = false;
  e.plancher = e.vieMax * .5;
  await $(quand(() => {
    barreBoss('GARDIEN DE LA BIÈRE', e.vie / e.vieMax);
    if (!tournee && e.vie <= e.vieMax * .75) { tournee = true; toast('« TOURNÉE GÉNÉRALE, BILOUTE ! »', '#ffb02e'); lacher($, { b: 2 }, bords).catch(() => { }); }
    return e.vie <= e.vieMax * .5;
  }));
  await $(reveil($, e, 'biere', 'Ti m\'as énervé, biloute… Cha fait mille ans qu\'elle fermente. SUSANO D\'LA MOUSSE !', '#ffb02e'));
  objectif('Esquive la bouteille du Susano (la zone au sol), puis frappe');
  lacher($, { b: 2 }, bords).catch(() => { });
  e.plancher = null;
  await $(quand(() => { barreBoss('GARDIEN DE LA BIÈRE', e.vie / e.vieMax); return e.mort; }));
  barreBoss(null); annulerCoup(e);
  for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  await $(tousVaincus());
  cine(true);
  const k = ajouterPnj({ x: e.x, y: e.y, ck: 'biere', face: -1, nom: '', forceFr: 'dive', diveDown: .25 });
  e.cache = true;
  await $(parler([
    D('biere', 'Hips… T\'as une sacrée descente, biloute… Personne m\'avait battu d\'puis la guerre des Frites, hein.'),
    D('biere', 'Mais méfie-te… les masques d\'or, ch\'est pas des gins d\'ichi, biloute. I sintent l\'métal froid, pas la bière.'),
    D('biere', 'L\'VAFC i t\'laissera pas passer, hein. File au stade, biloute. Et prinds un k-way.'),
    D('biere', 'Ah, et… un gars qui m\'bat, i mérite un bout d\'mon Susano. Tiens. Ch\'est d\'la mousse, mais ch\'est costaud, biloute.'),
  ]));
  await $(debloquerPouvoir('susano'));
  k.cache = true;
  cine(false);
  ouvrirSortie();
  objectif('Va au stade');
  await $(sortir());
}

// ---- SALLE 4 : LE STADE (le Gardien du VAFC) --------------------------------------------
async function stade($) {
  const S = SALLES.stade;
  const j = entrerSalle(S);
  propCaisse(860, 520);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(parler([L(null, 'Le stade est plein à craquer. Sous la pluie, vingt mille voix chantent la même chose.'), L(null, '« ALLEZ VA ! ALLEZ VA ! ALLEZ VA ! »')]));
  cine(false);
  objectif('Les supporters descendent des tribunes !');
  await $(lacher($, { r: 4 }, haut));
  await $(quand(() => debout() <= 2));
  await $(lacher($, { r: 3, g: 2 }, haut));
  await $(tousVaincus());
  objectif('Avance vers l\'rond central ►');
  await $(passe(1000));
  toast('LES BANCS D\'TOUCHE SE VIDENT, BILOUTE !', '#ff3a4a');
  await $(lacher($, { r: 3, g: 1, l: 1 }, bords));
  await $(tousVaincus());
  await $(passe(1600));
  const VIE = vieBoss(760);
  const e = gardien('vafc', 'GARDIEN DU VAFC', VIE, 2300, 300);
  cine(true);
  await $(marcher(e, (DST.CENTRE || 1920) + 60, 320, 300));
  j.face = 1;
  await $(parler([
    D('vafc', 'Ichi, ch\'est l\'stade, biloute ! L\'douzième homme, ch\'est mi ! Et l\'premier aussi, hein !'),
    L('heros', 'Je ne veux pas me battre. Je cherche ma femme.'),
    D('vafc', 'Tout l\'monde i dit cha, biloute. Mais ti, t\'as pas l\'écharpe. Pas d\'écharpe, pas d\'pitié, hein !'),
    D('vafc', 'Coup d\'invoi, biloute !'),
  ]));
  cine(false);
  M.boss = e; e.invuln = false;
  objectif('Bats le Gardien du VAFC');
  const cfg = {
    vitesse: 170, cadence: .95, fonce: .35, degatsFonce: 17,
    tir: (e, v) => e.susano ? eventail(e, v, 3, .22, 470, { degats: 10, r: 10, couleur: '#f4f4f6', forme: 'ballon' })
      : tirEnnemi({ x: e.x + v.x * 30, y: e.y - 24, vx: v.x * 520, vy: v.y * 520, degats: 12, r: 10, couleur: '#f4f4f6', forme: 'ballon' }),
    cadenceCoup: 2.1, coup: { long: 520, larg: 66, degats: 18, delai: .8, coul: '#ff3a4a' },
  };
  e.ia = (e, dt) => iaGardien(e, dt, cfg);
  let tribune = false;
  e.plancher = e.vieMax * .5;
  await $(quand(() => {
    barreBoss('GARDIEN DU VAFC', e.vie / e.vieMax);
    if (!tribune && e.vie <= e.vieMax * .75) { tribune = true; toast('« LA TRIBUNE DESCEND, BILOUTE ! »', '#ff3a4a'); lacher($, { r: 3 }, haut).catch(() => { }); }
    return e.vie <= e.vieMax * .5;
  }));
  await $(reveil($, e, 'vafc', 'T\'as un sacré jeu, biloute. Mais l\'stade i va s\'lever pour mi ! SUSANO ALLEZ VA !', '#ff3a4a'));
  objectif('Le Susano frappe au drapeau : esquive la zone au sol');
  // la ola : une couronne de ballons de temps en temps
  e.olaT = 4;
  const olaIa = e.ia;
  e.ia = (e, dt) => { olaIa(e, dt); if (!M.controle || e.mort) return; e.olaT -= dt; if (e.olaT <= 0) { e.olaT = 4.5; couronne(e, 12, 230, { degats: 9, r: 9, couleur: '#f4f4f6', forme: 'ballon', vie: 4 }, M.temps); toast('LA OLA !', '#ff3a4a'); } };
  e.plancher = null;
  await $(quand(() => { barreBoss('GARDIEN DU VAFC', e.vie / e.vieMax); return e.mort; }));
  barreBoss(null); annulerCoup(e);
  for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  await $(tousVaincus());
  cine(true);
  const k = ajouterPnj({ x: e.x, y: e.y, ck: 'vafc', face: -1, nom: '', forceFr: 'dive', diveDown: .25 });
  e.cache = true;
  await $(parler([
    D('vafc', 'Carton rouge pour mi, biloute… T\'as un sacré pied, hein. Même l\'arbitre i l\'aurait pas vu v\'nir.'),
    D('vafc', 'L\'Maroilles i t\'attind dins les caves, sous l\'stade. Bouche-te l\'nez, biloute. Et prie, hein.'),
    D('vafc', 'Li, i rigole pus d\'puis longtemps. Ch\'est l\'plus vieux d\'nous quatre, biloute.'),
  ]));
  k.cache = true;
  cine(false);
  ouvrirSortie();
  objectif('Descends dans les caves');
  await $(sortir());
}

// ---- SALLE 5 : LES CAVES (le Gardien du Maroilles) --------------------------------------
async function cave($) {
  const S = SALLES.cave;
  const j = entrerSalle(S);
  logoUmbra(1500, 160, .8, .45); // tagué sur la pierre : quelqu'un est passé avant nous
  const VIE = vieBoss(820);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(parler([L(null, 'Une vieille galerie d\'roulage, sous l\'stade. Les berlines dorment sur les rails. Au bout, une arche… et une odeur qui pique les yeux.')]));
  cine(false);
  objectif('Suis la galerie ►');
  await $(passe(350));
  toast('« T\'es dins NOT\' fosse, biloute ! » — les Gueules Noires !', '#ff7a2a');
  await $(lacher($, { g: 3, l: 1 }, bords));
  await $(tousVaincus());
  objectif('Passe l\'arche des caves ►');
  await $(passe(900));
  await $(lacher($, { g: 2, l: 2 }, bords));
  await $(tousVaincus());
  await $(passe(1500));
  const e = gardien('maroilles', 'GARDIEN DU MAROILLES', VIE, 2050, 300);
  cine(true);
  await $(parler([L(null, 'Les caves d\'affinage. Quelque chose respire dans le noir, très lentement.')]));
  await $(marcher(j, Math.min(1800, j.x + 160), 440, 120)); j.face = 1;
  await $(parler([
    D('maroilles', 'T\'sins cha, biloute ? Ch\'est l\'odeur d\'la fin. Cha fait mille ans qu\'elle affine, hein.'),
    D('maroilles', 'Les trois autres, i rigolent, i chantent, i boivent. Mi, j\'rigole pus d\'puis longtemps, biloute.'),
    L('heros', 'Laisse-moi passer. Je ne suis pas celui que tu crois.'),
    D('maroilles', 'Personne i est celui qu\'on croit, biloute. Respire bien. Ch\'est la dernière fois, hein.'),
  ]));
  cine(false);
  M.boss = e; e.invuln = false;
  objectif('Bats le Gardien du Maroilles — évite les nuages d\'odeur');
  // les bouffées d'odeur : des nuages lents qui traînent et ralentissent la fuite
  const bouffee = (x, y, vx = 0, vy = 0) => tirEnnemi({ x, y, vx, vy, degats: 6, r: 26, vie: 6, couleur: '#9ae04a', forme: 'odeur', indestructible: true });
  const cfg = {
    vitesse: 80, cadence: 1.5,
    tir: (e, v) => {
      if (Math.random() < .45) { const jj = cibleProche(e) || j; for (let i = 0; i < (e.susano ? 3 : 2); i++) bouffee(jj.x + (Math.random() - .5) * 220, jj.y - 12 + (Math.random() - .5) * 120, (Math.random() - .5) * 30, (Math.random() - .5) * 20); }
      else eventail(e, v, e.susano ? 3 : 2, .35, 250, { degats: 15, r: 13, couleur: '#d4722a', forme: 'fromage' });
    },
    cadenceCoup: 2.4, coup: { long: 480, larg: 90, degats: 22, delai: 1, coul: '#9ae04a' },
  };
  e.ia = (e, dt) => iaGardien(e, dt, cfg);
  e.plancher = e.vieMax * .5;
  await $(quand(() => { barreBoss('GARDIEN DU MAROILLES', e.vie / e.vieMax); return e.vie <= e.vieMax * .5; }));
  await $(reveil($, e, 'maroilles', 'Ti m\'oblige à l\'sortir, biloute… SUSANO DU MAROILLES. Bouche-te l\'nez… si t\'peux, hein.', '#9ae04a'));
  objectif('Le Susano frappe au couteau : esquive la zone au sol');
  e.spirT = 3;
  const base = e.ia;
  e.ia = (e, dt) => { base(e, dt); if (!M.controle || e.mort) return; e.spirT -= dt; if (e.spirT <= 0) { e.spirT = 5; for (let i = 0; i < 6; i++) { const a = M.temps + i / 6 * Math.PI * 2; bouffee(e.x, e.y - 20, Math.cos(a) * 70, Math.sin(a) * 50); } } };
  e.plancher = null;
  await $(quand(() => { barreBoss('GARDIEN DU MAROILLES', e.vie / e.vieMax); return e.mort; }));
  barreBoss(null); annulerCoup(e);
  for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  cine(true);
  const k = ajouterPnj({ x: e.x, y: e.y, ck: 'maroilles', face: -1, nom: '', forceFr: 'dive', diveDown: .25 });
  e.cache = true;
  await $(parler([
    D('maroilles', 'T\'as… r\'sisté à l\'odeur… Ch\'est la première fois in mille ans, biloute…'),
    D('maroilles', 'Alors ti, t\'es p\'têt\' pas un kidnappeu, hein… Un kidnappeu, i s\'rait parti in courant.'),
    D('maroilles', 'Mais la Fricadelle, i t\'écoutera pas. I n\'écoute personne, biloute. Monte au Beffroi. Et t\'retourne pas, hein.'),
  ]));
  k.cache = true;
  cine(false);
  ouvrirSortie();
  objectif('Monte au Beffroi');
  await $(sortir());
}

// ---- SALLE 6 : LE BEFFROI (le Gardien Éternel de la Fricadelle) --------------------------
async function beffroi($) {
  const S = SALLES.beffroi;
  const j = entrerSalle(S);
  const VIE = vieBoss(1250);
  const e = gardien('fricadelle', 'GARDIEN ÉTERNEL DE LA FRICADELLE', VIE, 480, 290);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(parler([L(null, 'Le sommet du Beffroi. L\'orage. Une lueur rose, surnaturelle. Il est là, immobile, une fricadelle à la main.')]));
  await $(marcher(j, 480, 470, 130)); j.face = 1;
  await $(parler([
    D('fricadelle', 'T\'as battu mes trois frères, biloute. Personne l\'avait fait in mille ans, hein.'),
    L('heros', 'Où est ma femme ?'),
    D('fricadelle', 'La Dame du Beffroi ? Ch\'est mi qui la garde, biloute. On m\'a dit qu\'un étranger viendrait la prendre. Et l\'étranger, ch\'est ti.'),
    L('heros', 'C\'est MA femme ! Ce sont les masques d\'or qui l\'ont enlevée !'),
    D('fricadelle', 'Quo qu\'te dis ? Les masques d\'or i m\'ont jamais minti, biloute… Ichi, ch\'est pas les mots qui comptent. Ch\'est la fricadelle.'),
    D('fricadelle', 'Montre-me c\'que t\'as dins l\'ventre, biloute. D\'abord mi tout seul. L\'Susano, ch\'est pour après, hein.'),
  ]));
  cine(false);
  M.boss = e; e.invuln = false;
  const majBarre = () => barreBoss('GARDIEN ÉTERNEL DE LA FRICADELLE', e.vie / e.vieMax);
  objectif('Bats le Gardien Éternel de la Fricadelle');
  // PHASE 1 : fricadelles lancées comme des kunaï, et des charges
  const cfg = {
    vitesse: 160, cadence: .9, fonce: .25, degatsFonce: 18,
    tir: (e, v) => eventail(e, v, e.susano ? 7 : 5, .18, 480, { degats: 11, r: 8, couleur: '#e8a94a', forme: 'fricadelle' }),
    cadenceCoup: 1.7, coup: { long: 560, larg: 74, degats: 22, delai: .75, coul: '#ff7fd0' },
  };
  e.ia = (e, dt) => iaGardien(e, dt, cfg);
  e.plancher = e.vieMax * .66;
  await $(quand(() => { majBarre(); return e.vie <= e.vieMax * .66; }));
  // PHASE 2 : les âmes des trois frères, invoquées — il faut les briser
  e.invuln = true; e.ia = (e, dt) => majCoup(e, dt); e.charging = false; e.forceFr = null; annulerCoup(e);
  for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  cine(true);
  await $(marcher(e, 480, 260, 200));
  await $(parler([D('fricadelle', 'Mes frères… prêtez-me vos Susano, biloute ! KUCHIYOSE… DU CH\'NORD !')]));
  M.flash = 1; M.flashCouleur = '#ffffff'; M.secousse = 16; son('sixpaths');
  e.fx = 'statue';
  const ames = [];
  const POS = [['biere', 170, 330, '#ffb02e'], ['vafc', 480, 380, '#ff3a4a'], ['maroilles', 790, 330, '#9ae04a']];
  for (const [ck, x, y, coul] of POS) {
    const a = ajouterEnnemi({ type: 'boss', x, y, hd: null, ck, face: x < 480 ? 1 : -1, vie: vieBoss(170), entree: true, lourd: true, rayon: 32, nom: 'ÂME', couleur: coul });
    a.alphaHD = .7; a.fx = 'susano_' + ck; a.susForce = .55; a.susEchelle = .75; a.susano = true; a.coupCd = 1 + ames.length * .8;
    a.ia = (a, dt) => {
      majCoup(a, dt);
      if (!M.controle) return;
      a.coupCd -= dt;
      if (a.coupCd <= 0 && !a.coup) { a.coupCd = 3 + Math.random(); preparerCoup(a, { long: 420, larg: 64, degats: 16, delai: 1, coul }); }
    };
    propDessine('cercleSceau', [x, y + 48, coul], { x, y: y + 47, sol: true });
    ames.push(a);
    await $(attendre(300));
  }
  cine(false);
  objectif('Brise les âmes des trois Gardiens');
  await $(quand(() => ames.every(a => a.mort)));
  for (const a of ames) annulerCoup(a);
  e.fx = null; e.invuln = false;
  son('goal'); M.flash = .4; M.flashCouleur = '#ff7fd0';
  texteFlottant(e.x, e.y - 110, 'LES ÂMES S\'ENVOLENT !', '#fff', 18);
  e.ia = (e, dt) => iaGardien(e, dt, { ...cfg, cadence: .8 });
  objectif('Bats le Gardien Éternel de la Fricadelle');
  e.plancher = e.vieMax * .33;
  await $(quand(() => { majBarre(); return e.vie <= e.vieMax * .33; }));
  // PHASE 3 : le SUSANO SSJ ROSE
  await $(reveil($, e, 'fricadelle', 'T\'es fort, biloute. Alors j\'vais t\'montrer l\'vrai. SUSANO… SSJ… ROSE !!!', '#ff7fd0'));
  e.susEchelle = 1.15;
  for (const q of M.joueurs) q.ulti = Math.max(q.ulti, 70);
  objectif('Survis au Susano SSJ Rose — ton ultime est presque prêt');
  e.spirT = 2.5;
  const base = e.ia;
  e.ia = (e, dt) => { base(e, dt); if (!M.controle || e.mort) return; e.spirT -= dt; if (e.spirT <= 0) { e.spirT = 3.2; couronne(e, 14, 240, { degats: 10, r: 9, couleur: '#ff7fd0', forme: 'fricadelle', vie: 4 }, M.temps * 1.7); } };
  e.plancher = null;
  await $(quand(() => { majBarre(); return e.mort; }));
  barreBoss(null); annulerCoup(e);
  objectif('');
}

// ---- LA CINÉMATIQUE DE FIN ---------------------------------------------------------------
async function fin($, entrerVaisseau) {
  const j = M.joueur, e = M.boss;
  cine(true);
  for (const p of M.projectiles) p.mort = true;
  await $(attendre(1200));
  const ex = e ? e.x : 520, ey = e ? e.y : 290;
  if (e) e.cache = true;
  const f = ajouterPnj({ x: ex, y: ey, ck: 'fricadelle', face: -1, nom: 'GARDIEN ÉTERNEL', forceFr: 'dive', diveDown: .2 });
  await $(parler([L(null, 'Le Susano rose se dissout dans la pluie. Le Gardien Éternel pose un genou à terre.')]));
  await $(marcher(j, ex - 80, ey + 40, 140)); j.face = 1;
  await $(parler([
    D('fricadelle', 'Ch\'est… la première fois que j\'perds, biloute… T\'as l\'cœur d\'un gars du Nord, hein.'),
    L('heros', 'Où est-elle ?'),
    D('fricadelle', 'J\'vais t\'dire la vérité, biloute. La Dame, elle était ichi. Dins l\'grande cloche, à l\'abri. Ch\'est mi qui l\'avais cachée.'),
    D('fricadelle', 'Mais pindant qu\'tu cognais mes frères… les masques d\'or sont r\'venus. Par l\'ciel. Avec un vaisseau tout doré, biloute. I l\'ont r\'prise.', { fx: 'revel' }),
    D('fricadelle', 'Ch\'est une drôle de dame qui nous l\'a dit, qu\'ti étais l\'méchant. Ell\' causait ch\'ti comme un GPS : « Recalcul de l\'itinéraire, hein. »'),
    D('fricadelle', 'Ell\' avait un p\'tit parapluie noir brodé sur l\'manche. J\'ai rien vu. J\'l\'ai crue, biloute.', { fx: 'zoom' }),
    L('heros', 'Alors aide-moi à la retrouver.'),
  ]));
  f.forceFr = null; f.diveDown = 0;
  await $(attendre(400));
  await $(parler([
    D('fricadelle', 'Un Gardien Éternel, i n\'a qu\'une parole, biloute. J\'viens avec ti.'),
    D('fricadelle', 'Et mes frères aussi, si t\'as b\'soin, hein. La Bière, l\'VAFC, l\'Maroilles… on s\'ra là. L\'Ch\'Nord, i oublie jamais, biloute.'),
    L(null, 'Sur la place, tout en bas, les Quatre Gardiens du Ch\'Nord lèvent leurs chopes, leurs écharpes, leurs fromages et leurs fricadelles vers l\'orage.'),
  ]));
  await $(fondu(true));
  await $(entrerVaisseau(true));
}

export const SCRIPTS = { ouverture, gare, coron, estaminet, stade, cave, beffroi, fin };
// Les vêtements gagnés salle par salle
export const DEBLOCAGES = {
  gare: [['veste', 'cire']], coron: [['chapeau', 'mineur']], stade: [['haut', 'raye']],
};
