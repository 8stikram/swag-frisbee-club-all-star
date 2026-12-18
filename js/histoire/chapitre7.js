// ---------------------------------------------------------------------------
// CHAPITRE 7 — « LA MAISON GAGNE TOUJOURS ».
//
// Mata a remonté le signal du flyer jusqu'à un casino qui flotte au-dessus des
// nuages : la TOUR JACKPOT, celle du Croupier, celui qui tient la chaîne de
// Jingle. La bande du laser game (Flo, Noé, Mata, Massine) vient avec le héros.
//
//  1. LE HALL : on se fait repérer par les vigiles (le héros est sur l'affiche
//     « ENNEMI DE LA MAISON ») ; le Physionomiste garde l'arche.
//  2. LA SALLE DES JEUX : quatre tables, quatre mini-jeux (blackjack, course de
//     canards, roulette, machine 777), une cagnotte commune pour s'acheter le
//     badge du niveau -3. Don Kirkito tient le blackjack (il triche, c'est un
//     connard). Un parieur accro dépanne quand on n'a plus rien. Quand on gagne
//     trop, la maison envoie ses croupiers : la maison gagne toujours.
//  3. LE COFFRE : le plan au tableau (Ocean's Eleven), l'infiltration entre les
//     lasers… puis tout dégénère en bourrin. Dans le coffre, le contrat de la
//     dette de Jingle, et la chaîne qui monte au penthouse.
//  4. LE PENTHOUSE : MIKRATOS, le Croupier, fusion de Kratos et de Miku.
//     Phase 1 : l'idole (notes qui tombent au tempo, bullet hell en rythme).
//     Puis il mue (sa vraie forme, celle du skin) : phase 2, la rage
//     spartiate (lames enchaînées, coups au sol). Battu, il parle : Kael Umbra
//     a vendu Jingle, Kael a fait Yuki avec Miguel et son chien, et lui, il
//     déteste Kael. La chaîne casse : Jingle est libre. Une ombre aux cheveux
//     d'argent regarde tout ça depuis l'écran de la scène.
// ---------------------------------------------------------------------------
import { M, ajouterPnj, ajouterEnnemi, ajouterProp, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, onde, texteFlottant, blesserJoueur, cibleProche, son, selonGroupe, FORMES_PROJ } from './moteur.js';
import { L, parler, cine, marcher, attendre, entrerSalle } from './contexte.js';
import { APPARENCES, hdDe, faceDe } from './personnages.js';
import { objectif, titreSalle, fondu, toast, barreBoss } from './ui.js';
import { DESSINS_PROPS, propDessine, logoUmbra, donner } from './chapitre1.js';
import { appelerBande, lacher, figer } from './chapitre6.js';
import { SALLE_VAISSEAU } from './vaisseau.js';
import { portraitHD, hdDe as hdPerso } from '../render/hd/persos-hd.js';
import { prechargerHD } from './decors-hd/index.js';
import { cadre, cadrePerso, impact, ralenti, defaiteBoss, phaseBoss } from './cinema.js';
import { debloquerPouvoir } from './pouvoirs.js';
import { jouerTable, tableAuHasard, NOMS_JEUX } from './casino-jeux.js';
import * as DL from './decors-hd/lobby.js';
import * as DJ from './decors-hd/salle_jeux.js';
import * as DC from './decors-hd/coffre.js';
import * as DP from './decors-hd/penthouse.js';

const B = [50, 262, 910, 588];
export const SALLES = {
  lobby: { id: 'lobby', decor: 'lobby', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'LES TABLES ►', titre: 'LA TOUR JACKPOT', sous: 'AU-DESSUS DES NUAGES · SALLE 1' },
  salle_jeux: { id: 'salle_jeux', decor: 'salle_jeux', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'LE COFFRE ►', titre: 'LA SALLE DES JEUX', sous: 'FAITES VOS JEUX · SALLE 2' },
  coffre: { id: 'coffre', decor: 'coffre', bornes: B, depart: [100, 440], sortie: [870, 300, 960, 520], texteSortie: 'LE PENTHOUSE ►', titre: 'LE COFFRE', sous: 'NIVEAU -3 · SALLE 3' },
  penthouse: { id: 'penthouse', decor: 'penthouse', bornes: B, depart: [480, 530], titre: 'LE PENTHOUSE', sous: 'SALLE 4 · MIKRATOS' },
};
SALLES.vaisseau_cine7 = { ...SALLE_VAISSEAU, id: 'vaisseau_cine7' };
export const ORDRE = ['lobby', 'salle_jeux', 'coffre', 'penthouse'];
export const BOSS_FINAL = 'penthouse';
export function brancherDecors(mods) {
  for (const [id, m] of Object.entries(mods)) {
    const S = SALLES[id]; if (!S || !m) continue;
    if (m.LARGEUR) S.largeur = m.LARGEUR;
    if (m.BORNES) S.bornes = [m.BORNES[0], m.BORNES[1] - 48, m.BORNES[2], m.BORNES[3] - 48];
    if (m.OBSTACLES) S.murs = m.OBSTACLES;
    if (m.SORTIE !== undefined) { if (m.SORTIE) S.sortie = m.SORTIE; else delete S.sortie; }
  }
}
brancherDecors({ lobby: DL, salle_jeux: DJ, coffre: DC, penthouse: DP });
const Y = y => y - 48;   // décor → monde

// ---- LES GENS -------------------------------------------------------------------------------
function visage(ck, app) {
  try { const f = portraitHD(ck); if (f) return f; } catch (e) { }
  return app ? faceDe(app) : null;
}
// Leur dessin HD s'il existe, sinon une tenue en pièces
const SECOURS = {
  vigile_casino: { peau: '#c89070', yeux: '#2a1c12', cheveux: ['rase', '#14161c', null], lunettes: ['solaires', '#14161c', null], haut: ['chemise_cravate', '#f4f4f6', '#901a2c'], veste: ['costume', '#14161c', '#000000'], bas: ['costume', '#14161c', '#000000'], chaussures: ['derbies', '#14161c', '#000000'] },
  croupier_garde: { peau: '#e8c0a0', yeux: '#2a1c12', cheveux: ['raie', '#14161c', null], haut: ['chemise', '#f4f4f6', '#c8c8d0'], veste: ['gilet', '#901a2c', '#62101e'], bas: ['costume', '#14161c', '#000000'], chaussures: ['derbies', '#14161c', '#000000'] },
  parieur: { peau: '#e0b088', yeux: '#2a1c12', cheveux: ['court', '#5a3a22', null], pilosite: ['barbe', '#5a3a22', null], lunettes: ['rondes', '#14161c', null], haut: ['chemise', '#d4a020', '#a87a10'], bas: ['jean', '#2a3a5a', '#1a2a4a'], chaussures: ['baskets', '#f4f4f6', '#c8c8d0'] },
  canard_course: { peau: '#ffd83a', yeux: '#14161c', cheveux: null, haut: ['peluche', '#ffd83a', '#e0aa2a'], bas: ['collant', '#ffd83a', '#e0aa2a'], chaussures: ['geantes', '#ff9a1a', '#d47a10'] },
  mikratos: { peau: '#d8d0c8', yeux: '#22d4c4', cheveux: ['couettes_longues', '#22d4c4', null], pilosite: ['barbe', '#3a2a20', null], masque: ['peinture_guerre', '#c42a40', null], haut: ['chanteuse', '#14161c', '#22d4c4'], bas: ['jupe', '#14161c', '#22d4c4'], chaussures: ['bottes_combat', '#14161c', '#22d4c4'] },
  mikratos_skin: { peau: '#d8d0c8', yeux: '#ff2a5a', cheveux: ['couettes_longues', '#22d4c4', null], pilosite: ['barbe', '#3a2a20', null], masque: ['peinture_guerre', '#c42a40', null], haut: ['spartiate', '#8a5a2a', '#ffd83a'], bas: ['pagne', '#62101e', '#ffd83a'], chaussures: ['sandales', '#6a3a1a', '#ffd83a'] },
  jingle: { peau: '#f0c8a8', yeux: '#2a4a8a', cheveux: ['long_lisse', '#f4f4f6', null], pilosite: ['barbe', '#f4f4f6', null], haut: ['tunique', '#c42a40', '#ffd83a'], bas: ['costume', '#c42a40', '#901a2c'], chaussures: ['bottes_cuir', '#14161c', '#000000'] },
};
function dessin(ck) {
  try { if (hdPerso(ck)) return { ck, hd: null }; } catch (e) { }
  return { ck: null, hd: hdDe(SECOURS[ck] || SECOURS.vigile_casino) };
}
const GENS = {
  flo: () => ({ qui: 'FLO', face: visage('flo'), couleur: '#2a8aff', droite: true }),
  noe: () => ({ qui: 'NOÉ', face: visage('noe'), couleur: '#ff7a3a', droite: true }),
  mata: () => ({ qui: 'MATA', face: visage('mata'), couleur: '#5df08a', droite: true }),
  massine: () => ({ qui: 'MASSINE', face: visage('massine'), couleur: '#c87aff', droite: true }),
  luminae: () => ({ qui: 'LUMINAE', face: faceDe(APPARENCES.femme), couleur: '#f2698c', droite: true }),
  caissiere: () => ({ qui: 'LA CAISSIÈRE', face: null, couleur: '#ffd83a', droite: true }),
  physio: () => ({ qui: 'LE PHYSIONOMISTE', face: visage('vigile_casino', null), couleur: '#c42a40', droite: true }),
  parieur: () => ({ qui: 'DÉDÉ, PARIEUR', face: visage('parieur', null), couleur: '#d4a020', droite: true }),
  croupier: () => ({ qui: 'UN CROUPIER', face: visage('croupier_garde', null), couleur: '#c42a40', droite: true }),
  mikratos: () => ({ qui: 'MIKRATOS', face: visage('mikratos', null), couleur: '#22d4c4', droite: true }),
  mikratos2: () => ({ qui: 'MIKRATOS', face: visage('mikratos_skin', null) || visage('mikratos', null), couleur: '#ff2a5a', droite: true }),
  jingle: () => ({ qui: 'JINGLE BELLS', face: visage('jingle'), couleur: '#ffd83a', droite: true }),
  ombre: () => ({ qui: '???', face: null, couleur: '#b07aff', droite: true }),
};
const memo = new Map();
const G_ = k => { if (!memo.has(k)) memo.set(k, GENS[k]()); return memo.get(k); };
const D = (k, texte, plus) => L(G_(k), texte, plus);
const N = (texte, plus) => L(null, texte, plus);

// ---- PROJECTILES ET ACCESSOIRES ----------------------------------------------------------------
Object.assign(FORMES_PROJ, {
  // une carte à jouer qui tourne (les croupiers)
  carte(g, p, t) {
    g.save(); g.translate(p.x, p.y); g.rotate(t * 14 + (p.vx || 0) * .01);
    g.fillStyle = '#111318'; g.fillRect(-7, -10, 15, 21);
    g.fillStyle = '#f4f4f6'; g.fillRect(-6, -9, 12, 18);
    g.fillStyle = p.couleur || '#e5384f'; g.fillRect(-2, -3, 4, 6);
    g.restore();
  },
  // un jeton de casino qui roule
  jeton(g, p, t) {
    g.save(); g.translate(p.x, p.y); g.scale(Math.abs(Math.cos(t * 9)) * .7 + .3, 1);
    g.fillStyle = '#111318'; g.beginPath(); g.arc(0, 0, p.r + 2, 0, Math.PI * 2); g.fill();
    g.fillStyle = p.couleur || '#c42a40'; g.beginPath(); g.arc(0, 0, p.r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f4f4f6'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.fillRect(Math.cos(a) * p.r * .75 - 1.5, Math.sin(a) * p.r * .75 - 1.5, 3, 3); }
    g.restore();
  },
  // une note de musique turquoise (la phase idole de Mikratos)
  note(g, p, t) {
    g.save(); g.translate(p.x, p.y + Math.sin(t * 10 + p.x) * 2);
    g.globalAlpha = .35; g.fillStyle = p.couleur || '#22d4c4'; g.beginPath(); g.arc(0, 0, p.r * 1.6, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1; g.fillStyle = '#111318'; g.beginPath(); g.ellipse(-2, 4, 7, 5, -.4, 0, Math.PI * 2); g.fill(); g.fillRect(3, -12, 3, 16);
    g.fillStyle = p.couleur || '#22d4c4'; g.beginPath(); g.ellipse(-2, 4, 5.5, 3.6, -.4, 0, Math.PI * 2); g.fill(); g.fillRect(4, -11, 1.5, 14); g.fillRect(4, -11, 7, 3);
    g.restore();
  },
  // une lame du chaos qui tourne au bout de sa chaîne
  lame(g, p, t) {
    g.save();
    if (p.ancre) {
      g.strokeStyle = '#6a3a1a'; g.lineWidth = 3; g.setLineDash([6, 4]);
      g.beginPath(); g.moveTo(p.ancre.x, p.ancre.y - 40); g.lineTo(p.x, p.y); g.stroke(); g.setLineDash([]);
    }
    g.translate(p.x, p.y); g.rotate(t * 16);
    g.globalAlpha = .4; g.fillStyle = '#ff7a1a'; g.beginPath(); g.arc(0, 0, p.r * 1.5, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#111318'; g.beginPath(); g.moveTo(-p.r - 2, 0); g.lineTo(0, -6); g.lineTo(p.r + 2, 0); g.lineTo(0, 6); g.closePath(); g.fill();
    g.fillStyle = '#ffae48'; g.beginPath(); g.moveTo(-p.r, 0); g.lineTo(0, -4); g.lineTo(p.r, 0); g.lineTo(0, 4); g.closePath(); g.fill();
    g.restore();
  },
});
// La table d'un mini-jeu : un halo doré au sol et une étiquette tant qu'on n'y a pas joué
DESSINS_PROPS.tableJeu = (g, p, t, x, y, nom) => {
  if (p.fait) return;
  g.save();
  g.globalAlpha = .22 + .12 * Math.sin(t * 4); g.fillStyle = '#ffd83a';
  g.beginPath(); g.ellipse(x, y, 54, 16, 0, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1;
  g.font = '900 13px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(nom).width + 16, yy = y - 96 + Math.sin(t * 3) * 3;
  g.fillStyle = '#111318'; g.fillRect(x - w / 2 + 3, yy - 10 + 3, w, 20);
  g.fillStyle = '#ffd83a'; g.fillRect(x - w / 2, yy - 10, w, 20);
  g.strokeStyle = '#111318'; g.lineWidth = 2; g.strokeRect(x - w / 2, yy - 10, w, 20);
  g.fillStyle = '#111318'; g.fillText(nom, x, yy + 1);
  g.restore();
};
// L'affiche « ENNEMI DE LA MAISON » (le héros est recherché)
DESSINS_PROPS.affiche = (g, p, t, x, y) => {
  g.save(); g.translate(x, y); g.rotate(.04);
  g.fillStyle = '#111318'; g.fillRect(-30 + 4, -40 + 4, 60, 80);
  g.fillStyle = '#f2e6c8'; g.fillRect(-30, -40, 60, 80);
  g.fillStyle = '#c42a40'; g.font = '900 9px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center';
  g.fillText('ENNEMI DE', 0, -28); g.fillText('LA MAISON', 0, -18);
  g.fillStyle = '#3a2a20'; g.fillRect(-14, -10, 28, 30); g.fillStyle = '#e8b890'; g.fillRect(-9, -6, 18, 16);
  g.fillStyle = '#111318'; g.font = '900 8px "Archivo Black", Impact, sans-serif'; g.fillText('10 000 ◈', 0, 32);
  g.restore();
};
// Le tableau du plan (le braquage) : quatre cases, des flèches, des schémas
DESSINS_PROPS.tableauPlan = (g, p, t, x, y, etape) => {
  g.save(); g.translate(x, y);
  g.fillStyle = '#111318'; g.fillRect(-120 + 5, -150 + 5, 240, 150);
  g.fillStyle = '#e8eef0'; g.fillRect(-120, -150, 240, 150);
  g.strokeStyle = '#8a8e99'; g.lineWidth = 4; g.strokeRect(-120, -150, 240, 150);
  g.fillStyle = '#6a6e79'; g.fillRect(-6, 0, 12, 40); g.fillRect(-60, 36, 120, 6);
  g.font = '900 11px "Archivo Black", Impact, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
  const L = [['1. MATA : CAMÉRAS', '#2a8a4a'], ['2. FLO : COLIS PIÉGÉ', '#2a5adf'], ['3. MASSINE : FAIT LE MORT', '#8a3ad0'], ['4. NOÉ : ON IMPROVISE', '#d4582a']];
  L.forEach(([s, c], i) => { if (i < etape) { g.fillStyle = c; g.fillText(s, -108, -130 + i * 26); g.fillRect(-108, -121 + i * 26, g.measureText(s).width, 2); } });
  if (etape >= 4) { g.strokeStyle = '#c42a40'; g.lineWidth = 3; g.beginPath(); g.arc(70, -40, 26, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#c42a40'; g.fillText('COFFRE', 46, -40); }
  g.restore();
};

// ---- LES ENNEMIS -------------------------------------------------------------------------------
const ennemi = (type, ck, o) => ajouterEnnemi({ type, ...dessin(ck), entree: true, ...o });
const vigile = (x, y, o = {}) => ennemi('gangster', 'vigile_casino', { x, y, couleur: '#c42a40', vie: 36, ...o });
const croupier = (x, y, o = {}) => ennemi('lanceur', 'croupier_garde', { x, y, couleur: '#c42a40', projForme: 'carte', projCouleur: '#e5384f', vie: 28, ...o });
const lanceurJetons = (x, y, o = {}) => ennemi('lanceur', 'croupier_garde', { x, y, couleur: '#ffd83a', projForme: 'jeton', projCouleur: '#2a9a5a', vie: 28, ...o });
const canard = (x, y, o = {}) => ennemi('rapide', 'canard_course', { x, y, couleur: '#ffd83a', taille: .7, vie: 14, ...o });
const videur = (x, y, o = {}) => ennemi('costaud', 'vigile_casino', { x, y, couleur: '#c42a40', taille: 1.35, vie: 130, ...o });
const FABRIQUE = { v: vigile, c: croupier, j: lanceurJetons, k: canard, V: videur };
const MAX_DEBOUT = 8;
const debout = () => M.ennemis.filter(e => !e.mort && !e.boss && !e.ancre).length;
async function groupe($, v, ou, pause = 140) {
  const l = [];
  for (const [k, n] of Object.entries(v)) for (let i = 0; i < selonGroupe(n); i++) l.push(k);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  for (const k of l) {
    await $(quand(() => debout() < MAX_DEBOUT));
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
const vieBoss = base => base * selonGroupe(10) / 10;
const calmer = () => { for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true; };
const nettoyer = () => { for (const e of M.ennemis) if (!e.mort && !e.boss) { e.vie = 0; e.mort = true; } calmer(); };
const finir = e => { e.vie = 0; e.mort = true; e.cache = true; e.invisible = true; };
const retirer = p => { const i = M.props.indexOf(p); if (i >= 0) M.props.splice(i, 1); };
function danger($, x, y, r, delai, degats, coul, texte = 'PAF !') {
  const prop = propDessine('zoneRond', [x, y, r, coul, M.temps, delai], { x, y: 0, sol: true });
  $(attendre(delai * 1000)).then(() => {
    retirer(prop);
    M.secousse = Math.max(M.secousse, 8); son('bigbounce');
    onde(x, y - 10, coul, r * 1.1, .4); eclat(x, y - 20, coul, 14, 260);
    texteFlottant(x, y - 60, texte, coul, 18);
    for (const j of M.joueurs) if (!j.mort && Math.hypot(j.x - x, (j.y + 40 - y) / .45) < r + 10) blesserJoueur(degats, { x, y }, j);
  }).catch(() => { });
}
function eventail(e, n, ecart, vit, o) {
  const q = cibleProche(e); if (!q) return;
  const a0 = Math.atan2(q.y - e.y, q.x - e.x);
  for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * ecart; tirEnnemi({ x: e.x, y: e.y - 30, vx: Math.cos(a) * vit, vy: Math.sin(a) * vit, ...o }); }
  e.throwPoseT = .3; son('throw');
}
function couronne(e, n, vit, o, dec = 0) {
  for (let i = 0; i < n; i++) { const a = dec + i / n * Math.PI * 2; tirEnnemi({ x: e.x, y: e.y - 24, vx: Math.cos(a) * vit, vy: Math.sin(a) * vit * .8, ...o }); }
}
function errer(e, vitesse, zone = [160, 280, 800, 480]) {
  if (!e.but || Math.hypot(e.but.x - e.x, e.but.y - e.y) < 12) e.but = { x: zone[0] + Math.random() * (zone[2] - zone[0]), y: zone[1] + Math.random() * (zone[3] - zone[1]) };
  const n = Math.hypot(e.but.x - e.x, e.but.y - e.y) || 1;
  e.dep = { x: (e.but.x - e.x) / n * vitesse, y: (e.but.y - e.y) / n * vitesse };
  const q = cibleProche(e); if (q) e.face = q.x >= e.x ? 1 : -1;
}
function ruee(e, dt, vit, degats) {
  e.ruee.t += dt;
  if (e.ruee.t < .5) { e.dep = { x: 0, y: 0 }; e.charging = true; e.charge = e.ruee.t / .5; return; }
  e.charging = false; e.forceFr = 'dash';
  e.dep = { x: e.ruee.dx * vit, y: e.ruee.dy * vit };
  for (const p of M.joueurs) if (!e.ruee.touche && !p.mort && Math.hypot(p.x - e.x, p.y - e.y) < 62) { e.ruee.touche = true; blesserJoueur(degats, e, p); }
  if (e.ruee.t > 1.05) { e.ruee = null; e.forceFr = null; }
}
function lancerRuee(e) { const q = cibleProche(e); if (!q) return; const dx = q.x - e.x, dy = q.y - e.y, n = Math.hypot(dx, dy) || 1; e.ruee = { t: 0, dx: dx / n, dy: dy / n, touche: false }; son('dash'); }

// ---- LA CINÉMATIQUE D'OUVERTURE : le signal mène au casino -------------------------------------
async function ouverture($) {
  prechargerHD(ORDRE);
  const j = entrerSalle(SALLES.vaisseau_cine7);
  cine(true);
  ajouterPnj({ hd: hdDe(APPARENCES.femme), x: j.x - 150, y: j.y, face: 1, nom: 'LUMINAE', couleurNom: '#f2698c' });
  ajouterPnj({ ...dessin('mata'), x: j.x + 140, y: j.y - 10, face: -1, nom: 'MATA', couleurNom: '#5df08a', taille: .94 });
  ajouterPnj({ ...dessin('flo'), x: j.x + 210, y: j.y + 26, face: -1, nom: 'FLO', couleurNom: '#2a8aff' });
  cadre(j.x + 40, j.y - 20, 1.4, .6);
  await $(fondu(false));
  await $(parler([
    N('Le vaisseau monte. Encore. Les nuages passent sous la coque, puis la nuit, puis des lumières : une tour entière, posée sur rien, qui clignote comme une machine à sous.'),
    D('mata', 'La Tour Jackpot. Le flyer du laser game venait de là. Le signal de la chaîne de Jingle aussi. Tout remonte au même endroit.'),
    D('luminae', 'Un casino au-dessus des nuages. Évidemment. L\'argent n\'a jamais aimé avoir les pieds sur terre.'),
    D('flo', 'On a un plan ?'),
    L('heros', 'On entre, on trouve le Croupier, on casse la chaîne.'),
    D('mata', 'Ça, c\'est un résumé. Pas un plan. (il tapote ses deux téléphones) Le Croupier est au penthouse. Pour y monter, il faut passer par le coffre, au niveau -3. Et pour descendre au -3, il faut un badge VIP.'),
    D('flo', 'Et un badge VIP, ça s\'achète comment ?'),
    D('mata', 'En gagnant. Beaucoup.'),
    D('luminae', '(elle sourit) Alors gagnez. Et ramenez Jingle. Je garde le vaisseau… et je garde Massine loin des roulettes.'),
    N('Au loin, derrière une vitre teintée du dernier étage, une ombre se lève. Puis la vitre redevient noire.'),
  ]));
  M.flash = .8; M.flashCouleur = '#ffd83a'; son('sixpaths');
  await $(impact('LA MAISON GAGNE TOUJOURS', '#ffd83a'));
  await $(fondu(true));
  cadre(null);
}

// ---- SALLE 1 : LE HALL — repérés, le Physionomiste ------------------------------------------------
async function lobby($) {
  const S = SALLES.lobby;
  const j = entrerSalle(S); objectif('');
  const bande = appelerBande(j);
  const aff = propDessine('affiche', [400, 150], { x: 400, y: 0, brut: true, sol: true });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(420, 330, 1.35, .7);
  await $(parler([
    N('Le hall de la Tour Jackpot. Moquette rouge, marbre ciré, lustres en cristal. Ça sent le parfum cher et la défaite.'),
    D('massine', '(il a déjà un seau de jetons dans les mains) Ils les donnent à l\'entrée ! C\'est gratuit !'),
    D('caissiere', '« Bienvenue à la Tour Jackpot. Vingt jetons de bienvenue. La maison vous souhaite… »'),
    N('Elle lève les yeux vers le héros. Puis vers l\'affiche derrière elle. Puis de nouveau vers le héros.'),
    D('caissiere', '« …OH. C\'est vous. ENNEMI DE LA MAISON. Dix mille jetons de prime. »'),
    D('noe', 'Dix mille ? Moi je me rendrais, à ce prix-là.'),
    D('flo', 'NOÉ.'),
    D('caissiere', '« SÉCURITÉ ! »'),
  ]));
  M.flash = .5; M.flashCouleur = '#c42a40'; son('special');
  cadre(null); cine(false);
  lacher(bande);
  objectif('Les vigiles du casino attaquent !');
  logoUmbra(830, 168, .4, .3);   // gravé dans la clef de voûte de l'arche
  await $(groupe($, { v: 4, c: 2 }, bords));
  await $(quand(() => debout() <= 2));
  toast('Les croupiers lancent des cartes tranchantes !', '#e5384f');
  await $(groupe($, { c: 2, j: 2, v: 2 }, bords));
  await $(tousVaincus());
  // LE PHYSIONOMISTE garde l'arche
  cine(true); calmer(); figer(bande);
  const ph = ajouterEnnemi({ type: 'boss', boss: true, x: 980, y: 330, ...dessin('vigile_casino'), face: -1, vie: vieBoss(520), entree: false, rayon: 40, nom: 'LE PHYSIONOMISTE', invuln: true, taille: 1.6, lourd: true });
  ph.ia = () => { };
  M.secousse = 14; son('sixpaths');
  cadrePerso(ph, 1.6, 1);
  await $(marcher(ph, 780, 330, 200));
  await $(parler([
    D('physio', 'Je retiens tous les visages. Tous. Depuis trente ans. Le tien… (il plisse les yeux) …le tien, je l\'ai vu sur une affiche. Et dans un cauchemar.'),
    D('mata', 'Il fait deux mètres dix. Mon algorithme dit : courez.'),
    D('massine', 'Je fais le mort ?'),
    D('flo', 'Il RETIENT les visages, Massine. Il va se souvenir que t\'es pas mort.'),
  ]));
  cadre(null); cine(false);
  lacher(bande);
  M.boss = ph; ph.invuln = false;
  const barre = () => barreBoss('LE PHYSIONOMISTE', Math.max(0, ph.vie / ph.vieMax));
  objectif('Bats le Physionomiste');
  ph.tirT = 1.4;
  ph.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    if (e.ruee) return ruee(e, dt, 560, 18);
    errer(e, 80);
    e.tirT -= dt;
    if (e.tirT <= 0) {
      e.tirT = e.vie < e.vieMax * .5 ? 1.25 : 1.75;
      const r = Math.random();
      if (r < .4) lancerRuee(e);
      else if (r < .7) { for (const q of M.joueurs) if (!q.mort) danger($, q.x, q.y + 40, 64, 1, 14, '#c42a40', 'DEHORS !'); texteFlottant(e.x, e.y - 120, 'TU N\'ENTRES PAS', '#c42a40', 15); }
      else eventail(e, 5, .2, 320, { degats: 9, r: 9, couleur: '#ffd83a', forme: 'jeton' });
    }
  };
  ph.plancher = ph.vieMax * .5;
  await $(quand(() => { barre(); return ph.vie <= ph.vieMax * .5; }));
  phaseBoss(ph, 'RENFORTS !');
  toast('Le Physionomiste appelle des renforts !', '#c42a40');
  groupe($, { v: 2, c: 1 }, bords).catch(() => { });
  ph.plancher = ph.vieMax * .05;
  await $(quand(() => { barre(); return ph.vie <= ph.vieMax * .05; }));
  defaiteBoss(ph, 'LE PHYSIONOMISTE');
  // il ne se souvient plus de rien
  ph.invuln = true; ph.ia = () => { }; ph.dep = { x: 0, y: 0 }; ph.ruee = null; ph.charging = false; ph.forceFr = null;
  nettoyer(); figer(bande); barreBoss(null); M.boss = null;
  cine(true);
  cadrePerso(ph, 1.7, .9);
  await $(parler([
    N('Le géant vacille. Il regarde le héros. Longtemps. Il fronce les sourcils.'),
    D('physio', '…On se connaît ?'),
    L('heros', 'Non.'),
    D('physio', 'Ah. Bonne soirée, alors. (il s\'assoit sur la moquette, très calmement) Les tables sont par là. Bonne chance. La maison gagne toujours.'),
  ]));
  finir(ph); retirer(aff);
  cadre(null); cine(false);
  lacher(bande);
  ouvrirSortie();
  objectif('Va aux tables ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 2 : LA SALLE DES JEUX — quatre tables, une cagnotte -------------------------------------
const OBJECTIF_POT = 200;
async function salle_jeux($) {
  const S = SALLES.salle_jeux;
  const j = entrerSalle(S); objectif('');
  const bande = appelerBande(j);
  // Kirkito tient le blackjack, Dédé le parieur traîne près de la roulette
  const ki = ajouterPnj({ x: DJ.BJ[0], y: Y(DJ.BJ[1]) - 44, hd: hdDe(APPARENCES.kirkito), face: 1, nom: 'DON KIRKITO', couleurNom: '#ffd83a' });
  const de = ajouterPnj({ ...dessin('parieur'), x: 820, y: Y(470), face: -1, nom: 'DÉDÉ', couleurNom: '#d4a020' });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(DJ.BJ[0], Y(DJ.BJ[1]), 1.5, .7);
  await $(parler([
    N('La salle des jeux. Pénombre, tapis verts, le bruit des rouleaux. Et derrière la table de blackjack, un costume bleu qu\'on connaît très bien.'),
    L('kirkito', '…Oh non. Pas toi. Pas ICI. J\'ai refait ma vie, moi. Je suis croupier, maintenant. Honnête.'),
    L('heros', 'Toi ? Honnête ?'),
    L('kirkito', 'Honnête à quatre-vingts pour cent. Le reste, c\'est des frais de table.'),
    D('mata', 'Le badge VIP coûte ' + OBJECTIF_POT + ' jetons. Quatre tables : blackjack, canards, roulette, la grosse machine. On met tout dans la même cagnotte.'),
    D('massine', 'Et si on perd tout ?'),
    D('parieur', '(au fond, en costume violet, des tickets plein les mains) Alors vous venez voir tonton Dédé. Dédé dépanne toujours. Dédé a TOUT perdu en 2009, et regardez-le aujourd\'hui. Toujours là.'),
  ]));
  cadre(null); cine(false);
  figer(bande);
  for (const p of bande) { p.moving = false; }
  // les tables : une par jeu
  let pot = 20;
  const majPot = () => objectif('CAGNOTTE : ' + Math.max(0, pot) + ' / ' + OBJECTIF_POT + ' ◈ · joue aux tables (E)');
  majPot();
  const TABLES = [
    ['blackjack', DJ.BJ[0], Y(DJ.BJ[1]) + 48],
    ['roulette', DJ.ROU[0] + 30, Y(DJ.ROU[1]) + 50],
    ['canards', DJ.CAN[0], Y(DJ.CAN[1]) + 26],
    ['machine', DJ.M777[0], Y(DJ.M777[1]) + 26],
  ];
  const tables = TABLES.map(([id, x, y]) => {
    const p = ajouterProp({ x, y, portee: 90, h: 60, perso: true, par: new Set(), invite: 'JOUER · ' + NOMS_JEUX[id], net: ['tableJeu', x, y, NOMS_JEUX[id]], dessiner(g, pp, t) { DESSINS_PROPS.tableJeu(g, pp, t, x, y, NOMS_JEUX[id]); } });
    p.action = async (pp, qui) => {
      // chacun sa table, une fois par joueur : un coéquipier en ligne la joue chez lui
      qui = qui || M.joueur;
      if (pp.par.has(qui)) return;
      pp.par.add(qui);
      let g;
      if (qui.distant) g = M.reseau && M.reseau.jouerChez ? await M.reseau.jouerChez(qui, id, () => tableAuHasard()) : tableAuHasard();
      else g = await jouerTable(id);
      if (pp.par.size >= M.joueurs.length) pp.fait = true;
      pot += g;
      texteFlottant(pp.x, pp.y - 110, (g >= 0 ? '+' : '') + g + ' ◈', g >= 0 ? '#ffd83a' : '#e5384f', 20, { pop: 1.6 });
      son(g > 0 ? 'coGain' : 'bjPerte');
      majPot();
      if (id === 'blackjack') toast(g > 0 ? 'KIRKITO : « T\'as triché. J\'en suis sûr. Je sais reconnaître un tricheur. »' : 'KIRKITO : « Les frais de table, mon pote. Les frais de table. »', '#2a4ab0');
    };
    return p;
  });
  ki.parler = async () => {
    await parler([L('kirkito', [
      'J\'ai pas de carte dans la manche. (une carte tombe de sa manche) …C\'est une carte de fidélité.',
      'Tu sais combien coûte un costume comme ça ? Moi non plus, je l\'ai pas payé.',
      'Si tu perds, c\'est le hasard. Si tu gagnes, c\'est louche. C\'est la règle de la maison.',
    ][Math.floor(Math.random() * 3)])]);
  };
  ki.invite = 'PARLER';
  let aides = 0;
  de.parler = async () => {
    if (pot < 40) {
      aides++;
      pot += 50; majPot();
      texteFlottant(de.x, de.y - 110, '+50 ◈', '#ffd83a', 18, { pop: 1.6 }); son('coGain');
      await parler([D('parieur', aides === 1 ? 'Tiens, petit. Cinquante. Tu me les rends quand tu gagnes. Ou jamais. Plutôt jamais, je connais la musique.' : 'Encore ? (il retourne ses poches) …Bon. Cinquante. Mais c\'est les jetons de mon loyer.')]);
    } else await parler([D('parieur', ['Tu as encore des jetons. Dédé ne dépanne que ceux qui n\'ont plus rien. C\'est une question d\'éthique.', 'Mon conseil : la machine du fond. Elle paie. Une fois tous les dix ans. Ça doit être bientôt.', 'Le vert à la roulette, c\'est pour les rêveurs. Moi, je mise toujours sur le vert.'][Math.floor(Math.random() * 3)])]);
  };
  de.invite = 'PARLER';
  // on joue jusqu'au badge (ou jusqu'à ce que les quatre tables soient jouées)
  await $(quand(() => pot >= OBJECTIF_POT || tables.every(t => t.fait)));
  await $(quand(() => !M.interaction));
  for (const t of tables) { t.fait = true; }
  cine(true);
  await $(parler([
    N('La grosse machine du fond crache un dernier ticket… puis se replie toute seule, de la taille d\'une boîte à chaussures, et te saute dans les bras.'),
    D('mata', 'Elle t\'a adopté. Statistiquement, c\'est très rare.'),
  ]));
  await $(debloquerPouvoir('machine'));
  // la maison n'aime pas les gagnants
  cine(true);
  cadre(480, 330, 1.3, .7);
  if (pot >= OBJECTIF_POT) {
    await $(parler([
      N('Un silence tombe sur la salle. Toutes les machines s\'arrêtent en même temps. Quelqu\'un, là-haut, regarde la cagnotte.'),
      D('croupier', '« Félicitations. La maison vous remet votre badge VIP. » (il le tend) « …et la maison reprend ses gains. »'),
      D('mata', 'Ils ne laissent jamais partir les gagnants. C\'est dans leurs statistiques.'),
    ]));
  } else {
    await $(parler([
      D('mata', 'On n\'a pas assez. Il manque ' + (OBJECTIF_POT - Math.max(0, pot)) + ' jetons.'),
      D('noe', 'Ou alors… on prend le badge. Sur le croupier. Directement.'),
      D('flo', 'Noé, c\'est du vol.'),
      D('noe', 'Dans un casino. Qui a volé Jingle. Je trouve ça équilibré.'),
    ]));
  }
  M.flash = .5; M.flashCouleur = '#c42a40'; son('special');
  await $(impact('LA MAISON REPREND SES GAINS !', '#c42a40'));
  cadre(null); cine(false);
  lacher(bande);
  objectif('Les croupiers veulent récupérer les jetons !');
  await $(groupe($, { c: 3, j: 2, v: 2, k: 3 }, bords));
  await $(quand(() => debout() <= 2));
  toast('Les canards de course se sont échappés !', '#ffd83a');
  await $(groupe($, { k: 4, V: 1, c: 2 }, bords));
  await $(tousVaincus());
  C7.pot = Math.max(0, pot);
  cine(true); figer(bande);
  await $(parler([
    L('kirkito', '(caché sous sa table) C\'est fini ? Je dirai rien. Je dis jamais rien. Sauf si on me paie.'),
    D('mata', '(il agite le badge VIP) Niveau -3. Le coffre. On y va.'),
  ]));
  void ki;
  cine(false);
  lacher(bande);
  ouvrirSortie();
  objectif('Descends au coffre ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 3 : LE COFFRE — le plan, les lasers, puis tout dégénère ---------------------------------
async function coffre($) {
  const S = SALLES.coffre;
  DC.ETAT.lasers = true; DC.ETAT.alarme = false; DC.ETAT.ouvert = 0;
  const j = entrerSalle(S); objectif('');
  const bande = appelerBande(j);
  let etape = 0;
  const tab = ajouterProp({ x: 170, y: Y(330), net: ['tableauPlan', 170, Y(330), 0], dessiner(g, p, t) { DESSINS_PROPS.tableauPlan(g, p, t, 170, Y(330), etape); } });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(220, 300, 1.5, .6);
  await $(parler([
    N('Le niveau -3. Acier brossé, lumière de banque, et au bout du couloir une porte ronde de trois mètres. Mata sort un tableau blanc de nulle part.'),
    D('mata', 'Bon. Le plan.'),
  ]));
  const plan = [
    D('mata', 'Un. Je pirate les caméras. Elles verront une boucle de dix secondes : un couloir vide et un chat.'),
    D('flo', 'Deux. Je livre un colis au gardien de la porte. Un recommandé. Avec accusé de réception. Personne ne résiste à un accusé de réception.'),
    D('massine', 'Trois. Je fais le mort au milieu du couloir. Diversion.'),
    D('noe', 'Quatre. Si ça foire, on improvise.'),
  ];
  for (const l of plan) { etape++; son('bjClic'); await $(parler([l])); }
  await $(parler([
    D('flo', '« On improvise », c\'est pas une étape, Noé.'),
    D('noe', 'C\'est l\'étape la plus importante. Toujours.'),
    D('mata', 'Les lasers ont un trou qui monte et qui descend. Passe par le trou. Ne touche RIEN de rouge.'),
  ]));
  cadre(null); cine(false);
  figer(bande);
  for (const p of bande) p.cache = true;   // ils restent en retrait (le plan)
  objectif('Traverse les lasers sans les toucher (passe par les trous)');
  // l'infiltration : franchir les 3 grilles par leur trou
  let alarme = false, franchies = 0;
  const xPrec = new Map();
  const surveiller = () => {
    for (const q of M.joueurs) {
      if (q.mort) continue;
      const xp = xPrec.has(q) ? xPrec.get(q) : q.x; xPrec.set(q, q.x);
      DC.LASERS.forEach((lx, i) => {
        if ((xp < lx) === (q.x < lx)) return;
        const [a, b] = DC.trou(i, M.temps), yd = q.y + 48;
        if (yd > a + 6 && yd < b - 6) { if (q.x > lx && i + 1 > franchies) { franchies = i + 1; son('rlTic'); texteFlottant(lx, q.y - 90, 'OK ' + franchies + '/3', '#5df08a', 14); } }
        else if (!alarme) { alarme = true; blesserJoueur(8, { x: lx, y: q.y }, q); }
      });
    }
    return alarme || (franchies >= 3 && M.joueurs.some(q => !q.mort && q.x > 700));
  };
  await $(quand(surveiller));
  // tout dégénère : l'alarme (qu'on ait touché un laser ou pas : Massine se relève devant une caméra)
  cine(true);
  cadre(480, 330, 1.3, .7);
  if (alarme) await $(parler([N('Un laser grésille sur une manche. Une seconde de silence.')]));
  else await $(parler([
    N('Les trois grilles franchies. Le héros pose la main sur la porte du coffre. Parfait. Silencieux. Professionnel.'),
    D('massine', '(au milieu du couloir, il se relève) C\'est bon, je peux arrêter de faire le mort ?'),
    N('La caméra, qui montrait un chat, montre maintenant Massine. En gros plan.'),
  ]));
  DC.ETAT.alarme = true; DC.ETAT.lasers = false;
  M.flash = .6; M.flashCouleur = '#ff2a5a'; M.secousse = 12; son('special');
  await $(impact('ALERTE !', '#ff2a5a'));
  await $(parler([D('noe', 'ÉTAPE QUATRE ! ON IMPROVISE !')]));
  for (const p of bande) p.cache = false;
  retirer(tab);
  cadre(null); cine(false);
  lacher(bande);
  objectif('Tiens bon pendant que Mata force la porte !');
  // la porte s'ouvre pendant qu'on se bat (le perçage de Mata)
  const debut = M.temps, duree = 38;
  const ouvrir = () => { const k = Math.min(1, (M.temps - debut) / duree); barreBoss('PERÇAGE DU COFFRE', k); return k >= 1; };
  groupe($, { v: 3, c: 2, j: 2 }, bords).then(() => $(quand(() => debout() <= 2))).then(() => groupe($, { V: 1, v: 2, c: 2 }, bords)).catch(() => { });
  await $(quand(ouvrir));
  barreBoss(null);
  await $(quand(() => debout() <= 1));
  nettoyer();
  // la porte s'ouvre
  cine(true); figer(bande);
  cadre(800, 220, 1.5, .6);
  for (let k = 0; k <= 30; k++) { DC.ETAT.ouvert = k / 30; await $(attendre(30)); }
  M.flash = .8; M.flashCouleur = '#ffd862'; son('coGain');
  DC.ETAT.alarme = false;
  await $(parler([
    N('La porte pivote. Dedans : des montagnes de jetons, des lingots… et au milieu, sous une cloche de verre, un seul papier. Un contrat. « JINGLE BELLS — DETTE PERPÉTUELLE. »'),
    N('Du contrat part une chaîne violette. Elle traverse le plafond. Elle monte, tout droit, vers le dernier étage.'),
    D('mata', 'Le contrat est lié à la chaîne. La chaîne est liée au Croupier. Il faut casser le Croupier.'),
    D('flo', 'On peut pas juste… déchirer le papier ?'),
    N('Flo déchire le papier. Le papier se recolle tout seul, en ricanant.'),
    D('flo', 'D\'accord. On casse le Croupier.'),
  ]));
  cine(false);
  lacher(bande);
  ouvrirSortie();
  objectif('Monte au penthouse ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 4 : LE PENTHOUSE — MIKRATOS ------------------------------------------------------------
async function penthouse($) {
  const S = SALLES.penthouse;
  DP.ETAT.phase = 1;
  const j = entrerSalle(S); objectif('');
  const bande = appelerBande(j);
  cine(true);
  const mk = ajouterEnnemi({ type: 'boss', boss: true, x: 480, y: Y(280), ...dessin('mikratos'), face: 1, vie: vieBoss(1900), entree: false, rayon: 40, nom: 'MIKRATOS', invuln: true, taille: 1, lourd: true });
  mk.ia = () => { };
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadrePerso(mk, 1.5, .8);
  await $(parler([
    N('Le penthouse. Une arène de marbre et d\'or, un temple grec, une scène de concert, et la ville tout en bas, minuscule. Les projecteurs s\'allument. Sur la scène, quelqu\'un chante.'),
    N('Un colosse au crâne rasé, peint de rouge. Une barbe de guerrier. Et deux immenses couettes turquoise qui ondulent au tempo.'),
    D('mikratos', '♪ Bienvenue, bienvenue, petits joueurs ♪ …Vous avez cassé ma porte, mes vigiles, mon physionomiste. Et Kirkito. Bon, Kirkito, il était déjà cassé.'),
    D('mikratos', 'Je suis MIKRATOS. Le Croupier. Ce soir, la maison joue en personne. Et la maison… (sa voix descend d\'une octave) …GAGNE TOUJOURS.'),
    D('noe', 'C\'est… un guerrier spartiate… en idole de la pop ?'),
    D('mikratos', 'C\'EST UNE FUSION. Je n\'ai rien demandé. (il sourit, tout le temps) Mais le public adore.'),
  ]));
  M.flash = 1; M.flashCouleur = '#22d4c4'; son('sixpaths');
  await $(impact('MIKRATOS !', '#22d4c4'));
  cadre(null); cine(false);
  lacher(bande);
  M.boss = mk; mk.invuln = false;
  // PHASE 1 : L'IDOLE — tout se passe au tempo (140 BPM)
  const temps = () => Math.floor(M.temps * DP.BPM);
  let dernier = temps();
  objectif('Bats Mikratos ! (esquive au tempo)');
  mk.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    errer(e, 100, [220, 250, 740, 420]);
    const b = temps(); if (b === dernier) return; dernier = b;
    const k = b % 8;
    // le refrain : des notes qui tombent sur les joueurs, une couronne sur le temps fort
    if (k === 0) couronne(e, e.vie < e.vieMax * .75 ? 16 : 12, 200, { degats: 9, r: 10, couleur: '#22d4c4', forme: 'note' }, M.temps);
    else if (k === 2 || k === 6) for (const q of M.joueurs) if (!q.mort) danger($, q.x + (Math.random() - .5) * 50, q.y + 40, 54, 60 / 140 * 2, 12, '#22d4c4', '♪ !');
    else if (k === 4) eventail(e, 5, .18, 330, { degats: 9, r: 10, couleur: '#ff7fbf', forme: 'note' });
    if (b % 16 === 15) texteFlottant(e.x, e.y - 130, ['♪ LA LA LA ♪', '♪ MAISON ♪', '♪ GAGNE ♪', '♪ TOUJOURS ♪'][Math.floor(b / 16) % 4], '#22d4c4', 16);
  };
  mk.plancher = mk.vieMax * .5;
  await $(quand(() => { barreBoss('MIKRATOS · L\'IDOLE', Math.max(0, mk.vie / mk.vieMax)); return mk.vie <= mk.vieMax * .5; }));
  phaseBoss(mk, 'LA MUE !');
  // LA MUE : sa vraie forme
  mk.invuln = true; mk.ia = () => { }; mk.dep = { x: 0, y: 0 };
  nettoyer(); figer(bande); barreBoss(null);
  cine(true);
  cadrePerso(mk, 1.8, .9);
  await $(parler([
    D('mikratos', '(la musique s\'arrête net) …Vous avez coupé ma chanson.'),
    D('mikratos', 'Personne. Ne coupe. MA CHANSON.'),
  ]));
  M.flash = 1; M.flashCouleur = '#ff2a5a'; M.secousse = 30; son('sixpaths');
  ralenti(.25, 1200);
  for (const c of ['#ff2a5a', '#22d4c4', '#ffae48']) eclat(mk.x, mk.y - 50, c, 26, 420);
  onde(mk.x, mk.y, '#ff2a5a', 220, .6);
  if (hdPerso('mikratos_skin')) { mk.ck = 'mikratos_skin'; mk.hd = null; } else { mk.hd = hdDe(SECOURS.mikratos_skin); mk.ck = null; }
  mk.taille = 1.08;
  DP.ETAT.phase = 2;
  await $(impact('RAGE DE SPARTE', '#ff2a5a'));
  await $(parler([
    N('Les couettes se raidissent comme des chaînes. La peinture rouge s\'embrase. Les braseros devant les colonnes prennent feu tout seuls. L\'idole a disparu. Il reste le guerrier.'),
    D('mikratos2', 'FINI LE CONCERT.'),
    D('massine', 'Je fais le mort. Je fais TRÈS fort le mort.'),
  ]));
  cadre(null); cine(false);
  lacher(bande);
  mk.invuln = false;
  objectif('Bats Mikratos !');
  // PHASE 2 : LA RAGE — lames enchaînées qui balaient, coups au sol, ruées
  mk.tirT = 1.2; mk.lames = [];
  mk.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    if (e.ruee) return ruee(e, dt, 640, 20);
    // les lames : elles tournent autour de lui au bout de leur chaîne
    for (const l of e.lames) { l.a += l.va * dt; l.p.x = e.x + Math.cos(l.a) * l.r; l.p.y = e.y - 20 + Math.sin(l.a) * l.r * .55; l.p.vie = 1; l.p.vx = 0; l.p.vy = 0; }
    e.lames = e.lames.filter(l => { l.t -= dt; if (l.t <= 0) l.p.mort = true; return l.t > 0 && !l.p.mort; });
    errer(e, 110, [200, 250, 760, 440]);
    e.tirT -= dt;
    if (e.tirT > 0) return;
    const rage = e.vie < e.vieMax * .25;
    e.tirT = rage ? 1.05 : 1.45;
    const r = Math.random();
    if (r < .3 && !e.lames.length) {
      // les lames du chaos : deux lames qui balaient l'arène
      for (const s of [0, Math.PI]) {
        const p = tirEnnemi({ x: e.x, y: e.y, vx: 0, vy: 0, degats: 14, r: 14, couleur: '#ff7a1a', forme: 'lame', indestructible: true });
        if (p) { p.ancre = e; e.lames.push({ p, a: s, va: rage ? 3.4 : 2.6, r: 190, t: 3.2 }); }
      }
      texteFlottant(e.x, e.y - 130, 'LAMES DU CHAOS', '#ff7a1a', 16); son('dash');
    } else if (r < .55) lancerRuee(e);
    else if (r < .8) {
      // le coup au sol : un grand cercle autour de lui, puis des ondes
      danger($, e.x, e.y + 40, 150, .9, 18, '#ff2a5a', 'SPARTE !');
      setTimeout(() => { if (!e.mort) couronne(e, rage ? 14 : 10, 260, { degats: 9, r: 9, couleur: '#ffae48' }, M.temps); }, 900);
    } else eventail(e, rage ? 7 : 5, .16, 360, { degats: 10, r: 10, couleur: '#22d4c4', forme: 'note' });
  };
  mk.plancher = mk.vieMax * .05;
  await $(quand(() => { barreBoss('MIKRATOS · LA RAGE', Math.max(0, mk.vie / mk.vieMax)); return mk.vie <= mk.vieMax * .05; }));
  defaiteBoss(mk, 'MIKRATOS');
  // BATTU : il parle
  for (const l of mk.lames) l.p.mort = true; mk.lames = [];
  mk.invuln = true; mk.ia = () => { }; mk.dep = { x: 0, y: 0 }; mk.ruee = null; mk.charging = false; mk.forceFr = null;
  nettoyer(); figer(bande); barreBoss(null); M.boss = null;
  cine(true);
  DP.ETAT.phase = 1;
  cadrePerso(mk, 1.7, .8);
  await $(parler([
    N('Mikratos tombe à genoux. La peinture rouge coule. Les couettes retombent, toutes molles.'),
    D('mikratos', '…D\'accord. D\'accord. La maison… a perdu. Une fois. Note-le quelque part, ça n\'arrivera plus.'),
    L('heros', 'La chaîne de Jingle. Qui te l\'a donnée ?'),
    D('mikratos', 'Le même qui m\'a fait. (il rit, sans joie) Un guerrier et une chanteuse. Deux personnes qui n\'avaient RIEN à faire ensemble. Cousues dans le même corps. Parce que ça « fonctionnait ».'),
    D('mikratos', 'KAEL. Kael Umbra. C\'est lui qui m\'a vendu le casino, et c\'est lui qui m\'a vendu Jingle. Un chevalier surpuissant enchaîné à une dette : la meilleure mise de ma vie.', { fx: 'revel' }),
    D('mikratos', 'Et le chien. Yuki. Tu crois que c\'est un chien maudit ? C\'est un homme. Miguel. Kael l\'a cousu avec son propre chien. Pour voir.', { fx: 'revel' }),
    D('mata', '(très bas) Kael Umbra. Le patron d\'Umbra.', { fx: 'zoom' }),
    D('mikratos', 'Je le déteste. Je déteste chaque note qu\'il m\'a mise dans la gorge. Mais il paie bien. (il hausse les épaules) Et maintenant, je n\'ai plus rien à vendre.'),
  ]));
  // la chaîne casse
  M.flash = 1; M.flashCouleur = '#a050ff'; M.secousse = 28; son('special');
  await $(impact('CLAC !', '#a050ff'));
  const jg = ajouterPnj({ ...dessin('jingle'), x: 480, y: Y(240), face: 1, nom: 'JINGLE BELLS', couleurNom: '#ffd83a', taille: 1.3 });
  onde(480, Y(240), '#ffd83a', 160, .6); eclat(480, Y(240) - 60, '#ffd83a', 30, 360);
  cadrePerso(jg, 1.6, .8);
  await $(parler([
    N('La chaîne violette, qui traversait les étages, se brise maillon par maillon. Quelqu\'un tombe du plafond et se relève dans un bruit de grelots.'),
    D('jingle', '…La musique. Elle revient. (il regarde ses mains, libres) Étranger. Tu as tenu ta parole.'),
    D('jingle', 'Et toi. (il se tourne vers Mikratos) Je devrais te rendre mille ans de garde.'),
    D('mikratos', 'Vas-y. Je ne me défendrai pas. Je n\'ai même plus de chanson.'),
    D('jingle', '…Non. Tu es une chaîne, toi aussi. Je ne frappe pas les chaînes. Je les casse.'),
  ]));
  // l'ombre sur l'écran de la scène
  cadre(480, 140, 1.6, .6);
  M.flash = .4; M.flashCouleur = '#3a0a4a'; son('sixpaths');
  await $(parler([
    N('L\'écran géant de la scène grésille. Les couettes turquoise disparaissent. À leur place : une silhouette. Un très long manteau. Des cheveux d\'argent. Une seule aile, noire. Elle ne bouge presque pas.'),
    D('ombre', 'Tu joues bien. (une voix calme, froide, presque douce) Mais à ma table, on ne joue qu\'une fois.'),
    D('ombre', 'Mikratos. Tu as perdu la maison.'),
    N('L\'écran s\'éteint. Mikratos regarde le sol. Pour la première fois de la soirée, il ne sourit plus.'),
    D('jingle', '(la main sur l\'épaule du héros) Lui. C\'était lui, derrière la vitre. Mille ans que je n\'avais pas vu son visage. Je ne l\'ai toujours pas vu.'),
  ]));
  finir(mk);
  void jg;
  await $(attendre(300));
}

// ---- LA FIN : les gains, Jingle à bord ----------------------------------------------------------
export const C7 = { pot: 0 };
async function fin($, entrerVaisseau) {
  cine(true);
  for (const p of M.projectiles) p.mort = true;
  const gain = Math.max(60, Math.round(C7.pot * .6));
  donner(M.joueur, { credits: gain });
  cadre(480, 380, 1.5, .6);
  await $(parler([
    N('L\'aube se lève au-dessus des nuages. La Tour Jackpot s\'est tue : plus une machine ne tourne. Dans le hall, le Physionomiste salue tout le monde, très poliment, sans reconnaître personne.'),
    D('mata', 'J\'ai converti la cagnotte. ' + gain + ' crédits. Et Kirkito nous a « offert » un lot de la boutique. Il a dit que c\'était un cadeau. Il pleurait un peu.'),
    D('massine', 'J\'ai gagné une machine à sous. Une vraie. Elle va dans ma chambre.'),
    D('flo', 'T\'as pas de chambre.'),
    D('massine', 'Elle va dans TA chambre.'),
    D('jingle', 'Ton vaisseau a de la place pour un vieux chevalier ? Je sais garder des choses. C\'est même la seule chose que je sais faire.'),
    L('heros', 'Monte.'),
  ]));
  await $(fondu(true));
  await $(entrerVaisseau(true));
}

export const SCRIPTS = { ouverture, lobby, salle_jeux, coffre, penthouse, fin };
// Les vêtements gagnés salle par salle
export const DEBLOCAGES = {
  lobby: [['veste', 'gilet']], salle_jeux: [['lunettes', 'wayfarer']], coffre: [['masque', 'peinture_guerre'], ['cheveux', 'couettes_longues']],
};
void ralenti;
