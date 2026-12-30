// ---------------------------------------------------------------------------
// CHAPITRE 3 — « L'ÎLE DES LAPINS CRÉTINS ».
//
// Les lapins crétins ont piraté le vaisseau doré des Sans-Visage (« ça brille,
// BWAAAH ») avec Luminae dedans, et l'ont écrasé sur leur île. Le Lapin-Roi en a
// fait sa reine. La Fricadelle et Neegy se battent aux côtés du héros.
// À la fin : on RETROUVE Luminae, les Sans-Visage attaquent l'île, le Lapin-Roi
// tire la chasse royale, et Sora arrive par le ciel.
//
// Ton : absurde total, avec un cœur. Les lapins ne disent que BWAAAH et des
// insultes de cour de récré.
//
// Les salles ont la largeur du lieu : la plage et la fête foraine (2400), le
// couloir du labo (2400), le château gonflable (1440), la cathédrale (1200),
// la salle du trône (un écran). Dans une salle large, la caméra suit le groupe
// et les combats sont posés à la main le long du chemin (des POINTS DE PASSAGE :
// si l'équipe tombe, elle repart du dernier, pas du début de la salle).
// ---------------------------------------------------------------------------
import { M, ajouterPnj, ajouterEnnemi, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, onde, texteFlottant, blesserJoueur, blesserEnnemi, cibleProche, son, selonGroupe, zoneRondeAttaque, bandeAttaque, FX, sonAttaque } from './moteur.js';
import { L, parler, cine, marcher, attendre, entrerSalle, C as CTX } from './contexte.js';
import { APPARENCES, hdDe, faceDe } from './personnages.js';
import { objectif, titreSalle, fondu, toast, barreBoss } from './ui.js';
import { DESSINS_PROPS, propDessine, propCaisse, logoUmbra } from './chapitre1.js';
import { SALLE_VAISSEAU } from './vaisseau.js';
import { portraitHD, prechargerPerso, hdDe as dessinHD } from '../render/hd/persos-hd.js';
import { prechargerHD } from './decors-hd/index.js';
import { cadre, cadrePerso, impact, onomato, ralenti, choc, clignote } from './cinema.js';
import { debloquerPouvoir } from './pouvoirs.js';
import * as DEP from './decors-hd/epave.js';
import * as DFO from './decors-hd/foire.js';
import * as DGO from './decors-hd/gonflable.js';
import * as DWC from './decors-hd/wc.js';
import * as DLA from './decors-hd/labo.js';

const B = [50, 206, 910, 540], B2 = [50, 250, 910, 540];
export const SALLES = {
  epave: { id: 'epave', decor: 'epave', bornes: B, depart: [90, 420], sortie: [870, 300, 960, 520], texteSortie: 'FÊTE FORAINE ►', titre: "L'ÉPAVE DORÉE", sous: 'SALLE 1',
    cassables: [['cartons', 230, 520], ['cartons', 700, 290], ['poubelle', 820, 520], ['cartons', 1190, 520], ['bouteilles', 1300, 300], ['poubelle', 1830, 520], ['cartons', 2060, 300], ['bouteilles', 2240, 520]] },
  foire: { id: 'foire', decor: 'foire', bornes: B, depart: [80, 420], sortie: [800, 196, 900, 228], texteSortie: '▲ CHÂTEAU', titre: 'LA FÊTE FORAINE DES LAPINS', sous: 'SALLE 2',
    cassables: [['cartons', 160, 290], ['bouteilles', 520, 540], ['cartons', 860, 520], ['poubelle', 1560, 300], ['bouteilles', 1700, 530], ['cartons', 1980, 300], ['poubelle', 2150, 530]] },
  gonflable: { id: 'gonflable', decor: 'gonflable', bornes: B2, depart: [1300, 330], face: -1, sortie: [60, 236, 170, 262], texteSortie: '▲ LES TOILETTES', titre: 'LE CHÂTEAU GONFLABLE', sous: 'SALLE 3' },
  wc: { id: 'wc', decor: 'wc', bornes: B2, depart: [100, 470], sortie: [860, 236, 950, 262], texteSortie: '▲ LE LABO', titre: 'LES TOILETTES SACRÉES', sous: 'SALLE 4',
    cassables: [['borne', 130, 300], ['borne', 830, 300], ['vase', 300, 530], ['borne', 1150, 300]] },
  labo: { id: 'labo', decor: 'labo', bornes: B, depart: [90, 420], sortie: [400, 196, 560, 228], texteSortie: '▲ LA SALLE DU TRÔNE', titre: 'LE LABO DES VENTOUSES', sous: 'SALLE 5',
    cassables: [['cartons', 120, 520], ['cartons', 840, 290], ['baril', 900, 520], ['cartons', 1480, 290], ['baril', 1720, 520], ['cartons', 2060, 520], ['baril', 1980, 290]] },
  trone: { id: 'trone', decor: 'trone', bornes: B2, depart: [480, 520], titre: 'LA SALLE DU LAPIN-ROI', sous: 'SALLE 6 · LE LAPIN-ROI' },
};
SALLES.vaisseau_cine = { ...SALLE_VAISSEAU, id: 'vaisseau_cine' };
export const ORDRE = ['epave', 'foire', 'gonflable', 'wc', 'labo', 'trone'];
export const BOSS_FINAL = 'trone';

// Les décors larges donnent leur largeur, leurs bornes (en pieds : −48 pour le
// centre du perso), leurs obstacles et leur sortie.
export function brancherDecors(mods) {
  for (const [id, m] of Object.entries(mods)) {
    const S = SALLES[id]; if (!S || !m) continue;
    if (m.LARGEUR) S.largeur = m.LARGEUR;
    if (m.BORNES) S.bornes = [m.BORNES[0], m.BORNES[1] - 48, m.BORNES[2], m.BORNES[3] - 48];
    if (m.OBSTACLES && m.OBSTACLES.length) S.murs = m.OBSTACLES;
    if (m.SORTIE) S.sortie = m.SORTIE;
  }
}
brancherDecors({ epave: DEP, foire: DFO, gonflable: DGO, wc: DWC, labo: DLA });

// ---- LES GENS ----------------------------------------------------------------------------
const MAIA = APPARENCES.femme;
// Les Sans-Visage : les fantômes des mondes figés, masque d'or, long manteau
function apparenceSansVisage(i) {
  return { peau: ['#8a8478', '#7a7468', '#948c80'][i % 3], yeux: '#ffd83a', cheveux: ['chauve', '#1a1210', null],
    masque: [i % 2 ? 'hockey' : 'anbu', '#ffd83a', '#a8700e'], haut: ['tactique', '#1a1a22', '#ffd83a'],
    veste: ['manteau', '#2a2430', '#14101a'], bas: ['treillis', '#1a1a22', '#0a0a10'], chaussures: ['rangers', '#1a1410', '#ffd83a'] };
}
const GENS = {
  lapin: () => ({ qui: 'LAPIN CRÉTIN', face: portraitHD('lapin'), couleur: '#c9ccd4', droite: true }),
  mega: () => ({ qui: 'MÉGA-LAPIN CRÉTIN', face: portraitHD(dessinHD('mega_lapin') ? 'mega_lapin' : 'lapinroi'), couleur: '#ff5a2a', droite: true }),
  roi: () => ({ qui: 'LE LAPIN-ROI', face: portraitHD('lapinroi'), couleur: '#d8262c', droite: true }),
  maia: () => ({ qui: 'LUMINAE', face: faceDe(MAIA), couleur: '#f2698c', droite: true }),
  sora: () => ({ qui: 'SORA', face: portraitHD('sora'), couleur: '#d8262c', droite: true }),
  fricadelle: () => ({ qui: 'GARDIEN ÉTERNEL DE LA FRICADELLE', face: portraitHD('fricadelle'), couleur: '#c24f9a', droite: true }),
  sansvisage: () => ({ qui: 'SANS-VISAGE', face: faceDe(apparenceSansVisage(0)), couleur: '#a8700e', droite: true }),
  capitaine: () => ({ qui: 'CAPITAINE SANS-VISAGE', face: faceDe(apparenceSansVisage(1)), couleur: '#ffd83a', droite: true }),
};
const memo = new Map();
const G_ = k => { if (!memo.has(k)) memo.set(k, GENS[k]()); return memo.get(k); };
const D = (k, texte, plus) => L(G_(k), texte, plus);

// Ce que crient les lapins
const CRIS = ['BWAAAH !', 'BWAH ?!', 'BWAAAAAAAH !!!', 'BWAH… PATATE !', 'TRONCHE DE CAROTTE !', 'BWAH BWAH BWAH !', 'GROS NAZE ! BWAAAH !', 'CHAUSSETTE !!', 'BWAAAH… BOUFFON !', 'TÊTE DE LAITUE !', 'NOUILLE ! BWAH !', 'CORNICHON !!',
  'TÊTE DE RADIS !', 'BWAH… BIGORNEAU !', 'MOULE À GAUFRE !', 'BWAAAH ! PAILLASSON !', 'PANTOUFLE !!', 'GROSSE ENDIVE ! BWAH !', 'BWAH… FRITE MOLLE !', 'PATATE DOUCE !!'];
const cri = () => CRIS[Math.floor(Math.random() * CRIS.length)];
function crier(e, p = .35) { if (!e.mort && Math.random() < p) texteFlottant(e.x, e.y - 86, cri(), '#ffffff', 13); }
// Un lapin qui meurt a parfois un dernier mot
const DERNIERS = ['bwah…', 'BWAH… MAMAN…', 'pas juste… bwah', 'BWAAAH… (il fait le mort)', 'RANCUNE ! BWAH !'];

// ---- LES PROJECTILES DES LAPINS -------------------------------------------------------------
// (la ventouse et le jet de la chasse d'eau royale : en pixel art dans moteur.js, FORMES_ENNEMI)

// ---- CE QUI SE DESSINE AU SOL ----------------------------------------------------------------
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const px2 = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.round(w / 2) * 2, Math.round(h / 2) * 2); };
// une zone qui va frapper (chapitres 3 à 9) : en pixel art, selon l'attaque (genre : voir moteur.js)
DESSINS_PROPS.zoneRond = (g, p, t, x, y, r, coul, t0, duree, genre = 'seisme') => zoneRondeAttaque(g, x, y, r, coul, t0, duree, genre, t);
// la charge du méga-lapin : une bande au sol, puis il la traverse
DESSINS_PROPS.chargeRoi = (g, p, t, x0, y0, x1, y1, t0, duree, dir) => bandeAttaque(g, [x0, y0, x1, y1], '#ff5a2a', t0, duree, 'charge', t, { dir });
// La rubalise des lapins : « on ne passe pas tant qu'il reste des lapins »
DESSINS_PROPS.rubalise = (g, p, t, x) => {
  const y0 = 262, y1 = 586;
  for (const y of [y0, y1]) { px2(g, x - 4, y - 46, 8, 50, '#1a1208'); px2(g, x - 2, y - 44, 4, 46, '#d8d0b8'); px2(g, x - 8, y, 16, 4, '#1a1208'); }
  for (let y = y0 - 34; y < y1 - 30; y += 8) {
    const dx = Math.sin(t * 3 + y * .05) * 3;
    px2(g, x - 3 + dx, y, 6, 8, ((y / 8) | 0) % 2 ? '#ffd040' : '#141414');
  }
  g.save(); g.globalAlpha = .9; px2(g, x - 26, 300, 52, 14, '#141414'); g.restore();
  g.fillStyle = '#ffd040'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText('BWAH', x, 311);
};
// Le wagon fou du grand huit : une bande rouge qui clignote, puis le wagon qui passe
// (posé en plusieurs copies tous les 300 px : chacune ne peint que sa tranche)
DESSINS_PROPS.wagonFou = (g, p, t, y, t0, sens, x0, x1) => {
  g.save(); g.beginPath(); g.rect(p.x - 150, y - 140, 300, 170); g.clip();
  wagonFou_(g, t, y, t0, sens, x0, x1);
  g.restore();
};
function wagonFou_(g, t, y, t0, sens, x0, x1) {
  const u = t - t0;
  if (u < 1.1) {
    g.save(); g.globalAlpha = .18 + .14 * Math.sin(t * 26); g.fillStyle = '#ff3a3a'; g.fillRect(x0, y - 20, x1 - x0, 40);
    g.globalAlpha = .85; g.fillStyle = '#ffd040';
    for (let x = x0 + ((t * 200 * sens) % 60 + 60) % 60; x < x1; x += 60) { g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + sens * 16, y); g.lineTo(x, y + 12); g.lineTo(x + sens * 6, y); g.fill(); }
    g.restore(); return;
  }
  if (u > 1.9) return;
  const k = (u - 1.1) / .8, x = sens > 0 ? x0 + k * (x1 - x0) : x1 - k * (x1 - x0);
  g.save(); g.globalAlpha = .35; g.fillStyle = '#000'; g.fillRect(x - 54, y - 6, 108, 10); g.restore();
  px2(g, x - 52, y - 46, 104, 40, '#1a0608'); px2(g, x - 48, y - 42, 96, 32, '#e0302c'); px2(g, x - 48, y - 42, 96, 6, '#ff8070'); px2(g, x - 48, y - 24, 96, 4, '#ffd040');
  for (const wx of [-30, 30]) { px2(g, x + wx - 10, y - 10, 20, 14, '#141414'); px2(g, x + wx - 4, y - 6, 8, 6, '#8a9ab0'); }
  // trois lapins dedans, les bras en l'air
  for (const lx of [-28, 0, 28]) {
    px2(g, x + lx - 10, y - 66, 20, 22, '#f4f8ff'); px2(g, x + lx - 8, y - 88, 5, 22, '#f4f8ff'); px2(g, x + lx + 4, y - 88, 5, 22, '#f4f8ff');
    px2(g, x + lx - 6, y - 60, 4, 4, '#06070c'); px2(g, x + lx + 3, y - 60, 4, 4, '#06070c'); px2(g, x + lx - 4, y - 52, 8, 5, '#901820');
  }
  for (let i = 0; i < 5; i++) px2(g, x - sens * (60 + i * 16), y - 10 - (i % 2) * 8, 6, 6, '#c9ccd4');
}

// Une zone marquée au sol qui se remplit puis frappe. Lancée sans attendre.
function danger($, x, y, r, delai, degats, coul, quoi = 'piston') {
  const genre = quoi === 'eau' ? 'geyser' : quoi === 'poing' ? 'seisme' : 'piston'; sonAttaque(genre, 0);
  const prop = propDessine('zoneRond', [x, y, r, coul, M.temps, delai, genre], { x, y: 0, sol: true });
  $(attendre(delai * 1000)).then(() => {
    // le dessin garde l'image du coup un instant (aucun effet de jeu)
    setTimeout(() => { const i = M.props.indexOf(prop); if (i >= 0) M.props.splice(i, 1); }, 600);
    M.secousse = Math.max(M.secousse, quoi === 'eau' ? 6 : 10); son('bigbounce'); sonAttaque(genre, 1);
    onde(x, y - 10, coul, r * 1.1, .4); eclat(x, y - 20, quoi === 'eau' ? '#bfe6ff' : '#d8262c', 14, 260);
    texteFlottant(x, y - 60, quoi === 'piston' ? 'PLOP !' : quoi === 'poing' ? 'BOUM !' : 'SPLASH !', quoi === 'eau' ? '#bfe6ff' : '#ff6a6a', 20);
    for (const j of M.joueurs) if (!j.mort && Math.hypot(j.x - x, (j.y + 40 - y) / .45) < r + 10) blesserJoueur(degats, { x, y }, j);
  }).catch(() => { });
}

// ---- CE QUE PORTENT LES LAPINS (dessiné chez tout le monde : p.fx part en coop) --------------
// L'auto tamponneuse : la perche et le dossier derrière, la carrosserie devant
function autoTamponneuse(coul, clair) {
  return (g, e, t, avant) => {
    if (e.mort) return;
    const f = e.face || 1, b = e.y + 48;
    if (avant) {
      px2(g, e.x - f * 20 - 2, e.y - 96, 4, 70, '#3a3a44');
      if (Math.sin(t * 40 + e.x) > .4) { px2(g, e.x - f * 20 - 6, e.y - 102, 12, 6, '#a0f6ff'); px2(g, e.x - f * 20 - 2, e.y - 106, 4, 14, '#ffffff'); }
      px2(g, e.x - f * 30 - 10, b - 58, 20, 30, coul);
      return;
    }
    g.save(); g.globalAlpha = .4; g.fillStyle = '#000'; g.beginPath(); g.ellipse(e.x, b - 2, 46, 9, 0, 0, TAU); g.fill(); g.restore();
    px2(g, e.x - 44, b - 32, 88, 30, '#06070c');
    px2(g, e.x - 42, b - 30, 84, 22, coul); px2(g, e.x - 42, b - 30, 84, 5, clair);
    px2(g, e.x + f * 26 - 8, b - 26, 16, 8, '#fff4d0');
    px2(g, e.x - 44, b - 10, 88, 8, '#141414'); px2(g, e.x - 44, b - 10, 88, 2, '#3a3a44');
    px2(g, e.x - 8, b - 26, 16, 12, '#f4f8ff'); px2(g, e.x - 2, b - 24, 4, 8, coul);
  };
}
FX.auto_r = autoTamponneuse('#d82a2a', '#ff8070');
FX.auto_b = autoTamponneuse('#2a6ad8', '#8ac0ff');
FX.auto_j = autoTamponneuse('#e0a010', '#ffe070');
FX.auto_v = autoTamponneuse('#2a9a4a', '#8af0a0');
// L'enfant de chœur-tourelle, assis dans une cuvette d'or
FX.cuvette_or = (g, e, t, avant) => {
  if (e.mort) return;
  const b = e.y + 48;
  if (avant) { px2(g, e.x - 18, b - 78, 36, 44, '#704210'); px2(g, e.x - 16, b - 76, 32, 40, '#ecb63c'); px2(g, e.x - 16, b - 76, 32, 6, '#ffdc80'); return; }
  g.save(); g.globalAlpha = .4; g.fillStyle = '#000'; g.beginPath(); g.ellipse(e.x, b - 2, 30, 7, 0, 0, TAU); g.fill(); g.restore();
  px2(g, e.x - 26, b - 34, 52, 12, '#462808'); px2(g, e.x - 24, b - 32, 48, 8, '#ffdc80');
  px2(g, e.x - 20, b - 24, 40, 14, '#9c6418'); px2(g, e.x - 18, b - 24, 36, 12, '#ecb63c'); px2(g, e.x - 14, b - 24, 6, 10, '#fff4d0');
  px2(g, e.x - 10, b - 10, 20, 10, '#c88a24');
};

// ---- LES ENNEMIS -------------------------------------------------------------------------------
let nS = 0;
const L_ = { hd: null, ck: 'lapin', entree: true, couleur: '#ffffff' };
function crierE(e) { setTimeout(() => crier(e, .5), 500 + Math.random() * 900); return e; }
const lapin = (x, y, o = {}) => crierE(ajouterEnnemi({ type: 'gangster', x, y, ...L_, taille: .95 + Math.random() * .12, ...o }));
const lapinVif = (x, y, o = {}) => crierE(ajouterEnnemi({ type: 'rapide', x, y, ...L_, taille: .8, ...o }));
const lapinVentouse = (x, y, o = {}) => crierE(ajouterEnnemi({ type: 'lanceur', x, y, ...L_, projForme: 'ventouse', projCouleur: '#d8262c', ...o }));
const grosLapin = (x, y, o = {}) => crierE(ajouterEnnemi({ type: 'costaud', x, y, ...L_, taille: 1.4, ...o }));
const sansVisage = (x, y, o = {}) => ajouterEnnemi({ type: 'gangster', x, y, hd: hdDe(apparenceSansVisage(nS++)), entree: true, couleur: '#ffd83a', vie: 44, ...o });
const sansVisageTireur = (x, y, o = {}) => ajouterEnnemi({ type: 'robot', x, y, hd: hdDe(apparenceSansVisage(nS++)), entree: true, couleur: '#ffd83a', projCouleur: '#ffd83a', vie: 60, ...o });
const FABRIQUE = { g: lapin, r: lapinVif, l: lapinVentouse, c: grosLapin, s: sansVisage, t: sansVisageTireur };
const MAX_DEBOUT = 8;
const debout = () => M.ennemis.filter(e => !e.mort && !e.boss).length;
function composer(v) {
  const l = [];
  for (const [k, n] of Object.entries(v)) for (let i = 0; i < selonGroupe(n); i++) l.push(k);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
// Un groupe fini : il arrive par un côté, en paquet. Pas de boucle infinie.
async function groupe($, v, ou, pause = 140, plus = null) {
  const l = composer(v);
  for (const k of l) {
    await $(quand(() => debout() < MAX_DEBOUT));
    const [x, y] = ou(k); const e = FABRIQUE[k](x, y); if (plus) plus(e); await $(attendre(pause));
  }
  return l.length;
}
// Les entrées suivent la caméra (les salles larges) : un bord de l'écran, ou le haut
const cote = c => () => {
  const b = M.salle.bornes, l = (M.salle.largeur || 960), cx = M.cam.cx ?? 480;
  const y = b[1] + 30 + Math.random() * (b[3] - b[1] - 30);
  if (c === 'g') return [Math.max(b[0], cx - 470), y];
  if (c === 'd') return [Math.min(b[2], cx + 470), y];
  return [clamp(cx - 340 + Math.random() * 680, b[0] + 60, Math.min(b[2], l) - 60), b[1] + 4];
};
const bords = () => { const r = Math.random(); return r < .4 ? cote('d')() : r < .8 ? cote('g')() : cote('h')(); };
// d'un point précis du décor (une porte, une cabine…), à tour de rôle
const depuis = points => { let i = 0; return () => { const [x, y] = points[i++ % points.length]; return [x + (Math.random() - .5) * 16, y + Math.random() * 10]; }; };
const vieBoss = base => base * selonGroupe(10) / 10;
const arrive = x => quand(() => M.controle && M.joueurs.some(q => !q.mort && q.x >= x));
const arriveG = x => quand(() => M.controle && M.joueurs.some(q => !q.mort && q.x <= x));

// Pousser un joueur (en ligne, le coéquipier reçoit le recul : il tient sa position lui-même)
function pousser(j, x, y) {
  j.recul = { x, y };
  if (j.distant) j.reculNet = { n: ((j.reculNet && j.reculNet.n) || 0) + 1, x, y };
}
// Une chose qui tourne à chaque image tant que la salle dure (chez l'hôte : le script)
function boucle($, f) {
  let fini = false, avant = M.temps;
  $(quand(() => { if (fini) return true; const dt = Math.min(.1, M.temps - avant); avant = M.temps; if (dt > 0) f(dt); return false; })).catch(() => { });
  return () => { fini = true; };
}
// La rubalise : tant qu'un combat dure, on ne file pas plus loin (sens 1 : à droite)
function barriere($, x, sens = 1) {
  const prop = propDessine('rubalise', [x], { x, y: 520, sol: true });
  let dit = 0;
  const stop = boucle($, () => {
    for (const j of M.joueurs) if (!j.mort && (j.x - x) * sens > -10) {
      pousser(j, -sens * 260, 0);
      if (M.temps > dit) { dit = M.temps + 3; texteFlottant(x, j.y - 90, 'BWAH ! PAS PASSER !', '#ffd040', 14); }
    }
  });
  return () => { stop(); const i = M.props.indexOf(prop); if (i >= 0) M.props.splice(i, 1); };
}

// ---- LES POINTS DE PASSAGE ---------------------------------------------------------------------
// Une salle large se joue en plusieurs combats. Si l'équipe tombe, on repart du
// dernier point atteint (dans la même partie, la même salle).
let POINT = null;
const reprise = id => (POINT && POINT.partie === CTX.partie && POINT.salle === id ? POINT : null);
function passage(id, n, x, y) {
  POINT = { partie: CTX.partie, salle: id, n, x, y };
  toast('Point de passage ✓', '#9fe8ff');
}
function placer(x, y) {
  const b = M.salle.bornes;
  M.joueurs.forEach((j, i) => {
    const a = i === 0 ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 40;
    j.x = clamp(x - Math.abs(a) * .4, b[0], b[2]); j.y = clamp(y + a, b[1], b[3]);
    j.tp = (j.tp || 0) + 1; j.cible = null;
  });
}
// Une salle terminée : on oublie son point
const finSalle = () => { POINT = null; };

// ---- LES ALLIÉS : la Fricadelle et Neegy se battent avec toi ------------------------------------
// Ils gardent leurs distances et tirent sur l'ennemi le plus proche. La Fricadelle sort
// parfois son Susano pour un grand coup. Seul l'hôte (ou le solo) les fait agir.
function allie(p, { forme = null, degats = 9, cadence = 1.15, couleur = '#ffd83a', susano = false } = {}) {
  p.cd = 1 + Math.random(); p.susCd = 7 + Math.random() * 3; p.allie = true;
  p.maj = (p, dt) => {
    if (M.reseau && M.reseau.role === 'invite') return;
    p.cd -= dt; p.susCd -= dt;
    if (p.fxT > 0) { p.fxT -= dt; if (p.fxT <= 0) { p.fx = null; p.susForce = 0; } }
    const b = M.salle.bornes;
    let cible = null, dmin = 1e9;
    for (const e of M.ennemis) {
      if (e.mort || e.entreeT > 0 || e.invuln) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < dmin) { dmin = d; cible = e; }
    }
    let bx, by;
    if (cible && dmin < 700) { const n = Math.hypot(p.x - cible.x, p.y - cible.y) || 1; bx = cible.x + (p.x - cible.x) / n * 190; by = cible.y + (p.y - cible.y) / n * 120; }
    else { cible = null; bx = M.joueur.x + (p.cote || -1) * 90; by = M.joueur.y + 30; }
    const dx = bx - p.x, dy = by - p.y, d = Math.hypot(dx, dy);
    // dans une salle large, un allié resté loin derrière rattrape le héros en courant
    if (d > 14) { const v = d > 500 ? 420 : 170; p.x = Math.max(b[0], Math.min(b[2], p.x + dx / d * v * dt)); p.y = Math.max(b[1], Math.min(b[3], p.y + dy / d * v * dt)); p.moving = true; }
    else p.moving = false;
    if (cible) p.face = cible.x >= p.x ? 1 : -1; else if (d > 14) p.face = dx >= 0 ? 1 : -1;
    if (!cible) return;
    // le grand coup de Susano
    if (susano && p.susCd <= 0 && dmin < 380) {
      p.susCd = 9 + Math.random() * 3;
      p.fx = 'susano_fricadelle'; p.susForce = 1; p.fxT = 1.3;
      texteFlottant(p.x, p.y - 110, 'SUSANO !', '#ff7fd0', 18);
      onde(cible.x, cible.y - 20, '#ff7fd0', 120, .45); M.secousse = Math.max(M.secousse, 8); son('bigbounce');
      for (const e of [...M.ennemis]) if (!e.mort && !e.invuln && Math.hypot(e.x - cible.x, e.y - cible.y) < 120) blesserEnnemi(e, degats * 4, { x: p.x, y: p.y, owner: M.joueur });
      return;
    }
    if (p.cd > 0 || dmin > 520) return;
    p.cd = cadence * (.8 + Math.random() * .4);
    const ex = cible.x - p.x, ey = cible.y - 30 - (p.y - 22), n = Math.hypot(ex, ey) || 1;
    M.projectiles.push({ camp: 'nova', x: p.x + ex / n * 20, y: p.y - 22 + ey / n * 20, vx: ex / n * 620, vy: ey / n * 620, r: 9, degats, vie: 1.1, rot: 0, touches: new Set(), owner: M.joueur, forme, couleur });
    p.throwPoseT = .28; son('throw');
  };
  return p;
}
function appelerAllies(j) {
  const f = allie(ajouterPnj({ ck: 'fricadelle', x: j.x - 70 * (j.face || 1), y: j.y + 30, face: j.face || 1, nom: 'FRICADELLE', couleurNom: '#ff7fd0' }), { forme: 'fricadelle', degats: 9, cadence: 1.2, susano: true });
  f.cote = -1;
  const n = allie(ajouterPnj({ x: j.x - 40 * (j.face || 1), y: Math.max(M.salle.bornes[1], j.y - 30), hd: hdDe(APPARENCES.neegy), face: j.face || 1, nom: 'NEEGY', couleurNom: '#ffd83a' }), { degats: 8, cadence: .95 });
  n.cote = 1;
  return [f, n];
}
// Les alliés qui papotent pendant le combat (une bulle au-dessus de la tête, sans couper le jeu)
function bulle(p, texte, couleur = '#ffffff') { if (p && !p.mort) texteFlottant(p.x, p.y - 104, texte, couleur, 12, { vie: 2.6 }); }

// ---- LA CINÉMATIQUE D'OUVERTURE ------------------------------------------------------------------
async function ouverture($) {
  POINT = null;
  prechargerHD(ORDRE);
  const j = entrerSalle(SALLES.vaisseau_cine);
  cine(true);
  j.x = 480; j.y = 440; j.face = 1;
  ajouterPnj({ ck: 'leon', x: 290, y: 400, face: 1, nom: 'LÉON', couleurNom: '#9fe8ff' });
  ajouterPnj({ x: 700, y: 410, hd: hdDe(APPARENCES.neegy), face: -1, nom: 'NEEGY' });
  const fri = ajouterPnj({ ck: 'fricadelle', x: 620, y: 500, face: -1, nom: 'FRICADELLE' });
  cadre(480, 300, .95, 9); await $(attendre(60));
  await $(fondu(false));
  cadre(480, 340, 1.25, .3);
  await $(parler([
    L(null, 'Le vaisseau suit la trace du vaisseau doré depuis trois jours. Elle descend en zigzag. Puis elle fait des loopings. Puis elle s\'écrase.'),
    L('leon', 'Une île, au milieu de nulle part. Le signal vient de là. Et… j\'ai un deuxième signal. Des centaines. Ça bouge dans tous les sens.'),
    L('neegy', 'Les Sans-Visage ne pilotent pas comme ça. Quelqu\'un d\'autre tenait le manche.'),
    D('fricadelle', 'Ch\'est p\'têt\' des gins du Nord, biloute. Nous aut\', on conduit toudis comme cha après la ducasse, hein.'),
    L('leon', 'J\'ai un enregistrement de la boîte noire. Je vous le passe.'),
  ]));
  // la boîte noire : l'image grésille, et le BWAAAH fait tout trembler
  const stop = clignote('#ffffff', '#35e0ff', 90, .12);
  cadre(480, 300, 1.15, 1.5);
  await $(parler([L(null, '(Grésillements.) « BWAH ? » « BWAH. »')]));
  stop(); choc(16, '#ffffff', .7); onomato('BWAAAAAAH !', 480, 200, '#ffffff', 34); ralenti(.35, 900);
  await $(parler([L(null, '« BWAAAAAAAAAH ! » (Un grand bruit de klaxon. Puis plus rien.)')]));
  cadre(null);
  await $(parler([
    L('neegy', '…C\'est tout ?'),
    L('leon', 'C\'est tout. Trois jours de « BWAH ». J\'ai réécouté. Il n\'y a que ça.'),
  ]));
  cadrePerso(j, 2.0, 1.8);
  await $(parler([L('heros', 'Peu importe qui. Elle est dans ce vaisseau. On descend.')]));
  cadre(null);
  await $(parler([
    L('neegy', 'Je viens. Et cette fois, je me bats à côté de toi, pas contre toi.'),
  ]));
  cadrePerso(fri, 1.9, 2);
  await $(parler([D('fricadelle', 'Mi aussi, biloute. J\'ai pris des fricadelles pour trois jours. Et un Susano, hein.')]));
  choc(6, '#ff7fd0', .3);
  cadre(480, 300, .95, .5); await $(attendre(700));
  await $(fondu(true));
  cadre(null);
}

// ---- SALLE 1 : L'ÉPAVE DORÉE (la plage, 2400 de large) ---------------------------------------------
// L'épave, puis les cabines de chantier (une embuscade), le camp de paillotes et
// ses tonneaux habités, et le LAPIN MAÎTRE-NAGEUR sur son mirador. La passerelle
// au bout mène à la fête foraine.
const CABINES = [[1004, 214], [1062, 214], [1120, 214]];
const TONNEAUX = [[1440, 520, true], [1490, 330, false], [1560, 450, true], [1620, 300, false], [1680, 520, true]];
async function epave($) {
  const S = SALLES.epave;
  const j = entrerSalle(S);
  logoUmbra(560, 150, 1.2, .4); // sous l'or écaillé de l'épave
  propCaisse(880, 300);
  propCaisse(2160, 520);
  const R = reprise('epave'), n0 = R ? R.n : 0;
  if (R) placer(R.x, R.y);
  const [fri, nee] = appelerAllies(j);
  cine(true);
  let l1, l2;
  if (n0 < 1) { l1 = lapin(560, 300, { entree: false, invuln: true }); l2 = lapin(640, 320, { entree: false, invuln: true }); }
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  if (n0 < 1) {
    cadre(560, 260, 1.5, 9); await $(attendre(60));
    cadre(480, 320, 1, .25);
    await $(parler([L(null, 'Une plage. Un coucher de soleil. Et l\'énorme vaisseau doré, planté nez dans le sable, qui fume.')]));
    cadrePerso(j, 1.3, .8);
    await $(marcher(j, 330, 400, 170)); j.face = 1;
    cadre(600, 300, 1.8, 1.2);
    await $(parler([
      L(null, 'Deux créatures blanches sont en train de dévisser un hublot avec les dents.'),
      D('lapin', 'BWAH ?'),
      L('heros', 'Euh… bonjour. Je cherche une femme. Elle était dans ce vaisseau.'),
      D('lapin', '…'),
      D('lapin', 'BWAAAAAAAAAAAAAAAAAAH !!!'),
      L('neegy', 'Je crois que c\'est non.'),
      D('lapin', 'BWAH… TRONCHE DE CAROTTE ! BWAAAH !'),
      D('fricadelle', 'I m\'a traité d\'quoi, ch\'ti là ?'),
    ]));
    l1.invuln = l2.invuln = false;
    cadre(null); cine(false);
    objectif('Les lapins sortent de partout !');
    const ouvre = barriere($, 940);
    await $(groupe($, { g: 3, r: 2 }, bords));
    await $(quand(() => debout() <= 2));
    toast('Certains lancent des ventouses ! Esquive avec le dash.', '#d8262c');
    await $(groupe($, { g: 2, l: 2 }, bords));
    await $(tousVaincus());
    ouvre();
    cine(true);
    await $(parler([
      L(null, 'Dans la carcasse du vaisseau : des sièges arrachés, un tableau de bord couvert de traces de dents. Pas un seul Sans-Visage.'),
      L('neegy', 'Ils ont abandonné leur vaisseau. Ou on les a mangés.'),
      L(null, 'Dans le sable, des traces de pas. Des petites, des grosses… et des empreintes de talons. Elles longent la plage.'),
      L('heros', 'Des talons. C\'est elle.'),
    ]));
    passage('epave', 1, 860, 420);
  }
  if (n0 < 2) {
    cine(false);
    objectif('Suis les traces de pas le long de la plage ►');
    await $(arrive(930));
    cine(true);
    cadre(1062, 250, 1.3);
    await $(parler([
      L(null, 'Trois cabines de toilettes de chantier, plantées dans le sable. Celle du milieu tremble. Quelqu\'un a tagué « BWAH » dessus.'),
      D('lapin', '(de l\'intérieur) BWAH ! OCCUPÉ !'),
      D('fricadelle', 'Ch\'est occupé, biloute. On attind, hein. Ch\'est la politesse.'),
      L(null, 'Les trois portes s\'ouvrent en même temps. Il y en avait beaucoup plus que trois là-dedans.'),
    ]));
    cadre(null);
    cine(false);
    objectif('Embuscade aux toilettes !');
    const ouvre = barriere($, 1420);
    const cabines = depuis(CABINES);
    await $(groupe($, { g: 3, r: 2, l: 1 }, cabines, 260, e => onomato('CLAC !', e.x, e.y - 100, '#ffffff', 16)));
    bulle(nee, 'Combien ils tiennent, là-dedans ?!', '#ffd83a');
    await $(quand(() => debout() <= 2));
    await $(groupe($, { r: 3, g: 2 }, cabines, 200, e => onomato('CLAC !', e.x, e.y - 100, '#ffffff', 16)));
    await $(tousVaincus());
    ouvre();
    bulle(fri, 'J\'irai pas dins ches cabines, hein.', '#ff7fd0');
    passage('epave', 2, 1300, 420);
  }
  if (n0 < 3) {
    // le camp de paillotes : des tonneaux… dont certains sont habités
    cine(false);
    objectif('Fouille le camp des lapins (casse les tonneaux) ►');
    const barils = TONNEAUX.map(([x, y, piege]) => { const o = M.creerCassable(['baril', x, y]); o.piege = piege; return o; });
    await $(arrive(1380));
    cine(true);
    await $(parler([
      L(null, 'Une paillote en carton, des transats volés, une pile de tonneaux. Sur la paillote : « BWAR ».'),
      L('neegy', 'C\'est trop calme.'),
      D('fricadelle', 'Ch\'est toudis trop calme avant qu\'cha parte en carabistouille, biloute.'),
    ]));
    cine(false);
    const ouvre = barriere($, 1760);
    const surprise = boucle($, () => {
      for (const o of barils) if (o.fait && !o.vu) {
        o.vu = true;
        if (!o.piege) continue;
        texteFlottant(o.x, o.y - 90, 'BWAAAH ! COUCOU !', '#ffffff', 16);
        eclat(o.x, o.y - 20, '#ffffff', 12, 240);
        lapin(o.x, o.y - 10, { entree: false });
        if (Math.random() < .5) lapinVif(o.x + 30, o.y, { entree: false });
      }
    });
    await $(quand(() => barils.every(o => o.fait) || M.joueurs.some(q => !q.mort && q.x > 1700)));
    surprise();
    for (const o of barils) if (!o.fait) o.piege = false;
    texteFlottant(1306, 200, 'BWAAAAAAH !!!', '#ffd040', 20);
    await $(groupe($, { g: 2, l: 2, c: 1 }, depuis([[1306, 220], [1250, 240], [1360, 240]]), 220));
    await $(tousVaincus());
    ouvre();
    cine(true);
    await $(parler([
      L(null, 'Sous la paillote, entre deux noix de coco : une pantoufle rose. Taille 38.'),
      L('heros', 'C\'est la sienne. Elle était là.'),
      L('neegy', 'Ils l\'ont fait passer par ici. Vers le mirador.'),
    ]));
    passage('epave', 3, 1720, 420);
  }
  // le mini-boss : le Lapin Maître-Nageur, sur son mirador
  cine(true);
  const mn = grosLapin(1932, 240, { nom: 'LAPIN MAÎTRE-NAGEUR', vie: vieBoss(230), taille: 1.55, degats: 18, credits: [40, 70], entree: false, invuln: true });
  cadre(1930, 230, 1.35);
  await $(attendre(400));
  await $(parler([
    L(null, 'Sur le mirador, un lapin énorme, bouée autour du ventre, sifflet en or. Il siffle. Très fort. Tout le temps.'),
    D('lapin', 'PRRRRRT ! BWAH ! INTERDIT DE BAIGNADE ! PRRRRRT !'),
    L('heros', 'On ne se baigne pas. On passe.'),
    D('lapin', 'INTERDIT DE PASSER ! PRRRRRRRRT ! TÊTE DE MÉDUSE !'),
    L(null, 'Quand il siffle, une vague arrive : quitte les cercles bleus.'),
  ]));
  cadre(null);
  cine(false);
  mn.invuln = false; mn.boss = true; M.boss = mn;
  objectif('Bats le Lapin Maître-Nageur');
  const ouvre = barriere($, 2290);
  let renforts = false;
  (async () => {
    await $(attendre(2500));
    while (!mn.mort) {
      texteFlottant(mn.x, mn.y - 120, 'PRRRRRRT !', '#9fe8ff', 20); son('select');
      for (const q of M.joueurs) if (!q.mort) danger($, q.x + (Math.random() - .5) * 40, q.y + 40, 74, 1.15, 12, '#3a9aff', 'eau');
      if (!renforts && mn.vie < mn.vieMax * .5) { renforts = true; texteFlottant(mn.x, mn.y - 140, 'BWAH ! RENFORTS !', '#ffffff', 16); for (let k = 0; k < selonGroupe(2); k++) lapinVif(2200, 260 + k * 60); }
      await $(attendre(4600));
    }
  })().catch(() => { });
  await $(quand(() => { barreBoss('LAPIN MAÎTRE-NAGEUR', Math.max(0, mn.vie / mn.vieMax)); return mn.mort; }));
  barreBoss(null); M.boss = null;
  ralenti(.3, 700);
  await $(tousVaincus());
  ouvre();
  cine(true);
  await $(parler([
    L(null, 'Le maître-nageur s\'effondre dans sa bouée. Le sifflet roule dans le sable.'),
    D('lapin', 'prrrt… (tout petit)'),
    D('fricadelle', 'R\'garde, biloute : les traces de talons, elles vont vers l\'musique. Là-bas, derrière la passerelle.'),
    L('neegy', 'Une fête foraine. Sur une île déserte. Évidemment.'),
  ]));
  cine(false);
  finSalle();
  ouvrirSortie();
  objectif('Prends la passerelle vers la fête foraine ►');
  await $(sortir());
}

// ---- SALLE 2 : LA FÊTE FORAINE (2400 de large) --------------------------------------------------------
// L'entrée de la fête, la piste des AUTOS TAMPONNEUSES (des lapins au volant, qui
// foncent partout), le GRAND HUIT qui déraille (des wagons fous traversent la
// salle), puis le Lapin Barbe-à-Papa devant le château gonflable.
const PISTE = DFO.PISTE;     // en pieds
const AUTOS = ['auto_r', 'auto_b', 'auto_j', 'auto_v'];
function lapinAuto(x, y, i) {
  const e = lapin(x, y, { nom: null, vie: 56, degats: 10, fx: AUTOS[i % AUTOS.length], entree: true, credits: [8, 14] });
  const a = Math.random() * TAU;
  e.v = { x: Math.cos(a) * 230, y: Math.sin(a) * 140 }; e.virT = 1 + Math.random();
  e.ia = (e, dt) => {
    if (!M.controle || e.mort || e.stun > 0) return;
    const [x0, y0, x1, y1] = PISTE, ya = y0 - 48, yb = y1 - 48;
    e.virT -= dt;
    if (e.virT <= 0) {
      e.virT = 1.1 + Math.random() * 1.2;
      // un coup de volant : vers le joueur le plus proche, ou au hasard
      const q = cibleProche(e);
      const a = q && Math.random() < .6 ? Math.atan2((q.y - e.y) * 1.3, q.x - e.x) : Math.random() * TAU;
      e.v = { x: Math.cos(a) * 240, y: Math.sin(a) * 150 };
    }
    if ((e.x < x0 + 40 && e.v.x < 0) || (e.x > x1 - 40 && e.v.x > 0)) { e.v.x *= -1; if (Math.random() < .3) texteFlottant(e.x, e.y - 60, 'BONK', '#ffd040', 12); }
    if ((e.y < ya + 10 && e.v.y < 0) || (e.y > yb - 10 && e.v.y > 0)) e.v.y *= -1;
    e.x = clamp(e.x, x0 + 20, x1 - 20); e.y = clamp(e.y, ya, yb);
    e.dep = { x: e.v.x, y: e.v.y }; e.face = e.v.x >= 0 ? 1 : -1;
    for (const j of M.joueurs) if (!j.mort && e.cd <= 0 && Math.hypot(j.x - e.x, (j.y - e.y) * 1.4) < 50) {
      blesserJoueur(e.degats, e, j); e.cd = .9; e.v.x *= -1; e.v.y *= -1;
      texteFlottant(e.x, e.y - 70, Math.random() < .5 ? 'BONK !' : 'POUET POUET !', '#ffd040', 15);
    }
  };
  return e;
}
// Un wagon fou traverse la salle à la hauteur y (en pieds) ; il écrase aussi les lapins
async function wagonFou($, y) {
  const l = M.salle.largeur || 960, cx = M.cam.cx ?? 480;
  const x0 = Math.max(0, cx - 560), x1 = Math.min(l, cx + 560), sens = Math.random() < .5 ? 1 : -1, t0 = M.temps;
  const props = [];
  for (let x = x0 + 150; x < x1 + 150; x += 300) props.push(propDessine('wagonFou', [y, t0, sens, x0, x1], { x, y, sol: true }));
  const touches = new Set();
  const stop = boucle($, () => {
    const u = M.temps - t0; if (u < 1.1 || u > 1.9) return;
    const k = (u - 1.1) / .8, wx = sens > 0 ? x0 + k * (x1 - x0) : x1 - k * (x1 - x0);
    for (const q of M.joueurs) if (!q.mort && !touches.has(q) && Math.abs(q.x - wx) < 60 && Math.abs(q.y + 48 - y) < 30) { touches.add(q); blesserJoueur(14, { x: wx - sens * 40, y: q.y }, q); }
    for (const e of M.ennemis) if (!e.mort && !e.boss && !touches.has(e) && Math.abs(e.x - wx) < 60 && Math.abs(e.y + 48 - y) < 30) { touches.add(e); blesserEnnemi(e, 40, { x: wx - sens * 40, y: e.y }); texteFlottant(e.x, e.y - 80, 'SPLAF !', '#ffffff', 16); }
  });
  await $(attendre(2000));
  stop();
  for (const p of props) { const i = M.props.indexOf(p); if (i >= 0) M.props.splice(i, 1); }
}
async function foire($) {
  const S = SALLES.foire;
  const j = entrerSalle(S);
  propCaisse(140, 300);
  propCaisse(1620, 520);
  const R = reprise('foire'), n0 = R ? R.n : 0;
  if (R) placer(R.x, R.y);
  const [fri, nee] = appelerAllies(j);
  cine(false);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  if (n0 < 1) {
    objectif('Avance dans la fête foraine ►');
    await $(arrive(250));
    cine(true);
    await $(parler([
      L(null, 'Des centaines de lapins font la fête. La grande roue est un rouleau de papier toilette. Le carrousel tourne avec des canards en plastique.'),
      D('lapin', 'BWAH ! BWAH ! (il pointe le héros du doigt, puis une affiche)'),
      L(null, 'Sur l\'affiche : une femme avec une couronne en rouleau de papier toilette. Écrit en dessous, en lettres qui bavent : « LA REINE ».'),
      L('heros', 'C\'est Luminae. Ils l\'ont… couronnée ?'),
      D('lapin', 'REINE À NOUS ! BWAAAH ! TOI DÉGAGE, GROS NAZE !'),
    ]));
    cine(false);
    objectif('Les forains attaquent !');
    const ouvre = barriere($, 950);
    await $(groupe($, { g: 3, l: 2 }, bords));
    await $(quand(() => debout() <= 2));
    await $(groupe($, { r: 3, l: 1 }, cote('h')));
    await $(tousVaincus());
    ouvre();
    bulle(fri, 'Cha sint l\'barbe à papa et l\'carotte brûlée, biloute.', '#ff7fd0');
    passage('foire', 1, 900, 420);
  }
  if (n0 < 2) {
    // LES AUTOS TAMPONNEUSES
    cine(false);
    objectif('Traverse la piste des autos tamponneuses ►');
    await $(arrive(980));
    cine(true);
    cadre(1270, 380, 1.15);
    await $(parler([
      L(null, 'Une piste d\'autos tamponneuses. Des lapins sautent dans les voitures, trois par volant. Personne ne sait conduire.'),
      D('lapin', 'VROUM ! BWAH ! VROUM VROUM ! ÉCRASE LE NAZE !'),
      L('neegy', 'Reste hors de leur chemin. Et tape-les quand ils rebondissent sur le bord.'),
    ]));
    cadre(null);
    cine(false);
    objectif('Sors les lapins des autos tamponneuses !');
    const ouvre = barriere($, 1530);
    const n = selonGroupe(3);
    for (let i = 0; i < n; i++) { lapinAuto(1100 + (i % 4) * 110, 300 + (i % 3) * 70, i); await $(attendre(250)); }
    await $(groupe($, { l: 2 }, () => [Math.random() < .5 ? 1010 : 1530, 270 + Math.random() * 220], 300));
    await $(quand(() => debout() <= 1));
    for (let i = 0; i < selonGroupe(2); i++) { lapinAuto(1150 + i * 160, 420, i + 2); await $(attendre(300)); }
    texteFlottant(1270, 240, 'DEUXIÈME TOUR ! BWAAAH !', '#ffd040', 18);
    await $(tousVaincus());
    ouvre();
    for (const e of M.ennemis) e.fx = null;
    cine(true);
    await $(parler([
      D('fricadelle', 'J\'ai gagné un jeton, biloute ! Un jeton ! Pour un aut\' tour !'),
      L('heros', 'Non.'),
      D('fricadelle', '…Pour plus tard, alors.'),
    ]));
    passage('foire', 2, 1540, 420);
  }
  if (n0 < 3) {
    // LE GRAND HUIT QUI DÉRAILLE
    cine(false);
    objectif('Passe sous le Grand Huit ►');
    await $(arrive(1580));
    M.secousse = 12; son('bigbounce');
    cine(true);
    await $(parler([
      L(null, 'Un grincement terrible. Là-haut, un wagon plein de lapins a sauté les rails. Puis un deuxième.'),
      D('lapin', 'BWAAAAAAAAAH !!! (de joie)'),
      L(null, 'Quand une bande rouge clignote au sol, un wagon fou va passer : sors-en. Les lapins, eux, ne regardent jamais.'),
    ]));
    cine(false);
    objectif('Évite les wagons fous et bats les forains');
    const ouvre = barriere($, 2070);
    let roule = true;
    (async () => {
      await $(attendre(1200));
      while (roule) {
        const vivants = M.joueurs.filter(q => !q.mort);
        const q = vivants[Math.floor(Math.random() * vivants.length)];
        if (q) wagonFou($, clamp(q.y + 48 + (Math.random() - .5) * 30, 290, 570)).catch(() => { });
        await $(attendre(3400));
      }
    })().catch(() => { });
    await $(groupe($, { g: 3, l: 2 }, bords, 200));
    await $(quand(() => debout() <= 2));
    bulle(nee, 'Fais-les passer sur la bande rouge !', '#ffd83a');
    await $(groupe($, { g: 2, r: 3, c: 1 }, bords, 200));
    await $(tousVaincus());
    roule = false;
    ouvre();
    passage('foire', 3, 2000, 420);
  }
  // le mini-boss : le Lapin Barbe-à-Papa, devant le château
  await $(attendre(400));
  M.secousse = 8; son('bigbounce');
  const bp = grosLapin(2160, 300, { nom: 'LAPIN BARBE-À-PAPA', vie: vieBoss(280), taille: 1.75, degats: 20, credits: [40, 70] });
  cine(true);
  await $(attendre(700));
  await $(parler([
    D('lapin', 'BWAAAAH… MOI… GROS… TOI… PETIT… BWAH HAHAHA !'),
    L(null, 'Quand il gonfle, il va charger : écarte-toi, puis tape-le pendant qu\'il souffle.'),
  ]));
  cine(false);
  M.boss = bp; bp.boss = true;
  objectif('Bats le Lapin Barbe-à-Papa');
  let sucre = false;
  await $(quand(() => {
    barreBoss('LAPIN BARBE-À-PAPA', Math.max(0, bp.vie / bp.vieMax));
    if (!sucre && bp.vie < bp.vieMax * .5) { sucre = true; texteFlottant(bp.x, bp.y - 130, 'BWAH ! COPAINS !', '#ffb0e0', 18); groupe($, { r: 2, l: 1 }, bords).catch(() => { }); }
    return bp.mort;
  }));
  barreBoss(null); M.boss = null;
  ralenti(.3, 700);
  await $(tousVaincus());
  cine(true);
  await $(parler([
    L(null, 'À côté du château, un BWAH-O-MÈTRE : « TAPE FORT, GAGNE UNE REINE ».'),
    D('fricadelle', 'Laisse-mi faire, biloute.'),
    L(null, 'La Fricadelle tape. Le palet monte, monte… DING. Une pluie de confettis. Rien d\'autre.'),
    D('fricadelle', '…J\'ai gagné quoi ?'),
    L('neegy', 'Le droit d\'entrer dans le château gonflable. Regarde l\'affiche.'),
    D('fricadelle', 'Ch\'t\'affaire-là, ch\'est pire qu\'une ducasse à Valenciennes, biloute.'),
  ]));
  cine(false);
  finSalle();
  ouvrirSortie();
  objectif('Entre dans le château gonflable ▲');
  await $(sortir());
}

// ---- SALLE 3 : LE CHÂTEAU GONFLABLE (1440 de large) -----------------------------------------------------
// On arrive par le toboggan, à droite. Ici tout rebondit : les TRAMPOLINES
// renvoient les joueurs et sonnent les lapins autour, la PISCINE À BALLES en
// cache, et un gros lapin qui tombe se dégonfle… en trois petits lapins.
const TRAMPOS = DGO.TRAMPOS, PISCINE = DGO.PISCINE;
function trampolines($) {
  const pret = new Map();
  return boucle($, () => {
    if (!M.controle) return;
    for (const [x, y, rx] of TRAMPOS) {
      const dans = p => ((p.x - x) / rx) ** 2 + ((p.y + 48 - y) / (rx * .4)) ** 2 < 1;
      for (const q of M.joueurs) {
        if (q.mort || !dans(q) || (pret.get(q) || 0) > M.temps) continue;
        pret.set(q, M.temps + 1.1);
        const s = Math.sign(q.mvx || 0) || (q.face || 1);
        pousser(q, s * 560, -40);
        onde(x, y - 10, '#ffd040', 150, .35); son('bigbounce'); M.secousse = Math.max(M.secousse, 6);
        texteFlottant(x, y - 90, 'BOING !', '#ffd040', 22);
        for (const e of M.ennemis) if (!e.mort && !e.boss && Math.hypot(e.x - x, e.y + 48 - y) < 160) { blesserEnnemi(e, 10, { x, y: y - 48 }); e.stun = Math.max(e.stun || 0, .9); }
      }
      for (const e of M.ennemis) {
        if (e.mort || e.boss || !dans(e) || (pret.get(e) || 0) > M.temps) continue;
        pret.set(e, M.temps + 1.5);
        e.recul = { x: (Math.random() - .5) * 700, y: -200 }; e.stun = Math.max(e.stun || 0, .6);
        texteFlottant(e.x, e.y - 80, 'BOING ! BWAH !', '#ffffff', 14);
      }
    }
  });
}
const dansPiscine = () => [PISCINE[0] + 40 + Math.random() * (PISCINE[2] - PISCINE[0] - 80), PISCINE[1] + 30 + Math.random() * (PISCINE[3] - PISCINE[1] - 50) - 48];
const BALLES = ['#ff5a5a', '#ffd040', '#4a9aff', '#5ae070', '#ff8ad8'];
function sortDesBalles(e) { for (const c of BALLES) eclat(e.x, e.y + 30, c, 4, 200); texteFlottant(e.x, e.y - 90, 'BWAH ! PLOUF !', '#ffffff', 13); }
async function gonflable($) {
  const S = SALLES.gonflable;
  const j = entrerSalle(S);
  const R = reprise('gonflable'), n0 = R ? R.n : 0;
  if (R) placer(R.x, R.y);
  const [fri, nee] = appelerAllies(j);
  trampolines($);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  if (n0 < 1) {
    await $(parler([
      L(null, 'Le toboggan les recrache dans un château gonflable géant. Le sol se dérobe sous chaque pas. Boing. Boing. Une odeur de plastique chaud et de carotte.'),
      L('heros', 'Je déteste cet endroit.'),
      D('lapin', 'BWAH ! BOING ! BWAH ! BOING !'),
      L(null, 'Les trampolines renvoient tout le monde : saute dessus au milieu des lapins, BOING, ils valsent.'),
    ]));
    cine(false);
    objectif('Les lapins sortent de la piscine à balles !');
    const ouvre = barriere($, 900, -1);
    await $(groupe($, { g: 3, r: 2 }, dansPiscine, 260, sortDesBalles));
    await $(quand(() => debout() <= 2));
    await $(groupe($, { r: 3, l: 1 }, dansPiscine, 220, sortDesBalles));
    await $(tousVaincus());
    ouvre();
    cine(true);
    cadre(1156, 180, 1.4);
    await $(parler([
      L(null, 'Sur le mur d\'escalade, un lapin est coincé la tête en bas, les fesses en l\'air. Il agite une patte.'),
      D('lapin', 'AU SECOURS… BWAH… (il est coincé là depuis mardi)'),
      D('fricadelle', 'Ch\'pauv\' biloute. On l\'laisse ? I nous a rien fait, li.'),
      L('neegy', 'On le laisse. Il a l\'air bien, en fait.'),
      D('lapin', '…BWAH. (il s\'endort)'),
    ]));
    cadre(null);
    passage('gonflable', 1, 980, 400);
  }
  cine(false);
  objectif('Traverse le château vers l\'arche rose ◄');
  await $(arriveG(760));
  cine(true);
  await $(parler([
    L(null, 'Un lapin trois fois trop gros arrive en rebondissant, gonflé comme une bouée.'),
    L('neegy', 'Celui-là, il est gonflé à l\'air. Crève-le… et prépare-toi.'),
  ]));
  cine(false);
  objectif('Vide le château gonflable');
  toast('Les gros lapins se dégonflent en trois petits !', '#ffffff');
  const dedoubler = () => {
    for (const e of M.ennemis) if (e.mort && e.dedouble === false) {
      e.dedouble = true;
      texteFlottant(e.x, e.y - 90, 'PSCHHHHH !', '#ffffff', 18);
      for (let k = 0; k < 3; k++) lapinVif(e.x + (k - 1) * 30, e.y + (k % 2) * 20, { entree: false });
    }
  };
  const ouvre = barriere($, 960);
  for (const v of [{ g: 3, r: 2, l: 1 }, { r: 4, l: 2 }]) {
    await $(groupe($, v, bords, 110));
    const cx = M.cam.cx ?? 480;
    const gros = grosLapin(Math.random() < .5 ? Math.max(80, cx - 400) : Math.min(900, cx + 400), 300, { nom: 'LAPIN GONFLÉ', vie: 90 }); gros.dedouble = false;
    await $(quand(() => { dedoubler(); return debout() <= 2; }));
    bulle(fri, 'Ch\'est des lapins à r\'monter, ches bêtes-là !', '#ff7fd0');
  }
  // le dernier : le roi du rebond, gonflé deux fois
  const gros = grosLapin(480, 300, { nom: 'LAPIN TRIPLE-GONFLÉ', vie: 150, taille: 1.6 }); gros.dedouble = false;
  texteFlottant(480, 170, 'BWAAAAH ! GONFLÉ À BLOC !', '#ffd040', 18);
  await $(quand(() => { dedoubler(); return M.ennemis.every(e => e.mort); }));
  ouvre();
  cine(true);
  await $(parler([
    L(null, 'Au fond du château, une arche rose. Derrière : une odeur d\'encens… et de toilettes.'),
    L('neegy', 'Ils l\'ont emmenée au temple. Je n\'aime pas ça.'),
  ]));
  cine(false);
  finSalle();
  ouvrirSortie();
  objectif('Entre dans le temple ▲');
  await $(sortir());
}

// ---- SALLE 4 : LES TOILETTES SACRÉES (1200 de large) -----------------------------------------------------
// Le Grand Prêtre tire la chasse sacrée : des jets d'eau tombent sur les joueurs.
// Les ENFANTS DE CHŒUR, assis dans des cuvettes d'or sur les marches de l'autel,
// tirent des ventouses sans bouger ; le CONFESSIONNAL déborde de pécheurs.
function enfantDeChoeur(x, y) {
  const e = lapinVentouse(x, y, { nom: 'ENFANT DE CHŒUR', vie: 70, fx: 'cuvette_or', lourd: true, credits: [10, 18] });
  e.tirT = 1.5 + Math.random();
  e.ia = (e, dt) => {
    if (!M.controle || e.mort || e.stun > 0) return;
    e.recul = { x: 0, y: 0 };
    const q = cibleProche(e); if (!q) return;
    e.face = q.x >= e.x ? 1 : -1;
    e.tirT -= dt;
    if (e.tirT > 0) return;
    e.tirT = 2.2 + Math.random() * .6;
    const a0 = Math.atan2(q.y - e.y, q.x - e.x);
    for (let i = -1; i <= 1; i++) { const a = a0 + i * .2; tirEnnemi({ x: e.x, y: e.y - 24, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, degats: 8, r: 9, couleur: '#d8262c', forme: 'ventouse' }); }
    e.throwPoseT = .3; son('throw'); crier(e, .25);
  };
  return e;
}
async function wc($) {
  const S = SALLES.wc;
  const j = entrerSalle(S);
  const R = reprise('wc'), n0 = R ? R.n : 0;
  if (R) placer(R.x, R.y);
  const [fri, nee] = appelerAllies(j);
  const pretre = ajouterPnj({ ck: 'lapin', x: 480, y: 262, face: 1, nom: 'GRAND PRÊTRE', taille: 1.15 });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  if (n0 < 1) {
    await $(parler([
      L(null, 'Une cathédrale. Les bancs sont des cuvettes. Sur l\'autel, une cuvette en or, auréolée de lumière.'),
      D('lapin', 'BWAAAAAAH… BWAAAAAAH… (le Grand Prêtre chante, très faux)'),
      L('heros', 'Ils… prient des toilettes.'),
      L('neegy', 'Chaque peuple a ses dieux.'),
      D('fricadelle', 'Ch\'est pas pire que l\'saint d\'Valenciennes, biloute. Li au moins i sert à quéque chose.'),
      D('lapin', 'INTRUS ! BWAH ! PROFANATEUR ! TÊTE DE PQ !'),
      D('lapin', 'ENFANTS DE CHŒUR ! EN POSITION ! BWAAAAAH !'),
    ]));
  } else await $(parler([D('lapin', 'ENCORE TOI ?! BWAH ! LA CHASSE ! LA CHASSE !')]));
  pretre.cache = true;
  cine(false);
  // la chasse sacrée tombe pendant toute la salle (plus vite au fil du temps)
  let fin = false, k = 0;
  (async () => {
    while (!fin) {
      const vivants = M.joueurs.filter(q => !q.mort);
      const cible = vivants[k++ % Math.max(1, vivants.length)];
      if (cible && M.controle) danger($, cible.x + (Math.random() - .5) * 60, cible.y + 40, 70, 1.1, 10, '#3a9aff', 'eau');
      await $(attendre(Math.max(1100, 2400 - k * 40)));
    }
  })().catch(() => { });
  if (n0 < 1) {
    objectif('Fais taire les enfants de chœur (évite les cercles bleus)');
    const ouvre = barriere($, 780);
    for (const x of [400, 560]) enfantDeChoeur(x, 256);
    await $(groupe($, { g: 3, l: 1 }, bords));
    await $(quand(() => debout() <= 2));
    await $(groupe($, { r: 3, g: 2 }, bords));
    await $(tousVaincus());
    ouvre();
    bulle(nee, 'Le chœur est fini. Pas la messe.', '#ffd83a');
    passage('wc', 1, 700, 420);
  }
  // le confessionnal : les lapins y confessent leurs bêtises… et en sortent en hurlant
  objectif('Avance vers la porte du labo ►');
  await $(arrive(800));
  cine(true);
  cadre(966, 230, 1.35);
  await $(parler([
    L(null, 'Un confessionnal. Derrière la grille, une voix pleure à gros sanglots.'),
    D('lapin', 'BWAH… J\'AI MANGÉ… LE CANARD EN PLASTIQUE… BWAAAH…'),
    D('lapin', 'BWAH… MOI J\'AI LÉCHÉ… LA CUVETTE SACRÉE…'),
    D('fricadelle', 'I sont combien, là-d\'dins ?'),
    L(null, 'Les deux portes s\'ouvrent. Ils étaient au moins vingt.'),
  ]));
  cadre(null);
  cine(false);
  objectif('Les pécheurs sortent du confessionnal !');
  const ouvre = barriere($, 1130);
  enfantDeChoeur(1060, 258);
  const conf = depuis([[946, 262], [986, 262]]);
  const pardon = e => texteFlottant(e.x, e.y - 96, ['PARDON ! BWAH !', 'J\'AI PÉCHÉ !', 'C\'EST PAS MOI !', 'BWAH… AMEN !'][Math.floor(Math.random() * 4)], '#ffffff', 12);
  await $(groupe($, { g: 3, r: 2, l: 1 }, conf, 260, pardon));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { g: 2, c: 1, l: 2 }, conf, 260, pardon));
  await $(tousVaincus());
  ouvre();
  fin = true;
  pretre.cache = false;
  cine(true);
  await $(parler([
    L(null, 'Le Grand Prêtre est assis dans sa cuvette d\'or. Il pleure. Il tend un papier : un plan griffonné. Un ascenseur, un trône, et un dessin de couronne.'),
    D('lapin', 'BWAH… ROI… FÂCHÉ… (il se mouche dans le papier)'),
    D('fricadelle', 'Ch\'pauv\' biloute. Tiens, prinds une fricadelle, cha consolera.'),
    D('lapin', '(il mange la fricadelle, puis le papier, puis il tend la main pour une autre)'),
    D('lapin', 'BWAH ! TOI… GENTIL ! FRICADELLE ! LES ENFANTS DE CHŒUR… TE SUIVRE ! TU SIFFLES, NOUS VENIR ! BWAAAAH !'),
  ]));
  await $(debloquerPouvoir('lapins'));
  cine(false);
  finSalle();
  ouvrirSortie();
  objectif('Va au labo ►');
  await $(sortir());
}

// ---- SALLE 5 : LE LABO DES VENTOUSES (un couloir de 2400) ------------------------------------------------
// Le labo, la CHAÎNE DES VENTOUSES (un tapis roulant qui pousse vers la gauche,
// des ventouses qui tombent de la chaîne du plafond), puis la soute des
// Sans-Visage et leur CAPITAINE devant l'ascenseur d'or.
const TAPIS = DLA.TAPIS;    // en pieds
function tapisRoulant($) {
  let pas = 0;
  return boucle($, dt => {
    if (!M.controle) return;
    const [x0, y0, x1, y1] = TAPIS, dans = p => p.x > x0 && p.x < x1 && p.y + 48 > y0 && p.y + 48 < y1;
    pas -= dt;
    const pulse = pas <= 0; if (pulse) pas = .2;
    if (pulse) for (const q of M.joueurs) if (!q.mort && dans(q)) pousser(q, -95, (q.recul && q.recul.y) || 0);
    for (const e of M.ennemis) if (!e.mort && !e.boss && dans(e)) e.x = Math.max(x0 - 10, e.x - 80 * dt);
  });
}
async function labo($) {
  const S = SALLES.labo;
  const j = entrerSalle(S);
  logoUmbra(1300, 150, 1, .6);
  propCaisse(860, 520);
  propCaisse(1900, 300);
  const R = reprise('labo'), n0 = R ? R.n : 0;
  if (R) placer(R.x, R.y);
  const [fri, nee] = appelerAllies(j);
  tapisRoulant($);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  if (n0 < 1) {
    await $(parler([
      L(null, 'Des cuves vertes. Des câbles arrachés au vaisseau doré. Un énorme levier rouge, marqué « NE PAS TIRER ».'),
      L(null, 'Un lapin en blouse regarde le levier. Il regarde le héros. Il regarde le levier.'),
      L('heros', 'Non. Non non non. Ne fais pas ça.'),
      D('lapin', '…BWAH.'),
      L(null, 'Il tire le levier.'),
    ]));
    M.flash = 1; M.flashCouleur = '#7aff6a'; M.secousse = 14; son('sixpaths');
    await $(attendre(500));
    await $(parler([
      L(null, 'La grande cuve du milieu éclate. Dedans, il n\'y avait pas que des lapins.'),
      D('sansvisage', '…Le disque. Donne-nous le disque.'),
      L('neegy', 'Les Sans-Visage. Ils se cachaient ici depuis le crash.'),
    ]));
    cine(false);
    objectif('Les Sans-Visage sortent des cuves !');
    const ouvre = barriere($, 940);
    await $(groupe($, { s: 3, t: 1 }, depuis([[480, 262], [170, 262], [266, 262], [74, 262]]), 240));
    await $(quand(() => debout() <= 1));
    toast('Les lapins se battent aussi… contre tout le monde.', '#ffffff');
    await $(groupe($, { s: 2, g: 2, l: 1 }, bords));
    await $(tousVaincus());
    ouvre();
    bulle(fri, 'Ches gins-là, i z\'ont pas d\'visage, mais i z\'ont du toupet, hein.', '#ff7fd0');
    passage('labo', 1, 880, 420);
  }
  if (n0 < 2) {
    // LA CHAÎNE DES VENTOUSES
    cine(false);
    objectif('Remonte la chaîne des ventouses ►');
    await $(arrive(960));
    cine(true);
    cadre(1320, 260, 1.2);
    await $(parler([
      L(null, 'Une chaîne de fabrication. La presse VENTOUSATRON 3000 écrase du caoutchouc. PLOP. PLOP. PLOP. Un écran affiche : « QUOTA 9999 % ».'),
      L('neegy', 'Des milliers de ventouses. Ils préparent une guerre.'),
      D('fricadelle', 'Ou un grand ménage, biloute. Ch\'est une usine, comme à Denain, hein.'),
      L(null, 'Le tapis roulant pousse vers la gauche, et des ventouses tombent de la chaîne du plafond : quitte les cercles rouges.'),
    ]));
    cadre(null);
    cine(false);
    objectif('Les ouvriers de la chaîne attaquent !');
    const ouvre = barriere($, 1660);
    let chute = true;
    (async () => {
      while (chute) {
        for (const q of M.joueurs) if (!q.mort && M.controle && q.x > 980 && q.x < 1680) danger($, q.x + (Math.random() - .5) * 90, q.y + 40, 58, 1, 12, '#d8262c', 'piston');
        await $(attendre(1900));
      }
    })().catch(() => { });
    await $(groupe($, { g: 3, l: 2 }, bords, 180, e => crier(e, .6)));
    await $(quand(() => debout() <= 2));
    texteFlottant(1320, 160, 'PAUSE CAFÉ TERMINÉE ! BWAAAH !', '#ffd040', 16);
    await $(groupe($, { r: 3, g: 2, l: 1 }, bords, 180));
    await $(tousVaincus());
    chute = false;
    ouvre();
    passage('labo', 2, 1700, 420);
  }
  // LE CAPITAINE SANS-VISAGE, devant les capsules ouvertes
  cine(false);
  objectif('Va vers l\'ascenseur d\'or ►');
  await $(arrive(1760));
  const cap = sansVisageTireur(2100, 330, { nom: 'CAPITAINE SANS-VISAGE', vie: vieBoss(300), taille: 1.3, lourd: true, entree: true, degats: 14, credits: [50, 80] });
  cine(true);
  await $(attendre(900));
  cadre(2100, 320, 1.4);
  await $(parler([
    L(null, 'Deux capsules d\'or, ouvertes et vides. Devant l\'ascenseur, un Sans-Visage plus grand que les autres, un galon d\'or sur l\'épaule.'),
    D('capitaine', 'Le porteur du disque de Lumen. Tu le lances tous les jours sans savoir ce que c\'est.'),
    L('heros', 'C\'est un frisbee.'),
    D('capitaine', 'C\'est une clé. Et la fille sait quelle porte elle ouvre. Donne-nous les deux, et ton monde ne deviendra pas d\'or.'),
    L('neegy', 'Ne l\'écoute pas. Ils disent ça à chaque monde.'),
    D('lapin', '(de loin) BWAH ! LUI PAS GENTIL ! LUI PAS DE BOUCHE !'),
  ]));
  cadre(null);
  cine(false);
  M.boss = cap; cap.boss = true;
  objectif('Bats le Capitaine Sans-Visage');
  let appel = false;
  (async () => {
    await $(attendre(2600));
    while (!cap.mort) {
      if (M.controle) {
        texteFlottant(cap.x, cap.y - 120, 'ANNEAU D\'OR', '#ffd83a', 14);
        const nb = 12, dec = Math.random() * TAU;
        for (let i = 0; i < nb; i++) { const a = dec + i / nb * TAU; tirEnnemi({ x: cap.x, y: cap.y - 24, vx: Math.cos(a) * 210, vy: Math.sin(a) * 170, degats: 10, r: 9, couleur: '#ffd83a', vie: 3.5 }); }
        son('bigbounce');
        if (!appel && cap.vie < cap.vieMax * .5) { appel = true; texteFlottant(cap.x, cap.y - 140, 'À MOI, LES FIGÉS !', '#ffd83a', 16); groupe($, { s: 2 }, depuis([[1740, 262], [1880, 262]]), 300).catch(() => { }); }
      }
      await $(attendre(4800));
    }
  })().catch(() => { });
  await $(quand(() => { barreBoss('CAPITAINE SANS-VISAGE', Math.max(0, cap.vie / cap.vieMax)); return cap.mort; }));
  barreBoss(null); M.boss = null;
  ralenti(.3, 800);
  await $(tousVaincus());
  cine(true);
  await $(parler([
    L(null, 'Le capitaine tombe à genoux. Son masque se fendille. Derrière : rien. Juste de l\'or, lisse, comme une statue.'),
    L('heros', 'Ils veulent le disque. Pas seulement Luminae.'),
    L('neegy', '…Elle t\'expliquera. Monte.'),
    D('fricadelle', 'L\'ascenseur i va au trône, biloute. Et j\'intinds quelqu\'un crier BWAAAH… avec une voix d\'femme, hein.'),
  ]));
  cine(false);
  finSalle();
  ouvrirSortie();
  objectif('Prends l\'ascenseur vers la salle du trône ▲');
  await $(sortir());
}

// ---- LA TRANSFORMATION DU LAPIN-ROI (dernière phase) ------------------------------------------------
// Il avale sa couronne : BWAAAH. Trois attaques lisibles, chacune annoncée au sol :
//   LE GRAND SAUT (rond), LA CHARGE (bande), LA CHASSE ROYALE (il hurle, l'eau part en couronne).
async function megaLapin($, e, amis = []) {
  const b = M.salle.bornes, pied = q => q.y + 48, borne = (v, a, c) => Math.max(a, Math.min(c, v)), XG = Math.max(b[0], 130), XD = Math.min(b[2], 830);
  e.invuln = true; e.ia = () => { }; e.dep = { x: 0, y: 0 };
  cine(true);
  // tout le monde s'écarte en demi-cercle, les alliés comme les joueurs
  const autour = [...amis, ...M.joueurs.filter(q => !q.mort)];
  autour.forEach((q, i) => { const c = i % 2 ? 1 : -1; marcher(q, 480 + c * (190 + 46 * (i >> 1)), 380 + 34 * ((i >> 1) % 3), 320); q.face = -c; });
  await $(marcher(e, 480, 420, 230)); e.face = 1;   // devant tout le monde : personne ne cache la scène
  cadrePerso(e, 1.7, .7);
  await $(parler([
    D('roi', '…BWAH. (il enlève sa couronne. Il la regarde. Il vous regarde.)'),
    D('maia', 'Oh non. Pas la couronne. Il ne faut JAMAIS qu\'il mange la couronne.'),
    D('roi', 'GLOUPS.', { fx: 'choc' }),
  ]));
  // il gonfle par à-coups, il vire au rouge
  for (let i = 0; i < 5; i++) {
    e.taille = 1.25 + i * .14 + (i % 2 ? .1 : 0);
    M.secousse = 6 + i * 3; M.flash = .18 + i * .08; M.flashCouleur = i % 2 ? '#ffd85a' : '#d8262c';
    onde(e.x, e.y - 10, i % 2 ? '#ffd85a' : '#ff5a2a', 90 + i * 26, .35); eclat(e.x, e.y - 30, '#ff5a2a', 8 + i * 3, 260); son('bigbounce');
    await $(attendre(300 - i * 34));
  }
  // le gros dessin est chargé depuis l'entrée ; au pire on l'attend un peu, sinon l'ancien reste, agrandi
  for (let i = 0; i < 40 && !dessinHD('mega_lapin'); i++) await $(attendre(100));
  M.flash = 1; M.flashCouleur = '#ffffff'; M.secousse = 30; son('sixpaths');
  if (dessinHD('mega_lapin')) { e.ck = 'mega_lapin'; e.hd = null; e.taille = .84; } else e.taille = 2.2;
  e.rayon = 56; e.nom = 'MÉGA-LAPIN CRÉTIN';
  e.vie *= 1.7; e.vieMax *= 1.7; e.plancher = e.vieMax * .03;   // la couronne le requinque (essai : 9 s de combat, trop court)
  eclat(e.x, e.y - 40, '#ffd85a', 40, 460); onde(e.x, e.y, '#ff5a2a', 300, .7);
  cadrePerso(e, 1.12, .4);
  e.charging = true; e.charge = 1;
  await $(attendre(500));
  e.charging = false; e.throwPoseT = .28;
  texteFlottant(e.x, e.y - 180, 'BWAAAAAAAAAAH !!!', '#ffd85a', 34, { pop: 2 });
  await $(impact('MÉGA-LAPIN CRÉTIN', '#ff5a2a'));
  cadre(null); cine(false);
  toast('Il saute, il charge, il hurle : regarde le sol !', '#ff5a2a');
  e.phase = 3; e.invuln = false; e.cd = 1.2; e.der = ''; let act = null;
  const chasse = nb => {
    const dec = M.temps * 1.3;
    for (let i = 0; i < nb; i++) { const a = dec + i / nb * Math.PI * 2; tirEnnemi({ x: e.x, y: e.y - 10, vx: Math.cos(a) * 220, vy: Math.sin(a) * 176, degats: 9, r: 9, couleur: '#3a9aff', forme: 'eau', vie: 4 }); }
    son('bigbounce');
  };
  e.ia = (e, dt) => {
    if (e.mort) return;
    e.dep = { x: 0, y: 0 }; e.x = borne(e.x, XG, XD);          // énorme : jamais à moitié hors de l'écran
    if (!M.controle) return;
    if (act) {
      act.t += dt; const u = act.t / act.d;
      if (act.k === 'saut') {
        // il se ramasse, puis vole jusqu'au rond
        const v = borne((u - .35) / .65, 0, 1);
        e.charging = u < .35; e.charge = borne(u / .35, 0, 1); e.forceFr = u < .35 ? 'throw' : 'dash';
        e.x = act.x0 + (act.x1 - act.x0) * v; e.y = act.y0 + (act.y1 - act.y0) * v; e.z = Math.sin(Math.PI * v) * 150;
        if (u >= 1) {
          e.z = 0; e.charging = false; e.forceFr = null; e.throwPoseT = .28; M.secousse = 22; eclat(e.x, e.y + 40, '#d9b098', 18, 320);
          if (e.vie < e.vieMax * .35) chasse(8);
          act = null; e.stun = Math.max(e.stun || 0, .7);   // les poings plantés : c'est le moment de frapper
        }
      } else if (act.k === 'charge') {
        const v = borne((u - .5) / .5, 0, 1);
        e.charging = u < .5; e.charge = borne(u / .5, 0, 1); e.forceFr = u < .5 ? 'throw' : 'dash';
        e.x = act.x0 + (act.x1 - act.x0) * v * v;
        if (u >= 1) { e.charging = false; e.forceFr = null; act = null; M.secousse = 16; e.stun = Math.max(e.stun || 0, .8); crier(e, 1); }
      } else if (u >= 1) {
        e.charging = false; e.forceFr = null; e.throwPoseT = .28; act = null;
        texteFlottant(e.x, e.y - 170, 'BWAAAAAAH !', '#bfe6ff', 24, { pop: 1.6 }); M.secousse = 12; chasse(14);
      } else { e.charging = true; e.charge = u; e.forceFr = 'throw'; }
      return;
    }
    if (e.stun > 0) return;
    const q = cibleProche(e); if (!q) return;
    const dx = q.x - e.x, dy = q.y - e.y, n = Math.hypot(dx, dy) || 1;
    e.face = dx >= 0 ? 1 : -1;
    if (n > 130) e.dep = { x: dx / n * 80, y: dy / n * 60 };
    e.cd -= dt * (1 + .07 * Math.max(0, M.joueurs.length - 1));
    if (e.cd > 0) return;
    const k = ['saut', 'charge', 'chasse'].filter(x => x !== e.der)[Math.floor(Math.random() * 2)]; e.der = k;
    e.cd = e.vie < e.vieMax * .35 ? .8 : 1.2;
    if (k === 'saut') {
      const x1 = borne(q.x, XG, XD), y1 = borne(q.y, b[1] + 20, b[3]);
      act = { k, t: 0, d: 1.25, x0: e.x, y0: e.y, x1, y1 };
      danger($, x1, y1 + 48, 96, 1.25, 18, '#ff5a2a', 'poing');
    } else if (k === 'charge') {
      const dir = e.face, x1 = borne(q.x + dir * 160, XG, XD), y = pied(e), ya = y - 46, yb = y + 30;
      const p = propDessine('chargeRoi', [Math.round(Math.min(e.x, x1) - 40), Math.round(ya), Math.round(Math.max(e.x, x1) + 40), Math.round(yb), +M.temps.toFixed(2), .75, dir], { x: (e.x + x1) / 2, y: yb - 48, brut: true, sol: true });
      act = { k, t: 0, d: 1.15, x0: e.x, x1 }; sonAttaque('charge', 0);
      const xa = Math.min(e.x, x1) - 40, xb = Math.max(e.x, x1) + 40;
      $(attendre(750)).then(() => {
        setTimeout(() => { const i = M.props.indexOf(p); if (i >= 0) M.props.splice(i, 1); }, 600);
        if (e.phase !== 3 || e.invuln) return;
        sonAttaque('charge', 1);
        for (const j of M.joueurs) if (!j.mort && j.x > xa && j.x < xb && pied(j) > ya - 6 && pied(j) < yb + 6) blesserJoueur(18, { x: j.x - dir * 20, y: j.y }, j);
      }).catch(() => { });
    } else act = { k, t: 0, d: .8 };
  };
}

// ---- SALLE 6 : LA SALLE DU LAPIN-ROI ------------------------------------------------------------------
async function trone($) {
  prechargerPerso('mega_lapin');   // sa transformation, un gros dessin chargé à part
  const S = SALLES.trone;
  const j = entrerSalle(S);
  const amis = appelerAllies(j);
  const roi = ajouterEnnemi({ type: 'boss', boss: true, x: 480, y: 268, hd: null, ck: 'lapinroi', face: 1, vie: vieBoss(1100), entree: false, lourd: true, rayon: 38, nom: 'LE LAPIN-ROI', invuln: true, taille: 1.25 });
  roi.ia = () => { };
  const maia = ajouterPnj({ x: 170, y: 268, hd: hdDe(MAIA), face: 1, nom: 'LUMINAE', couleurNom: '#f2698c' });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(parler([L(null, 'La passerelle du vaisseau doré. Une pyramide de cuvettes sert de trône. Tout en haut, couronne de travers : le Lapin-Roi.')]));
  await $(marcher(j, 480, 470, 130)); j.face = 1;
  await $(parler([
    L(null, 'Et à côté du trône, assise sur un coussin de velours… elle.'),
    L('heros', 'LUMINAE !', { fx: 'zoom' }),
    D('maia', '…Toi ? Mais qu\'est-ce que tu fais là ?!'),
    D('roi', 'BWAH. (il lève une ventouse dorée, très lentement)'),
    D('roi', 'REINE… À… MOI. TOI… PLOUC. BWAAAH.'),
    D('maia', 'Ne lui fais pas trop mal ! Il est… gentil. À sa façon. Mais il ne te laissera pas passer.'),
    D('roi', 'GARDES ! BWAAAAAAAAAAAAH !!!'),
  ]));
  cine(false);
  M.boss = roi; roi.invuln = false;
  const barre = () => barreBoss('LE LAPIN-ROI', Math.max(0, roi.vie / roi.vieMax));
  objectif('Bats le Lapin-Roi');
  const tir = (n, ecart, vit) => {
    const q = cibleProche(roi); if (!q) return;
    const a0 = Math.atan2(q.y - roi.y, q.x - roi.x);
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * ecart; tirEnnemi({ x: roi.x, y: roi.y - 24, vx: Math.cos(a) * vit, vy: Math.sin(a) * vit, degats: 10, r: 10, couleur: '#d8262c', forme: 'ventouse' }); }
    roi.throwPoseT = .3; son('throw');
  };
  // PHASE 1 : il dérive en haut de la salle et lance des ventouses en éventail
  roi.tirT = 1.4; roi.phase = 1;
  const iaBase = (e, dt) => {
    if (!M.controle || e.stun > 0 || e.phase === 2) return;
    e.tirT -= dt;
    const q = cibleProche(e); if (q) e.face = q.x >= e.x ? 1 : -1;
    if (!e.but || Math.hypot(e.but.x - e.x, e.but.y - e.y) < 12) e.but = { x: 220 + Math.random() * 520, y: 280 + Math.random() * 60 };
    const n = Math.hypot(e.but.x - e.x, e.but.y - e.y) || 1;
    e.dep = { x: (e.but.x - e.x) / n * 70, y: (e.but.y - e.y) / n * 70 };
    if (e.tirT <= 0) { e.tirT = 1.6 + Math.random() * .6; tir(e.phase >= 3 ? 7 : 5, .22, 340); crier(e, .4); }
  };
  roi.ia = iaBase;
  groupe($, { g: 2, l: 1 }, bords).catch(() => { });
  roi.plancher = roi.vieMax * .66;
  await $(quand(() => { barre(); return roi.vie <= roi.vieMax * .66; }));
  // PHASE 2 : LES PISTONS — il remonte sur son trône, des ventouses géantes tombent du plafond
  roi.invuln = true; roi.phase = 2;
  for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  cine(true);
  await $(marcher(roi, 480, 262, 200));
  await $(parler([
    D('roi', 'BWAH. BWAH. BWAAAAAH. (il appuie sur un bouton en forme de carotte)'),
    D('fricadelle', 'Un bouton in forme d\'carotte, biloute. Cha sint l\'piège à plein nez.'),
    L(null, 'Au plafond, d\'énormes ventouses se décrochent.'),
    D('maia', 'Attention, il fait ça à chaque fois qu\'il perd aux cartes !'),
  ]));
  cine(false);
  objectif('Évite les cercles rouges et bats les gardes royaux');
  let pistons = true;
  (async () => {
    while (pistons) {
      for (const q of M.joueurs) if (!q.mort) danger($, q.x + (Math.random() - .5) * 80, q.y + 40, 64, .95, 16, '#d8262c', 'piston');
      await $(attendre(1500));
    }
  })().catch(() => { });
  await $(groupe($, { g: 3, c: 1, l: 2 }, bords));
  await $(quand(() => M.ennemis.every(e => e.mort || e === roi)));
  pistons = false;
  roi.invuln = false; roi.phase = 3;
  await $(megaLapin($, roi, amis));
  for (const q of M.joueurs) q.ulti = Math.max(q.ulti || 0, 60);
  objectif('Bats le Méga-Lapin Crétin');
  roi.plancher = roi.vieMax * .03;
  await $(quand(() => { barreBoss('MÉGA-LAPIN CRÉTIN', Math.max(0, roi.vie / roi.vieMax)); return roi.vie <= roi.vieMax * .03; }));
  barreBoss(null); M.boss = null;
  // il recrache la couronne et redevient lui-même
  roi.invuln = true; roi.ia = () => { }; roi.dep = { x: 0, y: 0 }; roi.z = 0; roi.charging = false; roi.throwPoseT = 0; roi.forceFr = null;
  for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  cine(true); cadrePerso(roi, 1.5, .5);
  texteFlottant(roi.x, roi.y - 170, '…BWURP.', '#ffd85a', 26, { pop: 1.6 });
  await $(attendre(900));
  M.flash = .8; M.flashCouleur = '#ffd85a'; M.secousse = 18; son('sixpaths');
  onde(roi.x, roi.y - 20, '#ffd85a', 220, .6); eclat(roi.x, roi.y - 40, '#ffd85a', 34, 380); eclat(roi.x, roi.y - 40, '#c02a28', 24, 300);
  roi.x = Math.max(300, Math.min(620, roi.x));   // sous l'éclair : la scène de fin se joue au milieu
  cadre(null);
  // il ne meurt pas : il s'assoit, vexé (on remplace le boss par un pnj qui boude)
  for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  for (const e of M.ennemis) if (!e.mort && e !== roi) { e.vie = 0; e.mort = true; }
  const ri = M.ennemis.indexOf(roi); if (ri >= 0) M.ennemis.splice(ri, 1);
  const roiPnj = ajouterPnj({ ck: 'lapinroi', x: roi.x, y: roi.y, face: -1, nom: 'LE LAPIN-ROI', couleurNom: '#ff5a5a', taille: 1.25 });
  cine(true);
  await $(attendre(600));
  await $(marcher(maia, j.x - 70, j.y - 10, 180)); maia.face = 1; j.face = -1;
  await $(parler([
    D('roi', '…bwah. (il boude)'),
    D('maia', 'Tu l\'as vexé. Il va bouder une semaine.'),
    L('heros', 'Luminae. Je t\'ai cherchée partout. Aeropolis. Le Nord. Et maintenant… ça.'),
    D('maia', 'Je sais. Pendant trois jours, ils ont crié « BWAAAH » pour annoncer ton arrivée.'),
    D('maia', '…BWAAAH.'),
    L('heros', 'Tu viens de crier comme eux.'),
    D('maia', 'On s\'habitue. Écoute-moi. Tu n\'aurais pas dû me suivre.'),
    L('heros', 'Quoi ?'),
    D('maia', 'Personne ne m\'a enlevée. Je suis partie. Ce ne sont pas les Sans-Visage que je fuis : c\'est celui qui les envoie.', { fx: 'revel' }),
    D('maia', 'Et ce qu\'il veut, c\'est ce que tu portes. Ton disque.'),
    L('heros', 'Mon vieux frisbee ? Je l\'ai depuis…'),
    D('maia', '…depuis que je l\'ai glissé dans ton sac. Le jour où on s\'est rencontrés.', { fx: 'coeur' }),
    D('maia', 'C\'est le disque de mon monde, Lumen, effondré quand j\'étais petite. Tant qu\'on le lance, personne ne peut le prendre. Et toi, tu le lances tous les jours.'),
    L('neegy', 'Elle dit vrai. Je l\'ai senti dès notre premier combat.'),
  ]));
  // les Sans-Visage attaquent l'île
  M.secousse = 16; M.flash = .8; M.flashCouleur = '#ffd83a'; son('sixpaths');
  await $(parler([
    L(null, 'Un grondement. Par les grandes baies, des dizaines de silhouettes dorées descendent du ciel.', { fx: 'ciel' }),
    D('sansvisage', 'Le disque de Lumen. Et la fille. Umbra les réclame. Rendez-les.'),
    D('maia', 'Ils m\'ont retrouvée. Je suis désolée.'),
    L('heros', 'Ne t\'excuse pas. Reste derrière moi.'),
    D('roi', '…BWAH ?! (il se lève d\'un bond) REINE… À MOI ! PERSONNE TOUCHE ! BWAAAAAAAAAAAH !!!'),
  ]));
  allie(roiPnj, { forme: 'ventouse', degats: 8, cadence: 1.1, couleur: '#d8262c' });
  cine(false);
  bulle(maia, 'Je ne bouge pas. Promis.', '#f2698c');
  objectif('Repousse les Sans-Visage, le Lapin-Roi se bat avec toi !');
  await $(groupe($, { s: 4, t: 2 }, () => [Math.random() < .5 ? 60 : 900, 280 + Math.random() * 230], 200));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { s: 3, t: 2 }, () => [140 + Math.random() * 680, 260], 200));
  await $(quand(() => debout() <= 3));
  // la chasse d'eau royale : il emporte tout le monde
  cine(true);
  await $(parler([D('roi', 'BWAH. (il attrape une énorme chaîne dorée, au-dessus du trône)'), D('maia', 'Oh non. Il ne va pas…'), D('roi', 'CHASSE… ROYALE ! BWAAAAAAAAAAAAAAAAH !!!')]));
  M.flash = 1; M.flashCouleur = '#3a9aff'; M.secousse = 22; son('goal');
  for (let k = 0; k < 6; k++) onde(160 + k * 130, 400, '#3a9aff', 140, .6);
  for (const e of M.ennemis) if (!e.mort) { e.vie = 0; e.mort = true; e.ejecte = { x: (e.x < 480 ? -1 : 1) * 900, y: -200 }; texteFlottant(e.x, e.y - 80, 'GLOUGLOU', '#bfe6ff', 16); }
  await $(attendre(1200));
  finSalle();
}

// ---- LA CINÉMATIQUE DE FIN : SORA ----------------------------------------------------------------------
async function fin($, entrerVaisseau) {
  cine(true);
  for (const p of M.projectiles) p.mort = true;
  await $(attendre(600));
  await $(parler([
    L(null, 'Le silence. De l\'eau partout. Les Sans-Visage ont disparu dans la tuyauterie de l\'île.'),
    D('roi', 'BWAH. (il remet sa couronne droite, très fier)'),
  ]));
  M.flash = .6; M.flashCouleur = '#ffffff'; son('special');
  const sora = ajouterPnj({ ck: 'sora', x: 820, y: 280, face: -1, nom: 'SORA', couleurNom: '#ff5a5a' });
  await $(marcher(sora, 640, 360, 260));
  await $(parler([
    D('sora', 'Désolé ! Désolé, je suis en retard ! Il y avait des Sans-Visage partout entre ici et… euh… tout le reste.'),
    D('maia', 'Sora !'),
    L('heros', '…Tu le connais ?'),
    D('maia', 'C\'est lui qui m\'a sortie des ruines de Lumen. J\'avais six ans. Il m\'a cachée à Aeropolis. C\'est lui que j\'ai appelé quand ils m\'ont retrouvée.'),
    D('sora', 'Et toi, t\'es le gars au frisbee ! Elle parle tout le temps de toi. Genre, TOUT le temps.'),
    D('maia', 'Sora.'),
    D('sora', 'Pardon.'),
    L('neegy', 'Les Sans-Visage reviendront. Avec bien plus que ça.'),
    D('sora', 'Ouais. Ils bossent pour Umbra, une boîte qui recoud les mondes… et les gens. Pour comprendre, il faut voir celui qui a forgé les disques. Il est au Pôle. Enchaîné.'),
    D('maia', 'Il s\'appelle Jingle. Si quelqu\'un sait ce qu\'Umbra cherche, c\'est lui.'),
    D('roi', 'BWAH… REINE… PART ?'),
    D('maia', 'Oui. Mais je reviendrai, Votre Majesté. Promis. BWAAAH.'),
    D('roi', '…BWAAAAH. (il essuie une larme avec sa cape)'),
  ]));
  await $(fondu(true));
  await $(entrerVaisseau(true));
}

export const SCRIPTS = { ouverture, epave, foire, gonflable, wc, labo, trone, fin };
// Les vêtements gagnés salle par salle
export const DEBLOCAGES = {
  epave: [['haut', 'hawai']], foire: [['chapeau', 'cowboy']], labo: [['veste', 'kimono']],
};
