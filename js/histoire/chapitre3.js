// ---------------------------------------------------------------------------
// CHAPITRE 3 — « L'ÎLE DES LAPINS CRÉTINS ».
//
// Les lapins crétins ont piraté le vaisseau doré des Sans-Visage (« ça brille,
// BWAAAH ») avec Maïa dedans, et l'ont écrasé sur leur île. Le Lapin-Roi en a
// fait sa reine. La Fricadelle et Neegy se battent aux côtés du héros.
// À la fin : on RETROUVE Maïa, les Sans-Visage attaquent l'île, le Lapin-Roi
// tire la chasse royale, et Sora arrive par le ciel.
//
// Ton : absurde total, avec un cœur. Les lapins ne disent que BWAAAH et des
// insultes de cour de récré.
// ---------------------------------------------------------------------------
import { M, ajouterPnj, ajouterEnnemi, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, onde, texteFlottant, blesserJoueur, blesserEnnemi, cibleProche, son, selonGroupe, FORMES_PROJ } from './moteur.js';
import { L, parler, cine, marcher, attendre, entrerSalle } from './contexte.js';
import { APPARENCES, hdDe, faceDe } from './personnages.js';
import { objectif, titreSalle, fondu, toast, barreBoss } from './ui.js';
import { DESSINS_PROPS, propDessine, propCaisse } from './chapitre1.js';
import { SALLE_VAISSEAU } from './vaisseau.js';
import { portraitHD } from '../render/hd/persos-hd.js';
import { prechargerHD } from './decors-hd/index.js';

const B = [50, 206, 910, 540], B2 = [50, 250, 910, 540];
export const SALLES = {
  epave: { id: 'epave', decor: 'epave', bornes: B, depart: [90, 420], sortie: [870, 300, 960, 520], texteSortie: 'FÊTE FORAINE ►', titre: "L'ÉPAVE DORÉE", sous: 'SALLE 1',
    cassables: [['cartons', 230, 520], ['cartons', 700, 290], ['poubelle', 820, 520]] },
  foire: { id: 'foire', decor: 'foire', bornes: B, depart: [80, 420], sortie: [800, 196, 900, 228], texteSortie: '▲ CHÂTEAU', titre: 'LA FÊTE FORAINE DES LAPINS', sous: 'SALLE 2',
    cassables: [['cartons', 160, 290], ['bouteilles', 520, 540], ['cartons', 860, 520]] },
  gonflable: { id: 'gonflable', decor: 'gonflable', bornes: B2, depart: [120, 470], sortie: [60, 236, 170, 262], texteSortie: '▲ LES TOILETTES', titre: 'LE CHÂTEAU GONFLABLE', sous: 'SALLE 3' },
  wc: { id: 'wc', decor: 'wc', bornes: B2, depart: [100, 470], sortie: [860, 236, 950, 262], texteSortie: '▲ LE LABO', titre: 'LES TOILETTES SACRÉES', sous: 'SALLE 4',
    cassables: [['borne', 130, 300], ['borne', 830, 300]] },
  labo: { id: 'labo', decor: 'labo', bornes: B, depart: [90, 420], sortie: [400, 196, 560, 228], texteSortie: '▲ LA SALLE DU TRÔNE', titre: 'LE LABO DES VENTOUSES', sous: 'SALLE 5',
    cassables: [['cartons', 120, 520], ['cartons', 840, 290]] },
  trone: { id: 'trone', decor: 'trone', bornes: B2, depart: [480, 520], titre: 'LA SALLE DU LAPIN-ROI', sous: 'SALLE 6 · LE LAPIN-ROI' },
};
SALLES.vaisseau_cine = { ...SALLE_VAISSEAU, id: 'vaisseau_cine' };
export const ORDRE = ['epave', 'foire', 'gonflable', 'wc', 'labo', 'trone'];
export const BOSS_FINAL = 'trone';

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
  roi: () => ({ qui: 'LE LAPIN-ROI', face: portraitHD('lapinroi'), couleur: '#d8262c', droite: true }),
  maia: () => ({ qui: 'MAÏA', face: faceDe(MAIA), couleur: '#f2698c', droite: true }),
  sora: () => ({ qui: 'SORA', face: portraitHD('sora'), couleur: '#d8262c', droite: true }),
  fricadelle: () => ({ qui: 'GARDIEN DE LA FRICADELLE', face: portraitHD('fricadelle'), couleur: '#c24f9a', droite: true }),
  sansvisage: () => ({ qui: 'SANS-VISAGE', face: faceDe(apparenceSansVisage(0)), couleur: '#a8700e', droite: true }),
};
const memo = new Map();
const G_ = k => { if (!memo.has(k)) memo.set(k, GENS[k]()); return memo.get(k); };
const D = (k, texte) => L(G_(k), texte);

// Ce que crient les lapins
const CRIS = ['BWAAAH !', 'BWAH ?!', 'BWAAAAAAAH !!!', 'BWAH… PATATE !', 'TRONCHE DE CAROTTE !', 'BWAH BWAH BWAH !', 'GROS NAZE ! BWAAAH !', 'CHAUSSETTE !!', 'BWAAAH… BOUFFON !', 'TÊTE DE LAITUE !', 'NOUILLE ! BWAH !', 'CORNICHON !!'];
const cri = () => CRIS[Math.floor(Math.random() * CRIS.length)];
function crier(e, p = .35) { if (!e.mort && Math.random() < p) texteFlottant(e.x, e.y - 86, cri(), '#ffffff', 13); }

// ---- LES PROJECTILES DES LAPINS -------------------------------------------------------------
Object.assign(FORMES_PROJ, {
  // la ventouse : manche en bois, cloche rouge
  ventouse(g, p) {
    const a = Math.atan2(p.vy || 0, p.vx || 1);
    g.save(); g.translate(p.x, p.y); g.rotate(a);
    g.fillStyle = '#8a5a2a'; g.fillRect(-14, -2, 16, 4); g.fillStyle = '#c08a4a'; g.fillRect(-14, -2, 16, 1);
    g.fillStyle = '#7a0a14'; g.fillRect(2, -8, 4, 16); g.fillStyle = '#d8262c'; g.fillRect(4, -9, 6, 18); g.fillStyle = '#ff6a6a'; g.fillRect(5, -7, 2, 6);
    g.restore();
  },
  // le jet de la chasse d'eau royale
  eau(g, p) {
    g.save(); g.globalAlpha = .9; g.fillStyle = '#3a9aff'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#bfe6ff'; g.fillRect(p.x - p.r * .4, p.y - p.r * .5, p.r * .5, p.r * .4); g.restore();
  },
});

// ---- LES DANGERS AU SOL (le piston géant, la chasse d'eau) -----------------------------------
DESSINS_PROPS.zoneRond = (g, p, t, x, y, r, coul, t0, duree) => {
  const k = Math.min(1, (t - t0) / duree);
  g.save(); g.translate(x, y); g.scale(1, .45);
  g.globalAlpha = .16 + .1 * Math.sin(t * 28); g.fillStyle = coul; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.globalAlpha = .5; g.beginPath(); g.arc(0, 0, r * k, 0, Math.PI * 2); g.fill();
  g.globalAlpha = .9; g.strokeStyle = coul; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
  g.restore();
};
// Une zone marquée au sol qui se remplit puis frappe. Lancée sans attendre.
function danger($, x, y, r, delai, degats, coul, quoi = 'piston') {
  const prop = propDessine('zoneRond', [x, y, r, coul, M.temps, delai], { x, y: 0, sol: true });
  $(attendre(delai * 1000)).then(() => {
    const i = M.props.indexOf(prop); if (i >= 0) M.props.splice(i, 1);
    M.secousse = Math.max(M.secousse, quoi === 'piston' ? 10 : 6); son('bigbounce');
    onde(x, y - 10, coul, r * 1.1, .4); eclat(x, y - 20, quoi === 'piston' ? '#d8262c' : '#bfe6ff', 14, 260);
    texteFlottant(x, y - 60, quoi === 'piston' ? 'PLOP !' : 'SPLASH !', quoi === 'piston' ? '#ff6a6a' : '#bfe6ff', 20);
    for (const j of M.joueurs) if (!j.mort && Math.hypot(j.x - x, (j.y + 40 - y) / .45) < r + 10) blesserJoueur(degats, { x, y }, j);
  }).catch(() => { });
}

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
const debout = () => M.ennemis.filter(e => !e.mort).length;
function composer(v) {
  const l = [];
  for (const [k, n] of Object.entries(v)) for (let i = 0; i < selonGroupe(n); i++) l.push(k);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
// Un groupe fini : il arrive par un côté, en paquet. Pas de boucle infinie.
async function groupe($, v, ou, pause = 140) {
  const l = composer(v);
  for (const k of l) {
    await $(quand(() => debout() < MAX_DEBOUT));
    const [x, y] = ou(k); FABRIQUE[k](x, y); await $(attendre(pause));
  }
  return l.length;
}
const cote = c => () => c === 'g' ? [40, 280 + Math.random() * 240] : c === 'd' ? [930, 280 + Math.random() * 240] : [140 + Math.random() * 680, 232];
const bords = () => { const r = Math.random(); return r < .4 ? cote('d')() : r < .8 ? cote('g')() : cote('h')(); };
const vieBoss = base => base * selonGroupe(10) / 10;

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
    if (cible) { const n = Math.hypot(p.x - cible.x, p.y - cible.y) || 1; bx = cible.x + (p.x - cible.x) / n * 190; by = cible.y + (p.y - cible.y) / n * 120; }
    else { bx = M.joueur.x + (p.cote || -1) * 90; by = M.joueur.y + 30; }
    const dx = bx - p.x, dy = by - p.y, d = Math.hypot(dx, dy);
    if (d > 14) { const v = 170; p.x = Math.max(b[0], Math.min(b[2], p.x + dx / d * v * dt)); p.y = Math.max(b[1], Math.min(b[3], p.y + dy / d * v * dt)); p.moving = true; }
    else p.moving = false;
    if (cible) p.face = cible.x >= p.x ? 1 : -1; else if (d > 14) p.face = dx >= 0 ? 1 : -1;
    if (!cible) return;
    // le grand coup de Susano
    if (susano && p.susCd <= 0 && dmin < 380) {
      p.susCd = 9 + Math.random() * 3;
      p.fx = 'susano_fricadelle'; p.susForce = 1; p.fxT = 1.3;
      texteFlottant(p.x, p.y - 110, 'SUSANO !', '#ff7fd0', 18);
      onde(cible.x, cible.y - 20, '#ff7fd0', 120, .45); M.secousse = Math.max(M.secousse, 8); son('bigbounce');
      for (const e of [...M.ennemis]) if (!e.mort && Math.hypot(e.x - cible.x, e.y - cible.y) < 120) blesserEnnemi(e, degats * 4, { x: p.x, y: p.y, owner: M.joueur });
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
  const f = allie(ajouterPnj({ ck: 'fricadelle', x: j.x - 70, y: j.y + 30, face: 1, nom: 'FRICADELLE', couleurNom: '#ff7fd0' }), { forme: 'fricadelle', degats: 9, cadence: 1.2, susano: true });
  f.cote = -1;
  const n = allie(ajouterPnj({ x: j.x - 40, y: Math.max(M.salle.bornes[1], j.y - 30), hd: hdDe(APPARENCES.neegy), face: 1, nom: 'NEEGY', couleurNom: '#ffd83a' }), { degats: 8, cadence: .95 });
  n.cote = 1;
  return [f, n];
}

// ---- LA CINÉMATIQUE D'OUVERTURE ------------------------------------------------------------------
async function ouverture($) {
  prechargerHD(ORDRE);
  const j = entrerSalle(SALLES.vaisseau_cine);
  cine(true);
  j.x = 480; j.y = 440; j.face = 1;
  ajouterPnj({ ck: 'leon', x: 290, y: 400, face: 1, nom: 'LÉON', couleurNom: '#9fe8ff' });
  ajouterPnj({ x: 700, y: 410, hd: hdDe(APPARENCES.neegy), face: -1, nom: 'NEEGY' });
  ajouterPnj({ ck: 'fricadelle', x: 620, y: 500, face: -1, nom: 'FRICADELLE' });
  await $(fondu(false));
  await $(parler([
    L(null, 'Le vaisseau suit la trace du vaisseau doré depuis deux jours. Elle descend en zigzag. Puis elle fait des loopings. Puis elle s\'écrase.'),
    L('leon', 'Une île, au milieu de nulle part. Le signal vient de là. Et… j\'ai un deuxième signal. Des centaines. Ça bouge dans tous les sens.'),
    L('neegy', 'Les Sans-Visage ne pilotent pas comme ça. Quelqu\'un d\'autre tenait le manche.'),
    D('fricadelle', 'Ch\'est p\'têt\' des gins du Nord, biloute. Nous aut\', on conduit toudis comme cha après la ducasse, hein.'),
    L('heros', 'Peu importe qui. Elle est dans ce vaisseau. On descend.'),
    L('neegy', 'Je viens. Et cette fois, je me bats à côté de toi, pas contre toi.'),
    D('fricadelle', 'Mi aussi, biloute. J\'ai pris des fricadelles pour trois jours. Et un Susano, hein.'),
  ]));
  await $(fondu(true));
}

// ---- SALLE 1 : L'ÉPAVE DORÉE -----------------------------------------------------------------------
async function epave($) {
  const S = SALLES.epave;
  const j = entrerSalle(S);
  propCaisse(880, 300);
  appelerAllies(j);
  cine(true);
  const l1 = lapin(560, 300, { entree: false, invuln: true }), l2 = lapin(640, 320, { entree: false, invuln: true });
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(parler([L(null, 'Une plage. Un coucher de soleil. Et l\'énorme vaisseau doré, planté nez dans le sable, qui fume.')]));
  await $(marcher(j, 330, 400, 170)); j.face = 1;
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
  cine(false);
  objectif('Les lapins sortent de partout !');
  await $(groupe($, { g: 4, r: 2 }, bords));
  await $(quand(() => debout() <= 2));
  toast('Certains lancent des ventouses ! Esquive avec le dash.', '#d8262c');
  await $(groupe($, { g: 3, l: 2 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { r: 3, c: 1 }, cote('d')));
  await $(tousVaincus());
  cine(true); objectif('');
  await $(parler([
    L(null, 'Dans la carcasse du vaisseau : des sièges arrachés, un tableau de bord couvert de traces de dents… et une pantoufle rose.'),
    L('heros', 'C\'est la sienne. Elle était là.'),
    L('neegy', 'Et les Sans-Visage ? Pas un seul. Ils ont abandonné leur vaisseau.'),
    D('fricadelle', 'Ou i z\'ont été mangés, biloute. R\'garde l\'trace : elle part vers l\'musique, là-bas, hein.'),
  ]));
  cine(false);
  ouvrirSortie();
  objectif('Suis la trace vers la fête foraine ►');
  await $(sortir());
}

// ---- SALLE 2 : LA FÊTE FORAINE ---------------------------------------------------------------------
async function foire($) {
  const S = SALLES.foire;
  const j = entrerSalle(S);
  propCaisse(140, 300);
  appelerAllies(j);
  cine(false);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  objectif('Avance dans la fête foraine ►');
  await $(quand(() => M.joueurs.some(q => q.x > 250)));
  cine(true);
  await $(parler([
    L(null, 'Des centaines de lapins font la fête. La grande roue est un rouleau de papier toilette. Le carrousel tourne avec des canards en plastique.'),
    D('lapin', 'BWAH ! BWAH ! (il pointe le héros du doigt, puis une affiche)'),
    L(null, 'Sur l\'affiche : une femme avec une couronne en rouleau de papier toilette. Écrit en dessous, en lettres qui bavent : « LA REINE ».'),
    L('heros', 'C\'est Maïa. Ils l\'ont… couronnée ?'),
    D('lapin', 'REINE À NOUS ! BWAAAH ! TOI DÉGAGE, GROS NAZE !'),
  ]));
  cine(false);
  objectif('Les forains attaquent !');
  await $(groupe($, { g: 3, l: 3 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { r: 4, l: 1 }, cote('h')));
  await $(tousVaincus());
  // le mini-boss : le Lapin Barbe-à-Papa
  await $(attendre(400));
  M.secousse = 8; son('bigbounce');
  const bp = grosLapin(820, 270, { nom: 'LAPIN BARBE-À-PAPA', vie: 260, taille: 1.75, degats: 20, credits: [40, 70] });
  cine(true);
  await $(attendre(700));
  await $(parler([
    D('lapin', 'BWAAAAH… MOI… GROS… TOI… PETIT… BWAH HAHAHA !'),
    L(null, 'Quand il gonfle, il va charger : écarte-toi, puis tape-le pendant qu\'il souffle.'),
  ]));
  cine(false);
  M.boss = bp;
  objectif('Bats le Lapin Barbe-à-Papa');
  await $(quand(() => { barreBoss('LAPIN BARBE-À-PAPA', Math.max(0, bp.vie / bp.vieMax)); return bp.mort; }));
  barreBoss(null); M.boss = null;
  await $(tousVaincus());
  cine(true);
  await $(parler([
    D('fricadelle', 'Ch\'t\'affaire-là, ch\'est pire qu\'une ducasse à Valenciennes, biloute.'),
    L('neegy', 'L\'affiche montrait un château. Gonflable. Évidemment.'),
  ]));
  cine(false);
  ouvrirSortie();
  objectif('Entre dans le château gonflable ▲');
  await $(sortir());
}

// ---- SALLE 3 : LE CHÂTEAU GONFLABLE -----------------------------------------------------------------
// Ici tout rebondit : un gros lapin qui tombe se dégonfle… en trois petits lapins.
async function gonflable($) {
  const S = SALLES.gonflable;
  const j = entrerSalle(S);
  appelerAllies(j);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(parler([
    L(null, 'Le sol se dérobe sous chaque pas. Boing. Boing. Une odeur de plastique chaud et de carotte.'),
    L('heros', 'Je déteste cet endroit.'),
    D('lapin', 'BWAH ! BOING ! BWAH ! BOING !'),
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
  for (const v of [{ r: 5 }, { g: 3, r: 2, l: 1 }, { r: 4, l: 2 }]) {
    await $(groupe($, v, bords, 110));
    const gros = grosLapin(Math.random() < .5 ? 80 : 880, 300, { nom: 'LAPIN GONFLÉ', vie: 90 }); gros.dedouble = false;
    await $(quand(() => { dedoubler(); return debout() <= 2; }));
  }
  await $(quand(() => { dedoubler(); return M.ennemis.every(e => e.mort); }));
  cine(true);
  await $(parler([
    L(null, 'Au fond du château, une arche rose. Derrière : une odeur d\'encens… et de toilettes.'),
    L('neegy', 'Ils l\'ont emmenée au temple. Je n\'aime pas ça.'),
  ]));
  cine(false);
  ouvrirSortie();
  objectif('Entre dans le temple ▲');
  await $(sortir());
}

// ---- SALLE 4 : LES TOILETTES SACRÉES ----------------------------------------------------------------
// Le Grand Prêtre tire la chasse sacrée : des jets d'eau tombent sur les joueurs.
async function wc($) {
  const S = SALLES.wc;
  const j = entrerSalle(S);
  appelerAllies(j);
  const pretre = ajouterPnj({ ck: 'lapin', x: 480, y: 262, face: 1, nom: 'GRAND PRÊTRE', taille: 1.15 });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(parler([
    L(null, 'Une cathédrale. Les bancs sont des cuvettes. Sur l\'autel, une cuvette en or, auréolée de lumière.'),
    D('lapin', 'BWAAAAAAH… BWAAAAAAH… (le Grand Prêtre chante, très faux)'),
    L('heros', 'Ils… prient des toilettes.'),
    L('neegy', 'Chaque peuple a ses dieux.'),
    D('lapin', 'INTRUS ! BWAH ! PROFANATEUR ! TÊTE DE PQ !'),
    D('lapin', 'LA CHASSE SACRÉE ! BWAAAAAAAAH !'),
  ]));
  pretre.cache = true;
  cine(false);
  objectif('Survis à la chasse sacrée (évite les cercles bleus)');
  let fin = false, k = 0;
  (async () => {
    while (!fin) {
      const vivants = M.joueurs.filter(q => !q.mort);
      const cible = vivants[k++ % Math.max(1, vivants.length)];
      if (cible) danger($, cible.x + (Math.random() - .5) * 60, cible.y + 40, 70, 1.1, 10, '#3a9aff', 'eau');
      await $(attendre(Math.max(900, 2200 - k * 60)));
    }
  })().catch(() => { });
  await $(groupe($, { g: 4, l: 2 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { l: 3, r: 3 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { g: 3, c: 1, l: 2 }, bords));
  await $(tousVaincus());
  fin = true;
  pretre.cache = false;
  cine(true);
  await $(parler([
    L(null, 'Le Grand Prêtre est assis dans sa cuvette d\'or. Il pleure. Il tend un papier : un plan griffonné. Un ascenseur, un trône, et un dessin de couronne.'),
    D('lapin', 'BWAH… ROI… FÂCHÉ… (il se mouche dans le papier)'),
    D('fricadelle', 'Ch\'pauv\' biloute. Tiens, prinds une fricadelle, cha consolera.'),
  ]));
  cine(false);
  ouvrirSortie();
  objectif('Va au labo ▲');
  await $(sortir());
}

// ---- SALLE 5 : LE LABO DES VENTOUSES ----------------------------------------------------------------
// Les lapins ont démonté le vaisseau doré. Des Sans-Visage se cachaient dans les cuves.
async function labo($) {
  const S = SALLES.labo;
  const j = entrerSalle(S);
  propCaisse(860, 520);
  appelerAllies(j);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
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
    L(null, 'Les cuves s\'ouvrent. Dedans, il n\'y avait pas que des lapins.'),
    D('sansvisage', '…Le disque. Donne-nous le disque.'),
    L('neegy', 'Les Sans-Visage. Ils se cachaient ici depuis le crash.'),
  ]));
  cine(false);
  objectif('Les Sans-Visage sortent des cuves !');
  await $(groupe($, { s: 3, t: 1 }, cote('g'), 220));
  await $(quand(() => debout() <= 1));
  toast('Les lapins se battent aussi… contre tout le monde.', '#ffffff');
  await $(groupe($, { s: 2, g: 3, l: 2 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { t: 2, s: 2, r: 2 }, bords));
  await $(tousVaincus());
  cine(true);
  await $(parler([
    L('heros', 'Ils voulaient le disque. Pas Maïa. Le disque.'),
    L('neegy', '…Elle t\'expliquera. Monte.'),
    D('fricadelle', 'L\'ascenseur i va au trône, biloute. Et j\'intinds quelqu\'un crier BWAAAH… avec une voix d\'femme, hein.'),
  ]));
  cine(false);
  ouvrirSortie();
  objectif('Prends l\'ascenseur vers la salle du trône ▲');
  await $(sortir());
}

// ---- SALLE 6 : LA SALLE DU LAPIN-ROI ------------------------------------------------------------------
async function trone($) {
  const S = SALLES.trone;
  const j = entrerSalle(S);
  appelerAllies(j);
  const roi = ajouterEnnemi({ type: 'boss', boss: true, x: 480, y: 268, hd: null, ck: 'lapinroi', face: 1, vie: vieBoss(1100), entree: false, lourd: true, rayon: 38, nom: 'LE LAPIN-ROI', invuln: true, taille: 1.25 });
  roi.ia = () => { };
  const maia = ajouterPnj({ x: 170, y: 268, hd: hdDe(MAIA), face: 1, nom: 'MAÏA', couleurNom: '#f2698c' });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(parler([L(null, 'La passerelle du vaisseau doré. Une pyramide de cuvettes sert de trône. Tout en haut, couronne de travers : le Lapin-Roi.')]));
  await $(marcher(j, 480, 470, 130)); j.face = 1;
  await $(parler([
    L(null, 'Et à côté du trône, assise sur un coussin de velours… elle.'),
    L('heros', 'MAÏA !'),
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
  await $(quand(() => { barre(); return roi.vie <= roi.vieMax * .66; }));
  // PHASE 2 : LES PISTONS — il remonte sur son trône, des ventouses géantes tombent du plafond
  roi.invuln = true; roi.phase = 2;
  for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  cine(true);
  await $(marcher(roi, 480, 262, 200));
  await $(parler([D('roi', 'BWAH. BWAH. BWAAAAAH. (il appuie sur un bouton en forme de carotte)'), L(null, 'Au plafond, d\'énormes ventouses se décrochent.')]));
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
  M.flash = .5; M.flashCouleur = '#3a9aff'; son('sixpaths');
  toast('LE LAPIN-ROI DESCEND DE SON TRÔNE !', '#d8262c');
  // PHASE 3 : LA CHASSE ROYALE — des couronnes de jets d'eau
  roi.ringT = 2.2;
  roi.ia = (e, dt) => {
    iaBase(e, dt); if (!M.controle || e.mort) return;
    e.ringT -= dt;
    if (e.ringT <= 0) {
      e.ringT = 3;
      const nb = 14, dec = M.temps * 1.3;
      for (let i = 0; i < nb; i++) { const a = dec + i / nb * Math.PI * 2; tirEnnemi({ x: e.x, y: e.y - 20, vx: Math.cos(a) * 220, vy: Math.sin(a) * 176, degats: 9, r: 9, couleur: '#3a9aff', forme: 'eau', vie: 4 }); }
      son('bigbounce');
    }
  };
  for (const q of M.joueurs) q.ulti = Math.max(q.ulti || 0, 60);
  objectif('Finis-en avec le Lapin-Roi');
  await $(quand(() => { barre(); return roi.mort || roi.vie <= roi.vieMax * .03; }));
  barreBoss(null); M.boss = null;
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
    L('heros', 'Maïa. Je t\'ai cherchée partout. Aeropolis. Le Nord. Et maintenant… ça.'),
    D('maia', 'Je sais. Je les ai entendus crier « BWAAAH » pendant trois jours en annonçant ton arrivée.'),
    D('maia', '…BWAAAH.'),
    L('heros', 'Tu viens de crier comme eux.'),
    D('maia', 'On s\'habitue. Écoute-moi. Tu n\'aurais pas dû me suivre.'),
    L('heros', 'Quoi ?'),
    D('maia', 'Personne ne m\'a enlevée. Je suis partie. Et ce n\'est pas les Sans-Visage que je fuis.'),
    D('maia', 'C\'est ce que tu portes. Ton disque.'),
    L('heros', 'Mon vieux frisbee ? Je l\'ai depuis…'),
    D('maia', '…depuis que je l\'ai glissé dans ton sac. Le jour où on s\'est rencontrés.'),
    D('maia', 'C\'est le disque de mon monde. Lumen. Un monde qui a perdu, et qui s\'est changé en or. Tant que quelqu\'un le lance, personne ne peut le prendre. Et toi, tu le lances tous les jours.'),
    L('neegy', 'Elle dit vrai. Je l\'ai senti dès notre premier combat.'),
  ]));
  // les Sans-Visage attaquent l'île
  M.secousse = 16; M.flash = .8; M.flashCouleur = '#ffd83a'; son('sixpaths');
  await $(parler([
    L(null, 'Un grondement. Par les grandes baies, des dizaines de silhouettes dorées descendent du ciel.'),
    D('sansvisage', 'Le disque de Lumen. Et la fille. Rendez-les.'),
    D('maia', 'Ils m\'ont retrouvée. Je suis désolée.'),
    L('heros', 'Ne t\'excuse pas. Reste derrière moi.'),
    D('roi', '…BWAH ?! (il se lève d\'un bond) REINE… À MOI ! PERSONNE TOUCHE ! BWAAAAAAAAAAAH !!!'),
  ]));
  allie(roiPnj, { forme: 'ventouse', degats: 8, cadence: 1.1, couleur: '#d8262c' });
  cine(false);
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
    D('maia', 'C\'est lui qui m\'a sortie des ruines de Lumen. J\'avais six ans. Il m\'a cachée à Aeropolis. Et c\'est lui que j\'ai appelé quand ils m\'ont trouvée au Nord.'),
    D('sora', 'Et toi, t\'es le gars au frisbee ! Elle parle tout le temps de toi. Genre, TOUT le temps.'),
    D('maia', 'Sora.'),
    D('sora', 'Pardon.'),
    L('neegy', 'Les Sans-Visage reviendront. Avec bien plus que ça.'),
    D('sora', 'Ouais. Il faut remonter à celui qui a forgé les disques. Il est au Pôle. Enfermé dans une cloche.'),
    D('maia', 'Il s\'appelle Jingle. C\'est le seul qui sait comment tout ça a commencé.'),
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
