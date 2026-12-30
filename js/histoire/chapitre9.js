// ---------------------------------------------------------------------------
// CHAPITRE 9 — « L'HYDRE D'UMBRA ».
//
// La station pirate de Kael : l'Hydre, un équipage de fusions (quatre persos
// recousus en un, le capitaine en a cinq). Luminae pilote et vient avec nous.
//
//  1. LE HANGAR : des matelots-fusions abordent NOTRE vaisseau.
//  2. LE QUAI : on s'amarre à la station.
//  3. LE BAR DES PIRATES : bagarre générale, puis les rumeurs (indices).
//  4. LA SALLE DES CARTES : NAVIRAZE, « recalcul » (commandes à l'envers).
//  5. LA CUISINE : MAJIN REMINGO, il grossit à chaque coup… puis éclate.
//  6. L'INFIRMERIE : DR MARIEGGBOULER, pilules, robots, l'OPÉRATION, puis
//     LE ROBOT-RENNE.
//  7. L'ATELIER : TORBJARIO FÉLISTEVE, tourelles, murs de blocs, saut ;
//     à mi-vie, LE CHEF-D'ŒUVRE.
//  8. L'ARSENAL : BOMB-USOPRAT, bombes en croix, pneu, il explose et revient.
//  9. LA MÉNAGERIE : KAIBAGRID ROCKETMONSTER et ses cinq monstres.
// 10. LE DOJO : RYLO ZORGETA, trois sabres, portails, Final Flash ;
//     à mi-vie, L'ASURA DE L'ÉCLIPSE (géant, quatre bras, ailes d'ombre).
// 11. LA COQUE : la course dehors, sous les canons de la station.
// 12. LE PONT : DARK GANONDARA NOIRE. Triforce Tengai, puis il fait couler
//     la station. L'Hydre s'enfuit dans le cœur de la station (ch. 10).
// Fin : l'appel radio pour le raid. On ne sait pas qui viendra.
// ---------------------------------------------------------------------------
import { M, FX, attirer, ajouterPnj, ajouterEnnemi, ajouterProp, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, onde, texteFlottant, frapper, blesserJoueur, blesserEnnemi, cibleProche, son, selonGroupe, FORMES_ENNEMI, bandeAttaque, genreBande, PP, ovaleP, sonAttaque } from './moteur.js';
import { L, parler, cine, marcher, attendre, entrerSalle, C } from './contexte.js';
import { hdDe, faceDe, APPARENCES } from './personnages.js';
import { objectif, titreSalle, fondu, toast, barreBoss } from './ui.js';
import { DESSINS_PROPS, propDessine, logoUmbra, donner } from './chapitre1.js';
import { appelerLuminae, lacher, figer, danger, eventail, errer } from './chapitre8.js';
import { SALLE_VAISSEAU } from './vaisseau.js';
import { portraitHD, hdDe as hdPerso, prechargerPerso } from '../render/hd/persos-hd.js';
import { prechargerHD } from './decors-hd/index.js';
import { cadre, cadrePerso, impact, ralenti, defaiteBoss, phaseBoss } from './cinema.js';
import * as DHA from './decors-hd/hangar.js';
import * as DQ from './decors-hd/quai.js';
import * as DB from './decors-hd/bar_hydre.js';
import * as DCU from './decors-hd/cuisine.js';
import * as DI from './decors-hd/infirmerie.js';
import * as DAT from './decors-hd/atelier.js';
import * as DCA from './decors-hd/cartes.js';
import * as DAR from './decors-hd/arsenal.js';
import * as DME from './decors-hd/menagerie.js';
import * as DDO from './decors-hd/dojo.js';
import * as DCO from './decors-hd/coque.js';
import * as DPC from './decors-hd/pont_capitaine.js';

const B = [50, 262, 910, 588];
const sous = n => 'L\'HYDRE D\'UMBRA · SALLE ' + n;
export const SALLES = {
  hangar: { id: 'hangar', decor: 'hangar', bornes: B, depart: [140, 420], sortie: [870, 300, 960, 520], texteSortie: 'LE TUBE ►', titre: 'À L\'ABORDAGE', sous: 'NOTRE VAISSEAU · LE HANGAR · SALLE 1' },
  quai: { id: 'quai', decor: 'quai', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'LA STATION ►', titre: 'LE QUAI', sous: sous(2) },
  bar_hydre: { id: 'bar_hydre', decor: 'bar_hydre', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'LES CARTES ►', titre: 'LE BAR DES PIRATES', sous: sous(3) },
  cartes: { id: 'cartes', decor: 'cartes', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'LA CUISINE ►', titre: 'LA SALLE DES CARTES', sous: sous(4) + ' · NAVIRAZE' },
  cuisine: { id: 'cuisine', decor: 'cuisine', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'L\'INFIRMERIE ►', titre: 'LA CUISINE', sous: sous(5) + ' · MAJIN REMINGO' },
  infirmerie: { id: 'infirmerie', decor: 'infirmerie', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'L\'ATELIER ►', titre: 'L\'INFIRMERIE', sous: sous(6) + ' · DR MARIEGGBOULER' },
  atelier: { id: 'atelier', decor: 'atelier', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'L\'ARSENAL ►', titre: 'L\'ATELIER', sous: sous(7) + ' · TORBJARIO FÉLISTEVE' },
  arsenal: { id: 'arsenal', decor: 'arsenal', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'LA MÉNAGERIE ►', titre: 'L\'ARSENAL', sous: sous(8) + ' · BOMB-USOPRAT' },
  menagerie: { id: 'menagerie', decor: 'menagerie', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'LE DOJO ►', titre: 'LA MÉNAGERIE', sous: sous(9) + ' · KAIBAGRID ROCKETMONSTER' },
  dojo: { id: 'dojo', decor: 'dojo', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'DEHORS ►', titre: 'LE DOJO DU SECOND', sous: sous(10) + ' · RYLO ZORGETA' },
  coque: { id: 'coque', decor: 'coque', bornes: B, depart: [100, 420], sortie: [870, 300, 960, 520], texteSortie: 'LE PONT ►', titre: 'LA COQUE', sous: sous(11) + ' · DEHORS' },
  pont_capitaine: { id: 'pont_capitaine', decor: 'pont_capitaine', bornes: B, depart: [480, 520], titre: 'LE PONT DU CAPITAINE', sous: sous(12) + ' · DARK GANONDARA NOIRE' },
};
SALLES.vaisseau_cine9 = { ...SALLE_VAISSEAU, id: 'vaisseau_cine9' };
export const ORDRE = ['hangar', 'quai', 'bar_hydre', 'cartes', 'cuisine', 'infirmerie', 'atelier', 'arsenal', 'menagerie', 'dojo', 'coque', 'pont_capitaine'];
export const BOSS_FINAL = 'pont_capitaine';
export function brancherDecors(mods) {
  for (const [id, m] of Object.entries(mods)) {
    const S = SALLES[id]; if (!S || !m) continue;
    if (m.BORNES) S.bornes = [m.BORNES[0], m.BORNES[1] - 48, m.BORNES[2], m.BORNES[3] - 48];
    if (m.OBSTACLES) S.murs = m.OBSTACLES;
    if (m.SORTIE !== undefined) { if (m.SORTIE) S.sortie = m.SORTIE; else delete S.sortie; }
  }
}
brancherDecors({ hangar: DHA, quai: DQ, bar_hydre: DB, cuisine: DCU, infirmerie: DI, atelier: DAT, cartes: DCA, arsenal: DAR, menagerie: DME, dojo: DDO, coque: DCO, pont_capitaine: DPC });
const Y = y => y - 48;   // décor → monde
const ETAT = m => m.ETAT || (m.ETAT = {});

// ---- LES GENS -------------------------------------------------------------------------------
function visage(ck, app) {
  try { const f = portraitHD(ck); if (f) return f; } catch (e) { }
  return app ? faceDe(app) : null;
}
// en attendant les dessins HD : des héros fabriqués aux bonnes couleurs
const pirate = (peau, ch, haut, h2, bas) => ({ peau, yeux: '#1a1020', cheveux: ch, haut: ['tunique', haut, h2], bas: ['pantalon', bas, '#1a1020'], chaussures: ['bottes_hautes', '#1a1020', null] });
const SECOURS = {
  matelot_sabre: pirate('#c8a888', ['rase', '#2a1a2a', null], '#3a2048', '#8a3ad0', '#2a2030'),
  matelot_canon: pirate('#a8c0a0', ['rebelle', '#1a1a1a', null], '#4a1a1a', '#b05a2a', '#2a2030'),
  matelot_costaud: { ...pirate('#b89078', ['rase', '#1a1a1a', null], '#2a2030', '#8a3ad0', '#1a1a1a') },
  majin_remingo: pirate('#f0a0c0', null, '#6a2a8a', '#f4f4f4', '#f4f4f4'),
  dr_marieggbouler: pirate('#a06a40', null, '#f4f4f4', '#e04080', '#3a6ad0'),
  torbjario_felisteve: pirate('#e8b890', ['rebelle', '#c8502a', null], '#3a6ad0', '#d8263a', '#3a6ad0'),
  naviraze: pirate('#f2c8a8', ['long_lisse', '#f08020', null], '#f4f4f4', '#3a8ad0', '#2a4a8a'),
  bomb_usoprat: pirate('#e0a888', ['rebelle', '#f0a020', null], '#4a3a2a', '#8a3ad0', '#3a3a3a'),
  kaibagrid_rocketmonster: pirate('#e8c0a0', ['rebelle', '#4a2a1a', null], '#f4f4f4', '#8a3ad0', '#1a1a1a'),
  rylo_zorgeta: pirate('#e8c0a0', ['rebelle', '#16141a', null], '#1a1a20', '#d8263a', '#1a1a20'),
  dark_ganondara: pirate('#7a9a6a', ['long_lisse', '#16141a', null], '#1a1a20', '#8a3ad0', '#1a1a20'),
  barman: pirate('#c09070', ['rase', '#3a2a1a', null], '#f4f4f4', '#2a1a1a', '#2a1a1a'),
  pikuriffleur: pirate('#f8d838', null, '#f8d838', '#a06a20', '#f8d838'),
  monstre_lucario: pirate('#3a5ad0', null, '#3a5ad0', '#e8c040', '#1a1a2a'),
  monstre_mewtwo: pirate('#d8c8e8', null, '#d8c8e8', '#8a3ad0', '#d8c8e8'),
  monstre_rayquaza: pirate('#2a8a4a', null, '#2a8a4a', '#f0c020', '#2a8a4a'),
  monstre_exodia: pirate('#f4e8c8', null, '#f4e8c8', '#e8a820', '#3a6ad0'),
};
function dessin(ck) {
  try { if (hdPerso(ck)) return { ck, hd: null }; } catch (e) { }
  return { ck: null, hd: hdDe(SECOURS[ck] || SECOURS.matelot_sabre) };
}
const GENS = {
  luminae: () => ({ qui: 'LUMINAE', face: visage('luminae', APPARENCES.femme), couleur: '#f2d46a', droite: true }),
  neegy: () => ({ qui: 'NEEGY', face: visage('neegy'), couleur: '#ffd83a', droite: true }),
  jingle: () => ({ qui: 'JINGLE (RADIO)', face: visage('jingle'), couleur: '#ffd83a', droite: true }),
  fricadelle: () => ({ qui: 'LA FRICADELLE (RADIO)', face: visage('fricadelle'), couleur: '#ff7fd0', droite: true }),
  barman: () => ({ qui: 'LE BARMAN', face: visage('barman'), couleur: '#c09070', droite: true }),
  matelot: () => ({ qui: 'UN MATELOT RECOUSU', face: visage('matelot_sabre'), couleur: '#b07aff', droite: true }),
  remingo: () => ({ qui: 'MAJIN REMINGO', face: visage('majin_remingo'), couleur: '#f0a0c0', droite: true }),
  doc: () => ({ qui: 'DR MARIEGGBOULER', face: visage('dr_marieggbouler'), couleur: '#e04080', droite: true }),
  torb: () => ({ qui: 'TORBJARIO FÉLISTEVE', face: visage('torbjario_felisteve'), couleur: '#d8263a', droite: true }),
  navi: () => ({ qui: 'NAVIRAZE', face: visage('naviraze'), couleur: '#5ac8f0', droite: true }),
  usoprat: () => ({ qui: 'BOMB-USOPRAT', face: visage('bomb_usoprat'), couleur: '#f0a020', droite: true }),
  kaiba: () => ({ qui: 'KAIBAGRID ROCKETMONSTER', face: visage('kaibagrid_rocketmonster'), couleur: '#e8e8f0', droite: true }),
  rylo: () => ({ qui: 'RYLO ZORGETA', face: visage('rylo_zorgeta'), couleur: '#d8263a', droite: true }),
  ganon: () => ({ qui: 'DARK GANONDARA NOIRE', face: visage('dark_ganondara'), couleur: '#8a3ad0', droite: true }),
};
const memo = new Map();
const G_ = k => { if (!memo.has(k)) memo.set(k, GENS[k]()); return memo.get(k); };
const D = (k, texte, plus) => L(G_(k), texte, plus);
const N = (texte, plus) => L(null, texte, plus);

// ---- PROJECTILES ---------------------------------------------------------------------------------
// (les plats, les gélules, les cartes, les boulets, les boules d'énergie, le pneu, la capsule et
// les sabres de Vador : en pixel art dans moteur.js, FORMES_ENNEMI ; les zones : bandeAttaque)

// ---- OUTILS DE COMBAT ----------------------------------------------------------------------------
const hote = () => !(M.reseau && M.reseau.role === 'invite');
const retirer = p => { const i = M.props.indexOf(p); if (i >= 0) M.props.splice(i, 1); };
const vivants = () => M.joueurs.filter(j => !j.mort);
const auHasard = () => { const v = vivants(); return v[Math.floor(Math.random() * v.length)]; };
const vieBoss = base => base * selonGroupe(10) / 10;
const calmer = () => { for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true; };
const nettoyer = () => { for (const e of M.ennemis) if (!e.mort && !e.boss) { e.vie = 0; e.mort = true; } calmer(); };
const finir = e => { e.vie = 0; e.mort = true; e.cache = true; e.invisible = true; };
const debout = () => M.ennemis.filter(e => !e.mort && !e.boss).length;
const pied = j => j.y + 48;
const Pk = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
// une bande au sol (rectangle, coordonnées du sol) qui frappe après un délai ; le dessin dit
// l'attaque (genre : voir bandeAttaque dans moteur.js ; o : la bombe, le sens de la charge…)
// (propDessine : l'invité de la coop la voit aussi)
DESSINS_PROPS.bande9 = (g, p, t, x0, y0, x1, y1, c, t0, d, genre, dir, cx, cy) => bandeAttaque(g, [x0, y0, x1, y1], c, t0, d, genre, t, { ...(dir ? { dir } : {}), ...(cx == null ? {} : { cx, cy }) });
function bande($, x0, y0, x1, y1, delai, degats, coul, texte = '', genre = genreBande(texte), o = {}) {
  const t0 = M.temps, B = [x0, y0, x1, y1]; sonAttaque(genre, 0);
  const p = propDessine('bande9', [...B.map(Math.round), coul, +t0.toFixed(2), delai, genre, o.dir || 0, o.cx ?? null, o.cy ?? null], { x: (x0 + x1) / 2, y: y1 - 48, brut: true, sol: true, zone: B });
  return $(attendre(delai * 1000)).then(() => {
    // le dessin garde l'image du coup un instant (aucun effet de jeu)
    setTimeout(() => retirer(p), 600);
    // les gros coups secouent plus fort (Final Flash, Gura Gura, la bombe, le Susano)
    M.secousse = Math.max(M.secousse, ['flash', 'gura', 'meche', 'susano', 'croc'].includes(genre) ? 15 : 7); son('bigbounce'); sonAttaque(genre, 1);
    const n = Math.max(2, Math.round((x1 - x0) / 80));
    for (let i = 0; i < n; i++) eclat(x0 + (i + .5) * (x1 - x0) / n, (y0 + y1) / 2 - 30, coul, 5, 220);
    if (texte) texteFlottant((x0 + x1) / 2, (y0 + y1) / 2 - 70, texte, coul, 18);
    frapper(j => j.x > x0 - 10 && j.x < x1 + 10 && pied(j) > y0 - 8 && pied(j) < y1 + 8, degats, j => ({ x: j.x, y: j.y }));
  }).catch(() => { });
}
// une ligne de tir : trait fin qui prévient, puis la décharge (horizontal, sur un sol y)
const rayon = ($, ysol, ep, delai, degats, coul, texte, genre, o) => bande($, M.salle.bornes[0] - 40, ysol - ep, M.salle.bornes[2] + 40, ysol + ep, delai, degats, coul, texte, genre, o);
// un boss : le dessin HD s'il existe, sinon un héros fabriqué aux bonnes couleurs
const boss = (ck, nom, vie, o = {}) => ajouterEnnemi({ type: 'boss', boss: true, ...dessin(ck), face: -1, vie: vieBoss(vie), entree: false, rayon: 44, nom, lourd: true, ...o });
// les matelots-fusions
const ennemi = (type, ck, o) => ajouterEnnemi({ type, ...dessin(ck), entree: true, ...o });
const sabre = (x, y, o = {}) => ennemi('gangster', 'matelot_sabre', { x, y, couleur: '#b07aff', vie: 34, ...o });
const canon = (x, y, o = {}) => ennemi('lanceur', 'matelot_canon', { x, y, couleur: '#f0a020', projForme: 'boulet', projCouleur: '#16141a', vie: 28, ...o });
const costaud = (x, y, o = {}) => ennemi('costaud', 'matelot_costaud', { x, y, couleur: '#8a3ad0', vie: 110, ...o });
const FABRIQUE = { s: sabre, c: canon, k: costaud };
async function groupe($, v, ou, pause = 150) {
  const l = [];
  for (const [k, n] of Object.entries(v)) for (let i = 0; i < selonGroupe(n); i++) l.push(k);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  for (const k of l) {
    await $(quand(() => debout() < 8));
    const [x, y] = ou(k); FABRIQUE[k](x, y); await $(attendre(pause));
  }
}
const cote = c => () => {
  const b = M.salle.bornes;
  if (c === 'g') return [b[0], b[1] + 30 + Math.random() * (b[3] - b[1] - 30)];
  if (c === 'd') return [b[2], b[1] + 30 + Math.random() * (b[3] - b[1] - 30)];
  return [b[0] + 60 + Math.random() * (b[2] - b[0] - 120), b[1] - 10];
};
const bords = () => { const r = Math.random(); return r < .45 ? cote('d')() : r < .8 ? cote('g')() : cote('h')(); };
// l'arrivée dans une salle de boss : le décor, Luminae, le boss, sa présentation
async function arriver($, S, ck, nom, vie, intro, o = {}) {
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j);
  cine(true);
  const e = boss(ck, nom, vie, { x: 640, y: Y(380), invuln: true, ...o });
  e.ia = () => { };
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadrePerso(e, 1.6, .8);
  await $(parler(intro));
  cadre(null); cine(false);
  lacher(lu);
  e.invuln = false;
  M.boss = e;
  return { j, lu, e };
}
// le boss est battu : il ne meurt pas (l'Hydre se bat jusqu'au bout, ch. 10), il s'enfuit
async function battu($, e, lu, nom, lignes, fuite = 'Il s\'enfuit par un sas. On le reverra.') {
  defaiteBoss(e, nom);
  e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.invuln = true; e.forceFr = null; e.plancher = 0;
  nettoyer(); figer(lu); barreBoss(null); M.boss = null; M.inverseFin = 0;
  cine(true);
  cadrePerso(e, 1.7, .8);
  await $(parler(lignes));
  M.flash = .7; M.flashCouleur = '#8a3ad0'; son('sixpaths');
  onde(e.x, e.y, '#8a3ad0', 160, .5); eclat(e.x, e.y - 50, '#b07aff', 24, 320);
  finir(e);
  await $(parler([N(fuite)]));
  cadre(null); cine(false);
  lacher(lu);
}
async function sortieSalle($, texte) {
  ouvrirSortie();
  objectif(texte);
  await $(sortir());
  await $(fondu(true));
}
// la barre du boss, avec sa phase
const barre = (e, nom, ph) => barreBoss(nom + (ph ? ' · ' + ph : ''), Math.max(0, e.vie / e.vieMax));

// ---- L'OUVERTURE : le point violet sur la carte -------------------------------------------------
async function ouverture($) {
  prechargerHD(ORDRE);
  const j = entrerSalle(SALLES.vaisseau_cine9);
  cine(true);
  ajouterPnj({ ...dessinCh('luminae'), x: j.x - 150, y: j.y, face: 1, nom: 'LUMINAE', couleurNom: '#f2d46a' });
  cadre(j.x, j.y - 20, 1.45, .6);
  await $(fondu(false));
  await $(parler([
    N('Le vaisseau file vers le point violet. Luminae pilote. Elle n\'a presque pas parlé depuis Forgotten World.'),
    D('luminae', 'La station de l\'Hydre. Huit membres. Huit fusions. (elle serre le manche) Des vraies méchantes, a dit Pac-Mickelix.'),
    L('heros', 'Tu veux qu\'on fasse demi-tour ?'),
    D('luminae', 'Non. Je veux arriver avant qu\'ils sachent qu\'on vient.'),
    N('Une secousse. Une deuxième. Une alarme rouge se met à tourner. Quelque chose vient de se coller à la coque. Quelque chose qui perce.'),
    D('luminae', '…Trop tard. Ils savent.', { fx: 'choc' }),
  ]));
  M.flash = .8; M.flashCouleur = '#8a3ad0'; son('sixpaths');
  await $(impact('À L\'ABORDAGE !', '#b07aff'));
  await $(fondu(true));
  cadre(null);
}
const dessinCh = ck => { try { if (hdPerso(ck)) return { ck, hd: null }; } catch (e) { } return { ck: null, hd: hdDe(SECOURS.naviraze) }; };

// ---- SALLE 1 : LE HANGAR — ils abordent notre vaisseau -------------------------------------------
async function hangar($) {
  const S = SALLES.hangar;
  ETAT(DHA).alarme = true;
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(760, 330, 1.35, .7);
  await $(parler([
    N('Le hangar. Le sas de droite est défoncé : un tube violet y est planté, comme une sangsue. Au bout du tube, des pas. Beaucoup de pas.'),
    D('matelot', '(il sort du tube : un bras de brute, une tête de vieux marin, des coutures violettes partout) Ordre du capitaine ! On prend le vaisseau ! On prend la pilote !'),
    D('luminae', 'La pilote vous dit bonsoir.'),
  ]));
  cadre(null); cine(false);
  lacher(lu);
  objectif('Repousse l\'abordage !');
  await $(groupe($, { s: 4, c: 2 }, cote('d')));
  await $(quand(() => debout() <= 2));
  toast('Un costaud sort du tube : deux bras différents, aucune patience.', '#8a3ad0');
  await $(groupe($, { k: 1, s: 3, c: 2 }, cote('d')));
  await $(tousVaincus());
  ETAT(DHA).alarme = false;
  figer(lu);
  await $(parler([
    D('luminae', 'Leur tube est encore accroché. Il mène tout droit à la station.'),
    L('heros', 'Alors on le prend dans l\'autre sens.'),
  ]));
  lacher(lu);
  await $(sortieSalle($, 'Remonte le tube jusqu\'à la station ►'));
}

// ---- SALLE 2 : LE QUAI ----------------------------------------------------------------------------
async function quai($) {
  const S = SALLES.quai;
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(560, 200, 1.2, .5);
  await $(parler([
    N('Le tube débouche sur un quai suspendu dans le vide. Au fond, la station : une coque noire, immense, hérissée de canons. Sous la coque, une tête d\'hydre sculptée. Huit bouches.'),
    D('luminae', 'Huit bouches. Une par membre. (elle plisse les yeux) Le neuvième morceau, au sommet, c\'est le pont. Le capitaine.'),
  ]));
  cadre(null); cine(false);
  lacher(lu);
  logoUmbra(480, 90, .4, .3);
  objectif('Le quai grouille de matelots !');
  await $(groupe($, { s: 4, c: 3 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { k: 2, c: 2, s: 2 }, bords));
  await $(tousVaincus());
  await $(sortieSalle($, 'Entre dans la station ►'));
}

// ---- SALLE 3 : LE BAR DES PIRATES — la bagarre, puis les rumeurs ---------------------------------
async function bar_hydre($) {
  const S = SALLES.bar_hydre;
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j);
  const barman = ajouterPnj({ ...dessin('barman'), x: 470, y: Y(320), face: 1, nom: 'LE BARMAN', couleurNom: '#c09070' });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(480, 320, 1.3, .7);
  await $(parler([
    N('Un bar. Du vrai bois, de la vraie fumée, un juke-box qui hoquette. Au mur, huit affiches « WANTED »… à l\'envers : ce sont eux qui recherchent. Ta tête est sur la neuvième.'),
    D('barman', '(il essuie un verre, sans lever les yeux) On ne se bat pas dans mon bar.'),
    D('matelot', '(il casse une chaise sur une table) MAIS SI.'),
  ]));
  cadre(null); cine(false);
  lacher(lu);
  barman.invuln = true;
  objectif('BAGARRE GÉNÉRALE !');
  toast('Les ombres au sol : une chaise va voler. Écarte-toi !', '#c09070');
  let chaises = true;
  const lancerChaises = async () => {
    while (chaises) {
      await $(attendre(1600));
      if (!chaises || !M.controle) continue;
      const q = auHasard(); if (!q) continue;
      danger($, q.x + (Math.random() - .5) * 60, pied(q) + (Math.random() - .5) * 30, 46, 1.1, 8, '#c09070', 'CHAISE !');
    }
  };
  lancerChaises().catch(() => { });
  await $(groupe($, { s: 5, c: 2 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { k: 1, s: 3, c: 2 }, bords));
  await $(tousVaincus());
  chaises = false;
  figer(lu);
  await $(parler([
    D('barman', '(il pose le verre) Bon. Maintenant que c\'est calme. Vous buvez quelque chose ? Les rumeurs, c\'est gratuit avec la boisson.'),
  ]));
  lacher(lu);
  // LES RUMEURS : chacun raconte un membre de l'équipage
  const RUMEURS = [
    ['LA NAVIGATRICE', 'Quand elle dit « recalcul de l\'itinéraire », tu ne sais plus où est ta gauche. Ne cours pas. Réfléchis.'],
    ['LE CUISTOT', 'Remingo ? Il grossit quand on le frappe. Plus tu tapes, plus il gonfle. Personne n\'a jamais tapé assez fort pour voir la fin.'],
    ['LE DOC', 'Le doc vole dans sa capsule. Quand il opère, il faut des mains sûres : si tu trembles, ça BUZZE. Et ça fait mal.'],
    ['LE CHARPENTIER', 'Le petit charpentier répare ses tourelles plus vite qu\'on les casse. Casse le marteau d\'abord. Enfin… casse les tourelles d\'abord.'],
    ['LE CANONNIER', 'Le canonnier explose. Puis il revient. Il ment sur tout, sauf sur ça.'],
    ['LE DRESSEUR', 'Kaibagrid a cinq cages. La dernière, personne ne l\'a jamais vue s\'ouvrir. Il dit qu\'elle contient un dieu.'],
    ['LE SECOND', 'Rylo, trois sabres. Un dans la bouche. Quand il lève les mains au ciel, tu sors de la ligne. Tout de suite.'],
    ['LE CAPITAINE', 'Le capitaine ? (il baisse la voix) Il sert le patron depuis le début. Et il rêve de sa place. Tout le monde le sait. Personne ne le dit.'],
  ];
  const assommes = RUMEURS.slice(0, 4).map((r, i) => {
    const p = ajouterPnj({ ...dessin(['matelot_sabre', 'matelot_canon', 'matelot_costaud', 'matelot_sabre'][i]), x: 200 + i * 170, y: Y(470 + (i & 1) * 50), face: i & 1 ? -1 : 1, nom: 'MATELOT SONNÉ', couleurNom: '#b07aff' });
    p.invite = 'ÉCOUTER'; p.dejaDit = false;
    p.parler = async () => { await $(parler([D('matelot', '(il se frotte la tête) ' + r[1]), D('matelot', RUMEURS[i + 4][1])])); p.dejaDit = true; };
    return p;
  });
  barman.invite = 'COMMANDER';
  barman.parler = async () => { await $(parler([D('barman', 'Un lait-fraise pour la pilote, un jus de fricadelle pour toi. Et un conseil : l\'Hydre ne meurt pas. On coupe une tête, elle file se recoudre.')])); };
  objectif('Écoute les rumeurs (facultatif) · puis la salle des cartes ►');
  ouvrirSortie();
  await $(sortir());
  void assommes;
  await $(fondu(true));
}

// ---- SALLE 5 : LA CUISINE — MAJIN REMINGO ---------------------------------------------------------
async function cuisine($) {
  const S = SALLES.cuisine;
  const { lu, e } = await arriver($, S, 'majin_remingo', 'MAJIN REMINGO', 1000, [
    N('Une cuisine énorme, des marmites qui fument toutes seules. Au milieu, une boule rose en tablier à carreaux, un gilet violet par-dessus. Sous sa toque, un rat tire sur une antenne.'),
    D('remingo', '(il mâche) Mmh. Mmmh. Des invités ! (il mâche encore) Vous restez dîner ? Vous ÊTES le dîner.'),
    D('luminae', 'Il… il parle la bouche pleine.'),
    D('remingo', 'Toujours ! (il avale une louche entière) Le patron dit que je suis la meilleure fusion de la cuisine. Je mange tout ce qu\'on me donne. Même les coups. SURTOUT les coups.'),
  ], { taille: 1, rayon: 46 });
  objectif('Frappe Majin Remingo : il grossit à chaque coup… jusqu\'à éclater !');
  let vieAvant = e.vie;
  e.cd = 1.5; e.aspT = 0;
  e.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    // il grossit avec les coups reçus : la taille suit la vie perdue
    const k = 1 - e.vie / e.vieMax;
    e.taille = 1 + k * .6; e.rayon = 46 + k * 30;
    if (e.vie < vieAvant - e.vieMax * .04) { vieAvant = e.vie; texteFlottant(e.x, e.y - 100 * e.taille, ['BLOUP !', 'GLOUP !', 'IL GONFLE !', 'MIAM ?'][Math.random() * 4 | 0], '#f0a0c0', 16); }
    const lent = 1 - k * .55;
    if (e.aspT > 0) {
      // l'aspiration (Kirby) : il ouvre grand, tout glisse vers lui
      e.aspT -= dt; e.dep = { x: 0, y: 0 }; e.forceFr = 'charge';
      attirer(e.x, e.y, 150 + k * 60, dt);
      for (const q of vivants()) if (Math.hypot(q.x - e.x, q.y - e.y) < e.rayon + 20 && (q.aspCd || 0) < M.temps) { q.aspCd = M.temps + .8; blesserJoueur(12, e, q); texteFlottant(q.x, q.y - 80, 'AVALÉ… RECRACHÉ !', '#f0a0c0', 16); }
      if (e.aspT <= 0) e.forceFr = null;
      return;
    }
    errer(e, 90 * lent, [200, 280, 760, 480]);
    e.cd -= dt;
    if (e.cd > 0) return;
    const r = Math.random();
    if (r < .3) {
      // les plats lancés
      e.cd = 1.6; eventail(e, 5 + Math.round(k * 4), .22, 280, { degats: 9, r: 11, forme: 'plat', couleur: ['#e05a2a', '#58c838', '#f0d020'][Math.random() * 3 | 0] });
    } else if (r < .6) {
      // le rayon bonbon : une bande qui transforme en gâteau (étourdi)
      e.cd = 2.2; const q = cibleProche(e); if (!q) return;
      texteFlottant(e.x, e.y - 110 * e.taille, 'RAYON BONBON !', '#ff7fd0', 18);
      const y = pied(q);
      bande($, Math.min(e.x, q.x) - 60, y - 22, Math.max(e.x, q.x) + 60, y + 22, 1.1, 8, '#ff7fd0', 'EN GÂTEAU !');
      $(attendre(1100)).then(() => { for (const p of vivants()) if (Math.abs(pied(p) - y) < 30) p.stun = Math.max(p.stun, 1.2); }).catch(() => { });
    } else {
      // l'aspiration
      e.cd = 3; e.aspT = 2.2 + k; texteFlottant(e.x, e.y - 110 * e.taille, 'ASPIRATIOOON !', '#f0a0c0', 20); son('sixpaths');
      onde(e.x, e.y, '#f0a0c0', 220, .8);
    }
  };
  e.plancher = e.vieMax * .04;
  await $(quand(() => { barre(e, 'MAJIN REMINGO', e.vie < e.vieMax * .5 ? 'IL GONFLE' : ''); return e.vie <= e.vieMax * .04; }));
  // IL ÉCLATE… en bonbons
  e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.taille = 1.75;
  ralenti(.25, 1200); M.flash = 1; M.flashCouleur = '#ff7fd0'; M.secousse = 20; son('special');
  for (const c of ['#ff7fd0', '#f0d020', '#58c838', '#5ac8f0', '#f4f4f4']) eclat(e.x, e.y - 60, c, 30, 460);
  onde(e.x, e.y, '#ff7fd0', 260, .7);
  texteFlottant(e.x, e.y - 160, 'POP !!!', '#ff7fd0', 40, { pop: 2.4, vie: 1.6 });
  e.taille = .8;
  await $(attendre(700));
  await $(battu($, e, lu, 'MAJIN REMINGO', [
    N('Une pluie de bonbons retombe sur la cuisine. Au milieu, Remingo, tout petit, tout dégonflé. Le rat sur sa toque applaudit, puis se reprend.'),
    D('remingo', '(il mâche un dernier bonbon) …C\'était bon, quand même. Vous reviendrez ? Pour le dessert ?'),
    D('luminae', 'On repassera.'),
  ], 'Remingo roule jusqu\'au vide-ordures et s\'y laisse tomber. « BON APPÉTIIIT ! »'));
  await $(sortieSalle($, 'L\'infirmerie ►'));
}

// ---- DR MARIEGGBOULER, LE ROBOT-RENNE : ses attaques, en pixel art -----------------------------------
// (propDessine : les invités de la coop les redessinent chez eux)
// une gélule deux tons, tournée ; r : son rayon, l : sa demi-longueur
const PILULES = [['#e0303a', '#8a141e', '#ff9a8c'], ['#f4c02c', '#9a5c0c', '#fff0a0'], ['#3a8ae0', '#164078', '#a8e0ff']];
function gelule(g, x, y, r, l, a, c) {
  const [m, o, h] = PILULES[c % 3], q = Math.max(2, Math.round(r / 7)); g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a);
  for (let v = -r - q; v < r + q; v += q) {
    const w = l - r + Math.sqrt(Math.max(0, (r + q) * (r + q) - v * v)); Pk(g, -w, v, w * 2, q + 1, '#14101c'); if (Math.abs(v) >= r) continue;
    const n = l - r + Math.sqrt(Math.max(0, r * r - v * v)), k = v / r; Pk(g, -n, v, n, q + 1, k > .45 ? o : k < -.35 && k > -.7 ? h : m); Pk(g, 0, v, n, q + 1, k > .45 ? '#8c96b4' : k < -.35 && k > -.7 ? '#ffffff' : '#dce2ee');
  }
  Pk(g, -q / 2, -r, q, r * 2, '#14101c'); g.restore();
}
// les organes de l'OPÉRATION : [x, y, avancement, fait]
DESSINS_PROPS.organes = (g, p, t, L_) => {
  L_.forEach(([x, y, v, fait], i) => {
    if (fait) return;
    g.save(); g.globalAlpha = .55 + Math.sin(t * 6) * .15; g.strokeStyle = '#e04040'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + 48, 46, 20, 0, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = .92; for (let k = -12; k < 12; k += 3) { const w = 34 * Math.sqrt(1 - k * k / 150); Pk(g, x - w, y + 48 + k, w * 2, 3, k < -6 ? '#3a0a10' : '#7a1420'); }
    const h = y + 42 - v * 26 + Math.sin(t * 4 + i) * 2;
    if (i === 0) { for (const [a, b, w, c] of [[-12, -10, 10, '#ff5a5a'], [2, -10, 10, '#ff5a5a'], [-15, -6, 30, '#e0303a'], [-12, 0, 24, '#e0303a'], [-7, 6, 14, '#a01824'], [-3, 11, 6, '#a01824'], [-9, -7, 5, '#ffd0c0']]) Pk(g, x + a, h + b, w, 6, c); }
    else if (i === 1) { Pk(g, x - 14, h - 3, 28, 6, '#f6eed8'); for (const [a, b] of [[-19, -8], [-19, 0], [11, -8], [11, 0]]) Pk(g, x + a, h + b, 9, 8, '#fffaf0'); Pk(g, x - 14, h + 3, 28, 2, '#b8a888'); }
    else { for (const [a, b, w, c] of [[-13, -10, 26, '#ffb0cc'], [-17, -5, 34, '#f48ab4'], [-17, 1, 34, '#f48ab4'], [-12, 7, 22, '#c05a88']]) Pk(g, x + a, h + b, w, 6, c); for (const [a, b] of [[-1, -10], [-10, -4], [6, -3], [-6, 2], [10, 3]]) Pk(g, x + a, h + b, 2, 7, '#a04070'); }
    if (v > 0) { Pk(g, x - 25, y - 2, 50, 9, '#14101c'); Pk(g, x - 23, y, 46 * v, 5, '#5aff9a'); }
    g.restore();
  });
};
// LE CANON : le couloir qui prévient, puis la gélule géante qui le remonte en tournant
DESSINS_PROPS.piluleSol = (g, p, t, x, y, dir, t0, delai, c) => {
  const u = t - t0; if (u < 0 || u > delai) return;
  const v = u / delai, L_ = dir > 0 ? 960 - x : x, X = (d, w) => dir > 0 ? x + d : x - d - w, cl = v > .6 && Math.sin(t * 34) > 0, [m, o, h] = PILULES[c];
  g.save(); g.globalAlpha = .18 + .2 * v; Pk(g, X(0, L_), y - 46, L_, 92, cl ? '#ffffff' : m); g.globalAlpha = .3; Pk(g, X(0, L_ * v), y - 46, L_ * v, 92, h);
  g.globalAlpha = .95; for (const yy of [y - 48, y + 43]) { Pk(g, X(0, L_), yy, L_, 5, o); Pk(g, X(0, L_), yy + 1, L_, 2, h); }
  for (let d = (t * 200) % 90; d < L_ - 40; d += 90) gelule(g, X(d + 20, 0), y, 8, 17, 0, c);
  g.restore();
};
DESSINS_PROPS.piluleGeante = (g, p, t, x, y, dir, t0, c) => {
  const u = t - t0, L_ = (dir > 0 ? 930 - x : x - 30), d = u * 1050; if (u < 0) return;
  const xx = x + dir * Math.min(d, L_), yy = y - 44;
  if (d < L_) {
    g.save(); g.globalAlpha = .35; Pk(g, xx - 56, y - 8, 112, 18, '#0c0814'); g.globalAlpha = 1;
    for (let i = 0; i < 14; i++) { const q = i * 22 + (t * 400) % 22; if (q < d) Pk(g, xx - dir * (60 + q), yy + Math.sin(i * 2.3 + t * 9) * (34 - i * 1.6), 14 - i * .7, 6, PILULES[c][i % 3]); }
    g.restore(); gelule(g, xx, yy, 42, 72, dir * u * 9, c);
  } else {
    const v = u - L_ / 1050; if (v > .5) return; g.save(); g.globalAlpha = 1 - v / .5;
    for (let i = 0; i < 34; i++) { const a = i * 2.4, q = (40 + (i * 37) % 130) * Math.sqrt(v / .5), s = 12 - v * 14; Pk(g, xx + Math.cos(a) * q, yy + Math.sin(a) * q * .8, s, s, i % 3 ? '#f4f6ff' : PILULES[c][0]); } g.restore();
  }
};
// DOCTEUR MABOUL : tout le sol est le patient ; on se met dans un trou, ou BZZZT
DESSINS_PROPS.maboul = (g, p, t, t0, delai, trous) => {
  const u = t - t0, v = u - delai; if (u < 0 || v > .55) return;
  const k = Math.min(1, u / .25), f = Math.floor(t * 20), cl = v < 0 && u / delai > .65 && Math.sin(t * 36) > 0; g.save();
  g.globalAlpha = (v < 0 ? .3 + .2 * u / delai : .7 * (1 - v / .55)) * k; Pk(g, 0, 290, 960, 310, v < 0 ? (cl ? '#ff6a6a' : '#f0b428') : (f % 2 ? '#ffffff' : '#ffe24a'));
  g.globalAlpha = .28 * k; for (let x = 0; x < 960; x += 48) for (let y = 290; y < 600; y += 48) if ((x + y - 290) / 48 % 2 < 1) Pk(g, x, y, 48, 48, '#a05a08');
  if (v >= 0) { g.globalAlpha = 1 - v / .55; for (let i = 0; i < 9; i++) { let y = 310 + i * 32; for (let x = 0; x < 960; x += 14) { const n = ((x / 14 | 0) * 13 + f * 7 + i * 5) % 9 - 4, y2 = y + n * 4; Pk(g, x, Math.min(y, y2), 5, Math.abs(y2 - y) + 4, i % 2 ? '#ffffff' : '#7ad8ff'); Pk(g, x, y2, 14, 4, i % 2 ? '#ffffff' : '#7ad8ff'); y = 310 + i * 32 + n * 2; } } }
  g.restore(); g.save(); g.globalAlpha = k * (v < 0 ? 1 : 1 - v / .55);
  trous.forEach(([x, y, r], i) => {
    const h = r * .45; for (let q = -h; q < h; q += 3) { const w = r * Math.sqrt(1 - q * q / (h * h)); Pk(g, x - w, y + q, w * 2, 3, q < -h * .5 ? '#2a060c' : q < h * .1 ? '#5a101a' : '#84202c'); }
    for (let a = 0; a < 40; a++) { const b = a / 40 * Math.PI * 2; Pk(g, x + Math.cos(b) * r - 4, y + Math.sin(b) * h - 2, 8, 5, a % 2 ? '#dce2ee' : '#8c96b4'); }
    const b = y - 74 - Math.abs(Math.sin(t * 5 + i)) * 12; for (let q = 0; q < 5; q++) Pk(g, x - 15 + q * 3, b + q * 4, 30 - q * 6, 4, '#5aff9a');
  });
  g.restore();
};
// LES SCIES : une roue dentée part dans un couloir, touche le mur, et revient
const posScie = (u, delai, aller) => { const v = u - delai; return v < 0 ? 0 : v < aller ? v / aller : Math.max(0, 1 - (v - aller) / aller); };
DESSINS_PROPS.scieRoule = (g, p, t, x, y, dir, t0, delai, aller) => {
  const u = t - t0, fin = delai + aller * 2; if (u < 0 || u > fin) return;
  const L_ = (dir > 0 ? 920 - x : x - 40), xx = x + dir * L_ * posScie(u, delai, aller), x0 = Math.min(x, x + dir * L_), f = Math.floor(t * 24); g.save();
  g.globalAlpha = u < delai ? .2 + .2 * u / delai : .16; Pk(g, x0, y - 26, L_, 52, Math.sin(t * 30) > 0 && u < delai ? '#ffffff' : '#c03040');
  g.globalAlpha = .9; for (let d = 0; d < L_; d += 28) { Pk(g, x0 + d, y - 28, 16, 3, '#ffe0e0'); Pk(g, x0 + d, y + 25, 16, 3, '#ffe0e0'); }
  if (u >= delai) {
    g.globalAlpha = .4; Pk(g, xx - 34, y - 4, 68, 10, '#0c0814'); g.globalAlpha = 1; g.translate(Math.round(xx), Math.round(y - 32)); g.rotate(t * 16);
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); Pk(g, -7, -44, 14, 14, '#14101c'); Pk(g, -4, -41, 9, 12, '#dce6f4'); g.restore(); }
    for (const [r, c] of [[36, '#14101c'], [33, '#c4d0e2'], [26, '#8c9ab2'], [22, '#e4ecf8'], [13, '#14101c'], [10, '#e0303a'], [4, '#ffb0a0']]) for (let q = -r; q < r; q += 3) { const w = Math.sqrt(r * r - q * q); Pk(g, -w, q, w * 2, 3, c); }
    g.rotate(-t * 16);
    for (let i = 0; i < 8; i++) Pk(g, -dir * ((i * 13 + f * 9) % 60), 24 - ((i * 7 + f * 5) % 26), 6, 4, i % 2 ? '#ffd04c' : '#fffff2');
  }
  g.restore();
};
// L'ORDONNANCE : les bois tirent en l'air, les gélules retombent
DESSINS_PROPS.piluleChute = (g, p, t, x, y, t0, delai, c) => {
  const u = t - t0, v = u - delai; if (u < 0 || v > .35) return;
  if (v < 0) { const k = Math.max(0, (u - delai * .35) / (delai * .65)); if (k > 0) gelule(g, x + (1 - k) * 30, y - 22 - (1 - k * k) * 560, 19, 34, .5 + u * 5, c); return; }
  g.save(); g.globalAlpha = 1 - v / .35; for (let i = 0; i < 16; i++) { const a = i * 2.4, q = (14 + (i * 23) % 50) * Math.sqrt(v / .35); Pk(g, x + Math.cos(a) * q, y - 14 + Math.sin(a) * q * .6, 8, 8, i % 2 ? '#ffffff' : PILULES[c][0]); } g.restore();
};
// LA PIQÛRE : le couloir où il va passer, avec la seringue dessinée au sol
DESSINS_PROPS.piqureDoc = (g, p, t, x0, y0, x1, y1, t0, delai, dir) => {
  const u = t - t0; if (u < 0 || u > delai + .45) return;
  const v = u / delai, w = x1 - x0, h = y1 - y0, m = (y0 + y1) / 2; g.save(); g.globalAlpha = v < 1 ? .22 + .2 * v : Math.max(0, .5 - (u - delai)); Pk(g, x0, y0, w, h, Math.sin(t * 30) > 0 && v > .55 ? '#ffffff' : '#f070b0');
  g.globalAlpha = Math.min(1, u * 6, (delai + .45 - u) * 4); for (const yy of [y0, y1 - 4]) { Pk(g, x0, yy, w, 4, '#4a1034'); Pk(g, x0, yy + 1, w, 2, '#ffb8d8'); }
  if (v < 1) { const L_ = w * .7 * v, a = dir > 0 ? x0 + 10 : x1 - 10, R = (d, l, yy, hh, c) => Pk(g, dir > 0 ? a + d : a - d - l, m + yy, l, hh, c); R(0, L_, -11, 22, '#164078'); R(2, Math.max(0, L_ - 4), -8, 16, '#a8e0ff'); R(2, Math.max(0, L_ * .7), -5, 10, '#f070b0'); R(L_, 44, -2, 4, '#ffffff'); }
  else for (let i = 0; i < 9; i++) Pk(g, x0, y0 + 6 + i * (h - 12) / 9, w, i % 3 ? 2 : 4, i % 2 ? '#ff8cc0' : '#ffffff');
  g.restore();
};

// Après la 2e opération, vexé, il appelle son robot. Vrai combat, vie à lui. Battu, le robot
// explose, il se retrouve dans sa capsule et la suite (les bandages) ne change pas.
async function robotRenne($, e, lu) {
  const [XG, YH, XD, YB] = [210, 392, 750, 500], borne = (v, a, c) => Math.max(a, Math.min(c, v)), plein = [], avant = { taille: e.taille, rayon: e.rayon, haut: e.haut };
  const garder = p => { plein.push(p); return p; }, oter = p => { retirer(p); const i = plein.indexOf(p); if (i >= 0) plein.splice(i, 1); };
  e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.chargePoseT = 0; e.invuln = true; phaseBoss(e, 'CONTRE-VISITE !');
  nettoyer(); figer(lu); barreBoss(null); cine(true);
  marcher(lu, 150, 470, 320).then(() => { lu.face = 1; }); if (M.joueur && !M.joueur.mort) marcher(M.joueur, 235, 500, 340).then(() => { M.joueur.face = 1; });
  await $(marcher(e, 540, 410, 280)); e.face = -1; cadrePerso(e, 1.6, .7);
  await $(parler([
    N('Le petit renne se palpe. Il manque un os. Et un bout de cerveau. Son nez clignote, de plus en plus vite.'),
    D('doc', 'Vous m\'avez opéré DEUX FOIS. MOI. Sans anesthésie ! Sans DIPLÔME ! (il appuie sur un gros bouton rose)', { fx: 'choc' }),
    D('doc', 'INFIRMIÈRE ! …Ah oui. J\'ai pas d\'infirmière. J\'ai MIEUX.'),
    D('luminae', 'Le plafond ! RECULEZ !'),
  ]));
  for (let i = 0; i < 6; i++) {
    M.secousse = 6 + i * 3; onde(e.x, e.y + 30, i % 2 ? '#e04080' : '#f0d020', 60 + i * 34, .35); eclat(e.x, e.y - 60, ['#e0303a', '#f4c02c', '#3a8ae0'][i % 3], 8 + i * 3, 280);
    M.flash = .1 + i * .06; M.flashCouleur = i % 2 ? '#e04080' : '#ffffff'; son(i % 2 ? 'bigbounce' : 'charge'); await $(attendre(300));
  }
  for (let i = 0; i < 40 && !hdPerso('doc_ultime'); i++) await $(attendre(100));
  M.flash = 1; M.flashCouleur = '#ffffff'; M.secousse = 34; son('sixpaths'); eclat(e.x, e.y - 60, '#ff8cc0', 50, 520);
  if (hdPerso('doc_ultime')) { e.ck = 'doc_ultime'; e.hd = null; e.taille = .69; } else e.taille = 2.4;
  e.rayon = 66; e.haut = 170; e.nom = 'LE ROBOT-RENNE'; e.x = 540; e.face = -1;
  const nj = M.joueurs.length, mini = 14 + nj; let tc = 0;
  e.vie = e.vieMax = vieBoss(1500); e.plancher = e.vieMax;
  for (let i = 0; i < 3; i++) onde(e.x, e.y - 30, ['#e0303a', '#f4c02c', '#3a8ae0'][i], 200 + i * 90, .6 + i * .15);
  cadre(480, 300, 1, 6); e.charging = true; e.charge = 1; await $(attendre(850)); e.charging = false; e.throwPoseT = .3; son('roar'); M.secousse = 24;
  await $(impact('LE ROBOT-RENNE', '#ff8cc0'));
  await $(parler([D('doc', '(la voix sort de la moustache) DITES « AAAH » !')]));
  cadre(null); cine(false); lacher(lu); M.boss = e; e.invuln = false; e.phase = 1; e.cd = 1; e.der = '';
  objectif('Démonte le robot-renne !'); toast('« DOCTEUR MABOUL » : cours dans un TROU ! Après son GROS CANON, il recharge : frappe !', '#ff8cc0');
  let act = null, dur = false, nC = 0, nM = 1;
  const poses = () => { e.charging = false; e.forceFr = null; }, vise = i => { const v = vivants(); return v.length ? v[i % v.length] : null; }, T = () => +M.temps.toFixed(2);
  const ordonnance = n => {
    for (let i = 0; i < n; i++) $(attendre(i * 110)).then(() => {
      if (e.phase !== 1) return;
      const q = i % 2 ? null : vise(i / 2), x = Math.round(q ? borne(q.x, 70, 890) : 90 + Math.random() * 780), y = Math.round(q ? pied(q) : 330 + Math.random() * 250), c = i % 3;
      danger($, x, y, 50, 1.05, 12, PILULES[c][0], '', 'gelule'); const p = garder(propDessine('piluleChute', [x, y, T(), 1.05, c], { x, y: y - 40, brut: true })); setTimeout(() => oter(p), 1600);
    }).catch(() => { });
  };
  const scie = (y, dir) => {
    const x = Math.round(e.x + dir * 70), y0 = Math.round(borne(y, 325, 580)), t0 = T(), de = .85, al = dur ? .62 : .75, L_ = dir > 0 ? 920 - x : x - 40, vus = new Map(); if (L_ < 60) return;
    const p = garder(propDessine('scieRoule', [x, y0, dir, t0, de, al], { x: 480, y: y0 - 40, brut: true, zone: [Math.min(x, x + dir * L_), y0 - 26, Math.max(x, x + dir * L_), y0 + 26] })); sonAttaque('lame', 0);
    act.scies.push({ p, x, y: y0, dir, t0, de, al, L_, vus });
  };
  const tirer = () => {
    act.x = Math.round(e.x + act.sens * 40); act.y = Math.round(pied(e)); act.c = act.n % 3; act.vus = new Set(); e.face = act.sens;
    const p = garder(propDessine('piluleSol', [act.x, act.y, act.sens, T(), act.d, act.c], { x: 480, y: 0, brut: true, sol: true, zone: act.sens > 0 ? [act.x - 20, act.y - 48, 960, act.y + 48] : [0, act.y - 48, act.x + 20, act.y + 48] })); setTimeout(() => oter(p), (act.d + .7) * 1000);
    sonAttaque('flash', 0); texteFlottant(e.x, e.y - 230, act.n ? 'ET ENCORE UNE !' : 'AVALEZ ÇA !', '#ff8cc0', 24, { pop: 1.6 });
  };
  e.ia = (e, dt) => {
    if (e.mort) return;
    e.dep = { x: 0, y: 0 }; e.x = borne(e.x, XG, XD); e.y = borne(e.y, YH, YB); e.z = 0;
    if (!M.controle) return;
    tc += dt; e.plancher = e.vieMax * Math.max(dur ? .03 : .45, 1 - tc / mini);
    if (!dur && !act && e.vie <= e.vieMax * .46) {
      dur = true; e.throwPoseT = .3; e.stun = 0; e.cd = 1.2; M.flash = .7; M.flashCouleur = '#ff8cc0'; M.secousse = 20; son('roar'); onde(e.x, e.y - 20, '#ff8cc0', 300, .7);
      ordonnance(5 + nj); toast('DR MARIEGGBOULER : « DOUBLE DOSE ! »', '#ff8cc0');
    }
    if (act) {
      act.t += dt;
      if (act.k === 'canon') {
        if (!act.pose) { const v = Math.min(1, act.t / .6); e.x = act.x0 + (act.x1 - act.x0) * v; e.y = act.y0 + (act.y1 - act.y0) * v; e.dep = { x: Math.sign(act.x1 - act.x0) * .01, y: 0 }; if (v >= 1) { act.pose = 1; act.t = 0; tirer(); } return; }
        const u = act.t - act.d; e.charging = u < 0; e.charge = borne(act.t / act.d * 1.3, 0, 1); e.forceFr = 'throw';
        if (u >= 0 && !act.tir) {
          act.tir = 1; e.throwPoseT = .3; sonAttaque('flash', 1); son('superthrow'); M.secousse = 20; M.flash = .35; M.flashCouleur = '#ffffff';
          act.bx = Math.round(e.x + act.sens * 90); act.L = act.sens > 0 ? 930 - act.bx : act.bx - 30;
          const p = garder(propDessine('piluleGeante', [act.bx, act.y, act.sens, T(), act.c], { x: 480, y: act.y - 30, brut: true })); setTimeout(() => oter(p), 1700);
        }
        if (u >= 0) {
          const d = u * 1050, xx = act.bx + act.sens * Math.min(d, act.L);
          if (d < act.L) { for (const j of M.joueurs) if (!j.mort && !act.vus.has(j) && Math.abs(j.x - xx) < 74 && Math.abs(pied(j) - act.y) < 50) { act.vus.add(j); blesserJoueur(18, { x: j.x - act.sens * 30, y: j.y }, j); } }
          else if (!act.boum) {
            act.boum = 1; M.secousse = 18; son('bigbounce'); onde(xx, act.y - 40, PILULES[act.c][0], 130, .4);
            const m = dur ? 7 : 5; for (let i = 0; i < m; i++) { const a = (act.sens > 0 ? Math.PI : 0) + (i - (m - 1) / 2) * .36; tirEnnemi({ x: xx - act.sens * 24, y: borne(act.y - 60, 290, 540), vx: Math.cos(a) * 250, vy: Math.sin(a) * 250, degats: 9, r: 12, forme: 'pilule|#f4f4f4', couleur: PILULES[i % 3][0], couleur2: '#f4f4f4', vie: 4 }); }
          }
          if (act.boum && u > act.L / 1050 + .25) {
            poses(); if (dur && !act.n) { const q = vise(Math.floor(Math.random() * 9)); act = { k: 'canon', t: 0, n: 1, d: .9, sens: -act.sens, x0: e.x, x1: act.sens > 0 ? XD : XG, y0: e.y, y1: borne(q ? q.y : e.y, YH, YB) }; return; }
            act = null; e.stun = Math.max(e.stun || 0, dur ? 1.7 : 1.9); texteFlottant(e.x, e.y - 210, 'IL RECHARGE !', '#ffffff', 22); son('stun');
          }
        }
      } else if (act.k === 'maboul') {
        e.charging = act.t < act.d; e.charge = 1; e.forceFr = act.t < act.d ? 'throw' : null;
        if (act.t >= act.d && !act.fait) {
          act.fait = 1; e.throwPoseT = .3; M.secousse = 22; M.flash = .5; M.flashCouleur = '#ffe24a'; son('stun'); sonAttaque('flash', 1); let nb = 0;
          for (const j of M.joueurs) if (!j.mort && !act.trous.some(([x, y, r]) => Math.hypot(j.x - x, (pied(j) - y) / .45) < r + 12)) { nb++; blesserJoueur(15, { x: j.x, y: j.y - 10 }, j); texteFlottant(j.x, j.y - 80, 'BZZZT !', '#ffe24a', 20); }
          if (!nb) { e.stun = Math.max(e.stun || 0, 1.5); texteFlottant(e.x, e.y - 220, 'COURT-CIRCUIT !', '#7ad8ff', 24, { pop: 1.6 }); }
        }
        if (act.t >= act.d + .5) { poses(); act = null; }
      } else if (act.k === 'scies') {
        e.charging = act.t < .85; e.charge = borne(act.t / .7, 0, 1); e.forceFr = act.t < .85 ? 'throw' : null; if (act.t >= .85 && !act.lance) { act.lance = 1; e.throwPoseT = .3; sonAttaque('lame', 1); son('swish'); }
        let fini = true;
        for (const s of act.scies) {
          const u = M.temps - s.t0; if (u > s.de + s.al * 2) { oter(s.p); continue; } fini = false; if (u < s.de) continue;
          const xx = s.x + s.dir * s.L_ * posScie(u, s.de, s.al), r = u > s.de + s.al ? 1 : 0;
          for (const j of M.joueurs) if (!j.mort && s.vus.get(j) !== r && Math.abs(j.x - xx) < 44 && Math.abs(pied(j) - s.y) < 30) { s.vus.set(j, r); blesserJoueur(12, { x: j.x - s.dir * (r ? -20 : 20), y: j.y }, j); }
        }
        if (fini) { poses(); act = null; }
      } else if (act.k === 'pluie') {
        e.charging = act.t < .5; e.charge = 1; e.forceFr = act.t < .5 ? 'throw' : null;
        if (!act.tir && act.t >= .5) { act.tir = 1; e.throwPoseT = .3; son('superthrow'); M.secousse = 10; ordonnance(act.max); }
        if (act.t >= .8 + act.max * .11) { poses(); act = null; }
      } else {
        const v = borne((act.t - act.p) / (act.d - act.p), 0, 1);
        e.charging = act.t < act.p; e.charge = borne(act.t / act.p, 0, 1); e.forceFr = act.t < act.p ? 'throw' : 'dash';
        e.x = act.x0 + (act.x1 - act.x0) * v * v; e.y = act.y0 + (act.y1 - act.y0) * Math.min(1, act.t / act.p);
        if (act.t >= act.d) { poses(); act = null; M.secousse = 14; e.stun = Math.max(e.stun || 0, .5); }
      }
      return;
    }
    if (e.stun > 0) return;
    const q = cibleProche(e); if (!q) return;
    e.face = q.x >= e.x ? 1 : -1;
    const tx = borne(q.x - e.face * 210, XG, XD), ty = borne(q.y - 24, YH, YB), n = Math.hypot(tx - e.x, ty - e.y);
    if (n > 24) e.dep = { x: (tx - e.x) / n * 80, y: (ty - e.y) / n * 55 };
    e.cd -= dt * (1 + .07 * Math.max(0, M.joueurs.length - 1));
    if (e.cd > 0) return;
    // le canon et le DOCTEUR MABOUL sont ses signatures : ils viennent vite, puis au plus un coup sur trois
    const L_ = ['scies', 'pluie', 'piqure'].filter(x => x !== e.der), k = nC <= 0 ? 'canon' : nM <= 0 ? 'maboul' : L_[Math.floor(Math.random() * L_.length)];
    nC = k === 'canon' ? 3 : nC - 1; nM = k === 'maboul' ? 3 : nM - 1; e.der = k; e.cd = dur ? .7 : 1.1;
    if (k === 'canon') { const sens = q.x >= e.x ? 1 : -1; act = { k, t: 0, n: 0, d: dur ? 1.1 : 1.35, sens, x0: e.x, x1: sens > 0 ? XG : XD, y0: e.y, y1: borne(q.y, YH, YB) }; }
    else if (k === 'maboul') {
      // des trous bien répartis, assez près de chacun ; un de plus à partir de quatre joueurs
      const m = nj > 3 ? 4 : 3, d = dur ? 2 : 2.4, r = 74, g_ = [...Array(m)].map((_, i) => [Math.round(130 + 700 * (i + .5) / m + (Math.random() - .5) * 90), Math.round((i + (tc | 0)) % 2 ? 390 + Math.random() * 40 : 500 + Math.random() * 40), r]);
      act = { k, t: 0, d, trous: g_ }; const p = garder(propDessine('maboul', [T(), d, g_], { x: 480, y: 0, brut: true, sol: true })); setTimeout(() => oter(p), (d + .7) * 1000);
      son('charge'); sonAttaque('flash', 0); texteFlottant(e.x, e.y - 230, 'DOCTEUR MABOUL !', '#ffe24a', 26, { pop: 1.8 });
    }
    else if (k === 'scies') { act = { k, t: 0, scies: [] }; const m = (dur ? 3 : 2) + (nj > 4 ? 1 : 0), y = pied(q); for (let i = 0; i < m; i++) scie(m < 3 && i ? y + (y > 450 ? -95 : 95) : i ? 330 + ((y - 330 + i * 250 / m) % 250) : y, e.face * (i === 2 ? -1 : 1)); texteFlottant(e.x, e.y - 230, 'ON VA COUPER !', '#dce6f4', 20); if (!act.scies.length) act = null; }
    else if (k === 'pluie') { act = { k, t: 0, max: Math.min(13, 6 + nj) }; son('charge'); texteFlottant(e.x, e.y - 230, 'ORDONNANCE !', '#f4c02c', 22); }
    else {
      const dir = e.face, x1 = borne(q.x + dir * 200, XG, XD), y = pied(q), ya = y - 42, yb = y + 28, xa = Math.min(e.x, x1) - 70, xb = Math.max(e.x, x1) + 110;
      const p = garder(propDessine('piqureDoc', [Math.round(xa), Math.round(ya), Math.round(xb), Math.round(yb), T(), .85, dir], { x: (e.x + x1) / 2, y: yb - 48, brut: true, sol: true, zone: [xa, ya, xb, yb] }));
      act = { k, t: 0, d: 1.15, p: .75, x0: e.x, x1, y0: e.y, y1: borne(q.y, YH, YB) }; sonAttaque('charge', 0); texteFlottant(e.x, e.y - 230, 'ÇA VA PIQUER !', '#ff8cc0', 20);
      $(attendre(850)).then(() => {
        setTimeout(() => oter(p), 550); if (e.phase !== 1 || e.invuln) return;
        sonAttaque('charge', 1); son('swish');
        frapper(j => j.x > xa && j.x < xb && pied(j) > ya - 6 && pied(j) < yb + 6, 16, j => ({ x: j.x - dir * 20, y: j.y }));
      }).catch(() => { });
    }
  };
  await $(quand(() => { barreBoss('LE ROBOT-RENNE', Math.max(0, e.vie / e.vieMax)); return e.vie <= e.vieMax * .03; }));
  e.phase = 9; e.invuln = true; e.ia = () => { }; e.dep = { x: 0, y: 0 }; poses(); e.throwPoseT = 0; for (const p of [...plein]) oter(p);
  e.x = borne(e.x, XG, XD); calmer(); figer(lu); cine(true); barreBoss(null); cadre(480, 300, 1, 5); e.stun = 60; ralenti(.35, 900); M.secousse = 24; son('sixpaths'); eclat(e.x, e.y - 60, '#ff8cc0', 50, 460);
  await $(attendre(700));
  // le robot se démonte : boulons, gélules, fumée
  for (let i = 0; i < 6; i++) { M.secousse = 14; son('bigbounce'); onde(e.x + (i % 3 - 1) * 60, e.y - 40 - (i % 2) * 70, i % 2 ? '#ffb02a' : '#ffffff', 80, .3); eclat(e.x + (i % 3 - 1) * 60, e.y - 60 - (i % 2) * 70, ['#e0303a', '#f4c02c', '#3a8ae0'][i % 3], 16, 380); await $(attendre(150)); }
  M.flash = 1; M.flashCouleur = '#ffffff'; Object.assign(e, dessin('dr_marieggbouler')); e.hd = e.hd || null; e.taille = avant.taille; e.rayon = avant.rayon; e.haut = avant.haut; e.stun = 0; e.nom = 'DR MARIEGGBOULER';
}

// ---- SALLE 6 : L'INFIRMERIE — DR MARIEGGBOULER -----------------------------------------------------
async function infirmerie($) {
  prechargerPerso('doc_ultime');   // son robot, un gros dessin chargé à part
  const S = SALLES.infirmerie;
  const { lu, e } = await arriver($, S, 'dr_marieggbouler', 'DR MARIEGGBOULER', 1050, [
    N('Une infirmerie qui sent l\'éther et le plastique. Au mur, un patient géant en plateau de jeu, avec des trous à la place des organes. Une capsule volante descend du plafond. Dedans, un petit renne en blouse, un chapeau rose trop grand.'),
    D('doc', 'Bonjour bonjour ! Je suis le docteur ! Le docteur, le docteur, LE DOCTEUR ! (son nez s\'allume) Diagnostic : vous êtes en trop bonne santé. Je vais arranger ça.'),
    D('luminae', 'Il est… mignon ?'),
    D('doc', 'MIGNON ?! (la capsule sort deux bras-pinces) Je suis un génie ! Le patron m\'a donné quatre têtes de savants. Je les ai toutes recousues MOI-MÊME !'),
  ], { y: Y(330) });
  objectif('Frappe la capsule ! Pendant l\'OPÉRATION, tiens-toi immobile sur les organes.');
  e.cd = 1.4; let robots = 0;
  const pilules = () => {
    // trois colonnes de pilules qui tombent, en trois couleurs
    const b = M.salle.bornes;
    const xs = [0, 1, 2].map(() => b[0] + 80 + Math.random() * (b[2] - b[0] - 160));
    const C3 = ['#e04040', '#f0d020', '#3a8ad0'];
    xs.forEach((x, i) => bande($, x - 34, b[1] + 48, x + 34, b[3] + 48, 1.2, 9, C3[i], 'PILULE !'));
  };
  e.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    errer(e, 120, [180, 230, 780, 420]);
    e.cd -= dt;
    if (e.cd > 0) return;
    const r = Math.random();
    if (r < .4) { e.cd = 1.8; pilules(); e.throwPoseT = .3; texteFlottant(e.x, e.y - 110, 'TRAITEMENT !', '#f0d020', 16); }
    else if (r < .7 && robots < 3 && debout() < 4) {
      e.cd = 2.2; robots++;
      const rb = ajouterEnnemi({ type: 'robot', ...dessin('matelot_canon'), x: e.x, y: e.y + 40, couleur: '#d8263a', vie: 40, entree: true, projForme: 'energie', projCouleur: '#d8263a', nom: 'ROBOT' });
      void rb; texteFlottant(e.x, e.y - 110, 'MES ROBOTS !', '#d8263a', 16);
    } else { e.cd = 1.3; eventail(e, 3, .25, 320, { degats: 8, r: 9, forme: 'pilule|#f4f4f4', couleur: '#e04040', couleur2: '#f4f4f4'}); }
  };
  // L'OPÉRATION : deux fois dans le combat (à 70 % et à 40 %)
  const operation = async () => {
    e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.invuln = true; calmer();
    toast('OPÉRATION ! Reste IMMOBILE sur un organe pour l\'extraire. Si tu bouges dessus : BZZZT !', '#e04080');
    texteFlottant(e.x, e.y - 120, 'OPÉRATIIION !', '#e04080', 24, { pop: 1.8 });
    const b = M.salle.bornes;
    const ORG = ['CŒUR', 'OS', 'CERVEAU'].map((nom, i) => ({ nom, x: b[0] + 140 + i * ((b[2] - b[0] - 280) / 2), y: b[1] + 120 + (i % 2) * 120, t: 0, fait: false }));
    const vus = ORG.map(o => [Math.round(o.x), Math.round(o.y), 0, 0]), prop = propDessine('organes', [vus], { x: 480, y: 0, brut: true, sol: true });   // (les invités suivent l'avancement)
    const fini = await $(new Promise(res => {
      const deb = M.temps;
      const t = setInterval(() => {
        for (const o of ORG) {
          if (o.fait) continue;
          for (const q of vivants()) {
            const d = Math.hypot(q.x - o.x, q.y - o.y);
            if (d < 46) {
              if (q.moving || q.dashT > 0) {
                if ((q.buzzCd || 0) < M.temps) { q.buzzCd = M.temps + .7; blesserJoueur(6, { x: o.x, y: o.y }, q); texteFlottant(q.x, q.y - 80, 'BZZZT !', '#e04040', 20); M.flash = .25; M.flashCouleur = '#e04040'; o.t = Math.max(0, o.t - .3); }
              } else { o.t += .05 / 1.4; if (o.t >= 1) { o.fait = true; e.vie -= e.vieMax * .1; e.touchT = .3; son('coGain'); eclat(o.x, o.y - 20, '#e04080', 14, 260); texteFlottant(o.x, o.y - 70, o.nom + ' EXTRAIT !', '#f0e8d0', 18); texteFlottant(e.x, e.y - 120, 'AÏE AÏE AÏE !', '#e04080', 18); } }
            }
          }
        }
        ORG.forEach((o, i) => { vus[i][2] = Math.round(o.t * 8) / 8; vus[i][3] = o.fait ? 1 : 0; });
        if (ORG.every(o => o.fait) || M.temps - deb > 16) { clearInterval(t); res(ORG.filter(o => o.fait).length); }
      }, 50);
    }));
    retirer(prop);
    if (fini < 3) texteFlottant(e.x, e.y - 120, 'TEMPS ÉCOULÉ ! RECOUSU !', '#e04080', 18);
    e.invuln = false;
  };
  const combat = e.ia;
  e.plancher = e.vieMax * .68;   // il ne peut pas mourir avant sa transformation
  await $(quand(() => { barre(e, 'DR MARIEGGBOULER'); return e.vie <= e.vieMax * .7; }));
  phaseBoss(e, 'OPÉRATION !');
  await operation(); e.ia = combat;
  e.plancher = e.vieMax * .38;   // il ne peut pas mourir avant sa transformation
  await $(quand(() => { barre(e, 'DR MARIEGGBOULER'); return e.vie <= e.vieMax * .4; }));
  phaseBoss(e, 'DEUXIÈME OPÉRATION !');
  await operation();
  await robotRenne($, e, lu);
  await $(battu($, e, lu, 'DR MARIEGGBOULER', [
    N('La capsule fume, se pose de travers. Le petit renne en sort, le chapeau sur les yeux, et se met à se bander lui-même avec beaucoup trop de bandages.'),
    D('doc', 'Je… je vais très bien ! Diagnostic : défaite temporaire ! (il renifle) Le patron va me recoudre. Il recoud toujours.'),
    D('luminae', '(doucement) Et si tu ne voulais pas être recousu ?'),
    D('doc', '…Ce n\'est pas au patient de choisir. C\'est ce qu\'on m\'a appris. (il remonte dans sa capsule)'),
  ], 'La capsule s\'envole par une trappe du plafond, en zigzag, toutes sirènes hurlantes.'));
  await $(sortieSalle($, 'L\'atelier ►'));
}

// ---- LE CHEF-D'ŒUVRE (Torbjario, forme ultime) : ses blocs et ses dessins au sol --------------------
// un cube à gros pixels, posé par son pied (x, y) : devant, dessus, côté
const TONS_CUBE = { diam: ['#2eb4ae', '#188486', '#5adcd0', '#a2f6ea', '#0e545e'], pierre: ['#7a7c80', '#5c5e66', '#9a9c9a', '#bcbeb8', '#40424c'], terre: ['#94603a', '#74462a', '#b27e50', '#72c040', '#54301c'], lave: ['#f46a14', '#262e40', '#ffc63e', '#ffea82', '#8c1c08'], quest: ['#e6a820', '#c07e12', '#fac83a', '#ffe47c', '#90520a'], mort: ['#94603a', '#74462a', '#94603a', '#b27e50', '#54301c'] };
const POINT_Q = ['.###.', '#..##', '...##', '..##.', '..#..', '.....', '..#..'];
const cubeMc = (g, x, y, s, sorte, gr = 1) => {
  const [a, b, c, h, d] = TONS_CUBE[sorte], n = 6, q = s / n, e = s * .3; x = Math.round(x - s / 2); y = Math.round(y - s);
  Pk(g, x - 2, y - e * .6 - 2, s + e + 4, s + e * .6 + 4, '#0c0814');
  for (let i = 0; i < n; i++) { const k = i / n; Pk(g, x + e * (1 - k), y - e * .6 * (1 - k), s, e * .6 / n + 1, h); Pk(g, x + s + e * k, y - e * .6 * k, e / n + 1, s, d); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const r = Math.abs(Math.sin(i * 12.9 + j * 78.2 + gr * 3.7) * 43758.5) % 1; Pk(g, x + i * q, y + j * q, q + .5, q + .5, sorte === 'terre' && (!j || (j === 1 && r > .5)) ? h : i === n - 1 || j === n - 1 ? b : r < .24 ? b : r > .8 ? c : a); }
  if (sorte === 'quest') { const u = s / 11; POINT_Q.forEach((l, j) => [...l].forEach((v, i) => { if (v === '#') { Pk(g, x + (3.6 + i) * u, y + (2.6 + j) * u, u + .5, u + .5, '#54301c'); Pk(g, x + (3 + i) * u, y + (2 + j) * u, u + .5, u + .5, '#ffffff'); } })); }
};
DESSINS_PROPS.murBlocs = (g, p, t, x0, x1, y, t0) => { const u = t - t0, mont = Math.max(0, 1 - u / .25) * 50; if (u > 4.6 && Math.sin(t * 30) > 0) return; for (let x = x0 + 20; x < x1; x += 40) cubeMc(g, x, y + 40 + mont * .3 - mont, 40, (Math.round(x / 40) % 3) ? 'terre' : 'pierre', Math.round(x)); };
// L'ASSEMBLAGE : tout l'atelier vole vers lui et tourne, de plus en plus serré
DESSINS_PROPS.assemblage = (g, p, t, x, y, t0, dur) => {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const S = ['terre', 'pierre', 'diam', 'lave', 'quest'], L_ = [];
  for (let i = 0; i < 26; i++) { const dep = (i % 13) * .045, k = Math.max(0, Math.min(1, (u - dep) / .42)); if (k <= 0) continue; const a = i * 2.4 + t * (2 + 3 * k), d = (1 - k * k) * 620 + 60 + 26 * Math.sin(i * 1.7); L_.push([x + Math.cos(a) * d, y + 20 - k * (i % 7) * 24 + Math.sin(a) * d * .34, 26 + (i % 4) * 7, S[i % 5], i, Math.sin(a)]); }
  L_.sort((a, b) => a[5] - b[5]); for (const c of L_) cubeMc(g, c[0], c[1], c[2], c[3], c[4]);
};
// LE GRAND COUP DE MARTEAU : la ligne s'ouvre, puis les cubes jaillissent l'un après l'autre
const PAS_CUBE = 46, VIT_CUBE = .055;
DESSINS_PROPS.fissure = (g, p, t, x0, y0, ux, uy, n, t0, delai, sorte) => {
  const u = t - t0; if (u < 0) return; const v = Math.min(1, u / delai), cl = u < delai && v > .6 && Math.sin(t * 34) > 0;
  g.save();
  for (let i = 0; i < n; i++) {
    const x = x0 + ux * i * PAS_CUBE, y = y0 + uy * i * PAS_CUBE, w = u - delai - i * VIT_CUBE; if (w > .75) continue;
    if (w < 0) { g.globalAlpha = .3 + .3 * v; Pk(g, x - 27, y - 16, 54, 32, cl ? '#ffffff' : i / n < v ? '#ff9a24' : '#d03e0c'); g.globalAlpha = .9; Pk(g, x - 27, y - 17, 54, 3, '#3a1408'); Pk(g, x - 27, y + 14, 54, 3, '#3a1408'); Pk(g, x - 8, y - 6, 9, 4, '#140a08'); Pk(g, x, y - 2, 10, 4, '#140a08'); Pk(g, x - 12, y + 3, 12, 4, '#140a08'); }
    else { const h = w < .1 ? w / .1 : w > .5 ? Math.max(0, 1 - (w - .5) / .25) : 1; g.globalAlpha = 1; g.save(); g.beginPath(); g.rect(x - 60, y - 140, 130, 156); g.clip(); cubeMc(g, x, y + 14 + (1 - h) * 74, 52, sorte, i); g.restore(); }
  }
  g.restore();
};
// LA TOURELLE NIVEAU 3 : le viseur rouge, puis la rafale (dir : le sens du tir)
DESSINS_PROPS.tourelle3 = (g, p, t, x, y, dir, t0, delai, dur) => {
  const u = t - t0, fin = delai + dur; if (u < 0 || u > fin) return; const v = Math.min(1, u / delai), L_ = dir > 0 ? 960 - x : x, X = (d, w) => dir > 0 ? x + d : x - d - w, cl = v < 1 && v > .6 && Math.sin(t * 34) > 0;
  g.save();
  if (v < 1) { g.globalAlpha = .18 + .16 * v; Pk(g, X(0, L_), y - 30, L_, 60, cl ? '#ffffff' : '#dc3c34'); g.globalAlpha = .85; Pk(g, X(0, L_), y - 32, L_, 3, '#4a0a16'); Pk(g, X(0, L_), y + 29, L_, 3, '#4a0a16'); g.globalAlpha = .9; Pk(g, X(0, L_), y - 1, L_, 3, '#ff5a46');
    for (let d = 60; d < L_; d += 150) { const q = 20 - 8 * v; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { Pk(g, X(d, 0) + a * q - 5, y + b * q * .8 - 2, 10, 4, '#ffd83a'); Pk(g, X(d, 0) + a * (q + 3) - 2, y + b * q * .8 - 5, 4, 10, '#ffd83a'); } } }
  else { const w = u - delai; g.globalAlpha = .3; Pk(g, X(0, L_), y - 30, L_, 60, '#ff9a24'); g.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const d = ((w * 1900 + i * 131) % (L_ + 60)); Pk(g, X(d - 46, 60), y - 62 + (i % 3) * 9, 60, 9, '#d03e0c'); Pk(g, X(d - 26, 40), y - 60 + (i % 3) * 9, 40, 5, '#ffea82'); Pk(g, X(d + 8, 16), y - 62 + (i % 3) * 9, 16, 9, '#262e40'); Pk(g, X((i * 173 + Math.floor(t * 20) * 57) % L_, 10), y + 6 + (i % 4) * 5, 10, 8, i % 2 ? '#ffc63e' : '#5c5e66'); } }
  g.restore();
};
// LES ROQUETTES : elles retombent du plafond, la pointe en bas
DESSINS_PROPS.roquetteSol = (g, p, t, x, y, t0, delai) => {
  const u = t - t0, v = u / delai; if (u < 0 || v > 1) return; const h = Math.pow(1 - v, 1.4) * 620, yy = y - h; if (v < .25) return;
  Pk(g, x - 9, yy - 58, 18, 40, '#0c0814'); Pk(g, x - 7, yy - 56, 14, 36, '#dc3c34'); Pk(g, x - 7, yy - 56, 5, 36, '#ffa088'); Pk(g, x - 7, yy - 40, 14, 7, '#fac83a'); Pk(g, x - 6, yy - 20, 12, 8, '#b4bece'); Pk(g, x - 3, yy - 12, 6, 7, '#f0f6fe');
  for (const k of [-1, 1]) Pk(g, x + k * 11 - 4, yy - 60, 8, 14, '#3e485e'); const f = Math.floor(t * 20) % 3; Pk(g, x - 6, yy - 74 - f * 5, 12, 18 + f * 5, '#f46a14'); Pk(g, x - 3, yy - 68 - f * 3, 6, 12 + f * 3, '#ffea82');
};
// LES BLOCS « ? » : on passe dessous, on tape. etat 0 fermé, 1 ouvert, 2 il tombe (marteau) ; quoi 0 étoile, 1 champignon, 2 piège
DESSINS_PROPS.blocQuest = (g, p, t, x, y, t0, dur, etat, quoi, t1) => {
  const u = t - t0; if (u < 0) return; const w = t - t1, reste = 1 - u / dur, arr = Math.max(0, 1 - u / .4); g.save();
  if (!etat) { const k = .5 + .5 * Math.sin(t * 8), urg = reste < .35 && Math.sin(t * 30) > 0; g.globalAlpha = .28 + .16 * k; ovaleP(g, x, y, 46, 21, urg ? '#ff5a3a' : '#ffd83a'); g.globalAlpha = .9; for (let i = 0; i < 4; i++) { const h = (t * 60 + i * 14) % 56; Pk(g, x - 9 + (i % 2) * 14, y - 12 - h, 5, 9, '#ffe47c'); } }
  if (etat < 2 || w < .28) { const saut = etat === 1 ? Math.sin(Math.min(1, w / .2) * Math.PI) * 26 : 0, ch = etat === 2 ? Math.min(1, w / .28) : 0, base = y - 128 - arr * arr * 340 + Math.sin(t * 3 + x) * 4 - saut; g.globalAlpha = etat === 1 && w > 1 ? Math.max(0, 1 - (w - 1) / .4) : 1; cubeMc(g, x + (etat || reste > .3 ? 0 : Math.sin(t * 60) * 3), base + (y - base) * ch * ch, 54, etat === 1 ? 'mort' : 'quest', 2); }
  if (etat === 1 && w < 1.3) { const h = Math.min(1, w / .3) * 64, yy = y - 192 - h; g.globalAlpha = w > 1 ? Math.max(0, 1 - (w - 1) / .3) : 1;
    if (quoi === 0) { const L_ = ['....##....', '....##....', '...####...', '##########', '.########.', '..######..', '..######..', '.###..###.', '.##....##.']; for (const [o, c] of [[2, '#54301c'], [0, Math.floor(t * 14) % 2 ? '#ffe47c' : '#fac83a']]) L_.forEach((l, j) => [...l].forEach((v, i) => { if (v === '#') Pk(g, x - 25 + i * 5 - o, yy + j * 5 - o, 5 + o * 2, 5 + o * 2, c); })); Pk(g, x - 6, yy + 19, 3, 9, '#0c0814'); Pk(g, x + 3, yy + 19, 3, 9, '#0c0814'); }
    else if (quoi === 1) { Pk(g, x - 23, yy + 4, 46, 26, '#0c0814'); Pk(g, x - 21, yy + 8, 42, 20, '#dc3c34'); Pk(g, x - 14, yy + 2, 28, 8, '#dc3c34'); Pk(g, x - 8, yy + 8, 16, 14, '#ffffff'); Pk(g, x - 21, yy + 14, 7, 10, '#ffffff'); Pk(g, x + 14, yy + 14, 7, 10, '#ffffff'); Pk(g, x - 13, yy + 26, 26, 18, '#0c0814'); Pk(g, x - 11, yy + 26, 22, 16, '#fff0cc'); Pk(g, x - 6, yy + 30, 3, 7, '#0c0814'); Pk(g, x + 3, yy + 30, 3, 7, '#0c0814'); }
    else { Pk(g, x - 20, yy, 40, 34, '#0c0814'); Pk(g, x - 17, yy + 3, 34, 28, '#f46a14'); Pk(g, x - 10, yy + 8, 20, 16, '#ffea82'); Pk(g, x - 12, yy + 12, 7, 7, '#0c0814'); Pk(g, x + 5, yy + 12, 7, 7, '#0c0814'); }
  }
  g.restore();
};
// LE CŒUR EN FUSION : une flaque de lave, annoncée, puis brûlante
DESSINS_PROPS.laveSol = (g, p, t, x, y, r, t0, delai, dur) => {
  const u = t - t0, w = u - delai; if (u < 0 || w > dur) return; g.save();
  if (w < 0) { const v = u / delai; g.globalAlpha = .22 + .2 * v; ovaleP(g, x, y, r, r * .45, v > .6 && Math.sin(t * 34) > 0 ? '#ffffff' : '#d03e0c'); g.globalAlpha = 1; const h = Math.pow(1 - v, 1.2) * 420; Pk(g, x - 11, y - h - 24, 22, 22, '#8c1c08'); Pk(g, x - 8, y - h - 21, 16, 16, '#ff9a24'); Pk(g, x - 4, y - h - 18, 8, 8, '#ffea82'); Pk(g, x - 5, y - h - 44, 10, 18, '#f46a14'); }
  else { const k = Math.min(1, w / .15, (dur - w) / .4); for (const [q, c] of [[1, '#4a0a06'], [.93, '#d03e0c'], [.78, '#f46a14'], [.55, '#ff9a24'], [.3, '#ffc63e']]) ovaleP(g, x + (1 - q) * Math.sin(t * 2 + x) * 14, y, r * q * k, r * .45 * q * k, c);
    for (let i = 0; i < 6; i++) { const a = i * 1.9 + x, d = r * .7 * k * ((i * .37) % 1), b = (t * 1.3 + i * .31) % 1; Pk(g, x + Math.cos(a) * d - 4, y + Math.sin(a) * d * .45 - 3 - b * 16, 8 - b * 5, 8 - b * 5, b > .5 ? '#ffc63e' : '#ffea82'); if (i < 3) Pk(g, x + Math.cos(a + 2) * r * .6 * k - 8, y + Math.sin(a + 2) * r * .25 * k - 3, 16, 7, '#262e40'); } }
  g.restore();
};

// À mi-vie : trois coups de marteau, et l'atelier s'assemble autour de lui, niveau par niveau. Vrai
// combat, vie à lui. Battu, les blocs tombent, il redevient lui-même et la suite (la trappe) ne change pas.
async function chefOeuvre($, e, lu) {
  const [XG, YH, XD, YB] = [190, 392, 770, 500], borne = (v, a, c) => Math.max(a, Math.min(c, v)), plein = [], avant = { taille: e.taille, rayon: e.rayon, haut: e.haut }, T = () => +M.temps.toFixed(2);
  const garder = p => { plein.push(p); return p; }, oter = p => { retirer(p); const i = plein.indexOf(p); if (i >= 0) plein.splice(i, 1); };
  e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.invuln = true; e.invisible = false; e.stun = 0; M.salle.murs = [];
  for (const o of [...M.props]) if (o.net && o.net[0] === 'murBlocs') retirer(o);
  const tour = M.ennemis.filter(t => !t.mort && !t.boss).map(t => [t.x, t.y]);
  nettoyer(); figer(lu); barreBoss(null); cine(true); e.x = 520; e.y = 440; e.face = -1;
  for (const [x, y] of tour) { eclat(x, y - 30, '#d8263a', 12, 260); onde(x, y, '#d8263a', 60, .3); }
  marcher(lu, 150, 470, 320).then(() => { lu.face = 1; }); if (M.joueur && !M.joueur.mort) marcher(M.joueur, 235, 500, 340).then(() => { M.joueur.face = 1; });
  for (let i = 0; i < 40 && !hdPerso('torb_ultime'); i++) await $(attendre(100));
  cadrePerso(e, 1.4, .8);
  await $(parler([
    D('torb', 'Vous cassez. Je répare. Vous cassez. Je répare. (il regarde son atelier, puis son marteau) …Et si je construisais UN SEUL truc ? Un gros.', { fx: 'choc' }),
    D('luminae', 'Il compte ses blocs… Pourquoi il compte ses blocs ?'),
  ]));
  cadre(480, 300, 1, 5); const as = garder(propDessine('assemblage', [e.x, e.y + 48, T(), 2.55], { x: e.x, y: e.y + 60, brut: true }));
  // trois coups de marteau : la tourelle monte d'un niveau à chaque fois
  for (let i = 0; i < 3; i++) {
    e.throwPoseT = .3; M.secousse = 10 + i * 6; son('bell'); son('bigbounce'); onde(e.x, e.y + 20, ['#7a7c80', '#5adcd0', '#ffc63e'][i], 120 + i * 60, .4); eclat(e.x - 40, e.y + 20, '#ffd83a', 14, 300);
    texteFlottant(e.x, e.y - 130 - i * 8, ['NIVEAU 1', 'NIVEAU 2', 'NIVEAU MAX !'][i], ['#e4e6dc', '#5adcd0', '#ffc63e'][i], 24 + i * 6, { pop: 1.7 }); await $(attendre(820));
  }
  if (hdPerso('torb_ultime')) { e.ck = 'torb_ultime'; e.hd = null; e.taille = .53; } else e.taille = 2.4;
  e.rayon = 53; e.haut = 131; e.nom = 'LE CHEF-D\'ŒUVRE'; e.x = 600; e.y = 440; oter(as); M.flash = 1; M.flashCouleur = '#ffc63e'; M.secousse = 26; son('sixpaths');
  const nj = M.joueurs.length, mini = 14 + nj; let tc = 0;
  e.vie = e.vieMax = vieBoss(1500); e.plancher = e.vieMax;
  for (let i = 0; i < 3; i++) onde(e.x, e.y - 30, ['#5adcd0', '#ffc63e', '#d8263a'][i], 200 + i * 90, .6 + i * .15);
  e.charging = true; e.charge = 1; await $(attendre(750)); e.charging = false; e.throwPoseT = .28; son('roar'); await $(attendre(110)); M.secousse = 24; eclat(e.x - 120, e.y + 40, '#ffd83a', 26, 380);
  await $(impact('LE CHEF-D\'ŒUVRE', '#ffc63e'));
  await $(parler([D('torb', 'Tourelle niveau trois. Armure en diamant. Marteau en or massif. (il tape sur son ventre, l\'étoile sonne) Ça, c\'est du BOULOT.')]));
  cadre(null); cine(false); lacher(lu); M.boss = e; e.invuln = false; e.phase = 1; e.cd = 1; e.der = '';
  objectif('Démolis le Chef-d\'œuvre !'); toast('Ses blocs « ? » : passe DESSOUS avant qu\'il les écrase ! Après son GRAND COUP, le marteau est coincé : frappe !', '#ffc63e');
  let act = null, dur = false, nM = 0, nB = 1; const sac = [], flaques = [], fentes = [], blocs = [];
  const poses = () => { e.charging = false; e.forceFr = null; }, vise = i => { const v = vivants(); return v.length ? v[i % v.length] : null; };
  const flaque = (x, y, r, d, dt_) => { x = Math.round(borne(x, 80, 880)); y = Math.round(borne(y, 335, 578)); const p = garder(propDessine('laveSol', [x, y, r, T(), d, dt_], { x: 480, y: 0, brut: true, sol: true })); flaques.push({ p, x, y, r, a: M.temps + d, b: M.temps + d + dt_ - .25, boum: 0 }); };
  const fente = (x0, y0, tx, ty, d, sorte) => {
    const n0 = Math.hypot(tx - x0, ty - y0) || 1, ux = (tx - x0) / n0, uy = (ty - y0) / n0 * .8, n = 15; let k = 0;
    while (k < n) { const x = x0 + ux * k * PAS_CUBE, y = y0 + uy * k * PAS_CUBE; if (x < 10 || x > 950 || y < 316 || y > 600) break; k++; } if (!k) return;
    const x1 = x0 + ux * k * PAS_CUBE, y1 = y0 + uy * k * PAS_CUBE;
    const p = garder(propDessine('fissure', [Math.round(x0), Math.round(y0), +ux.toFixed(3), +uy.toFixed(3), k, T(), d, sorte], { x: (x0 + x1) / 2, y: Math.max(y0, y1) - 48, brut: true, sol: true }));
    fentes.push({ p, x0, y0, ux, uy, n: k, t: M.temps + d, i: 0, vus: new Set() });
  };
  const sol = () => {   // ce qui vit par terre : la lave, les cubes qui jaillissent, les blocs « ? »
    const m = M.temps;
    for (const f of [...flaques]) {
      if (m > f.b + .3) { oter(f.p); flaques.splice(flaques.indexOf(f), 1); continue; }
      if (m < f.a || m > f.b) continue; if (!f.boum) { f.boum = 1; sonAttaque('acide', 1); eclat(f.x, f.y - 20, '#ff9a24', 6, 180); }
      for (const j of M.joueurs) if (!j.mort && Math.hypot(j.x - f.x, (pied(j) - f.y) / .45) < f.r - 4 && (j.laveT || 0) < m) { j.laveT = m + .7; blesserJoueur(7, { x: f.x, y: f.y - 48 }, j); }
    }
    for (const f of [...fentes]) {
      while (f.i < f.n && m >= f.t + f.i * VIT_CUBE) { const x = f.x0 + f.ux * f.i * PAS_CUBE, y = f.y0 + f.uy * f.i * PAS_CUBE; if (f.i % 3 === 0) { eclat(x, y - 20, '#9a9c9a', 5, 220); sonAttaque('piston', 1); } for (const j of M.joueurs) if (!j.mort && !f.vus.has(j) && Math.abs(j.x - x) < 36 && Math.abs(pied(j) - y) < 27) { f.vus.add(j); blesserJoueur(15, { x: x, y: y - 48 }, j); } f.i++; }
      if (m > f.t + f.n * VIT_CUBE + .8) { oter(f.p); fentes.splice(fentes.indexOf(f), 1); }
    }
    for (const b of [...blocs]) {
      if (b.etat) { if (m > b.t1 + 1.5) { oter(b.p); blocs.splice(blocs.indexOf(b), 1); } continue; }
      const ouvrir = s => { b.etat = s; b.t1 = T(); b.p.net[5] = s; b.p.net[7] = b.t1; };
      const q = m > b.t0 + .5 && vivants().find(j => Math.hypot(j.x - b.x, (pied(j) - b.y) / .45) < 44);
      if (q) {
        ouvrir(1); son('bigbounce'); eclat(b.x, b.y - 150, '#ffd83a', 12, 260);
        if (b.quoi === 0) { e.stun = Math.max(e.stun || 0, 1.7); act = null; poses(); M.secousse = 14; son('coGain'); texteFlottant(b.x, b.y - 292, 'ÉTOILE ! IL EST SONNÉ !', '#ffe47c', 22, { pop: 1.6 }); onde(e.x, e.y - 40, '#ffe47c', 180, .4); }
        else if (b.quoi === 1) { for (const j of vivants()) j.vie = Math.min(j.vieMax, j.vie + j.vieMax * (j === q ? .25 : .1)); son('coGain'); texteFlottant(b.x, b.y - 292, 'CHAMPIGNON ! + VIE', '#5df08a', 20, { pop: 1.6 }); }
        else { son('stun'); texteFlottant(b.x, b.y - 292, 'PIÈGE ! COURS !', '#ff6a3a', 22, { pop: 1.6 }); danger($, b.x, b.y, 78, 1, 13, '#ff6a1a', 'BOUM !'); }
      } else if (m > b.t0 + b.dur) { ouvrir(2); setTimeout(() => { if (e.phase === 9) return; for (const j of M.joueurs) if (!j.mort && Math.hypot(j.x - b.x, (pied(j) - b.y) / .45) < 70) blesserJoueur(12, { x: b.x, y: b.y - 48 }, j); M.secousse = 10; son('bigbounce'); eclat(b.x, b.y - 20, '#e6a820', 16, 320); onde(b.x, b.y - 48, '#ffd83a', 80, .3); }, 280); }
    }
  };
  e.ia = (e, dt) => {
    if (e.mort) return;
    e.dep = { x: 0, y: 0 }; e.x = borne(e.x, XG, XD); e.y = borne(e.y, YH, YB); e.z = 0; e.dashT = Math.max(0, (e.dashT || 0) - dt * .55);
    if (!M.controle) return;
    tc += dt; e.plancher = e.vieMax * Math.max(dur ? .03 : .45, 1 - tc / mini); sol();
    if (!dur && !act && !(e.stun > 0) && e.vie <= e.vieMax * .46) {
      dur = true; e.throwPoseT = .28; e.cd = 1.4; M.flash = .7; M.flashCouleur = '#ff6a1a'; M.secousse = 20; son('roar'); onde(e.x, e.y - 20, '#ff9a24', 300, .7);
      for (let i = 0; i < 3 + Math.min(3, nj >> 1); i++) { const a = i * 2.1; flaque(e.x + Math.cos(a) * 230, 460 + Math.sin(a) * 90, 56, 1.3, 3); } toast('TORBJARIO : « CŒUR EN FUSION ! ÇA CHAUFFE ! »', '#ff9a24');
    }
    if (act) {
      act.t += dt;
      if (act.k === 'marteau') {
        if (act.t < act.d) { e.charging = true; e.charge = borne(act.t / (act.d * .6), 0, 1); e.forceFr = 'throw'; return; }
        if (!act.fait) { act.fait = 1; e.charging = false; e.throwPoseT = .28; M.secousse = 26; son('sixpaths'); son('bigbounce'); onde(act.x, act.y - 48, '#ffd83a', 150, .35); eclat(act.x, act.y - 30, '#ffd83a', 24, 380); }
        // le marteau reste planté : c'est le moment de frapper
        e.forceFr = 'throw'; e.throwPoseT = Math.max(e.throwPoseT || 0, .19);
        if (act.t >= act.d + .3 && !act.coince) { act.coince = 1; texteFlottant(e.x, e.y - 190, 'COINCÉ !', '#ffffff', 22, { pop: 1.5 }); }
        if (act.t >= act.d + (dur ? 1.8 : 2)) { poses(); e.throwPoseT = 0; act = null; }
      } else if (act.k === 'blocs') {
        e.charging = act.t < .5; e.charge = borne(act.t / .4, 0, 1); e.forceFr = 'throw'; if (act.t >= .5 && !act.fait) { act.fait = 1; e.throwPoseT = .28; son('superthrow'); M.secousse = 12; }
        if (act.t >= 1) { poses(); act = null; }
      } else if (act.k === 'canons') {
        if (act.t < act.d) { e.charging = false; e.forceFr = null; return; }
        if (!act.fait) { act.fait = 1; act.vus = new Set(); son('superthrow'); }
        act.r = (act.r || 0) - dt; if (act.r <= 0) { act.r = .16; e.dashT = .17; e.dashDir = { x: e.face, y: 0 }; M.secousse = Math.max(M.secousse, 7); son('bigbounce'); for (const y of [-92, -22]) eclat(e.x + e.face * 115, e.y + y * .7, '#ffc63e', 4, 240); }
        e.forceFr = 'dash';
        for (const j of M.joueurs) if (!j.mort && !act.vus.has(j) && (j.x - act.x) * act.dir > 0 && act.y.some(y => Math.abs(pied(j) - y) < 34)) { act.vus.add(j); blesserJoueur(15, { x: j.x - act.dir * 30, y: j.y }, j); }
        if (act.t >= act.d + act.du) { poses(); act = null; }
      } else {   // roquettes, lave : il se cabre, puis tout part
        e.charging = act.t < .5; e.charge = borne(act.t / .45, 0, 1); e.forceFr = act.t < .5 ? 'throw' : null;
        if (act.t >= .5 && act.n < act.max && act.t >= .5 + act.n * act.pas) {
          if (!act.n) { e.throwPoseT = .28; son('superthrow'); M.secousse = 10; } const q = vise(act.n), i = act.n++; if (!q) return;
          const x = i % 3 === 2 ? 100 + Math.random() * 760 : q.x + (i % 3) * 60 * (Math.random() - .5), y = i % 3 === 2 ? 345 + Math.random() * 220 : pied(q);
          if (act.k === 'lave') flaque(x, y, dur ? 66 : 58, 1.1, dur ? 4 : 3.2);
          else { const X = Math.round(borne(x, 70, 890)), Y_ = Math.round(borne(y, 330, 582)), d = dur ? 1.15 : 1.35; eclat(e.x + e.face * 54, e.y - 119, '#ffc63e', 5, 220); danger($, X, Y_, 60, d, 12, '#ff6a1a', 'BOUM !'); const p = garder(propDessine('roquetteSol', [X, Y_, T(), d], { x: X, y: Y_ - 47, brut: true })); setTimeout(() => oter(p), d * 1000 + 60); }
        }
        if (act.n >= act.max && act.t >= act.fin) { poses(); act = null; }
      }
      return;
    }
    if (e.stun > 0) return;
    const q = cibleProche(e); if (!q) return;
    e.face = q.x >= e.x ? 1 : -1;
    const tx = borne(q.x - e.face * 250, XG, XD), ty = borne(q.y - 24, YH, YB), n = Math.hypot(tx - e.x, ty - e.y);
    if (n > 24) e.dep = { x: (tx - e.x) / n * 85, y: (ty - e.y) / n * 55 };
    e.cd -= dt * (1 + .07 * Math.max(0, nj - 1));
    if (e.cd > 0) return;
    if (!sac.length) sac.push(...['canons', 'roquettes', 'lave'].sort(() => Math.random() - .5));   // chacun son tour : on voit tout
    const k = nM <= 0 ? 'marteau' : nB <= 0 && !blocs.length ? 'blocs' : sac.pop();
    nM = k === 'marteau' ? 4 : nM - 1; nB = k === 'blocs' ? 4 : nB - 1; e.der = k; e.cd = dur ? .7 : 1.1;
    if (k === 'marteau') {
      const d = dur ? 1.1 : 1.35, x = e.x + e.face * 93, y = pied(e) + 6, n_ = dur ? 3 : nj > 3 ? 2 : 1, a0 = Math.atan2(pied(q) - y, q.x - x); act = { k, t: 0, d, x, y };
      const a = Math.cos(a0) * e.face > .2 ? a0 : e.face > 0 ? 0 : Math.PI; for (let i = 0; i < n_; i++) { const b = a + (i - (n_ - 1) / 2) * .5; fente(x, y, x + Math.cos(b) * 400, y + Math.sin(b) * 400, d, ['pierre', 'diam', 'terre'][i]); }
      son('charge'); texteFlottant(e.x, e.y - 180, 'GRAND COUP !', '#ffd83a', 26, { pop: 1.8 });
    } else if (k === 'blocs') {
      act = { k, t: 0 }; const L_ = [0, 1, 2].sort(() => Math.random() - .5), nb = nj > 4 ? 4 : 3, larg = 760 / nb; if (nb === 4) L_.push(1);
      for (let i = 0; i < nb; i++) { const x = Math.round(100 + larg * (i + .5) + (Math.random() - .5) * larg * .4), y = Math.round(360 + Math.random() * 190), t0 = T(), du = dur ? 4.6 : 5.4; blocs.push({ x, y, t0, dur: du, quoi: L_[i], etat: 0, t1: 0, p: garder(propDessine('blocQuest', [x, y, t0, du, 0, L_[i], 0], { x, y: y - 46, brut: true })) }); }
      son('bell'); texteFlottant(e.x, e.y - 180, 'SURPRISE DU CHEF !', '#ffe47c', 24, { pop: 1.6 });
    } else if (k === 'canons') {
      const dir = e.face, d = dur ? 1 : 1.25, du = .8, ys = [Math.round(borne(pied(q), 340, 575))]; const v = vivants().filter(j => j !== q && Math.abs(pied(j) - ys[0]) > 70); if (dur || nj > 1) ys.push(Math.round(v.length ? borne(pied(v[0]), 340, 575) : ys[0] > 455 ? ys[0] - 90 : ys[0] + 90));
      const x = Math.round(e.x + dir * 69); act = { k, t: 0, d, du, dir, x, y: ys }; for (const y of ys) { const p = garder(propDessine('tourelle3', [x, y, dir, T(), d, du], { x: 480, y: 0, brut: true, sol: true, zone: dir > 0 ? [x, y - 32, 960, y + 32] : [0, y - 32, x, y + 32] })); setTimeout(() => oter(p), (d + du) * 1000 + 80); }
      sonAttaque('laser', 0); texteFlottant(e.x, e.y - 180, 'TOURELLE NIVEAU 3 !', '#ff7860', 22);
    }
    else if (k === 'roquettes') { act = { k, t: 0, n: 0, max: Math.min(11, (dur ? 6 : 4) + nj), pas: .15, fin: 1.7 }; son('charge'); texteFlottant(e.x, e.y - 180, 'ROQUETTES !', '#ffc63e', 22); }
    else { act = { k, t: 0, n: 0, max: Math.min(8, (dur ? 4 : 3) + (nj >> 1)), pas: .18, fin: 1.6 }; son('charge'); texteFlottant(e.x, e.y - 180, 'LAVE FRAÎCHE !', '#ff9a24', 22); }
  };
  await $(quand(() => { barreBoss('LE CHEF-D\'ŒUVRE', Math.max(0, e.vie / e.vieMax)); return e.vie <= e.vieMax * .03; }));
  e.phase = 9; e.invuln = true; e.ia = () => { }; e.dep = { x: 0, y: 0 }; poses(); e.throwPoseT = 0; e.dashT = 0; flaques.length = fentes.length = blocs.length = 0; for (const p of [...plein]) oter(p);
  e.x = borne(e.x, XG, XD); calmer(); figer(lu); cine(true); barreBoss(null); cadre(480, 300, 1, 5); e.stun = 60; ralenti(.35, 900); M.secousse = 24; son('sixpaths'); eclat(e.x, e.y - 60, '#ffd83a', 50, 460);
  await $(attendre(700));
  // bloc par bloc, tout se démonte
  for (let i = 0; i < 6; i++) { M.secousse = 8 + i * 2; son(i % 2 ? 'wall' : 'bigbounce'); onde(e.x + (i % 3 - 1) * 60, e.y - 40 - (i % 2) * 70, i % 2 ? '#5adcd0' : '#ffd83a', 80, .3); eclat(e.x + (i % 3 - 1) * 60, e.y - 60 - (i % 2) * 70, ['#5adcd0', '#e6a820', '#7a7c80'][i % 3], 18, 380); await $(attendre(150)); }
  M.flash = 1; M.flashCouleur = '#ffd83a'; Object.assign(e, dessin('torbjario_felisteve')); e.hd = e.hd || null; e.taille = avant.taille; e.rayon = avant.rayon; e.haut = avant.haut; e.stun = 0; e.nom = 'TORBJARIO FÉLISTEVE';
}

// ---- SALLE 7 : L'ATELIER — TORBJARIO FÉLISTEVE ------------------------------------------------------
async function atelier($) {
  prechargerPerso('torb_ultime');   // sa forme géante, un gros dessin chargé à part
  const S = SALLES.atelier;
  const { lu, e } = await arriver($, S, 'torbjario_felisteve', 'TORBJARIO FÉLISTEVE', 950, [
    N('Un atelier-forge. Des blocs cubiques empilés partout, des étincelles, une enclume qui chante. Derrière, un petit bonhomme trapu, une barbe rousse tressée jusqu\'aux genoux, une casquette rouge. Il martèle sans lever la tête.'),
    D('torb', 'J\'vous entends. J\'vous ai entendus depuis le quai. (CLANG) Vous cassez tout, partout. Moi, je répare. Tout. Partout.'),
    D('torb', '(il lève enfin les yeux, et un marteau doré) Mais vous, j\'vais pas vous réparer. J\'vais vous CONSTRUIRE une tombe. Belle. Solide. Carrée.'),
  ], { x: 700 });
  objectif('Casse ses tourelles, puis frappe Torbjario !');
  toast('Il RÉPARE ses tourelles au marteau doré : détruis-les vite !', '#d8263a');
  const tourelles = [];
  const poser = (x, y) => {
    const t = ajouterEnnemi({ type: 'robot', ...dessin('matelot_canon'), x, y, couleur: '#d8263a', vie: 60, entree: true, nom: 'TOURELLE', projForme: 'boulet', projCouleur: '#16141a', taille: .8 });
    t.ia = (t, dt) => { t.dep = { x: 0, y: 0 }; t.tirT = (t.tirT || 1.2) - dt; const q = cibleProche(t); if (!q) return; t.face = q.x >= t.x ? 1 : -1; if (t.tirT <= 0 && M.controle) { t.tirT = 1.4; eventail(t, 1, 0, 360, { degats: 7, r: 9, forme: 'boulet' }); } };
    tourelles.push(t); onde(x, y, '#d8263a', 60, .4); texteFlottant(x, y - 70, 'TOURELLE !', '#d8263a', 14);
    return t;
  };
  e.cd = 1.2; e.sautT = 0; let geant = false;
  e.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    if (e.sautT > 0) { e.sautT -= dt; e.dep = { x: 0, y: 0 }; return; }
    // il répare la tourelle la plus abîmée à portée
    const abimee = tourelles.filter(t => !t.mort && t.vie < t.vieMax).sort((a, b) => a.vie / a.vieMax - b.vie / b.vieMax)[0];
    if (abimee && Math.hypot(abimee.x - e.x, abimee.y - e.y) < 110 && (e.repT || 0) < M.temps) {
      e.repT = M.temps + 1; abimee.vie = Math.min(abimee.vieMax, abimee.vie + abimee.vieMax * .35); e.throwPoseT = .3;
      eclat(abimee.x, abimee.y - 30, '#ffd83a', 10, 200); texteFlottant(abimee.x, abimee.y - 70, 'RÉPARÉ !', '#ffd83a', 14); son('coGain');
    }
    if (abimee) { const dx = abimee.x - e.x, dy = abimee.y - e.y, n = Math.hypot(dx, dy) || 1; e.dep = n > 80 ? { x: dx / n * 150, y: dy / n * 150 } : { x: 0, y: 0 }; e.face = dx >= 0 ? 1 : -1; }
    else errer(e, 130, [200, 260, 780, 480]);
    e.cd -= dt;
    if (e.cd > 0) return;
    const r = Math.random(), vivantes = tourelles.filter(t => !t.mort).length;
    if (r < .3 && vivantes < 3) { e.cd = 2.6; poser(e.x + (Math.random() - .5) * 200, Math.max(M.salle.bornes[1] + 20, Math.min(M.salle.bornes[3] - 20, e.y + (Math.random() - .5) * 120))); e.throwPoseT = .3; }
    else if (r < .6) {
      // le mur de blocs : une rangée de cubes tombe et reste un moment
      e.cd = 2.4; const q = cibleProche(e); if (!q) return;
      texteFlottant(e.x, e.y - 90, 'MUR !', '#8a6a3a', 18);
      const y0 = pied(q) - 20, x0 = Math.max(M.salle.bornes[0], q.x - 120), x1 = Math.min(M.salle.bornes[2], q.x + 120);
      bande($, x0, y0, x1, y0 + 40, 1, 10, '#8a6a3a', 'BLOCS !');
      $(attendre(1000)).then(() => {
        if (geant) return;
        const mur = [x0, y0 - 48, x1, y0 - 8];
        M.salle.murs = [...(M.salle.murs || []), mur];
        const pr = propDessine('murBlocs', [Math.round(x0), Math.round(x1), Math.round(y0), +M.temps.toFixed(2)], { x: (x0 + x1) / 2, y: y0 - 8, brut: true });
        $(attendre(5000)).then(() => { retirer(pr); M.salle.murs = (M.salle.murs || []).filter(m => m !== mur); }).catch(() => { });
      }).catch(() => { });
    } else {
      // le saut-écrasement : il saute, l'ombre suit, il retombe
      e.cd = 2.2; const q = cibleProche(e); if (!q) return;
      e.sautT = 1.2; e.invisible = true; texteFlottant(e.x, e.y - 90, 'HOP !', '#d8263a', 20); son('dash');
      danger($, q.x, pied(q), 70, 1.1, 16, '#d8263a', 'BAM !');
      const cx = q.x, cy = q.y;
      $(attendre(1100)).then(() => { if (geant) return; e.x = cx; e.y = cy; e.invisible = false; M.secousse = 12; }).catch(() => { });
    }
  };
  poser(260, Y(330)); poser(260, Y(520));
  e.plancher = e.vieMax * .48;
  await $(quand(() => { barre(e, 'TORBJARIO FÉLISTEVE', tourelles.some(t => !t.mort) ? 'TOURELLES' : ''); return e.vie <= e.vieMax * .5; }));
  geant = true; e.invisible = false;
  await $(chefOeuvre($, e, lu));
  await $(battu($, e, lu, 'TORBJARIO FÉLISTEVE', [
    N('Le marteau doré roule par terre. Torbjario s\'assoit sur son enclume, la barbe en bataille.'),
    D('torb', 'Pfff. Bon boulot. Vraiment. (il ramasse un bloc cassé, le tourne) Tu sais ce que je construisais, avant ? Des maisons. Des petites. Carrées. Pour les gens.'),
    D('torb', 'Le patron m\'a dit : « Construis-moi des canons. » J\'ai construit des canons. (il hausse les épaules) Un ouvrier, ça construit ce qu\'on lui dit.'),
  ], 'Il tape trois fois sur le sol avec son marteau. Une trappe s\'ouvre. Il saute dedans, façon plombier.'));
  await $(sortieSalle($, 'L\'arsenal ►'));
}

// ---- SALLE 4 : LA SALLE DES CARTES — NAVIRAZE (premier boss) -------------------------------------------------------
// la fée : une lueur qui tourne autour du joueur (px, py) et lui brouille la vue
DESSINS_PROPS.feeListen = (g, p, t, px, py) => {
  const x = px + Math.cos(t * 5) * 22, y = py - 60 + Math.sin(t * 7) * 12, gr = g.createRadialGradient(x, y, 4, x, y, 170);
  gr.addColorStop(0, 'rgba(220,250,255,.95)'); gr.addColorStop(.35, 'rgba(160,230,255,.55)'); gr.addColorStop(1, 'rgba(160,230,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, 170, 0, Math.PI * 2); g.fill();
};
async function cartes($) {
  const S = SALLES.cartes;
  const { lu, e } = await arriver($, S, 'naviraze', 'NAVIRAZE', 1000, [
    N('Une salle de navigation. Au centre, une table-carte où flottent des mondes en hologramme. Une fille aux longs cheveux orange y fait tourner un bâton. Une petite bulle bleue souriante flotte à côté d\'elle. Et une fée.'),
    D('navi', 'Dans deux cents mètres, tournez à droite. (sourire) Puis tombez dans le vide. Vous êtes arrivés à destination.'),
    D('fricadelle', '(grésillement de la radio) …Ch\'te connais, ti, toi. Ch\'te connais, cha voix… (la radio coupe)'),
    D('navi', '(une seconde de silence) Recalcul de l\'itinéraire.'),
  ], { x: 640 });
  objectif('Frappe Naviraze ! Pendant le « RECALCUL », tes commandes sont à l\'envers.');
  e.cd = 1.4;
  let fee = null;
  e.ia = (e, dt) => {
    if (fee) { if (M.temps > fee.fin || fee.q.mort) { retirer(fee); fee = null; } else { fee.net[1] = Math.round(fee.q.x); fee.net[2] = Math.round(fee.q.y); } }
    if (!M.controle || e.stun > 0) return;
    errer(e, 150, [200, 260, 780, 480]);
    e.cd -= dt;
    if (e.cd > 0) return;
    const r = Math.random(), rage = e.vie < e.vieMax * .5;
    if (r < .28 && performance.now() > (M.inverseFin || 0) + 3000) {
      // RECALCUL : les commandes à l'envers
      e.cd = 2; texteFlottant(e.x, e.y - 110, 'RECALCUL DE L\'ITINÉRAIRE…', '#5ac8f0', 18, { pop: 1.5 });
      toast('RECALCUL ! Gauche ↔ droite, haut ↔ bas !', '#5ac8f0');
      $(attendre(900)).then(() => { M.inverseFin = performance.now() + (rage ? 5000 : 4000); M.flash = .3; M.flashCouleur = '#5ac8f0'; son('sixpaths'); }).catch(() => { });
    } else if (r < .55) {
      // éclairs (le bâton) : sur chaque joueur
      e.cd = 1.8; e.throwPoseT = .3; texteFlottant(e.x, e.y - 110, 'CLIMAT-TACT !', '#ffe060', 16);
      for (const q of vivants()) danger($, q.x, pied(q), 52, 1.1, 12, '#ffe060', 'ZAP !');
    } else if (r < .78) {
      // murs-cartes : la carte se referme sur la salle
      e.cd = 3; texteFlottant(e.x, e.y - 110, 'CARTE ! CARTE !', '#f0e8d0', 18);
      const b = M.salle.bornes, ep = rage ? 240 : 180;
      bande($, b[0] - 10, b[1] + 48, b[0] + ep, b[3] + 48, 1.2, 14, '#c8a060', 'CARTE !');
      bande($, b[2] - ep, b[1] + 48, b[2] + 10, b[3] + 48, 1.2, 14, '#c8a060', 'CARTE !');
    } else if (!fee) {
      // la fée : elle colle à un joueur et lui brouille la vue
      e.cd = 2; const q = auHasard(); if (!q) return;
      texteFlottant(q.x, q.y - 100, 'HEY ! LISTEN !', '#9fe8ff', 20, { pop: 1.6 });
      fee = propDessine('feeListen', [q.x, q.y], { x: 0, y: 0, brut: true }); fee.q = q; fee.fin = M.temps + 5;
    } else { e.cd = 1.2; eventail(e, rage ? 5 : 3, .3, 320, { degats: 8, r: 9, forme: 'carte', couleur: '#f0e8d0' }); }
  };
  await $(quand(() => { barre(e, 'NAVIRAZE', performance.now() < (M.inverseFin || 0) ? 'RECALCUL' : ''); return e.vie <= e.vieMax * .5; }));
  phaseBoss(e, 'NOUVEL ITINÉRAIRE !');
  e.plancher = e.vieMax * .05;
  await $(quand(() => { barre(e, 'NAVIRAZE', performance.now() < (M.inverseFin || 0) ? 'RECALCUL' : 'ITINÉRAIRE BIS'); return e.vie <= e.vieMax * .05; }));
  M.inverseFin = 0; if (fee) { retirer(fee); fee = null; }
  await $(battu($, e, lu, 'NAVIRAZE', [
    N('Les hologrammes de la table s\'éteignent un par un. Naviraze tient encore son bâton, mais la bulle bleue a l\'air inquiète.'),
    D('navi', 'Vous avez quitté l\'itinéraire. (elle rit, un peu) Personne ne quitte jamais l\'itinéraire.'),
    D('luminae', 'Le tien, c\'est qui qui l\'a tracé ?'),
    D('navi', '…Lui. Toujours lui. Destination finale : là où il veut. (elle frappe la table : une carte s\'ouvre sous ses pieds) Bonne route.'),
  ], 'Elle tombe à travers la carte comme à travers une trappe. La bulle bleue la suit en disant « recalcul ».'));
  await $(sortieSalle($, 'La cuisine ►'));
}

// ---- LE PNEU-OMB (Bomb-Usoprat, forme ultime) : ses dessins au sol et ses bombes -------------------
// une grosse bombe en pixels, avec sa mèche (allumée ou non)
const grosseBombe = (g, x, y, r, t, feu, yeux = true) => {
  for (const [q, c, dx, dy] of [[r + 3, '#04050c', 0, 0], [r, '#141a2e', 0, 0], [r * .82, '#222c48', -r * .08, -r * .1], [r * .52, '#364468', -r * .22, -r * .26], [r * .2, '#eaf4ff', -r * .36, -r * .42]])
    for (let v = -q; v < q; v += 4) { const w = Math.sqrt(q * q - v * v); Pk(g, x + dx - w, y + dy + v, w * 2, 4, c); }
  Pk(g, x - r * .18, y - r - r * .16, r * .36, r * .22, '#76829a'); Pk(g, x - r * .18, y - r - r * .16, r * .12, r * .22, '#c8d2de');
  for (let i = 0; i < 4; i++) Pk(g, x + Math.sin(i * 1.3) * r * .1, y - r * 1.2 - i * r * .1, 5, r * .12, '#ae7236');
  if (yeux) for (const k of [-1, 1]) { Pk(g, x + r * .16 + k * r * .2 - r * .07, y - r * .26, r * .14, r * .42, '#f6faff'); Pk(g, x + r * .18 + k * r * .2 - r * .03, y - r * .1, r * .07, r * .18, '#04050c'); }
  if (feu) { const f = Math.floor(t * 18) % 3, by = y - r * 1.62, s = r * .16; Pk(g, x - s, by - s, s * 2, s * 2.2, '#d03e0c'); Pk(g, x - s * .6 + (f - 1) * 3, by - s * 1.9, s * 1.2, s * 2, '#ff9a24'); Pk(g, x - s * .4, by - s * .5, s * .8, s * 1.4, '#fffbe0'); Pk(g, x + (f - 1) * s * 2.4, by - s * 2.6 - f * 4, 4, 4, '#ffea82'); }
};
// LA ROULADE : la trace du pneu, qui se remplit dans le sens où il va passer
DESSINS_PROPS.traceRoue = (g, p, t, x, y, dir, t0, delai, dur) => {
  const u = t - t0, fin = delai + dur; if (u < 0 || u > fin + .5) return;
  const v = Math.min(1, u / delai), L_ = dir > 0 ? 940 - x : x - 20, X = (d, w) => dir > 0 ? x + d : x - d - w, cl = u < delai && v > .6 && Math.sin(t * 34) > 0, a = u > fin ? 1 - (u - fin) / .5 : 1;
  g.save(); g.globalAlpha = (.2 + .16 * v) * a; Pk(g, X(0, L_), y - 46, L_, 92, cl ? '#ffffff' : '#d03e0c'); g.globalAlpha = .26 * a; Pk(g, X(0, L_ * v), y - 46, L_ * v, 92, '#ff9a24');
  g.globalAlpha = .9 * a; for (const yy of [y - 48, y + 44]) { Pk(g, X(0, L_), yy, L_, 5, '#3a1408'); Pk(g, X(0, L_), yy + 1, L_, 2, '#ffc63e'); }
  // les chevrons des crampons
  g.globalAlpha = .75 * a; for (let d = (t * 260) % 44; d < L_ - 30; d += 44) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) Pk(g, X(d + (4 - i) * 5, 9), y + s * i * 7 - 3, 9, 6, d < L_ * v ? '#231d1e' : '#6a3a20');
  g.restore();
};
// LA BOMBE EN CROIX : posée, elle gonfle avant de sauter
DESSINS_PROPS.bombeCroix = (g, p, t, x, y, t0, delai, r) => {
  const u = t - t0; if (u < 0 || u > delai) return; const v = u / delai, tombe = Math.max(0, 1 - u / .28), k = 1 + .14 * v * Math.sin(t * (14 + 22 * v));
  g.save(); g.globalAlpha = .4; Pk(g, x - r, y - 4, r * 2, 9, '#0c0814'); g.restore(); grosseBombe(g, x, y - r * k - tombe * tombe * 380, r * k, t, true);
};
// LES BOB-OMBS QUI MARCHENT : x, y sont tenus à jour par le combat ; etat 1 = la mèche est au bout
DESSINS_PROPS.bobombSol = (g, p, t, x, y, t0, etat, sens) => {
  const u = t - t0; if (u < 0) return; const vol = Math.max(0, 1 - u / .55), pas = Math.sin(t * 16) * 4, r = etat ? 20 + 3 * Math.sin(t * 40) : 20;
  g.save(); g.globalAlpha = .35; Pk(g, x - 18, y - 3, 36, 8, '#0c0814'); g.restore(); const yy = y - 27 - vol * (1 - vol) * 420 - vol * 60;
  for (const k of [-1, 1]) { Pk(g, x + k * 9 - 9, y - 9 + k * pas * .6 - (y - 27 - yy), 18, 10, '#3a1408'); Pk(g, x + k * 9 - 7, y - 8 + k * pas * .6 - (y - 27 - yy), 14, 7, '#e2a61e'); }
  grosseBombe(g, x, yy, r, t, true, false); for (const d of [2, 11]) Pk(g, x + sens * d - 2, yy - 6, 5, 11, '#ffffff');
  if (etat && Math.sin(t * 40) > 0) { g.save(); g.globalAlpha = .55; for (let v = -r; v < r; v += 4) { const w = Math.sqrt(r * r - v * v); Pk(g, x - w, yy + v, w * 2, 4, '#ff3a1a'); } g.restore(); }
};
// LE GROS MENSONGE : trois bombes géantes, une fausse (mèche éteinte). On se cache sous la fausse.
DESSINS_PROPS.mensonge = (g, p, t, t0, delai, faux) => {
  const u = t - t0, v = u - delai; if (u < 0 || v > .7) return; const k = Math.min(1, u / .3), cl = v < 0 && u / delai > .65 && Math.sin(t * 34) > 0; g.save();
  for (let i = 0; i < 3; i++) {
    const x0 = i * 320, f = i === faux; g.globalAlpha = k * (v < 0 ? (f ? .3 : .24 + .2 * u / delai) : f ? .3 * (1 - v / .7) : .8 * (1 - v / .7)); Pk(g, x0, 290, 320, 310, f ? '#3ac07a' : v >= 0 ? (Math.floor(t * 20) % 2 ? '#ffea82' : '#ff9a24') : cl ? '#ffffff' : '#d03e0c');
    g.globalAlpha = k * (v < 0 ? .8 : 1 - v / .7); for (let y = 296; y < 600; y += 26) { Pk(g, x0, y, 5, 14, '#140a08'); Pk(g, x0 + 315, y, 5, 14, '#140a08'); }
  }
  g.restore();
};
DESSINS_PROPS.mensongeBombes = (g, p, t, t0, delai, faux) => {
  const u = t - t0, v = u - delai; if (u < 0 || v > .9) return;
  for (let i = 0; i < 3; i++) {
    const x = i * 320 + 160, f = i === faux, bas = 178 + Math.sin(t * 2 + i) * 5, y = bas - Math.pow(Math.max(0, 1 - u / .45), 2) * 320, tr = f ? 0 : Math.max(0, u / delai - .5) * 8 * Math.sin(t * 60);
    if (v < 0) { Pk(g, x - 3, 0, 6, Math.max(0, y - 74), '#4b4140'); grosseBombe(g, x + tr, y, 58, t, !f); if (f) { Pk(g, x - 6 + Math.sin(t * 3) * 6, y - 112 - (t * 30) % 16, 6, 6, '#8a8e99'); } }
    else if (f) { Pk(g, x - 3, 0, 6, y - 74, '#4b4140'); grosseBombe(g, x, y, 58, t, false); const h = Math.min(1, v / .15) * 60; Pk(g, x - 2, y + 40, 5, h, '#ae7236'); if (h > 50) { Pk(g, x + 2, y + 66, 92, 36, '#04050c'); Pk(g, x + 4, y + 68, 88, 32, '#fff8d0'); g.save(); g.fillStyle = '#d03e0c'; g.font = 'bold 19px "Lilita One", sans-serif'; g.textAlign = 'center'; g.fillText('MENTI !', x + 48, y + 91); g.restore(); } }
    else { g.save(); g.globalAlpha = Math.max(0, 1 - v / .6); for (let q = 0; q < 30; q++) { const a = q * 2.4, d = (30 + (q * 41) % 190) * Math.sqrt(v / .6), s = 26 - v * 30; Pk(g, x + Math.cos(a) * d - s / 2, y + 120 + Math.sin(a) * d - s / 2, s, s, ['#fffbe0', '#ffc63e', '#f46a14', '#8c1c08', '#352d2d'][q % 5]); } g.restore(); }
  }
};

// À la 2e explosion, c'est le géant qui sort de la fumée. Vrai combat, vie à lui. Battu, le pneu
// crève, il redevient lui-même et la suite (coincé dans son canon) ne change pas.
async function pneuOmb($, e, lu) {
  const [XG, YH, XD, YB] = [190, 392, 770, 500], borne = (v, a, c) => Math.max(a, Math.min(c, v)), plein = [], marcheurs = [], avant = { taille: e.taille, rayon: e.rayon, haut: e.haut };
  const garder = p => { plein.push(p); return p; }, oter = p => { retirer(p); const i = plein.indexOf(p); if (i >= 0) plein.splice(i, 1); };
  e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.invuln = true; e.invisible = true; e.x = 480; e.y = 440;
  nettoyer(); figer(lu); barreBoss(null); cine(true);
  marcher(lu, 150, 470, 320).then(() => { lu.face = 1; }); if (M.joueur && !M.joueur.mort) marcher(M.joueur, 235, 500, 340).then(() => { M.joueur.face = 1; });
  for (let i = 0; i < 40 && !hdPerso('usoprat_ultime'); i++) await $(attendre(100));
  await $(parler([
    N('La fumée retombe. Plus personne. Une chaussure. Un silence.'),
    D('luminae', 'Il est… parti ? Pour de vrai, cette fois ?'),
    D('usoprat', '(une voix énorme, dans la fumée) TOUS LES PNEUS DU NAVIRE… TOUTE LA POUDRE… ET MOI AU MILIEU !', { fx: 'choc' }),
  ]));
  if (hdPerso('usoprat_ultime')) { e.ck = 'usoprat_ultime'; e.hd = null; e.taille = .53; } else e.taille = 2.4;
  e.rayon = 53; e.haut = 131; e.nom = 'LE PNEU-OMB'; e.x = 860; e.y = 440; e.face = -1; e.invisible = false; e.forceFr = 'run1';
  // il traverse la salle en roulant, rebondit sur le mur et revient se planter au milieu
  cadre(480, 300, 1, 6); M.flash = .9; M.flashCouleur = '#ff9a24'; son('superthrow'); let sens = -1, tr = 0;
  e.ia = (e, dt) => {
    if (e.arrive) return; e.x += sens * 760 * dt; e.face = sens; tr += dt; M.secousse = Math.max(M.secousse, 5); if (tr > .07) { tr = 0; eclat(e.x - sens * 60, e.y + 40, '#ff9a24', 4, 200); }
    if (sens < 0 && e.x < 330) { sens = 1; M.secousse = 20; son('bigbounce'); onde(e.x - 60, e.y, '#ffc63e', 120, .3); } if (sens > 0 && e.x > 600) e.arrive = true;
  };
  for (let i = 0; i < 40 && !e.arrive; i++) await $(attendre(60));
  e.ia = () => { }; e.arrive = true; e.x = 600; e.forceFr = null; e.face = -1; M.secousse = 26; son('sixpaths');
  const nj = M.joueurs.length, mini = 14 + nj; let tc = 0;
  e.vie = e.vieMax = vieBoss(1500); e.plancher = e.vieMax;
  for (let i = 0; i < 3; i++) onde(e.x, e.y - 30, ['#d03e0c', '#ffc63e', '#f474b2'][i], 200 + i * 90, .6 + i * .15);
  e.charging = true; e.charge = 1; await $(attendre(850)); e.charging = false; e.throwPoseT = .3; son('roar'); M.secousse = 24;
  await $(impact('LE PNEU-OMB', '#ff9a24'));
  await $(parler([D('usoprat', 'HÉ HÉ HÉ ! Je pèse HUIT MILLE TONNES ! …Bon. Deux. MAIS JE ROULE !')]));
  cadre(null); cine(false); lacher(lu); M.boss = e; e.invuln = false; e.phase = 1; e.cd = 1; e.der = '';
  objectif('Crève le Pneu-omb !'); toast('Trois bombes géantes ? Une est FAUSSE : mèche éteinte. Cache-toi dessous ! Après sa ROULADE, il est à plat : frappe !', '#ff9a24');
  let act = null, dur = false, nR = 0, nM = 1; const sac = [];
  const poses = () => { e.charging = false; e.forceFr = null; }, vise = i => { const v = vivants(); return v.length ? v[i % v.length] : null; }, T = () => +M.temps.toFixed(2);
  const lacherBobombs = n => {
    for (let i = 0; i < n; i++) {
      const q = vise(i), x = Math.round(borne(q ? q.x + (Math.random() - .5) * 340 : 480, 70, 890)), y = Math.round(borne(q ? pied(q) + (Math.random() - .5) * 170 : 460, 330, 585));
      const p = garder(propDessine('bobombSol', [x, y, T(), 0, 1], { x, y: y - 48, brut: true })); marcheurs.push({ p, x, y, t: -i * .12, i });
    }
  };
  const marche = dt => {
    for (const b of [...marcheurs]) {
      b.t += dt; const q = [...vivants()].sort((a, c) => Math.hypot(a.x - b.x, pied(a) - b.y) - Math.hypot(c.x - b.x, pied(c) - b.y))[0];
      if (b.t < .55) continue;
      if (b.t < (dur ? 1.9 : 2.2)) {
        if (q) { const dx = q.x - b.x, dy = pied(q) - b.y, n = Math.hypot(dx, dy) || 1; if (n > 26) { b.x += dx / n * 88 * dt; b.y += dy / n * 66 * dt; b.p.net[5] = dx < 0 ? -1 : 1; } }
        b.p.net[1] = Math.round(b.x); b.p.net[2] = Math.round(b.y); b.p.x = b.x; b.p.y = b.y - 48;
      } else if (!b.boum) { b.boum = 1; b.p.net[4] = 1; danger($, Math.round(b.x), Math.round(b.y), 58, .85, 12, '#ff6a1a', 'BOUM !'); setTimeout(() => oter(b.p), 850); marcheurs.splice(marcheurs.indexOf(b), 1); }
    }
  };
  const croix = (x, y) => {
    const B_ = M.salle.bornes, d = dur ? 1.35 : 1.6; x = Math.round(borne(x, 70, 890)); y = Math.round(borne(y, 325, 580));
    const p = garder(propDessine('bombeCroix', [x, y, T(), d, 30], { x, y: y - 48, brut: true })); setTimeout(() => oter(p), d * 1000 + 100);
    bande($, B_[0] - 20, y - 20, B_[2] + 20, y + 20, d, 12, '#ff6a1a', '', 'meche', { cx: x, cy: y }); bande($, x - 24, B_[1] + 48, x + 24, B_[3] + 48, d, 12, '#ff6a1a', 'BOUM !', 'meche', { cx: x, cy: y });
  };
  const partir = () => {
    act.x = Math.round(act.sens > 0 ? 120 : 840); act.y = Math.round(borne(act.y, YH + 48, YB + 48)); act.L = 720; act.du = act.L / 980; act.vus = new Set(); act.t = 0; act.x0 = e.x; act.y0 = e.y; act.tir = 0; e.face = act.sens;
    const p = garder(propDessine('traceRoue', [act.sens > 0 ? 20 : 940, act.y, act.sens, T(), act.d, +act.du.toFixed(2)], { x: 480, y: 0, brut: true, sol: true, zone: [0, act.y - 48, 960, act.y + 48] })); setTimeout(() => oter(p), (act.d + act.du + .5) * 1000);
    sonAttaque('charge', 0); texteFlottant(e.x, e.y - 180, act.n ? 'JE REVIENS !' : 'PNEU-BOUM !', '#ffc63e', 24, { pop: 1.6 });
  };
  e.ia = (e, dt) => {
    if (e.mort) return;
    e.dep = { x: 0, y: 0 }; const large = act && act.k === 'roule'; e.x = borne(e.x, large ? 110 : XG, large ? 850 : XD); e.y = borne(e.y, YH, YB); e.z = 0;
    if (!M.controle) return;
    tc += dt; e.plancher = e.vieMax * Math.max(dur ? .03 : .45, 1 - tc / mini); marche(dt);
    if (!dur && !act && e.vie <= e.vieMax * .46) {
      dur = true; e.throwPoseT = .3; e.stun = 0; e.cd = 1.4; M.flash = .7; M.flashCouleur = '#ff9a24'; M.secousse = 20; son('roar'); onde(e.x, e.y - 20, '#ff9a24', 300, .7);
      lacherBobombs(Math.min(6, 2 + nj)); toast('BOMB-USOPRAT : « LA MÈCHE EST COURTE ! »', '#ff9a24');
    }
    if (act) {
      act.t += dt;
      if (act.k === 'roule') {
        if (act.t < act.d) { const v = Math.min(1, act.t / (act.d * .7)); e.x = act.x0 + (act.x - act.x0) * v; e.y = act.y0 + (act.y - 48 - act.y0) * v; e.charging = v >= 1; e.charge = 1; e.forceFr = v < 1 ? 'run1' : 'throw'; e.face = act.sens; return; }
        if (!act.tir) { act.tir = 1; e.charging = false; e.forceFr = 'run1'; sonAttaque('charge', 1); son('dash'); M.secousse = 14; }
        const w = borne((act.t - act.d) / act.du, 0, 1); e.x = act.x + act.sens * act.L * w;
        act.feu = (act.feu || 0) + dt; if (act.feu > .06) { act.feu = 0; eclat(e.x - act.sens * 60, act.y - 6, '#ff9a24', 4, 180); }
        for (const j of M.joueurs) if (!j.mort && !act.vus.has(j) && Math.abs(j.x - e.x) < 88 && Math.abs(pied(j) - act.y) < 50) { act.vus.add(j); blesserJoueur(17, { x: j.x - act.sens * 30, y: j.y }, j); }
        if (w >= 1) {
          M.secousse = 20; son('bigbounce'); onde(e.x + act.sens * 60, e.y, '#ffc63e', 130, .35); eclat(e.x + act.sens * 60, e.y - 30, '#665957', 14, 320); act.n++;
          if (act.n < act.max) { const q = vise(act.n + Math.floor(Math.random() * 5)); act.sens *= -1; act.d = dur ? .8 : .95; act.y = q ? pied(q) : act.y; partir(); return; }
          poses(); act = null; e.stun = Math.max(e.stun || 0, dur ? 1.7 : 1.9); texteFlottant(e.x, e.y - 185, 'À PLAT ! PFFFT…', '#ffffff', 22); son('stun');
        }
      } else if (act.k === 'mensonge') {
        e.charging = act.t < act.d; e.charge = 1; e.forceFr = act.t < act.d ? 'throw' : null;
        if (act.t >= act.d && !act.fait) {
          act.fait = 1; e.throwPoseT = .3; M.secousse = 26; M.flash = .5; M.flashCouleur = '#ffc63e'; son('sixpaths'); sonAttaque('meche', 1); let nb = 0;
          for (const j of M.joueurs) if (!j.mort && Math.min(2, Math.floor(j.x / 320)) !== act.faux) { nb++; blesserJoueur(15, { x: j.x, y: j.y - 10 }, j); }
          if (!nb) { e.stun = Math.max(e.stun || 0, 1.5); texteFlottant(e.x, e.y - 185, 'DÉMASQUÉ !', '#7affb0', 24, { pop: 1.6 }); }
        }
        if (act.t >= act.d + .5) { poses(); act = null; }
      } else {   // croix, bob-ombs, boulets : il arme, puis il lance
        e.charging = act.t < .5; e.charge = borne(act.t / .45, 0, 1); e.forceFr = act.t < .5 ? 'throw' : null;
        if (act.t >= .5 && act.n < act.max) {
          if (!act.n) { e.throwPoseT = .3; son('superthrow'); M.secousse = 10; }
          if (act.k === 'bobombs') { act.n = act.max; lacherBobombs(act.nb); }
          else if (act.t >= .5 + act.n * act.pas) {
            if (act.k === 'croix') { const q = vise(act.n); if (q) croix(act.n ? 120 + ((q.x + act.n * 330) % 720) : q.x, act.n ? 335 + ((pied(q) + act.n * 105) % 240) : pied(q)); }
            else { if (act.n) e.throwPoseT = .3; son('dash'); const m = 12, a0 = act.n * Math.PI / m; for (let i = 0; i < m; i++) { const a = a0 + i * 2 * Math.PI / m; tirEnnemi({ x: e.x + Math.cos(a) * 60, y: e.y - 30 + Math.sin(a) * 40, vx: Math.cos(a) * 235, vy: Math.sin(a) * 235, degats: 9, r: 12, forme: 'boulet', vie: 4 }); } }
            act.n++;
          }
        }
        if (act.n >= act.max && act.t >= act.fin) { poses(); act = null; }
      }
      return;
    }
    if (e.stun > 0) return;
    const q = cibleProche(e); if (!q) return;
    e.face = q.x >= e.x ? 1 : -1;
    const tx = borne(q.x - e.face * 230, XG, XD), ty = borne(q.y - 24, YH, YB), n = Math.hypot(tx - e.x, ty - e.y);
    if (n > 24) e.dep = { x: (tx - e.x) / n * 95, y: (ty - e.y) / n * 60 };
    e.cd -= dt * (1 + .07 * Math.max(0, nj - 1));
    if (e.cd > 0) return;
    // la roulade et le gros mensonge sont ses signatures : ils viennent vite, puis au plus un coup sur trois
    if (!sac.length) sac.push(...['croix', 'bobombs', 'boulets'].sort(() => Math.random() - .5));   // chacun son tour : on voit tout
    const k = nR <= 0 ? 'roule' : nM <= 0 ? 'mensonge' : sac.pop();
    nR = k === 'roule' ? 4 : nR - 1; nM = k === 'mensonge' ? 4 : nM - 1; e.der = k; e.cd = dur ? .7 : 1.1;
    if (k === 'roule') { act = { k, t: 0, n: 0, max: dur ? 3 : 2, d: dur ? 1 : 1.2, sens: e.x > 480 ? -1 : 1, y: pied(q) }; partir(); }
    else if (k === 'mensonge') {
      const d = dur ? 2 : 2.4, faux = (Math.floor(e.x / 320) + 1 + Math.floor(Math.random() * 2)) % 3; act = { k, t: 0, d, faux };   // jamais derrière lui : on doit voir la mèche éteinte
      for (const [nom, o] of [['mensonge', { x: 480, y: 0, brut: true, sol: true }], ['mensongeBombes', { x: 480, y: 620, brut: true }]]) { const p = garder(propDessine(nom, [T(), d, faux], o)); setTimeout(() => oter(p), (d + .9) * 1000); }
      son('charge'); sonAttaque('meche', 0); texteFlottant(e.x, e.y - 180, 'HUIT MILLE BOMBES !', '#ffc63e', 26, { pop: 1.8 });
    }
    else if (k === 'croix') { act = { k, t: 0, n: 0, max: (dur ? 3 : 2) + (nj > 4 ? 1 : 0), pas: .3, fin: 1.7 }; son('charge'); texteFlottant(e.x, e.y - 180, 'EN CROIX !', '#f474b2', 22); }
    else if (k === 'bobombs') { act = { k, t: 0, n: 0, max: 1, nb: Math.min(8, (dur ? 3 : 2) + nj), fin: 1.4 }; son('charge'); texteFlottant(e.x, e.y - 180, 'À L\'ATTAQUE, MES HOMMES !', '#ffc63e', 20); }
    else { act = { k, t: 0, n: 0, max: dur ? 3 : 2, pas: .55, fin: 1.9 }; son('charge'); texteFlottant(e.x, e.y - 180, 'BOULETS POUR TOUS !', '#c8d2de', 20); }
  };
  await $(quand(() => { barreBoss('LE PNEU-OMB', Math.max(0, e.vie / e.vieMax)); return e.vie <= e.vieMax * .03; }));
  e.phase = 9; e.invuln = true; e.ia = () => { }; e.dep = { x: 0, y: 0 }; poses(); e.throwPoseT = 0; marcheurs.length = 0; for (const p of [...plein]) oter(p);
  e.x = borne(e.x, XG, XD); calmer(); figer(lu); cine(true); barreBoss(null); cadre(480, 300, 1, 5); e.stun = 60; ralenti(.35, 900); M.secousse = 24; son('sixpaths'); eclat(e.x, e.y - 60, '#ff9a24', 50, 460);
  await $(attendre(700));
  // le pneu crève : l'air siffle, il se dégonfle par à-coups, puis tout saute
  for (let i = 0; i < 6; i++) { M.secousse = 8 + i * 2; son(i % 2 ? 'swish' : 'bigbounce'); onde(e.x + (i % 3 - 1) * 60, e.y - 40 - (i % 2) * 70, i % 2 ? '#ffc63e' : '#ffffff', 80, .3); eclat(e.x + (i % 3 - 1) * 60, e.y - 60 - (i % 2) * 70, ['#352d2d', '#ff9a24', '#e2a61e'][i % 3], 16, 380); await $(attendre(150)); }
  M.flash = 1; M.flashCouleur = '#ff9a24'; Object.assign(e, dessin('bomb_usoprat')); e.hd = e.hd || null; e.taille = avant.taille; e.rayon = avant.rayon; e.haut = avant.haut; e.stun = 0; e.nom = 'BOMB-USOPRAT';
}

// ---- SALLE 8 : L'ARSENAL — BOMB-USOPRAT ------------------------------------------------------------
async function arsenal($) {
  prechargerPerso('usoprat_ultime');   // sa forme géante, un gros dessin chargé à part
  prechargerPerso('monstre_exodia');   // celui du monstre final, salle suivante
  const S = SALLES.arsenal;
  const { lu, e } = await arriver($, S, 'bomb_usoprat', 'BOMB-USOPRAT', 1000, [
    N('L\'arsenal. Des caisses de poudre jusqu\'au plafond, des boulets en pyramide, et un grand maigre aux cheveux en flammes perché sur un canon. Un pneu dans le dos. Une visière ronde sur les yeux. Un nez en patate.'),
    D('usoprat', 'HÉ HÉ HÉ ! Le grand capitaine Usoprat ! Huit mille hommes sous mes ordres ! (il en manque un peu) …Ils sont en pause. Huit mille bombes, par contre, ça, c\'est vrai.'),
    D('usoprat', '(il allume une mèche avec ses cheveux) Celle-là, je ne mens pas. Elle va faire BOUM.'),
  ], { x: 680 });
  objectif('Frappe Bomb-Usoprat ! Les bombes explosent EN CROIX.');
  const croix = (x, y) => {
    // une bombe façon Bomberman : elle explose en croix (une bande horizontale, une verticale)
    const b = M.salle.bornes, ys = y + 48;
    // (propDessine : l'invité de la coop voit la bombe aussi)
    const prop = propDessine('bombeCroix', [Math.round(x), Math.round(ys), +M.temps.toFixed(2), 1.6, 19], { x, y, brut: true });
    // la mèche court le long de la croix depuis la bombe, puis les flammes
    bande($, b[0] - 20, ys - 18, b[2] + 20, ys + 18, 1.6, 12, '#ff6a1a', '', 'meche', { cx: x, cy: ys });
    bande($, x - 22, b[1] + 48, x + 22, b[3] + 48, 1.6, 12, '#ff6a1a', 'BOUM !', 'meche', { cx: x, cy: ys });
    $(attendre(1600)).then(() => retirer(prop)).catch(() => { });
  };
  e.cd = 1.3;
  e.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    errer(e, 140, [200, 260, 780, 480]);
    e.cd -= dt;
    if (e.cd > 0) return;
    const r = Math.random(), rage = e.vie < e.vieMax * .5;
    if (r < .45) {
      e.cd = rage ? 1.6 : 2.1; e.throwPoseT = .3;
      const q = cibleProche(e); if (!q) return;
      croix(q.x + (Math.random() - .5) * 60, q.y);
      if (rage) croix(200 + Math.random() * 560, M.salle.bornes[1] + 40 + Math.random() * 200);
    } else if (r < .75) {
      // le pneu roulant : gros, il rebondit sur les murs
      e.cd = 2.4; texteFlottant(e.x, e.y - 110, 'PNEU-BOUM !', '#f0a020', 18); son('dash');
      const q = cibleProche(e); if (!q) return;
      const dx = q.x - e.x, dy = q.y - e.y, n = Math.hypot(dx, dy) || 1;
      const p = tirEnnemi({ x: e.x, y: e.y - 20, vx: dx / n * 330, vy: dy / n * 330, degats: 16, r: 22, vie: 4, couleur: '#2a2a2a', forme: 'pneu' });
      p.rebond = 3;
      const t0 = M.temps;
      const suivi = setInterval(() => {
        const b = M.salle.bornes;
        if (p.mort || M.temps - t0 > 4) { clearInterval(suivi); if (!p.mort) { p.mort = true; } danger($, p.x, p.y + 48, 80, .01, 14, '#ff6a1a', 'BOUM !'); return; }
        if (p.x < b[0] || p.x > b[2]) p.vx *= -1;
        if (p.y < b[1] - 40 || p.y > b[3]) p.vy *= -1;
      }, 50);
    } else { e.cd = 1.2; eventail(e, rage ? 5 : 3, .28, 300, { degats: 8, r: 10, forme: 'boulet' }); }
  };
  // IL EXPLOSE ET REVIENT : à 66 % et à 33 %
  const explose = async geant => {
    const ia = e.ia; e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.invuln = true;
    texteFlottant(e.x, e.y - 120, '3… 2… 1…', '#ff6a1a', 24, { pop: 1.6 });
    danger($, e.x, e.y + 48, 170, 1.5, 22, '#ff6a1a', 'KABOUUUM !');
    await $(attendre(1500));
    M.flash = .9; M.flashCouleur = '#ff6a1a'; M.secousse = 22;
    for (const c of ['#ff6a1a', '#ffd83a', '#2a2a2a']) eclat(e.x, e.y - 40, c, 26, 420);
    e.invisible = true;
    await $(attendre(1800));
    if (geant) return pneuOmb($, e, lu);
    const b = M.salle.bornes;
    e.x = b[0] + 100 + Math.random() * (b[2] - b[0] - 200); e.y = b[1] + 60 + Math.random() * (b[3] - b[1] - 120);
    e.invisible = false; e.invuln = false; onde(e.x, e.y, '#f0a020', 90, .4);
    texteFlottant(e.x, e.y - 120, 'MÊME PAS MAL ! (menteur)', '#f0a020', 18);
    e.ia = ia;
  };
  // un plancher par phase : un gros coup ne peut pas le tuer avant sa transformation (le chapitre resterait bloqué)
  e.plancher = e.vieMax * .65;
  await $(quand(() => { barre(e, 'BOMB-USOPRAT'); return e.vie <= e.vieMax * .66; }));
  phaseBoss(e, 'IL VA EXPLOSER !'); await explose(); e.plancher = e.vieMax * .32;
  await $(quand(() => { barre(e, 'BOMB-USOPRAT'); return e.vie <= e.vieMax * .33; }));
  phaseBoss(e, 'ENCORE ?!'); await explose(true);   // cette fois, c'est le géant qui sort de la fumée
  await $(battu($, e, lu, 'BOMB-USOPRAT', [
    N('Usoprat est coincé tête la première dans son propre canon. Seules ses jambes dépassent. L\'une d\'elles est un tuyau.'),
    D('usoprat', '(voix étouffée) J\'AI FAIT EXPRÈS ! C\'est une technique secrète ! La technique du… du canon… du canon qui gagne !'),
    D('luminae', 'Tu mens.'),
    D('usoprat', 'Je mens TOUJOURS ! (silence) …Sauf quand je dis que j\'ai peur du capitaine. Ça, c\'est vrai.'),
  ], 'Une mèche s\'allume dans le canon. BOUM. Usoprat part en orbite par un hublot, en hurlant « J\'AI FAIT EXPRÈÈÈS ! »'));
  donner(M.joueur, { credits: 40 });
  await $(sortieSalle($, 'La ménagerie ►'));
}

// ---- SALLE 9 : LA MÉNAGERIE — KAIBAGRID ROCKETMONSTER ET SES CINQ MONSTRES -------------------------
const MONSTRES = [
  { ck: 'pikuriffleur', nom: 'PIKURIFFLEUR', vie: 160, taille: 1, coul: '#f8d838', seuil: .8 },
  { ck: 'monstre_lucario', nom: 'LUCATIGRE CELTIQUE', vie: 260, taille: 1, coul: '#3a5ad0', seuil: .6 },
  { ck: 'monstre_mewtwo', nom: 'MEWNARGA DÉTRAQUEUR', vie: 340, taille: 1, coul: '#b07aff', seuil: .4 },
  { ck: 'monstre_rayquaza', nom: 'RAYLAGISLIFER', vie: 420, taille: 1, coul: '#2a8a4a', seuil: .2 },
  { ck: 'monstre_exodia', nom: 'EXODIA DRAGON SUPRÊME', vie: 560, taille: 1, coul: '#f0c020', seuil: 0 },
];
function iaMonstre(m, i) {
  m.cd = 1;
  return (m, dt) => {
    if (!M.controle || m.stun > 0) return;
    m.cd -= dt;
    const q = cibleProche(m); if (!q) return;
    const dx = q.x - m.x, dy = q.y - m.y, n = Math.hypot(dx, dy) || 1;
    m.face = dx >= 0 ? 1 : -1;
    if (i === 0) {
      // le petit : il court partout, vole tes pièces et lâche des étincelles
      m.dep = { x: dx / n * 230 + Math.sin(M.temps * 6) * 120, y: dy / n * 230 + Math.cos(M.temps * 5) * 80 };
      if (n < 50 && (q.voleCd || 0) < M.temps) { q.voleCd = M.temps + 1.5; blesserJoueur(6, m, q); texteFlottant(q.x, q.y - 80, 'VOLÉ ! (une pièce)', '#f8d838', 16); }
      if (m.cd <= 0) { m.cd = 1.6; eventail(m, 6, 1.05, 240, { degats: 6, r: 8, forme: 'energie', couleur: '#f8d838' }); texteFlottant(m.x, m.y - 60, 'PIKU-PIKU !', '#f8d838', 14); }
    } else if (i === 1) {
      // rapide, corps à corps : il charge
      if (m.chargeT > 0) { m.chargeT -= dt; return; }
      m.dep = n > 90 ? { x: dx / n * 160, y: dy / n * 160 } : { x: 0, y: 0 };
      if (m.cd <= 0) {
        m.cd = 1.8; m.chargeT = .5; texteFlottant(m.x, m.y - 90, 'AURA-GRIFFE !', '#3a5ad0', 16);
        $glob.then(() => { }).catch(() => { });
        m.dep = { x: dx / n * 520, y: dy / n * 520 }; m.forceFr = 'dash';
        setTimeout(() => { m.forceFr = null; }, 500);
        if (Math.random() < .5) eventail(m, 1, 0, 420, { degats: 10, r: 14, forme: 'energie', couleur: '#5a8aff' });
      }
    } else if (i === 2) {
      // télékinésie : il se téléporte et lance des boules d'ombre
      m.dep = { x: 0, y: 0 };
      if (m.cd <= 0) {
        m.cd = 1.6;
        if (Math.random() < .4) { const b = M.salle.bornes; eclat(m.x, m.y - 40, '#b07aff', 14, 240); m.x = b[0] + 80 + Math.random() * (b[2] - b[0] - 160); m.y = b[1] + 40 + Math.random() * (b[3] - b[1] - 80); onde(m.x, m.y, '#b07aff', 70, .3); }
        else eventail(m, 5, .2, 300, { degats: 9, r: 11, forme: 'energie', couleur: '#8a3ad0' });
      }
    } else if (i === 3) {
      // le serpent du ciel : il traverse la salle en vagues
      errer(m, 170, [160, 240, 800, 480]);
      if (m.cd <= 0) {
        m.cd = 2.2; texteFlottant(m.x, m.y - 110, 'TEMPÊTE !', '#2a8a4a', 18);
        const y = pied(q);
        rayonG(y, 26, 1.2, 14, '#58e878', 'FOUDRE !');
        if (Math.random() < .5) rayonG(y + (Math.random() < .5 ? -90 : 90), 26, 1.4, 12, '#58e878', '');
      }
    } else {
      // le dernier : immobile, trois têtes, trois souffles ; puis l'OBLITÉRATION
      m.dep = { x: (480 - m.x) * 2, y: (Y(330) - m.y) * 2 };
      if (m.cd <= 0) {
        if (Math.random() < .25) {
          m.cd = 4; texteFlottant(m.x, m.y - 150, 'OBLITÉRATION INTERDITE !', '#f0c020', 22, { pop: 1.8 });
          toast('Cours dans un des COINS dorés !', '#f0c020');
          const b = M.salle.bornes;
          const sauf = [[b[0] + 70, b[3] - 40], [b[2] - 70, b[3] - 40]];
          const p = propDessine('coinsOr', [sauf], { x: 0, y: 0, brut: true, sol: true });
          setTimeout(() => {
            retirer(p); M.flash = 1; M.flashCouleur = '#f0c020'; M.secousse = 24; son('special');
            for (const j of vivants()) if (!sauf.some(([x, y]) => Math.hypot(j.x - x, j.y - y) < 70)) blesserJoueur(26, m, j);
          }, 2600);
        } else {
          m.cd = 2; m.throwPoseT = .4; texteFlottant(m.x, m.y - 140, 'TRIPLE SOUFFLE !', '#5ac8f0', 18);
          for (const q2 of vivants()) rayonG(pied(q2), 24, 1.2, 12, '#5ac8f0', '', 'flash', { elec: false });
        }
      }
    }
  };
}
let $glob = Promise.resolve();
let rayonG = () => { };
async function menagerie($) {
  prechargerPerso('monstre_exodia');   // le gros dessin du monstre final (chargé à part)
  const S = SALLES.menagerie;
  rayonG = (y, ep, d, deg, c, t, gn, o) => rayon($, y, ep, d, deg, c, t, gn, o);
  const { lu, e } = await arriver($, S, 'kaibagrid_rocketmonster', 'KAIBAGRID ROCKETMONSTER', 1100, [
    N('La ménagerie. Des cages vides, du foin, des griffures jusqu\'au plafond. Un grand homme mince en long manteau blanc attend au milieu, le menton levé. Un bébé monstre orange gigote sur son épaule.'),
    D('kaiba', 'Préparez-vous aux ennuis ! Et plutôt deux fois qu\'une ! Afin de préserver le monde de la dévastation, afin de rallier tous les peuples à notre na—'),
    L('heros', 'On a compris.'),
    D('kaiba', '…JE N\'AVAIS PAS FINI ! (son manteau claque) Peu importe. Vous allez affronter ma collection. Cinq cages. Cinq fusions. La cinquième… vous ne la verrez pas. Vous serez partis avant.'),
  ], { x: 720 });
  objectif('Bats ses monstres ! Entre deux cages, frappe Kaibagrid.');
  e.cd = 1.5; let monstre = null, idx = 0;
  const lancerCage = async () => {
    const def = MONSTRES[idx];
    e.invuln = true; e.throwPoseT = .4;
    texteFlottant(e.x, e.y - 120, 'GO, ' + def.nom + ' !', def.coul, 20, { pop: 1.6 });
    const q = cibleProche(e) || M.joueur;
    const cx = (e.x + q.x) / 2, cy = (e.y + q.y) / 2;
    const p = tirEnnemi({ x: e.x, y: e.y - 30, vx: (cx - e.x) * 1.6, vy: (cy - e.y) * 1.6, degats: 0, r: 12, vie: .6, couleur: '#8a3ad0', forme: 'cage' });
    void p;
    await $(attendre(650));
    M.flash = .5; M.flashCouleur = def.coul; son('sixpaths'); onde(cx, cy, def.coul, 120, .5); eclat(cx, cy - 30, def.coul, 20, 300);
    monstre = ajouterEnnemi({ type: 'boss', ...dessin(def.ck), x: cx, y: cy, face: -1, vie: vieBoss(def.vie), entree: false, rayon: [22, 32, 40, 48, 64][idx], taille: def.taille, nom: def.nom, couleur: def.coul, lourd: idx >= 3 });
    monstre.ia = iaMonstre(monstre, idx);
    monstre.defIdx = idx;
  };
  e.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    errer(e, 110, [560, 260, 840, 480]);
    e.cd -= dt;
    if (e.cd > 0) return;
    e.cd = monstre && !monstre.mort ? 2.6 : 1.6;
    eventail(e, 3, .3, 300, { degats: 7, r: 10, forme: 'carte', couleur: '#f0e8d0' });
  };
  let capture = false;
  for (idx = 0; idx < MONSTRES.length; idx++) {
    const def = MONSTRES[idx];
    await lancerCage();
    if (idx === 0) monstre.plancher = monstre.vieMax * .1;
    await $(quand(() => { barreBoss(def.nom, Math.max(0, monstre.vie / monstre.vieMax)); return monstre.mort || (idx === 0 && monstre.vie <= monstre.vieMax * .1); }));
    if (idx === 0 && !monstre.mort) {
      // PIKURIFFLEUR : on ne le tue pas, il se rend… et nous choisit
      monstre.ia = () => { }; monstre.dep = { x: 0, y: 0 }; monstre.invuln = true;
      cine(true); cadrePerso(monstre, 1.9, .8);
      await $(parler([
        N('Le petit monstre s\'arrête net. Il regarde Kaibagrid, puis toi. Il crache une pièce à tes pieds. Une pièce à toi, volée tout à l\'heure.'),
        D('kaiba', 'PIKURIFFLEUR ! Reviens dans ta cage !'),
        N('Pikuriffleur saute dans ton sac. Il n\'en ressortira pas.', { fx: 'coeur' }),
      ]));
      cadre(null); cine(false);
      finir(monstre); capture = true;
      if (C.partie) C.partie.pikuriffleur = true;
      toast('PIKURIFFLEUR REJOINT LE VAISSEAU (il vole des pièces à l\'équipage).', '#f8d838');
    }
    nettoyer();
    if (idx < MONSTRES.length - 1) {
      // la fenêtre : Kaibagrid est à découvert jusqu'au prochain seuil
      e.invuln = false;
      objectif('Kaibagrid est à découvert : FRAPPE-LE !');
      texteFlottant(e.x, e.y - 120, 'IMPOSSIBLE !', '#e8e8f0', 18);
      const seuil = e.vieMax * MONSTRES[idx].seuil;
      e.vie = Math.max(e.vie, seuil + 1); e.plancher = seuil;
      await $(quand(() => { barre(e, 'KAIBAGRID ROCKETMONSTER', 'CAGE ' + (idx + 2) + '/5'); return e.vie <= seuil; }));
      objectif('Bats ses monstres ! Entre deux cages, frappe Kaibagrid.');
    }
  }
  // la cinquième est tombée : il n'a plus rien
  e.invuln = false;
  phaseBoss(e, 'PLUS DE CAGES !');
  objectif('Kaibagrid n\'a plus de monstres. Finis-le !');
  e.plancher = e.vieMax * .04;
  e.vie = Math.min(e.vie, e.vieMax * .2);
  await $(quand(() => { barre(e, 'KAIBAGRID ROCKETMONSTER', 'SANS CARTES'); return e.vie <= e.vieMax * .04; }));
  void capture;
  await $(battu($, e, lu, 'KAIBAGRID ROCKETMONSTER', [
    N('Kaibagrid tombe à genoux, le manteau en tas autour de lui. Le bébé monstre lui lèche la joue.'),
    D('kaiba', 'Mon… mon dragon. Mon dieu de la dernière cage. Battu. Par un frisbee. (il serre le poing) C\'est… c\'est une erreur de règlement.'),
    D('kaiba', '(plus bas, au bébé monstre) Ça va, toi ? Oui. Oui, ça va. Personne ne t\'a fait mal.'),
  ], 'Il siffle. Le plafond s\'ouvre : un monstre-oiseau l\'attrape par le col et l\'emporte. On l\'entend encore crier « …ET PLUTÔT DEUX FOIS QU\'UNE ! »'));
  await $(sortieSalle($, 'Le dojo du second ►'));
}

// ---- RYLO, FORME ULTIME « L'ASURA DE L'ÉCLIPSE » : ses attaques, en pixel art ------------------------
// (propDessine : les invités de la coop les redessinent chez eux)
// le sol qui prévient du FINAL FLASH : un couloir d'or qui se remplit vers le bord
DESSINS_PROPS.flashSol = (g, p, t, x, y, dir, t0, delai, duree) => {
  const u = t - t0; if (u < 0 || u > delai + duree) return;
  const L_ = dir > 0 ? 960 - x : x, v = Math.min(1, u / delai), cl = v > .6 && Math.sin(t * 34) > 0, X = (d, w) => dir > 0 ? x + d : x - d - w;
  g.save(); g.globalAlpha = .2 + .2 * v; Pk(g, X(0, L_), y - 44, L_, 88, cl ? '#fff6c0' : '#de8814');
  g.globalAlpha = .38; Pk(g, X(0, L_ * v), y - 44, L_ * v, 88, '#ffd04c'); g.globalAlpha = .95;
  for (const yy of [y - 46, y + 42]) { Pk(g, X(0, L_), yy, L_, 5, '#5a2006'); Pk(g, X(0, L_), yy + 1, L_, 2, cl ? '#fffff2' : '#ffd04c'); }
  for (let d = (t * 260) % 64; d < L_ - 24; d += 64) for (let k = 0; k < 5; k++) for (const m of [-1, 1]) Pk(g, X(d + (4 - k) * 5, 6), y + m * k * 5 - 2, 6, 5, '#fff6c0');
  g.restore();
};
// la décharge : elle part étroite des deux mains, s'ouvre, et remplit le couloir
DESSINS_PROPS.finalFlash = (g, p, t, x, y, dir, t0, duree) => {
  const u = t - t0; if (u < 0 || u > duree + .28) return;
  const env = Math.min(1, u / .1) * Math.min(1, Math.max(0, (duree + .28 - u) / .28)), L_ = dir > 0 ? 990 - x : x + 30, tete = Math.min(L_, u * 5200), f = Math.floor(t * 24);
  const bruit = (d, k) => Math.sin(d * .045 - t * 30 + k) * .5 + Math.sin(d * .13 - t * 47 + k * 2) * .3 + (((d / 6 | 0) * 7 + f * 5 + k * 3) % 5) * .08;
  g.save();
  [['#5a2006', 1.12, 0], ['#de8814', 1.04, 1], ['#ffb02a', .92, 2], ['#ffe682', .74, 3], ['#fffff2', .5, 4]].forEach(([c, m, k]) => {
    for (let d = 0; d < tete; d += 6) {
      const o = Math.min(1, d / 230), h = (22 + 54 * o * (2 - o)) * m * env * (1 + .1 * bruit(d, k)), yc = y - 146 + 78 * o * o * (3 - 2 * o); Pk(g, dir > 0 ? x + d : x - d - 6, Math.round((yc - h) / 3) * 3, 6, Math.round(h * 2 / 3) * 3, c);
    }
  });
  // la boule entre les mains, ses rayons, et les éclairs qui courent le long
  const R = (30 + 5 * Math.sin(t * 40)) * env;
  for (const [c, m] of [['#de8814', 1.25], ['#ffe682', 1], ['#fffff2', .7]]) for (let yy = -R * m; yy < R * m; yy += 3) { const w = Math.sqrt(R * R * m * m - yy * yy); Pk(g, x - w, y - 146 + yy, w * 2, 3, c); }
  for (let i = 0; i < 9; i++) { const a = i * .7 + f * .9, l = R * (1.5 + (i * 3 + f) % 4 * .35); for (let q = R * 1.2; q < l + 14; q += 5) Pk(g, x + Math.cos(a) * q - 2, y - 146 + Math.sin(a) * q - 2, 5, 5, '#fff6c0'); }
  if (env > .5) for (let i = 0; i < 3; i++) { let yy = y - 70 + (i - 1) * 60; for (let d = 216; d < tete - 12; d += 12) { yy += (((d / 12 | 0) * 13 + f * 7 + i * 5) % 7 - 3) * 3; Pk(g, dir > 0 ? x + d : x - d - 12, yy, 13, 3, i % 2 ? '#cc92fa' : '#fffff2'); } }
  g.restore();
};
// ASURA : une coupe à travers tout le dojo ; le fil brille, puis l'espace s'ouvre
DESSINS_PROPS.coupeAsura = (g, p, t, x0, y0, x1, y1, t0, delai) => {
  const u = t - t0, v = u - delai; if (u < 0 || v > .5) return;
  const L_ = Math.hypot(x1 - x0, y1 - y0); g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0));
  if (v < 0) {
    const w = Math.min(1, u / delai); g.globalAlpha = .16 + .18 * w; Pk(g, 0, -28, L_, 56, Math.sin(t * 32) > 0 && w > .6 ? '#ff6a6a' : '#6a2aa6');
    g.globalAlpha = 1; for (const m of [-28, 26]) for (let d = 0; d < L_; d += 26) Pk(g, d, m, 14, 3, '#ae66e8');
    Pk(g, 0, -1, L_ * w, 3, '#ff3a3a'); Pk(g, Math.max(0, L_ * w - 60), -3, 60, 6, '#ffffff');
  } else {
    const k = 1 - v / .5; for (const [c, h] of [['#18062e', 34], ['#8c44cc', 25], ['#ff3a3a', 16], ['#ffffff', 8]]) for (let d = 0; d < L_; d += 12) { const q = h * k * (.75 + .25 * Math.sin(d * .05 + h)); Pk(g, d, -q, 12, q * 2, c); }
    for (let i = 0; i < 26; i++) { const d = (i * 173) % L_, m = i % 2 ? 1 : -1; Pk(g, d + v * 90, m * (14 + v * (90 + i * 9)), 5 * k + 2, 5 * k + 2, i % 3 ? '#cc92fa' : '#18062e'); }
  }
  g.restore();
};
// un portail au sol, et le sabre qui en jaillit
DESSINS_PROPS.portailSabre = (g, p, t, x, y, t0, delai) => {
  const u = t - t0, v = u - delai; if (u < 0 || v > .55) return;
  const o = Math.min(1, u / .3) * Math.min(1, Math.max(0, (.55 - v) / .2)); g.save();
  for (const [c, m] of [['#cc92fa', 1], ['#6a2aa6', .9], ['#18062e', .76], ['#050208', .58]]) for (let yy = -21 * m; yy < 21 * m; yy += 3) { const w = 46 * o * Math.sqrt(m * m - yy * yy / 441); Pk(g, x - w, y + yy, w * 2, 3, c); }
  for (let i = 0; i < 8; i++) { const a = t * 4 + i * .785, q = 40 * o; Pk(g, x + Math.cos(a) * q - 2, y + Math.sin(a) * q * .45 - 2, 5, 4, '#e8c4ff'); }
  const h = v < 0 ? (u > delai * .7 ? 18 : 0) : 168 * Math.min(1, v / .07) * Math.min(1, (.55 - v) / .18);
  if (h) for (let q = 0; q < h; q += 6) { const w = Math.max(2, 9 * Math.min(1, (h - q) / 30) + Math.sin(q * .4 + t * 50) * 2); Pk(g, x - w - 4, y - q - 6, w * 2 + 8, 6, '#a80814'); Pk(g, x - w, y - q - 6, w * 2, 6, '#ff4a4a'); Pk(g, x - w * .55, y - q - 6, w * 1.1, 6, '#ffffff'); }
  g.restore();
};
// la ruée : le couloir violet où il va passer
DESSINS_PROPS.rueeAsura = (g, p, t, x0, y0, x1, y1, t0, delai, dir) => {
  const u = t - t0; if (u < 0 || u > delai + .5) return;
  const v = u / delai, w = x1 - x0, h = y1 - y0; g.save(); g.globalAlpha = v < 1 ? .22 + .2 * v : Math.max(0, .5 - (u - delai)); Pk(g, x0, y0, w, h, Math.sin(t * 30) > 0 && v > .55 ? '#ff5a6a' : '#6a2aa6');
  g.globalAlpha = Math.min(1, u * 6, (delai + .5 - u) * 4); for (const yy of [y0, y1 - 4]) { Pk(g, x0, yy, w, 4, '#18062e'); Pk(g, x0, yy + 1, w, 2, '#cc92fa'); }
  if (v < 1) for (let d = (t * 320) % 56; d < w - 20; d += 56) for (let k = 0; k < 4; k++) for (const m of [-1, 1]) Pk(g, dir > 0 ? x0 + d + (3 - k) * 5 : x1 - d - (3 - k) * 5 - 5, (y0 + y1) / 2 + m * k * 5 - 2, 6, 5, '#e8c4ff');
  else for (let i = 0; i < 9; i++) Pk(g, x0, y0 + 6 + i * (h - 12) / 9, w, i % 3 ? 2 : 4, i % 2 ? '#ff6a6a' : '#ffffff');
  g.restore();
};
// à mi-vie, l'éclipse tombe sur le dojo
DESSINS_PROPS.nuitEclipse = (g, p, t, t0) => {
  const k = Math.min(1, (t - t0) / .8); g.save(); g.globalAlpha = .5 * k; Pk(g, -20, -20, 1000, 640, '#0c0418');
  g.globalAlpha = k; for (let i = 0; i < 26; i++) { const v = (t * (.12 + (i % 5) * .03) + i * .137) % 1; g.globalAlpha = k * (1 - v) * .8; Pk(g, (i * 97 + Math.sin(t + i) * 14) % 960, 600 - v * 420, 4, 4, i % 3 ? '#8c44cc' : '#ffd04c'); }
  g.restore();
};

// À « LAMES INSTABLES », les sabres débordent : il devient géant. Vrai combat, vie à lui. Battu, il
// redevient lui-même et la suite (le portail, bras croisés) ne change pas.
async function asura($, e, lu) {
  const [XG, YH, XD, YB] = [220, 392, 740, 500], borne = (v, a, c) => Math.max(a, Math.min(c, v)), plein = [], avant = { taille: e.taille, rayon: e.rayon, haut: e.haut };
  const garder = p => { plein.push(p); return p; }, oter = p => { retirer(p); const i = plein.indexOf(p); if (i >= 0) plein.splice(i, 1); };
  e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.portailT = 0; e.chargePoseT = 0; e.invisible = false; e.invuln = true; phaseBoss(e, 'LAMES INSTABLES !');
  nettoyer(); figer(lu); barreBoss(null); cine(true);
  marcher(lu, 150, 470, 320).then(() => { lu.face = 1; }); if (M.joueur && !M.joueur.mort) marcher(M.joueur, 235, 500, 340).then(() => { M.joueur.face = 1; });
  await $(marcher(e, 540, 410, 280)); e.face = -1; cadrePerso(e, 1.6, .7);
  await $(parler([
    N('Les trois sabres grésillent. Les lames crachent, débordent, coulent sur ses poings. Il ne les lâche pas.'),
    D('rylo', 'Toute ma vie, on m\'a dit : « deuxième ». Le prince. L\'élève. Le sabreur. L\'héritier. Quatre deuxièmes, cousus ensemble. …Vous savez ce que ça fait, quatre deuxièmes ?', { fx: 'choc' }),
    D('luminae', 'Ses ombres… elles ont des bras. RECULEZ !'),
  ]));
  for (let i = 0; i < 6; i++) {
    M.secousse = 5 + i * 3; onde(e.x, e.y - 20, i % 2 ? '#8a3ad0' : '#ffd04c', 60 + i * 34, .35); eclat(e.x, e.y - 40, i % 2 ? '#18062e' : '#ffd04c', 8 + i * 3, 280);
    M.flash = .1 + i * .06; M.flashCouleur = i % 2 ? '#8a3ad0' : '#ffe682'; son(i % 2 ? 'bigbounce' : 'charge'); await $(attendre(300));
  }
  for (let i = 0; i < 40 && !hdPerso('rylo_ultime'); i++) await $(attendre(100));
  M.flash = 1; M.flashCouleur = '#fff6c0'; M.secousse = 34; son('sixpaths'); eclat(e.x, e.y - 60, '#ffd04c', 50, 520);
  if (hdPerso('rylo_ultime')) { e.ck = 'rylo_ultime'; e.hd = null; e.taille = .6; } else e.taille = 2.4;
  e.rayon = 53; e.haut = 127; e.nom = 'RYLO, L\'ASURA DE L\'ÉCLIPSE'; e.x = 540; e.face = -1;
  const nj = M.joueurs.length, mini = 14 + nj; let tc = 0;
  e.vie = e.vieMax = vieBoss(1600); e.plancher = e.vieMax;
  for (let i = 0; i < 3; i++) onde(e.x, e.y - 30, ['#ffd04c', '#ffffff', '#8a3ad0'][i], 200 + i * 90, .6 + i * .15);
  cadre(480, 300, 1, 6); e.charging = true; e.charge = 1; await $(attendre(850)); e.charging = false; e.throwPoseT = .3; son('roar'); M.secousse = 24;
  await $(impact('L\'ASURA DE L\'ÉCLIPSE', '#ffd04c'));
  cadre(null); cine(false); lacher(lu); M.boss = e; e.invuln = false; e.phase = 1; e.cd = 1; e.der = '';
  objectif('Survis à l\'asura !'); toast('Quand il écarte les bras : SORS DU COULOIR D\'OR. Après son FINAL FLASH, il est vidé : frappe !', '#ffd04c');
  let act = null, dur = false, nF = 0;
  const poses = () => { e.charging = false; e.forceFr = null; }, vise = i => { const v = vivants(); return v.length ? v[i % v.length] : null; }, T = () => +M.temps.toFixed(2);
  const couper = (q, a, delai) => {
    const x = q ? q.x : 480, y = q ? pied(q) : 440, c = Math.cos(a), s_ = Math.sin(a) * .6, x0 = Math.round(x - c * 900), y0 = Math.round(y - s_ * 900), x1 = Math.round(x + c * 900), y1 = Math.round(y + s_ * 900);
    const p = garder(propDessine('coupeAsura', [x0, y0, x1, y1, T(), delai], { x, y: 0, brut: true, sol: true })); sonAttaque('lame', 0);
    $(attendre(delai * 1000)).then(() => {
      setTimeout(() => oter(p), 700); if (e.phase !== 1 || e.invuln) return;
      sonAttaque('lame', 1); M.secousse = Math.max(M.secousse, 11); const n = Math.hypot(x1 - x0, y1 - y0);
      frapper(j => Math.abs((j.x - x0) * (y1 - y0) - (pied(j) - y0) * (x1 - x0)) / n < 28, 14, j => ({ x: j.x, y: j.y - 20 }));
    }).catch(() => { });
  };
  const flash = () => {
    const x = Math.round(e.x + e.face * 90), y = Math.round(pied(e)); act.x = x; act.y = y; act.dir = e.face; act.touche = new Map();
    const p = garder(propDessine('flashSol', [x, y, e.face, T(), act.d, act.l], { x: 480, y: 0, brut: true, sol: true })); setTimeout(() => oter(p), (act.d + act.l + .3) * 1000);
    sonAttaque('flash', 0); texteFlottant(e.x, e.y - 180, act.n ? 'ENCORE… FLAAASH !' : 'FINAL… FLAAASH !', '#ffe060', 26, { pop: 1.8 });
  };
  e.ia = (e, dt) => {
    if (e.mort) return;
    e.dep = { x: 0, y: 0 }; e.x = borne(e.x, XG, XD); e.y = borne(e.y, YH, YB); e.z = 0;
    if (!M.controle) return;
    tc += dt; e.plancher = e.vieMax * Math.max(dur ? .03 : .45, 1 - tc / mini);
    if (!dur && !act && e.vie <= e.vieMax * .46) {
      dur = true; e.throwPoseT = .3; e.stun = 0; e.cd = .9; M.flash = .8; M.flashCouleur = '#0c0418'; M.secousse = 20; son('roar'); onde(e.x, e.y - 20, '#ffd04c', 300, .7); garder(propDessine('nuitEclipse', [T()], { x: 480, y: 0, brut: true, sol: true }));
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; tirEnnemi({ x: e.x, y: e.y - 40, vx: Math.cos(a) * 190, vy: Math.sin(a) * 150, degats: 9, r: 12, forme: 'sabre', couleur: '#ff3a3a', vie: 5 }); }
      toast('RYLO : « L\'ÉCLIPSE. MÊME LE SOLEIL PASSE DEUXIÈME. »', '#cc92fa');
    }
    if (act) {
      act.t += dt;
      if (act.k === 'flash') {
        if (!act.pose) { const v = Math.min(1, act.t / .55); e.x = act.x0 + (act.x1 - act.x0) * v; e.y = act.y0 + (act.y1 - act.y0) * v; e.forceFr = 'dash'; if (v >= 1) { act.pose = 1; act.t = 0; e.face = act.sens; flash(); } return; }
        const u = act.t - act.d; e.charging = u < 0; e.charge = borne(act.t / act.d * 1.3, 0, 1); e.forceFr = 'throw';
        if (u >= 0 && !act.tir) {
          act.tir = 1; e.throwPoseT = .34; sonAttaque('flash', 1); son('superthrow'); M.flash = .6; M.flashCouleur = '#fff6c0';
          const p = garder(propDessine('finalFlash', [act.x + act.dir * 51, act.y, act.dir, T(), act.l], { x: 480, y: 3000, brut: true })); setTimeout(() => oter(p), (act.l + .4) * 1000);
        }
        if (u >= 0) {
          if (u < act.l) { e.throwPoseT = Math.max(e.throwPoseT || 0, .1); M.secousse = Math.max(M.secousse, 10); }
          if (u < act.l) for (const j of M.joueurs) if (!j.mort && (j.x - act.x) * act.dir > -20 && Math.abs(pied(j) - act.y) < 48) { const n = act.touche.get(j) || [0, -9]; if (n[0] < 2 && act.t - n[1] > .45) { n[0]++; n[1] = act.t; act.touche.set(j, n); blesserJoueur(15, { x: j.x - act.dir * 30, y: j.y }, j); } }
          if (u >= act.l + .15) {
            poses(); if (dur && !act.n) { const q = vise(Math.floor(Math.random() * 9)); act = { k: 'flash', t: 0, n: 1, d: .95, l: .6, sens: -act.dir, x0: e.x, x1: act.dir > 0 ? XD : XG, y0: e.y, y1: borne(q ? q.y : e.y, YH, YB) }; return; }
            act = null; e.stun = Math.max(e.stun || 0, dur ? 1.7 : 1.9); texteFlottant(e.x, e.y - 185, 'VIDÉ !', '#ffffff', 22); son('stun');
          }
        }
      } else if (act.k === 'asura') {
        e.charging = act.n < act.max; e.charge = 1; e.forceFr = act.n < act.max ? 'throw' : null;
        if (act.n < act.max && act.t >= act.n * act.pas) { couper(vise(act.n + act.s), act.a + act.n * 1.05, act.del); act.n++; if (act.n === act.max) act.fin = act.t + act.del; }
        if (act.fin && !act.lance && act.t >= act.fin - .12) { act.lance = 1; e.charging = false; e.forceFr = 'dash'; }
        if (act.fin && act.t >= act.fin + .5) { poses(); act = null; }
      } else if (act.k === 'portails') {
        e.charging = act.n < act.max; e.charge = .5; e.forceFr = act.n < act.max ? 'throw' : null;
        if (act.n < act.max && act.t >= .1 + act.n * .17) {
          const q = act.n % 2 ? null : vise(act.n / 2), x = Math.round(q ? borne(q.x, 70, 890) : 90 + Math.random() * 780), y = Math.round(q ? pied(q) : 330 + Math.random() * 250); act.n++;
          danger($, x, y, 52, .95, 13, '#8a3ad0', '', 'lame'); const p = garder(propDessine('portailSabre', [x, y, T(), .95], { x, y: y - 40, brut: true })); setTimeout(() => oter(p), 1700);
        }
        if (act.t >= .1 + act.max * .17 + .6) { poses(); act = null; }
      } else if (act.k === 'lames') {
        e.charging = act.t < .5; e.charge = borne(act.t / .5, 0, 1); e.forceFr = act.t < .5 ? 'throw' : null;
        if (act.n < act.max && act.t >= .55 + act.n * .4) {
          const q = cibleProche(e), x = e.x + e.face * 30, y = e.y - 59; act.n++; e.throwPoseT = .3; son('swish');
          if (q) { const a0 = Math.atan2(q.y - y, q.x - x), m = dur ? 6 : 4; for (let i = 0; i < m; i++) { const a = a0 + (i - (m - 1) / 2) * .27 + (act.n % 2 ? 0 : .13); tirEnnemi({ x, y, vx: Math.cos(a) * 310, vy: Math.sin(a) * 310, degats: 9, r: 13, forme: 'sabre', couleur: act.n % 2 ? '#ff3a3a' : '#b060ff', vie: 4 }); } }
        }
        if (act.t >= .9 + act.max * .4) { poses(); act = null; }
      } else {
        const v = borne((act.t - act.p) / (act.d - act.p), 0, 1);
        e.charging = act.t < act.p; e.charge = borne(act.t / act.p, 0, 1); e.forceFr = act.t < act.p ? 'throw' : 'dash';
        e.x = act.x0 + (act.x1 - act.x0) * v * v; e.y = act.y0 + (act.y1 - act.y0) * Math.min(1, act.t / act.p);
        if (act.t >= act.d) { poses(); act = null; M.secousse = 14; e.stun = Math.max(e.stun || 0, .5); }
      }
      return;
    }
    if (e.stun > 0) return;
    const q = cibleProche(e); if (!q) return;
    e.face = q.x >= e.x ? 1 : -1;
    const tx = borne(q.x - e.face * 210, XG, XD), ty = borne(q.y - 24, YH, YB), n = Math.hypot(tx - e.x, ty - e.y);
    if (n > 24) e.dep = { x: (tx - e.x) / n * 95, y: (ty - e.y) / n * 60 };
    e.cd -= dt * (1 + .07 * Math.max(0, M.joueurs.length - 1));
    if (e.cd > 0) return;
    // le Final Flash vient vite (c'est sa signature), puis au plus un coup sur trois
    const L_ = ['asura', 'portails', 'lames', 'ruee'].filter(x => x !== e.der), k = nF <= 0 && e.der ? 'flash' : L_[Math.floor(Math.random() * L_.length)]; nF = k === 'flash' ? 2 : nF - 1; e.der = k; e.cd = dur ? .7 : 1.1;
    if (k === 'flash') { const sens = q.x >= e.x ? 1 : -1; act = { k, t: 0, n: 0, d: dur ? 1.25 : 1.5, l: .8, sens, x0: e.x, x1: sens > 0 ? XG : XD, y0: e.y, y1: borne(q.y, YH, YB) }; son('dash'); }
    else if (k === 'asura') { act = { k, t: 0, n: 0, max: dur ? 5 : 3, pas: dur ? .26 : .36, del: dur ? .85 : 1, a: Math.random() * Math.PI, s: Math.floor(Math.random() * nj) }; texteFlottant(e.x, e.y - 180, 'ASURA !', '#cc92fa', 24); }
    else if (k === 'portails') { act = { k, t: 0, n: 0, max: Math.min(12, 5 + nj) }; son('charge'); texteFlottant(e.x, e.y - 180, 'SOUS VOS PIEDS.', '#b07aff', 18); }
    else if (k === 'lames') { act = { k, t: 0, n: 0, max: dur ? 4 : 3 }; son('charge'); }
    else {
      const dir = e.face, x1 = borne(q.x + dir * 200, XG, XD), y = pied(q), ya = y - 42, yb = y + 28, xa = Math.min(e.x, x1) - 70, xb = Math.max(e.x, x1) + 100;
      const p = garder(propDessine('rueeAsura', [Math.round(xa), Math.round(ya), Math.round(xb), Math.round(yb), T(), .8, dir], { x: (e.x + x1) / 2, y: yb - 48, brut: true, sol: true }));
      act = { k, t: 0, d: 1.1, p: .7, x0: e.x, x1, y0: e.y, y1: borne(q.y, YH, YB) }; sonAttaque('charge', 0); texteFlottant(e.x, e.y - 180, 'DERRIÈRE TOI.', '#b07aff', 18);
      $(attendre(800)).then(() => {
        setTimeout(() => oter(p), 600); if (e.phase !== 1 || e.invuln) return;
        sonAttaque('lame', 1);
        frapper(j => j.x > xa && j.x < xb && pied(j) > ya - 6 && pied(j) < yb + 6, 17, j => ({ x: j.x - dir * 20, y: j.y }));
      }).catch(() => { });
    }
  };
  await $(quand(() => { barreBoss('L\'ASURA DE L\'ÉCLIPSE', Math.max(0, e.vie / e.vieMax)); return e.vie <= e.vieMax * .03; }));
  e.phase = 9; e.invuln = true; e.ia = () => { }; e.dep = { x: 0, y: 0 }; poses(); e.throwPoseT = 0; for (const p of [...plein]) oter(p);
  e.x = borne(e.x, XG, XD); calmer(); figer(lu); cine(true); barreBoss(null); cadre(480, 300, 1, 5); e.stun = 60; ralenti(.35, 900); M.secousse = 24; son('sixpaths'); eclat(e.x, e.y - 60, '#ffd04c', 50, 460);
  await $(attendre(900));
  // l'éclipse se referme, les bras d'ombre tombent en fumée
  for (let i = 0; i < 4; i++) eclat(e.x + (i - 1.5) * 50, e.y - 90, i % 2 ? '#8a3ad0' : '#18062e', 18, 380);
  M.flash = 1; M.flashCouleur = '#fff6c0'; Object.assign(e, dessin('rylo_zorgeta')); e.hd = e.hd || null; e.taille = avant.taille; e.rayon = avant.rayon; e.haut = avant.haut; e.stun = 0; e.nom = 'RYLO ZORGETA';
}

// ---- SALLE 10 : LE DOJO — RYLO ZORGETA -------------------------------------------------------------
async function dojo($) {
  prechargerPerso('rylo_ultime');   // sa forme ultime, un gros dessin chargé à part
  const S = SALLES.dojo;
  const { lu, e } = await arriver($, S, 'rylo_zorgeta', 'RYLO ZORGETA', 1150, [
    N('Un dojo noir. Des sabres au mur, tous rangés pointe en l\'air. Au centre, un homme bras croisés, les cheveux noirs dressés comme une flamme. Deux sabres laser rouges pendent à sa ceinture. Un troisième, éteint, entre ses dents.'),
    D('rylo', '(il ne bouge pas) La navigatrice. Le cuistot. Le doc. Le petit. L\'artificier. Le dresseur. (un temps) Des amateurs.'),
    D('rylo', 'Moi, je suis le second. Le bras droit. Celui qui sera le premier, un jour. (le sabre de sa bouche s\'allume, rouge, instable) Et vous… vous êtes une marche.'),
  ], { x: 680 });
  objectif('Frappe Rylo Zorgeta ! Quand il lève les mains : SORS DE LA LIGNE.');
  e.cd = 1.3; e.portailT = 0;
  e.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    if (e.portailT > 0) { e.portailT -= dt; e.dep = { x: 0, y: 0 }; return; }
    const q = cibleProche(e); if (!q) return;
    const dx = q.x - e.x, dy = q.y - e.y, n = Math.hypot(dx, dy) || 1;
    e.face = dx >= 0 ? 1 : -1;
    e.dep = n > 150 ? { x: dx / n * 170, y: dy / n * 170 } : { x: -dx / n * 60, y: 0 };
    e.cd -= dt;
    if (e.cd > 0) return;
    const r = Math.random(), rage = e.vie < e.vieMax * .6;
    if (r < .35) {
      // les trois sabres : trois entailles en éventail devant lui
      e.cd = 1.4; e.chargePoseT = .3; texteFlottant(e.x, e.y - 110, 'SANTÔRYÛ !', '#ff3a3a', 18); son('dash');
      for (let k = -1; k <= 1; k++) danger($, e.x + e.face * 110, pied(e) + k * 70, 56, .55, 12, '#ff3a3a', k ? '' : 'SLASH !', 'lame');
    } else if (r < .62) {
      // le portail des ténèbres : il disparaît, réapparaît derrière un joueur
      e.cd = 1.8; e.portailT = .9; e.invisible = true; onde(e.x, e.y, '#3a1a5a', 80, .4); eclat(e.x, e.y - 40, '#3a1a5a', 16, 220);
      const cib = auHasard(); if (!cib) return;
      $(attendre(800)).then(() => {
        e.x = Math.max(M.salle.bornes[0], Math.min(M.salle.bornes[2], cib.x - (cib.face || 1) * 70)); e.y = cib.y; e.invisible = false;
        onde(e.x, e.y, '#8a3ad0', 80, .3); texteFlottant(e.x, e.y - 100, 'DERRIÈRE TOI.', '#b07aff', 16);
        danger($, cib.x, pied(cib), 60, .45, 14, '#8a3ad0', 'TRANCHÉ !');
      }).catch(() => { });
    } else if (r < .85) {
      // FINAL FLASH : il lève les mains, la ligne s'illumine, puis la décharge
      e.cd = rage ? 2.6 : 3.2; e.chargePoseT = 1.4; e.portailT = 1.3;
      texteFlottant(e.x, e.y - 120, 'FINAL… FLAAASH !', '#ffe060', 24, { pop: 1.8 });
      rayon($, pied(e), 40, 1.4, 22, '#ffe060', 'FLASH !');
      if (rage) rayon($, pied(e) + (pied(e) > 400 ? -110 : 110), 34, 1.7, 18, '#ffe060', '', 'flash');
    } else { e.cd = 1; eventail(e, rage ? 5 : 3, .2, 380, { degats: 9, r: 10, forme: 'energie', couleur: '#ff3a3a' }); }
  };
  e.plancher = e.vieMax * .43;   // il ne peut pas mourir avant sa transformation
  await $(quand(() => { barre(e, 'RYLO ZORGETA'); return e.vie <= e.vieMax * .45; }));
  await $(asura($, e, lu));
  e.invisible = false;
  await $(battu($, e, lu, 'RYLO ZORGETA', [
    N('Les sabres s\'éteignent l\'un après l\'autre. Celui de la bouche en dernier. Rylo reste debout. Il refuse de tomber.'),
    D('rylo', 'Je… ne perds… pas. (il crache le sabre) Je suis le second. Le second ne perd pas. Il… attend son tour.'),
    D('luminae', 'Ton tour de quoi ?'),
    D('rylo', '(il regarde le plafond, vers le pont) Le capitaine attend celui du patron. Moi, j\'attends celui du capitaine. Tout le monde attend quelqu\'un, sur cette station. (un sourire, mauvais) Le capitaine vous attend, vous. Allez-y. Je veux voir.'),
  ], 'Il ouvre un portail noir derrière lui et recule dedans, bras croisés, sans nous quitter des yeux.'));
  await $(sortieSalle($, 'Sors sur la coque ►'));
}

// ---- SALLE 11 : LA COQUE — la course sous les canons -----------------------------------------------
async function coque($) {
  prechargerPerso('dark_ganondara_ultime');   // on prend de l'avance sur le gros dessin du pont
  const S = SALLES.coque;
  const E = ETAT(DCO); E.visee = [];
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(480, 280, 1.2, .6);
  await $(parler([
    N('Dehors. Le vide, les étoiles, et la coque noire de la station sous vos pieds. Au loin, notre vaisseau suit, prudemment. Toutes les tourelles de la coque se tournent vers vous en même temps.'),
    D('luminae', 'Le pont est au bout. Ne t\'arrête pas. Les canons visent où tu ES, pas où tu VAS.'),
  ]));
  cadre(null); cine(false);
  lacher(lu);
  objectif('Cours ! Les canons tirent là où tu te tiens.');
  let feu = true;
  const canons = async () => {
    while (feu) {
      await $(attendre(650));
      if (!feu || !M.controle) continue;
      for (const q of vivants()) {
        const x = q.x, y = pied(q);
        E.visee.push({ x, y, t: M.temps });
        danger($, x, y, 48, 1, 12, '#ff3a3a', 'BOUM !');
        setTimeout(() => { E.visee = E.visee.filter(v => v.t !== undefined && M.temps - v.t < 1.1); }, 1100);
      }
    }
  };
  canons().catch(() => { });
  await $(groupe($, { s: 3, c: 2 }, cote('d')));
  await $(quand(() => debout() <= 1));
  toast('Un sas s\'ouvre sur la coque : des renforts !', '#8a3ad0');
  await $(groupe($, { k: 1, s: 2, c: 2 }, cote('h')));
  await $(tousVaincus());
  ouvrirSortie();
  objectif('Le pont ! Fonce ►');
  await $(sortir());
  feu = false; E.visee = [];
  await $(fondu(true));
}

// ---- SALLE 12 : LE PONT — DARK GANONDARA NOIRE -----------------------------------------------------
// le point de reprise du capitaine : un groupe qui tombe pendant sa forme ultime la reprend
// directement (sinon il refaisait les quatre phases depuis le début)
let REPRISE_CAP = false;
// ses dessins passent tous par le réseau : les coéquipiers les voient aussi
FX.susanoNoir = (g, e, t, avant) => {
  if (!avant || e.mort) return;
  // le Susano noir : une cage thoracique violette autour de lui
  g.save(); g.globalAlpha = .35 + Math.sin(t * 8) * .1; g.strokeStyle = '#8a3ad0'; g.lineWidth = 6;
  for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(e.x, e.y - 50, 70 - k * 6, 90 - k * 14, 0, Math.PI * .15, Math.PI * .85); g.stroke(); g.beginPath(); g.ellipse(e.x, e.y - 50, 70 - k * 6, 90 - k * 14, 0, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  g.globalAlpha = .18; g.fillStyle = '#3a1a5a'; g.beginPath(); g.ellipse(e.x, e.y - 50, 84, 110, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};
DESSINS_PROPS.trouNoir = (g, p, t, x, y) => {
  const r = 70 + Math.sin(t * 6) * 6;
  g.save(); g.globalAlpha = .9; g.fillStyle = '#05030a'; g.beginPath(); g.ellipse(x, y + 48, r, r * .45, 0, 0, Math.PI * 2); g.fill();
  g.globalAlpha = .6; g.strokeStyle = '#8a3ad0'; g.lineWidth = 3;
  for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x, y + 48, r + 10 + k * 16 + ((t * 40) % 16), (r + 10 + k * 16) * .45, 0, 0, Math.PI * 2); g.stroke(); }
  g.restore();
};
// les trois météores-triangles et la Triforce noire qu'ils dessinent au sol
DESSINS_PROPS.meteoresTri = (g, p, t, pointes, debout) => {
  g.save();
  g.globalAlpha = .25 + Math.sin(t * 8) * .1; g.strokeStyle = '#8a3ad0'; g.lineWidth = 4;
  g.beginPath(); pointes.forEach(([x, y], i) => { if (i) g.lineTo(x, y + 48); else g.moveTo(x, y + 48); }); g.closePath(); g.stroke();
  g.globalAlpha = 1;
  pointes.forEach(([x, y], i) => {
    if (debout[i] === '0') return;
    const s = 26 + Math.sin(t * 5 + x) * 2;
    g.fillStyle = '#3a1a0a'; g.beginPath(); g.moveTo(x, y - 30 - s); g.lineTo(x - s, y - 30 + s * .7); g.lineTo(x + s, y - 30 + s * .7); g.closePath(); g.fill();
    g.fillStyle = '#c86a2a'; g.beginPath(); g.moveTo(x, y - 24 - s * .7); g.lineTo(x - s * .65, y - 30 + s * .45); g.lineTo(x + s * .65, y - 30 + s * .45); g.closePath(); g.fill();
    g.fillStyle = '#ffd83a'; g.fillRect(x - 3, y - 34, 6, 6);
  });
  g.restore();
};
// les coins dorés où l'OBLITÉRATION ne touche pas
DESSINS_PROPS.coinsOr = (g, p, t, sauf) => { for (const [x, y] of sauf) { g.save(); g.globalAlpha = .45 + Math.sin(t * 10) * .2; g.fillStyle = '#ffd83a'; g.beginPath(); g.ellipse(x, y + 48, 60, 24, 0, 0, Math.PI * 2); g.fill(); g.restore(); } };
async function pont_capitaine($) {
  prechargerPerso('dark_ganondara_ultime');   // le gros dessin de sa forme ultime (chargé à part)
  const S = SALLES.pont_capitaine;
  const E = ETAT(DPC); E.phase = 'normal';
  const direct = !!REPRISE_CAP && performance.now() - REPRISE_CAP < 600000;   // dix minutes : pas pour une partie reprise plus tard
  const { lu, e } = await arriver($, S, 'dark_ganondara', 'DARK GANONDARA NOIRE', 2300, direct ? [
    N('Le pont penche. Le trou noir respire au milieu du plancher. Le capitaine se relève encore.'),
    D('ganon', 'Encore vous ? (il rit) Alors on reprend. Là où je vous ai noyés.'),
  ] : [
    N('Le pont. Une baie vitrée sur toutes les étoiles, une barre de gouvernail haute comme une porte, un trône face au vide. Le capitaine est debout devant la baie. Une cape noire jusqu\'au sol, une crinière noire jusqu\'aux genoux, un tricorne à plume violette. Il ne se retourne pas.'),
    D('ganon', 'Huit têtes. Vous en avez coupé sept. (il se retourne : un visage vert, une barbe noire, une bouche où il manque des dents, un œil rouge qui tourne) L\'Hydre en a encore une. La plus grosse.'),
    D('ganon', 'Je sers Kael Umbra depuis le premier jour. Avant les fusions. Avant les mondes recousus. (il caresse son crochet) Et le jour où il tombera… c\'est moi qui m\'assiérai à sa place. Pas vous. Pas elle.'),
    D('luminae', '(elle s\'avance) Tu sais qui je suis.'),
    D('ganon', 'La fille. (un rire, plein de trous) Il te cherche dans tous les mondes. Il ne sait pas que tu es là, à mon bord. (le sabre laser s\'allume) Je pourrais te lui ramener. Ou te garder. Comme garantie.'),
  ], { x: 640, y: Y(340), rayon: 48 });
  objectif('Bats le capitaine de l\'Hydre !');
  const susano = { t: 0 };
  let trou = null, trouProp = null;   // { x, y, fin }, et son dessin (visible aussi chez les coéquipiers)
  const fermerTrou = () => { trou = null; if (trouProp) { retirer(trouProp); trouProp = null; } };
  const ouvrirTrou = (x, y, s) => {
    fermerTrou(); trou = { x, y, fin: M.temps + s }; E.phase = 'trou';
    trouProp = propDessine('trouNoir', [Math.round(x), Math.round(y)], { x: 480, y: 0, brut: true, sol: true });
    texteFlottant(x, y - 80, 'KUROUZU !', '#3a1a5a', 22, { pop: 1.6 }); son('sixpaths');
  };
  const majTrou = dt => {
    if (!trou) return;
    attirer(trou.x, trou.y, 140, dt);
    // il mange les disques qui passent trop près
    for (const p of M.projectiles) if (p.camp !== 'ennemi' && !p.mort && Math.hypot(p.x - trou.x, p.y - trou.y) < 80) { p.mort = true; eclat(p.x, p.y, '#8a3ad0', 6, 120); }
    for (const q of vivants()) if (Math.hypot(q.x - trou.x, q.y - trou.y) < 50 && (q.trouCd || 0) < M.temps) { q.trouCd = M.temps + .6; blesserJoueur(8, trou, q); }
    if (M.temps > trou.fin) { fermerTrou(); if (E.phase === 'trou') E.phase = 'normal'; }
  };
  const etrangler = q => {
    // l'étranglement de Force : le joueur est soulevé, étourdi, il perd de la vie
    texteFlottant(q.x, q.y - 100, 'ÉTRANGLÉ !', '#b07aff', 20, { pop: 1.6 });
    q.stun = Math.max(q.stun, 2);
    let n = 0;
    const t = setInterval(() => { if (q.mort || ++n > 4) { clearInterval(t); return; } blesserJoueur(5, e, q); eclat(q.x, q.y - 60, '#b07aff', 6, 120); }, 450);
  };
  const crochet = q => {
    // le crochet : il attrape et tire vers lui, puis le sabre
    texteFlottant(e.x, e.y - 120, 'À L\'ABORDAGE !', '#c8c8d0', 18); son('throw');
    { const dx = e.x - q.x, dy = e.y - q.y, n = Math.hypot(dx, dy) || 1; q.recul = { x: dx / n * 900, y: dy / n * 500 }; if (q.distant) q.reculNet = { n: ((q.reculNet && q.reculNet.n) || 0) + 1, x: q.recul.x, y: q.recul.y }; }
    danger($, e.x + e.face * 60, pied(e), 80, .7, 14, '#ff3a3a', 'TCHAK !');
  };
  const lames = [];
  e.cd = 1.4; e.phase = 1; susano.t = 0;
  e.ia = (e, dt) => {
    majTrou(dt);
    if (susano.t > 0) { susano.t -= dt; if (susano.t <= 0) { e.invuln = false; e.fx = null; } }
    if (!M.controle || e.stun > 0) return;
    const q = cibleProche(e); if (!q) return;
    const dx = q.x - e.x, dy = q.y - e.y, n = Math.hypot(dx, dy) || 1;
    e.face = dx >= 0 ? 1 : -1;
    const v = e.phase >= 2 ? 150 : 115;
    e.dep = n > 120 ? { x: dx / n * v, y: dy / n * v } : { x: 0, y: 0 };
    e.cd -= dt;
    if (e.cd > 0) return;
    const r = Math.random();
    if (e.phase === 1) {
      if (r < .3) { e.cd = 1.6; crochet(q); }
      else if (r < .5 && susano.t <= 0) { e.cd = 2.2; susano.t = 4; e.invuln = true; e.fx = 'susanoNoir'; texteFlottant(e.x, e.y - 130, 'SUSANO NOIR !', '#8a3ad0', 20, { pop: 1.6 }); toast('Il est protégé : ESQUIVE en attendant que le Susano se brise.', '#8a3ad0'); }
      else if (r < .7 && !trou) { e.cd = 2.4; ouvrirTrou(480, Y(400), 5); }
      else { e.cd = 1.1; eventail(e, 3, .2, 380, { degats: 10, r: 10, forme: 'energie', couleur: '#ff3a3a' }); }
    } else if (e.phase === 2) {
      if (r < .3) { e.cd = 2; etrangler(q); }
      else if (r < .55) {
        // forme bête : il charge au crochet
        e.cd = 1.8; texteFlottant(e.x, e.y - 130, 'GRAAAH !', '#5a8a3a', 22); e.forceFr = 'dash'; son('dash');
        bande($, Math.min(e.x, q.x) - 40, pied(q) - 30, Math.max(e.x, q.x) + 40, pied(q) + 30, .8, 18, '#5a8a3a', 'CHARGE !', 'charge', { dir: q.x >= e.x ? 1 : -1 });
        $(attendre(800)).then(() => { e.x = Math.max(M.salle.bornes[0], Math.min(M.salle.bornes[2], q.x)); e.y = q.y; e.forceFr = null; M.secousse = 14; }).catch(() => { });
      } else if (r < .75 && !trou) { e.cd = 2.2; ouvrirTrou(q.x, q.y, 4); }
      else { e.cd = 1.4; crochet(q); }
    } else {
      // l'ultime : la station coule — astéroïdes, trou noir, crochet et sabre
      if (r < .45) { e.cd = 1.2; for (let k = 0; k < 3; k++) danger($, 120 + Math.random() * 720, Y(300) + 48 + Math.random() * 280, 60, 1.2, 14, '#c86a2a', 'ASTÉROÏDE !'); }
      else if (r < .65 && !trou) { e.cd = 2; ouvrirTrou(480, Y(420), 6); }
      else if (r < .85) { e.cd = 1.3; crochet(q); }
      else { e.cd = 1.4; etrangler(q); }
    }
  };
  if (!direct) {
  // PHASE 1 → 2
  await $(quand(() => { barre(e, 'DARK GANONDARA NOIRE', susano.t > 0 ? 'SUSANO NOIR' : 'LE CAPITAINE'); return e.vie <= e.vieMax * .7; }));
  phaseBoss(e, 'LA FORCE !');
  susano.t = 0; e.fx = null; e.invuln = false; e.phase = 2; e.taille = 1.12;
  toast('Il soulève les joueurs à distance. Frappez-le à plusieurs !', '#b07aff');
  await $(quand(() => { barre(e, 'DARK GANONDARA NOIRE', 'LA BÊTE'); return e.vie <= e.vieMax * .4; }));
  // LA TRIFORCE TENGAI
  phaseBoss(e, 'TRIFORCE TENGAI !');
  const ia = e.ia; e.ia = () => { majTrou(1 / 60); }; e.dep = { x: 0, y: 0 }; e.invuln = true; calmer();
  cine(true); cadrePerso(e, 1.5, .8);
  await $(parler([D('ganon', '(il lève son crochet vers la baie : trois éclats de roche brûlante grandissent derrière la vitre) Trois météores. Trois triangles. Et quand le crocodile aura fini de compter… plus rien.')]));
  cadre(null); cine(false);
  ouvrirTrou(480, Y(420), 9);
  const b = S.bornes;
  const POINTES = [[480, b[1] + 30], [b[0] + 160, b[3] - 30], [b[2] - 160, b[3] - 30]];
  const meteores = POINTES.map(([x, y]) => {
    const m = ajouterEnnemi({ type: 'robot', ...dessin('matelot_costaud'), x, y, vie: 120, entree: false, nom: 'MÉTÉORE', couleur: '#c86a2a', invisible: true });
    m.ia = mm => { mm.dep = { x: 0, y: 0 }; };
    return m;
  });
  const metProp = propDessine('meteoresTri', [POINTES, '111'], { x: 480, y: 0, brut: true });
  objectif('Brise un MÉTÉORE avant la fin du tic-tac !');
  toast('TIC… TAC… Brisez au moins UN météore !', '#c86a2a');
  // l'étranglement de Force sur un joueur pendant ce temps
  const q0 = auHasard(); if (q0) etrangler(q0);
  let tic = 0;
  const ticTac = setInterval(() => { tic++; texteFlottant(480, 140, tic % 2 ? 'TIC…' : 'TAC…', '#5a8a3a', 22); son('throw'); }, 1000);
  const t0 = M.temps;
  await $(quand(() => { metProp.net[2] = meteores.map(m => m.mort ? 0 : 1).join(''); barreBoss('TRIFORCE TENGAI · ' + Math.max(0, Math.ceil(10 - (M.temps - t0))), Math.max(0, 1 - (M.temps - t0) / 10)); return meteores.some(m => m.mort) || M.temps - t0 > 10; }));
  clearInterval(ticTac);
  const casse = meteores.some(m => m.mort);
  for (const m of meteores) finir(m);
  retirer(metProp);
  ralenti(.25, 1000);
  M.flash = 1; M.flashCouleur = casse ? '#ffd83a' : '#3a1a5a'; M.secousse = 26; son('special');
  if (casse) {
    texteFlottant(480, 220, 'LA TRIFORCE SE BRISE !', '#ffd83a', 28, { pop: 2 });
    e.vie -= e.vieMax * .08; e.stun = 2;
  } else {
    texteFlottant(480, 220, 'TENGAI !!!', '#8a3ad0', 34, { pop: 2.2 });
    for (const j of vivants()) blesserJoueur(30, e, j);
  }
  fermerTrou(); E.phase = 'normal';
  e.invuln = false; e.ia = ia;
  await $(quand(() => { barre(e, 'DARK GANONDARA NOIRE', 'LA BÊTE'); return e.vie <= e.vieMax * .2; }));
  // L'ULTIME : il fait couler la station
  phaseBoss(e, 'LE NAUFRAGE !');
  e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.invuln = true; calmer();
  cine(true); cadrePerso(e, 1.6, .8);
  await $(parler([
    D('ganon', 'ASSEZ ! (le sabre laser se plante dans le sol du pont ; tout penche) Si je ne peux pas avoir le trône… personne n\'aura la station. Qu\'elle coule ! Qu\'elle COULE avec vous !'),
    N('Le Susano noir l\'enveloppe tout entier. Il grandit. Un crochet de lumière violette, un sabre rouge immense. Derrière la baie, des astéroïdes. Devant, un trou noir qui s\'ouvre dans le plancher.'),
  ]));
  E.phase = 'naufrage';
  M.flash = 1; M.flashCouleur = '#8a3ad0'; son('sixpaths');
  await $(impact('LE NAUFRAGE', '#8a3ad0'));
  cadre(null); cine(false);
  e.phase = 3; e.taille = 1.35; e.rayon = 60; susano.t = 0; e.fx = null; e.invuln = false; e.ia = ia; e.cd = .8;
  objectif('La station coule ! Abats le capitaine !');
  e.plancher = e.vieMax * .03;
  await $(quand(() => { barre(e, 'DARK GANONDARA NOIRE', 'LE NAUFRAGE'); return e.vie <= e.vieMax * .03; }));
  }
  // ---- LA FORME ULTIME : la vie à zéro, il se relève, transformé, avec toute sa vie ----
  e.ia = () => { majTrou(1 / 60); }; e.dep = { x: 0, y: 0 }; e.invuln = true; nettoyer(); fermerTrou(); for (const l of lames) if (l.p) l.p.mort = true; lames.length = 0;
  if (!direct) { defaiteBoss(e, 'DARK GANONDARA NOIRE'); await $(attendre(1400)); }
  cine(true); cadrePerso(e, 1.5, .9);
  if (direct) await $(parler([N('Les ténèbres remontent du trou et l\'enveloppent à nouveau.')]));
  else await $(parler([
    N('Le capitaine tombe. Le pont se tait. Puis, dans le trou noir du plancher, quelque chose respire.'),
    D('ganon', '(la voix vient de partout) Vous croyiez… que l\'Hydre n\'avait que huit têtes ?'),
    N('Les ténèbres remontent du trou et l\'enveloppent. Le Susano se referme sur lui comme une armure, ses défenses de bête percent la barbe, deux sabres rouges s\'allument de chaque côté. Une main tient un tourbillon noir, l\'autre une bulle qui craque comme du verre.', { fx: 'choc' }),
  ]));
  ralenti(.25, 1400);
  M.flash = 1; M.flashCouleur = '#8a3ad0'; M.secousse = 34; son('sixpaths');
  const ult = dessin('dark_ganondara_ultime');
  if (ult.ck) { e.ck = ult.ck; e.hd = null; e.taille = 1; } else e.taille = 1.9;   // le dessin géant s'il est prêt, sinon l'ancien agrandi
  e.rayon = 84; e.vie = e.vieMax; e.nom = 'GANONDARA SUPRÊME'; e.nomCine = 'GANONDARA SUPRÊME'; e.plancher = null;
  await $(impact('GANONDARA SUPRÊME', '#ff3a3a'));
  cadre(null); cine(false);
  objectif('Sa forme ultime ! Abats-le une bonne fois pour toutes !');
  REPRISE_CAP = performance.now(); if (!direct) toast('✔ Point de reprise', '#5df08a');
  toast('Il a toute sa vie. Esquivez ses coups larges, frappez à plusieurs !', '#ff3a3a');
  E.phase = 'naufrage';
  e.phase = 4; e.invuln = false; e.cd = 1.2; e.tic = M.temps + 18;
  e.ia = (e, dt) => {
    majTrou(dt);
    // les deux sabres de Vador tournent autour de lui
    for (let k = lames.length - 1; k >= 0; k--) if (!lames[k].p || lames[k].p.mort) lames.splice(k, 1);
    for (const l of lames) { l.a += l.va * dt; l.p.x = e.x + Math.cos(l.a) * l.r; l.p.y = e.y - 30 + Math.sin(l.a) * l.r * .55; l.p.vie = 1; l.p.vx = 0; l.p.vy = 0; }
    if (lames.length && M.temps > lames.fin) { for (const l of lames) if (l.p) l.p.mort = true; lames.length = 0; }
    if (!M.controle || e.stun > 0) return;
    const q = cibleProche(e); if (!q) return;
    const dx = q.x - e.x, dy = q.y - e.y, n = Math.hypot(dx, dy) || 1, rage = e.vie < e.vieMax * .5;
    e.face = dx >= 0 ? 1 : -1;
    e.dep = n > 170 ? { x: dx / n * 95, y: dy / n * 70 } : { x: 0, y: 0 };
    // LE TIC-TAC : le crocodile du crochet traverse le pont, sur la ligne de chacun
    if (M.temps > e.tic) {
      e.tic = M.temps + (rage ? 13 : 18);
      texteFlottant(480, 150, 'TIC… TAC… LE CROCODILE !', '#5a8a3a', 24, { pop: 1.6 });
      const lignes = [...new Set(vivants().map(j => Math.round(pied(j) / 60) * 60))].slice(0, 4);
      for (const y of lignes) rayon($, y, 34, 1.5, 18, '#5a8a3a', 'CROC !');
      return;
    }
    e.cd -= dt * (rage ? 1.3 : 1);
    if (e.cd > 0) return;
    const r = Math.random(), b = M.salle.bornes;
    if (r < .2) {
      // SUSANO PARFAIT : l'épée géante coupe une moitié du pont
      e.cd = 2; e.forceFr = 'throw'; e.throwPoseT = .6;
      texteFlottant(e.x, e.y - 170, 'SUSANO PARFAIT !', '#ff2a3a', 22, { pop: 1.6 });
      // une large tranche verticale sur la cible (essai à sept : la moitié du pont en 1,1 s, personne n'en sortait)
      const x0 = Math.max(b[0] - 40, q.x - 150), x1 = Math.min(b[2] + 40, q.x + 150);
      bande($, x0, b[1] + 48, x1, b[3] + 48, 1.35, 20, '#ff2a3a', 'TRANCHÉ !');
    } else if (r < .38 && !lames.length) {
      // LES SABRES DE VADOR : deux lames rouges qui tournent autour de lui
      e.cd = 1.6; son('dash');
      texteFlottant(e.x, e.y - 170, 'VVVRMMM…', '#ff3a3a', 20);
      for (let k = 0; k < (rage ? 3 : 2); k++) lames.push({ a: k * Math.PI * 2 / (rage ? 3 : 2), va: rage ? 3.4 : 2.6, r: 150, p: tirEnnemi({ x: e.x, y: e.y, vx: 0, vy: 0, degats: 12, r: 16, vie: 1, couleur: '#ff3a3a', forme: 'sabre', indestructible: true }) });
      for (const l of lames) if (l.p) l.p.ancre = e;
      lames.fin = M.temps + 6;
    } else if (r < .55) {
      // LA BÊTE : deux charges de sanglier à la suite
      e.cd = 2.4; texteFlottant(e.x, e.y - 170, 'GRAAAAH !', '#5a8a3a', 24); son('dash');
      const charge = (cible, delai) => $(attendre(delai)).then(() => {
        if (e.mort || e.phase !== 4) return;
        bande($, Math.min(e.x, cible.x) - 60, pied(cible) - 40, Math.max(e.x, cible.x) + 60, pied(cible) + 40, .7, 20, '#5a8a3a', 'CHARGE !', 'charge', { dir: cible.x >= e.x ? 1 : -1 });
        return $(attendre(700)).then(() => { e.x = Math.max(b[0], Math.min(b[2], cible.x)); e.y = cible.y; M.secousse = 16; });
      }).catch(() => { });
      charge(q, 0); const q2 = auHasard(); if (q2) charge(q2, 1500);
    } else if (r < .72) {
      // LE SÉISME (le pirate des ténèbres) : l'air se fissure, trois ondes balaient le pont
      e.cd = 2.2; M.secousse = 22; son('bigbounce');
      texteFlottant(e.x, e.y - 170, 'GURA GURA !', '#e8e0ff', 24, { pop: 1.8 });
      const ys = [b[1] + 70, (b[1] + b[3]) / 2 + 48, b[3] + 20];
      ys.forEach((y, k) => $(attendre(450 * k)).then(() => rayon($, y, 30, 1, 15, '#e8e0ff', 'CRAC !')).catch(() => { }));
    } else if (r < .85 && !trou) {
      // LES TÉNÈBRES : un trou noir sous les pieds du plus éloigné
      e.cd = 2; const loin = vivants().sort((a, c) => Math.hypot(c.x - e.x, c.y - e.y) - Math.hypot(a.x - e.x, a.y - e.y))[0] || q;
      ouvrirTrou(loin.x, loin.y, 5);
    } else {
      // les astéroïdes : un sur chacun
      e.cd = 1.4;
      for (const j of vivants()) danger($, j.x, pied(j), 62, 1.2, 14, '#c86a2a', 'ASTÉROÏDE !');
    }
  };
  e.plancher = e.vieMax * .03;
  await $(quand(() => { barre(e, 'GANONDARA SUPRÊME', e.vie < e.vieMax * .5 ? 'LA RAGE' : 'FORME ULTIME'); return e.vie <= e.vieMax * .03; }));
  for (const l of lames) if (l.p) l.p.mort = true; lames.length = 0;
  fermerTrou(); REPRISE_CAP = false;
  defaiteBoss(e, 'GANONDARA SUPRÊME');
  e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.invuln = true; e.taille = 1; nettoyer(); figer(lu); barreBoss(null); M.boss = null;
  cine(true);
  cadrePerso(e, 1.7, .8);
  await $(parler([
    N('Le Susano noir se brise en éclats violets. Le capitaine tombe à genoux. Son tricorne roule jusqu\'aux pieds de Luminae.'),
    D('ganon', '(il rit, sans force) Battu. Par une gamine et un lanceur de frisbee. (il ramasse son crochet) Tu sais ce qui est drôle ? Je ne l\'aurais jamais trahi. Jamais. Je voulais juste… être celui qui reste. Après lui.'),
    D('luminae', 'Il ne t\'aurait rien laissé. Il ne laisse rien à personne.'),
    D('ganon', '(il la regarde, longtemps) Tu as ses yeux, quand il était encore quelqu\'un. (il se relève) L\'Hydre ne meurt pas, petite. On se recoud. Et la prochaine fois, ce sera chez lui. Dans son monde. Pour la fin de tout.'),
  ]));
  M.flash = .9; M.flashCouleur = '#8a3ad0'; son('sixpaths');
  N && null;
  await $(parler([N('Toute la station tremble. Son cœur se détache, une énorme sphère noire avec une tête d\'hydre sculptée, et emporte le capitaine et son équipage vers un point violet, très loin. Le reste de la coque se disloque autour de vous.')]));
  finir(e);
  await $(impact('L\'HYDRE S\'ENFUIT', '#8a3ad0'));
  await $(attendre(300));
}

// ---- LA FIN : l'appel radio --------------------------------------------------------------------
async function fin($, entrerVaisseau) {
  cine(true);
  for (const p of M.projectiles) p.mort = true;
  donner(M.joueur, { credits: 120 });
  cadre(480, 380, 1.5, .6);
  await $(parler([
    N('Notre vaisseau plonge, récupère tout le monde au milieu des débris, et file. Derrière, la station finit de se disloquer en silence.'),
    D('luminae', '(aux commandes, les mains qui tremblent un peu) Il sait, maintenant. Que je suis là. Que je viens.', { fx: 'revel' }),
    L('heros', 'Alors on arrête de courir après lui. On va chez lui.'),
  ]));
  await $(fondu(true));
  await $(entrerVaisseau(true));
}

export const SCRIPTS = { ouverture, hangar, quai, bar_hydre, cuisine, infirmerie, atelier, cartes, arsenal, menagerie, dojo, coque, pont_capitaine, fin };
export const DEBLOCAGES = {
  bar_hydre: [['bandeau', 'bandana']], arsenal: [['veste', 'gilet_pirate']], pont_capitaine: [['accessoire', 'cape']],
};
void blesserEnnemi; void cibleProche; void ralenti; void $glob;
