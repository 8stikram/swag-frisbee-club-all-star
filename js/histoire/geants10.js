// ---------------------------------------------------------------------------
// LE COMBAT DE GÉANTS (ch. 10, dernière salle) : le Swag Frisbee Zord contre
// le kaiju de Kael, vu de côté, dans les étoiles.
//
// L'hôte fait tourner le combat ; tout ce qui se voit tient dans M.X (un petit
// objet envoyé avec la photo) et se peint chez tous avec les mêmes fonctions
// (PEINT). Un projectile n'est jamais suivi image par image : c'est un départ,
// une vitesse et une heure, chacun calcule où il en est.
//
// Les commandes se partagent selon le nombre de joueurs (postes()) :
//   J les jambes (avancer, reculer, esquiver) · P le poing bleu · D le disque
//   géant · G le bouclier · M les missiles. Seul, on a tout.
//   Chacun garde ses pouvoirs, en version géante (touches 1 à 5, et R).
// ---------------------------------------------------------------------------
import { M, son, eclat, onde, texteFlottant, dirClavier, sprite, spriteFn, poser, lueur, ton } from './moteur.js';
import { KAIJU } from '../render/hd/geants/kaiju.js';
import { chargerGeant, dessinerGeant, dureeGeant, creerGeant, composerGeant, numeroImage } from '../render/hd/geants/geant.js';
import { POUVOIRS } from './pouvoirs.js';

const E = .5, SOL = 540, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hasard = (a, b) => a + Math.random() * (b - a);
const pris = l => l[Math.floor(Math.random() * l.length)];

// ---- Le chargement (80 Mo en mémoire : seulement ici) ------------------------------------
export const GEANTS = { zord: null, kaiju: null, vol: null, Z: null };
let enCharge = null;
export function chargerGeants() {
  return enCharge || (enCharge = (async () => {
    const m = await import('../render/hd/geants/zord.js');
    const [z, k] = await Promise.all([
      chargerGeant(m.ZORD, new URL('../render/hd/geants/zord.png', import.meta.url)),
      chargerGeant(KAIJU, new URL('../render/hd/geants/kaiju.png', import.meta.url)),
    ]);
    GEANTS.Z = m.ZORD; GEANTS.zord = z; GEANTS.kaiju = k;
    GEANTS.vol = creerGeant(m.ZORD, z.image, (l, h) => Object.assign(document.createElement('canvas'), { width: l, height: h }));
  })().catch(e => { enCharge = null; console.warn('géants', e); }));
}
// la mémoire est rendue quand le chapitre est fini
export function oublierGeants() { GEANTS.zord = GEANTS.kaiju = GEANTS.vol = GEANTS.Z = null; enCharge = null; }

// ---- Les postes ---------------------------------------------------------------------------
export function postes(n) {
  if (n <= 1) return ['JPDGM'];
  if (n === 2) return ['JG', 'PDM'];
  if (n === 3) return ['J', 'PD', 'GM'];
  if (n === 4) return ['J', 'P', 'D', 'GM'];
  return ['J', 'P', 'D', 'G', ...Array(n - 4).fill('M')];
}
const NOM_POSTE = { J: 'LES JAMBES', P: 'LE POING BLEU', D: 'LE DISQUE GÉANT', G: 'LE BOUCLIER', M: 'LES MISSILES' };
const AIDE = { J: '◄ ► AVANCE · MAJ ESQUIVE', P: 'CLIC COUP DE POING', D: 'CLIC LONG DISQUE GÉANT', G: 'E BOUCLIER', M: 'CLIC MISSILES' };
const idDe = j => j.idNet || 'hote';

// ---- Les pouvoirs géants --------------------------------------------------------------------
const GEANT_DE = { or: 'or', susano: 'susano', lapins: 'lapins', soleil: 'soleil', lune: 'soleil', etoile: 'soleil', constellation: 'soleil', cloche: 'cloche', rollers: 'rollers', machine: 'machine' };
const NOM_GEANT = { or: 'MAIN DE NEEGY !', susano: 'ÉPÉE DES GARDIENS !', lapins: 'MISSILES CRÉTINS !', soleil: 'SOLEIL DE TARGON !', cloche: 'DONG GÉANT !', rollers: 'CHARGE EN ROLLERS !', machine: 'JACKPOT GÉANT !' };
const COUL = { or: '#ffd83a', susano: '#ff7fd0', lapins: '#f2f2f4', soleil: '#ffb02e', cloche: '#ffd83a', rollers: '#b76cff', machine: '#ff3a6a' };

// ==========================================================================================
// L'HÔTE : le combat
// ==========================================================================================
let S = null;    // l'état qui ne s'envoie pas : { n, cd, … }
export function ouvrirCombat(o = {}) {
  const n = M.joueurs.length, P = postes(n), po = {};
  M.joueurs.forEach((j, i) => { po[idDe(j)] = P[i] || 'M'; });
  const vieK = 9000 * (1 + .6 * (n - 1)) * M.difficulte.vie, vieZ = 1000;
  M.X = { g: 1, po, z: { x: 250, a: 'attente', t0: 0 }, k: { x: 720, a: 'attente', t0: 0 }, P: [], F: [], ph: o.phase || 1, ch: 0, m: 'duel' };
  S = { vieK, vieKMax: vieK, vieZ, vieZMax: vieZ, cdK: 2.2, esq: 0, garde: 0, gardeDebut: -9, stunK: 0, frappes: [], cdM: {}, cdP: {}, dernier: '', trou: null, orK: 0, combo: 0, comboT: 0, libre: 0 };
  if (o.phase === 2) S.vieK = vieK * .66;
  if (o.phase === 3) S.vieK = vieK * .33;
  return S;
}
export const etatCombat = () => S;
const animZ = (a, garder) => { const z = M.X.z; if (garder && z.a === a) return; z.a = a; z.t0 = r2(M.temps); };
const animK = (a, garder) => { const k = M.X.k; if (garder && k.a === a) return; k.a = a; k.t0 = r2(M.temps); };
const r2 = v => Math.round(v * 100) / 100;
const finZ = () => M.temps - M.X.z.t0 >= dureeGeant(GEANTS.zord, M.X.z.a);
const finK = () => M.temps - M.X.k.t0 >= dureeGeant(GEANTS.kaiju, M.X.k.a);
const occupeZ = () => ['poing', 'or', 'disque', 'touche', 'final'].includes(M.X.z.a) && !finZ();
// une action plus tard dans l'animation (en secondes de jeu)
const plusTard = (s, fn) => S.frappes.push({ t: M.temps + s, fn });
const effet = (k, x, y, d, plus = {}) => { M.X.F.push({ k, x: Math.round(x), y: Math.round(y), t0: r2(M.temps), d, ...plus }); };
const tir = (k, x, y, vx, vy, plus = {}) => { const p = { k, x: Math.round(x), y: Math.round(y), vx: Math.round(vx), vy: Math.round(vy), t0: r2(M.temps), i: S.libre++, ...plus }; M.X.P.push(p); return p; };
export const ou = (p, t) => { const d = Math.max(0, t - p.t0); return [p.x + p.vx * d, p.y + p.vy * d + (p.g || 0) * d * d / 2]; };

function blesserKaiju(d, j, x = M.X.k.x - 70, y = SOL - 130, coul = '#ffd83a') {
  if (!S || M.X.m !== 'duel') return;
  if (S.orK > 0) d *= 1.35;
  if (j && j.rageT > 0) d *= 2;
  S.vieK = Math.max(0, S.vieK - d);
  if (S.comboT > 0) S.combo++; else S.combo = 1; S.comboT = 2.4;
  if (j) { j.ulti = Math.min(100, (j.ulti || 0) + d / 13); j.jp = Math.min(100, (j.jp || 0) + d / 14); }
  for (const q of M.joueurs) if (q !== j) q.ulti = Math.min(100, (q.ulti || 0) + d / 40);
  texteFlottant(x, y - 40, Math.round(d) + (d > 200 ? '!' : ''), d > 200 ? '#ff7a2a' : '#ffd83a', d > 200 ? 30 : 20, { pop: 1.7 });
  effet('choc', x, y, .35, { c: coul, r: d > 200 ? 70 : 44 });
  eclat(x, y, coul, d > 200 ? 20 : 10, 320);
  M.secousse = Math.max(M.secousse, d > 200 ? 14 : 8); if (M.gel < .06) M.gel = d > 200 ? .11 : .06;
  son(d > 200 ? 'goal' : 'bigbounce');
  if (d > 200 && !['coup', 'souffle'].includes(M.X.k.a)) animK('touche');
}
function blesserZord(d, texte) {
  if (M.X.m !== 'duel') return;
  const z = M.X.z;
  if (S.esq > 0) { texteFlottant(z.x, SOL - 300, 'ESQUIVÉ !', '#35e0ff', 22, { pop: 1.6 }); return; }
  if (S.garde > 0) {
    const parfait = M.temps - S.gardeDebut < .35;
    d *= parfait ? 0 : .2;
    effet('bouclier', z.x + 105, SOL - 140, .4); son('wall');
    if (parfait) { S.stunK = 2.2; animK('touche'); texteFlottant(z.x + 110, SOL - 260, 'PARADE PARFAITE !', '#ffd83a', 28, { pop: 2 }); M.gel = .12; onde(z.x + 110, SOL - 140, '#ffd83a', 160, .5); for (const j of M.joueurs) j.ulti = Math.min(100, j.ulti + 15); return; }
  } else if (!occupeZ()) animZ('touche');
  d *= M.difficulte.degats * (1 + .07 * (M.joueurs.length - 1));
  S.vieZ = Math.max(0, S.vieZ - d);
  texteFlottant(z.x + 20, SOL - 270, '-' + Math.round(d), '#ff5340', 24, { pop: 1.6 });
  M.secousse = Math.max(M.secousse, 14); M.flash = .2; M.flashCouleur = '#ff2a3a'; eclat(z.x + 60, SOL - 150, '#ff9a5a', 18, 340); son('bigbounce');
  void texte;
}

// ---- Ce que les joueurs font -----------------------------------------------------------------
const ecart = () => M.X.k.x - M.X.z.x;
function coupDePoing(j) {
  if (occupeZ()) return;
  animZ('poing'); son('dash'); S.garde = 0;
  plusTard(.72, () => {
    const x = M.X.z.x + 250; effet('eclair', x, SOL - 138, .3);
    if (ecart() < 350) blesserKaiju(150, j, Math.min(x + 30, M.X.k.x - 40), SOL - 140, '#7ad8ff');
    detruire(x - 60, SOL - 140, 120, j);
  });
}
function lancerDisque(j) {
  if (occupeZ() || M.X.P.some(p => p.k === 'disque')) return;
  animZ('disque'); S.garde = 0; son('sixpaths');
  plusTard(1, () => { son('perfect'); tir('disque', M.X.z.x + 275, SOL - 170, 900, 0, { d: 210, de: idDe(j), v: 2.6 }); });
}
function missile(j, n = 1) {
  if ((S.cdM[idDe(j)] || 0) > M.temps) return;
  S.cdM[idDe(j)] = M.temps + (M.X.po[idDe(j)] === 'M' ? .75 : 1.5); son('throw');
  for (let i = 0; i < n; i++) tir('requin', M.X.z.x + 125, SOL - 215, 520, -120 - i * 60, { g: 260, d: 46, de: idDe(j), v: 3 });
}
function esquive(j, dx) {
  if (S.esq > 0 || (S.cdE || 0) > M.temps) return;
  S.esq = .55; S.cdE = M.temps + 1.05; S.dir = dx || -1; S.garde = 0; animZ('roule'); son('dash');
}
function bouclier() { if (occupeZ() || S.garde > .2) return; S.garde = 1.5; S.gardeDebut = M.temps; animZ('garde_pose'); son('coCran'); }

function pouvoirGeant(j, id) {
  const k = GEANT_DE[id] || 'or', c = COUL[k], z = M.X.z;
  if ((S.cdP[idDe(j)] || 0) > M.temps) return false;
  S.cdP[idDe(j)] = M.temps + 6;
  M.flash = .3; M.flashCouleur = c; son('special');
  effet('nom', 480, 150, 1.3, { txt: (j.nom ? j.nom + ' · ' : '') + NOM_GEANT[k], c });
  const kx = () => M.X.k.x;
  if (k === 'or') { animZ('or'); S.garde = 0; plusTard(1.2, () => { if (ecart() < 380) { blesserKaiju(330, j, kx() - 70, SOL - 90, '#ffd83a'); S.orK = 5; S.stunK = Math.max(S.stunK, 2); } else blesserKaiju(120, j, kx() - 70, SOL - 60, '#ffd83a'); effet('or', z.x + 107, SOL - 40, .8); }); }
  else if (k === 'susano') { effet('susano', z.x + 60, SOL - 190, .9, { x2: Math.round(kx()) }); plusTard(.45, () => blesserKaiju(340, j, kx() - 40, SOL - 150, '#ff7fd0')); }
  else if (k === 'lapins') for (let i = 0; i < 7; i++) plusTard(i * .14, () => { const vy = -330 - (i % 3) * 60, vol = (-vy + Math.sqrt(vy * vy + 2 * 560 * 100)) / 560; tir('lapin', z.x + 20, SOL - 250, (M.X.k.x - z.x - 20 + (i - 3) * 14) / vol, vy, { g: 560, d: 60, de: idDe(j), v: 3 }); son('throw'); });
  else if (k === 'soleil') { effet('rayon', z.x + 60, SOL - 190, 1.1, { x2: Math.round(kx() - 30), c: '#ffb02e' }); for (let i = 0; i < 4; i++) plusTard(.25 + i * .2, () => blesserKaiju(82, j, kx() - 60, SOL - 175, '#ffb02e')); }
  else if (k === 'cloche') { effet('cloche', kx(), SOL - 60, 1.3); plusTard(.55, () => { blesserKaiju(270, j, kx(), SOL - 190, '#ffd83a'); S.stunK = Math.max(S.stunK, 2.6); onde(kx(), SOL - 60, '#ffd83a', 260, .7); M.secousse = 20; }); }
  else if (k === 'rollers') { S.esq = 1; animZ('roule'); S.charge = { x: Math.max(120, kx() - 250), d: j }; }
  else if (k === 'machine') { const g = pris([[3, 420], [2, 240], [1, 130]]); effet('machine', kx() - 20, SOL - 210, 1.8, { r: g[0] }); plusTard(1.15, () => { texteFlottant(kx(), SOL - 330, g[0] === 3 ? 'JACKPOT ! 777' : g[0] === 2 ? 'DEUX SUR TROIS' : 'PRESQUE…', '#ffd83a', 26, { pop: 2 }); blesserKaiju(g[1], j, kx() - 20, SOL - 170, '#ff3a6a'); }); }
  return true;
}

// une salle prend les commandes : appelé par le moteur (les siennes) et par la coop (les autres)
export function gestes(j, a, g) {
  const X = M.X;
  if (!X.g || !S) return false;
  if (X.m === 'charge') { if (['appuie', 'lancer', 'e', 'dash', 'pouvoir', 'ulti'].includes(a)) marteler(j); return true; }
  if (X.m !== 'duel') return true;
  const P = X.po[idDe(j)] || 'M', a1 = c => P.includes(c);
  if (a === 'appuie') { j.appuiT = M.temps; return true; }
  const lache = a === 'lache' ? M.temps - (j.appuiT ?? M.temps) > .42 : a === 'lancer' ? (g.charge || 0) > .55 : null;
  if (lache !== null) {
    if (lache && a1('D')) lancerDisque(j);
    else if (a1('P')) coupDePoing(j);
    else if (a1('D')) lancerDisque(j);
    else missile(j);
  } else if (a === 'dash') { if (a1('J')) esquive(j, dirX(j)); else missile(j); }
  else if (a === 'e') { if (a1('G')) bouclier(); else missile(j); }
  else if (a === 'ulti') { if (j.ulti >= 100 && pouvoirGeant(j, principal(j))) j.ulti = 0; }
  else if (a === 'pouvoir') { const id = j.pv && j.pv.equipes && j.pv.equipes[g.i]; if (id) pouvoirGeant(j, id); }
  return true;
}
const dirX = j => (j.local ? dirClavier().x : (j.entree && j.entree.dx) || 0);
// le pouvoir du R : le premier équipé, sinon il change selon le joueur
const principal = j => { const e = ((j.pv && j.pv.equipes) || []).filter(Boolean); return e[Math.floor(Math.random() * e.length)] || pris(['or', 'cloche', 'lapins', 'soleil', 'susano']); };

// ---- Le kaiju -----------------------------------------------------------------------------------
// Chaque attaque porte le nom du méchant absorbé. pas : à quelle distance il se place.
const ATTAQUES = {
  // la gueule de Giga-Flowser
  souffle: { ph: 1, nom: 'SOUFFLE DE GIGA-FLOWSER', c: '#b45cff', fn() { rayonK('#c060ff', 'souffle', 120); } },
  // le gantelet-crocodile du capitaine
  croc: { ph: 1, nom: 'LE CROC DU CAPITAINE', c: '#5a8a3a', pas: 250, fn() { animK('coup'); S.elan = { t: .75, v: -150 }; plusTard(.72, () => { son('goal'); if (ecart() < 330) blesserZord(110); effet('morsure', M.X.k.x - 125, SOL - 85, .3); }); } },
  // les bombes d'Usoprat et les gélules de Marieggbouler, par le bras-canon
  bombes: { ph: 1, nom: 'LES BOMBES D\'USOPRAT', c: '#f0a020', fn() { for (let i = 0; i < 3; i++) plusTard(.3 + i * .42, () => { const x = M.X.k.x - 105, y = SOL - 93, but = M.X.z.x + hasard(-70, 90), T = 1.15; son('throw'); tir('bombe', x, y, (but - x) / T, (SOL - 60 - y) / T - 700 * T / 2, { g: 700, dk: 62, r: 90, v: T }); }); } },
  gelules: { ph: 1, nom: 'LES GÉLULES DU DOCTEUR', c: '#e04080', fn() { for (let i = 0; i < 5; i++) plusTard(.25 + i * .22, () => { tir('gelule', M.X.k.x - 105, SOL - 93 - (i % 3) * 46, -430, 0, { dk: 30, r: 60, v: 3 }); son('throw'); }); } },
  // il arrache des bouts du patchwork
  mondes: { ph: 1, nom: 'IL LANCE UN MONDE !', c: '#ff5340', fn() { animK('rugissement'); M.secousse = 16; son('sixpaths'); const n = M.X.ph + 1; for (let i = 0; i < n; i++) { const x = clamp(M.X.z.x + (i - (n - 1) / 2) * 150 + hasard(-30, 30), 90, 640); effet('cible', x, SOL, 1.5 + i * .3); tir('monde', x + 260, -190 - i * 150, -173 + i * 8, 480, { dk: 95, r: 85, w: i + Math.floor(hasard(0, 9)), v: 1.5 + i * .3 }); } } },
  // l'œil de Kyubi-Smasher : un laser rouge qui court au sol
  laser: { ph: 2, nom: 'L\'ŒIL DE KYUBI-SMASHER', c: '#ff2a3a', fn() { effet('laser', M.X.k.x - 70, SOL - 165, 1.5, { x2: Math.round(M.X.k.x - 150) }); for (let i = 0; i < 6; i++) plusTard(.75 + i * .1, () => { const x = M.X.k.x - 150 - i * 100; effet('explosion', x, SOL - 10, .5, { r: 46 }); son('bigbounce'); if (Math.abs(x - M.X.z.x) < 80 && !(S.vuLaser > M.temps)) { S.vuLaser = M.temps + 1; blesserZord(95); } }); } },
  // le Final Flash de Rylo
  flash: { ph: 2, nom: 'FINAL FLASH DE RYLO', c: '#ffe23a', fn() { rayonK('#ffe23a', 'flash', 170); } },
  // les lames enchaînées de Mikratos
  lames: { ph: 2, nom: 'LES LAMES DE MIKRATOS', c: '#ff7a2a', pas: 330, fn() { animK('coup'); effet('lames', M.X.k.x - 40, SOL - 120, 1.1); for (const s of [.55, .95]) plusTard(s, () => { son('dash'); if (ecart() < 420) blesserZord(75); }); } },
  // le trou noir du capitaine : il attire, puis il mord
  trou: { ph: 3, nom: 'LE TROU NOIR DU CAPITAINE', c: '#8a3ad0', fn() { S.trou = 2.2; effet('trou', M.X.k.x - 170, SOL - 90, 2.3); son('sixpaths'); plusTard(2.2, () => ATTAQUES.croc.fn()); } },
  // Exodia : trois souffles qui tombent du ciel
  exodia: { ph: 3, nom: 'LE JUGEMENT D\'EXODIA', c: '#ffe9a0', fn() { animK('rugissement'); for (let i = 0; i < 3; i++) { const x = clamp(M.X.z.x + (i - 1) * 165, 80, 640); effet('colonne', x, SOL, 1.9, {}); plusTard(1.3, () => { if (Math.abs(x - M.X.z.x) < 78 && !(S.vuCol > M.temps)) { S.vuCol = M.temps + .5; blesserZord(120); } M.secousse = 18; }); } plusTard(1.3, () => son('goal')); } },
};
function rayonK(c, k, d) {
  animK('souffle'); son('sixpaths');
  effet('aspire', M.X.k.x - 90, SOL - 140, 1.15, { c });
  plusTard(1.2, () => { effet('souffle', 0, 0, .85, { c, gros: k === 'flash' ? 1.5 : 1 }); M.secousse = 18; son('special'); blesserZord(d); });
}
function choisirAttaque() {
  const l = Object.keys(ATTAQUES).filter(k => ATTAQUES[k].ph <= M.X.ph && k !== S.dernier);
  return pris(l);
}
function majKaiju(dt) {
  const k = M.X.k;
  if (S.stunK > 0) { S.stunK -= dt; if (finK()) animK('attente', true); return; }
  if (S.elan) { S.elan.t -= dt; if (S.elan.t > .2) k.x += S.elan.v * dt; if (S.elan.t <= 0) S.elan = null; }
  if (S.trou > 0) { S.trou -= dt; if (S.esq <= 0 && S.garde <= 0) M.X.z.x += 105 * dt; }
  if (!finK() && !['attente', 'pas'].includes(k.a)) return;
  S.cdK -= dt * (1 + .08 * (M.joueurs.length - 1));      // plus il y a de monde aux manettes, plus il enchaîne
  const but = S.prochaine && ATTAQUES[S.prochaine].pas ? M.X.z.x + ATTAQUES[S.prochaine].pas : M.X.z.x + 440, dx = clamp(but, 430, 800) - k.x;
  if (Math.abs(dx) > 16) { k.x += Math.sign(dx) * Math.min(Math.abs(dx), (70 + 14 * M.X.ph) * dt); animK('pas', true); } else animK('attente', true);
  if (S.cdK <= 0) {
    if (!S.prochaine) S.prochaine = choisirAttaque();
    if (ATTAQUES[S.prochaine].pas && ecart() > ATTAQUES[S.prochaine].pas + 45 && S.cdK > -3) return;
    const A = ATTAQUES[S.prochaine]; S.dernier = S.prochaine; S.prochaine = null;
    effet('alerte', k.x, SOL - 285, 1.4, { txt: A.nom, c: A.c });
    A.fn(); S.cdK = hasard(2.3, 3.2) - M.X.ph * .35;
  }
}
function detruire(x, y, r, j) {
  for (const p of M.X.P) if (p.dk && !p.fini) { const [px, py] = ou(p, M.temps); if (Math.hypot(px - x, py - y) < r + (p.k === 'monde' ? 50 : 20)) { p.fini = true; eclat(px, py, '#ffd83a', 14, 320); effet('explosion', px, py, .4, { r: 40 }); son('goal'); if (p.k === 'monde') { texteFlottant(px, py - 40, 'BRISÉ !', '#ffd83a', 22); } if (j) j.ulti = Math.min(100, j.ulti + 6); } }
}

// une image du combat (chez l'hôte)
export function majCombat(dt) {
  const X = M.X; if (!X.g || !S || !GEANTS.zord) return;
  const z = X.z;
  S.esq = Math.max(0, S.esq - dt); S.garde = Math.max(0, S.garde - dt); S.orK = Math.max(0, S.orK - dt); S.comboT = Math.max(0, S.comboT - dt);
  X.or = S.orK > 0 ? 1 : 0; X.co = S.comboT > 0 ? S.combo : 0;
  for (const f of S.frappes.splice(0)) if (f.t <= M.temps) f.fn(); else S.frappes.push(f);
  if (X.m === 'charge') {
    if (X.ch < 1) X.ch = clamp(X.ch - dt * .035, 0, 1);   // pleine, elle reste pleine : c'est elle qui lance le coup final
  } else if (X.m === 'duel') {
    // les jambes
    const jm = M.joueurs.find(j => (X.po[idDe(j)] || '').includes('J')) || M.joueurs[0], d = jm ? dirX(jm) : 0;
    if (S.charge) { const dx = S.charge.x - z.x; z.x += Math.sign(dx) * Math.min(Math.abs(dx), 620 * dt); if (Math.abs(dx) < 6) { blesserKaiju(300, S.charge.d, X.k.x - 60, SOL - 90, '#b76cff'); X.k.x += 40; S.charge = null; S.esq = .3; S.dir = 0; } }
    else if (S.esq > 0) z.x += (S.dir || 0) * 520 * dt;
    else if (!occupeZ() && S.garde <= 0) { if (d) { z.x += d * 190 * dt; animZ('roule', true); } else if (z.a !== 'attente' && (finZ() || GEANTS.Z.anims[z.a].boucle)) animZ('attente'); }
    if (S.garde > 0 && z.a === 'garde_pose' && finZ()) animZ('garde');
    if (S.garde <= 0 && z.a.startsWith('garde')) animZ('attente');
    majKaiju(dt);
    z.x = clamp(z.x, 110, Math.min(690, X.k.x - 225)); X.k.x = clamp(X.k.x, Math.max(400, z.x + 225), 840);
    // les tirs
    for (const p of X.P) {
      const [x, y] = ou(p, M.temps), age = M.temps - p.t0;
      if (p.d) {
        const j = M.joueurs.find(q => idDe(q) === p.de);
        if (p.k === 'disque') {
          if (!p.r && x > X.k.x - 45) { blesserKaiju(p.d, j, X.k.x - 50, y, '#35e0ff'); Object.assign(p, { x: Math.round(x), t0: r2(M.temps), vx: -760, r: 1 }); }
          else if (p.r && x < z.x + 60) { p.fini = true; son('catch'); }
          detruire(x, y, 60, j);
        } else if (x > X.k.x - 60 && y > SOL - 260) { p.fini = true; blesserKaiju(p.d, j, x, y, '#ff9a3a'); effet('explosion', x, y, .4, { r: 34 }); }
      } else if (p.dk) {
        const touche = Math.abs(x - z.x - 20) < p.r && y > SOL - 290;
        if (touche) { p.fini = true; effet('explosion', x, y, .5, { r: p.k === 'monde' ? 90 : 44 }); blesserZord(p.dk); }
      }
      if (age > p.v || y > SOL + 10) { if (!p.fini && p.dk) { effet('explosion', x, Math.min(y, SOL), .5, { r: p.k === 'monde' ? 90 : 50 }); M.secousse = Math.max(M.secousse, 9); son('bigbounce'); } p.fini = true; }
    }
  }
  X.P = X.P.filter(p => !p.fini); X.F = X.F.filter(f => M.temps - f.t0 < f.d);
  // la barre de vie de chacun, c'est celle du Zord
  for (const j of M.joueurs) { j.mort = false; j.vie = Math.max(1, j.vieMax * S.vieZ / S.vieZMax); j.holding = true; j.invulT = 0; }
}
// le coup final : tout le monde martèle, chaque appui envoie une étincelle de sa couleur
function marteler(j) {
  const X = M.X, n = M.joueurs.length, cs = ['#ffd83a', '#ff7fd0', '#f2f2f4', '#ffb02e', '#b45cff', '#35e0ff', '#ff3a6a', '#5df08a'];
  X.ch = Math.min(1, X.ch + 1 / (24 + 13 * (n - 1)));
  const i = M.joueurs.indexOf(j);
  X.F.push({ k: 'offrande', x: Math.round(hasard(20, 940)), y: Math.round(hasard(80, 560)), t0: r2(M.temps), d: .5, c: cs[(i + X.F.length) % cs.length] });
  if (X.F.length > 26) X.F.splice(0, X.F.length - 26);
  M.secousse = Math.max(M.secousse, 3 + X.ch * 9); son('coCran');
}

// ==========================================================================================
// LE DESSIN (chez tous)
// ==========================================================================================
const G2 = v => Math.round(v / 2) * 2;
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(G2(x), G2(y), Math.max(2, G2(w)), Math.max(2, G2(h))); };
// un disque de pixels, en rangées, avec un dégradé du cœur (cs[0]) au bord
function boule(g, x, y, r, cs) {
  for (let k = cs.length - 1; k >= 0; k--) { const q = r * (k + 1) / cs.length; g.fillStyle = cs[k]; for (let j = -q; j <= q; j += 2) { const l = Math.sqrt(Math.max(0, q * q - j * j)); g.fillRect(G2(x - l), G2(y + j), G2(l * 2), 2); } }
}
// un faisceau de pixels : bords qui dansent, cœur blanc
function faisceau(g, x0, x1, y, ep, c, t) {
  const a = Math.min(x0, x1), b = Math.max(x0, x1);
  for (const [k, col, al] of [[1.55, ton(c, -.45), .5], [1.15, c, .9], [.75, ton(c, .55), 1], [.38, '#ffffff', 1]]) {
    g.globalAlpha = al; g.fillStyle = col;
    for (let x = a; x < b; x += 6) { const e = ep * k * (1 + .16 * Math.sin(x * .05 - t * 40) + .1 * Math.sin(x * .13 + t * 57)); g.fillRect(G2(x), G2(y - e), 6, G2(e * 2)); }
  }
  g.globalAlpha = 1;
}
const MONDES = [['#7a4ac8', '#35e0ff'], ['#a84a3a', '#e8c080'], ['#5ac85a', '#ff9ac8'], ['#4a7a5a', '#8af05a'], ['#dfeaf6', '#6ab0e8'], ['#2a2a34', '#e040c0'], ['#8a1a2a', '#ffd83a'], ['#c8c8c8', '#3a3a3a'], ['#3a2a5a', '#ff8a3a']];
// un morceau de monde arraché : la terre dessous, des bâtiments du monde dessus
const bloc = w => spriteFn('monde' + w, 90, 84, g => {
  const [c, d] = MONDES[w % MONDES.length], P = (x, y, l, h, q) => { g.fillStyle = q; g.fillRect(x, y, l, h); };
  for (let x = 4; x < 86; x++) { const p = 1 - ((x - 45) / 41) ** 2, h = 34 * p ** .6 + 5 * Math.sin(x * .9) * p + 3 * Math.sin(x * 2.3); for (let y = 0; y < h; y++) P(x, 40 + y, 1, 1, y < 3 ? ton(c, .25) : y < 7 ? c : (x * 7 + y * 13) % 11 < 2 ? '#6a5044' : y > h - 4 ? '#1a1016' : x < 34 ? '#5a4238' : '#3a2a2a'); }
  for (let i = 0; i < 6; i++) { const x = 10 + i * 12, h = 14 + (i * 37 + w * 23) % 22, l = 10; P(x - 1, 39 - h, l + 2, h + 1, '#120c14'); P(x, 40 - h, l, h, ton(c, -.25)); P(x, 40 - h, 3, h, ton(c, .1)); P(x, 40 - h, l, 2, ton(d, .1)); for (let y = 44 - h; y < 36; y += 5) for (let k = 0; k < 2; k++) P(x + 3 + k * 4, y, 2, 2, (i + y + k) % 3 ? d : '#ffe9a0'); }
  for (let i = 0; i < 9; i++) P(12 + i * 8, 62 + (i * 5) % 14, 2, 3, '#b45cff');
});
const REQUIN = ['...aa.......', '..abbaaaa...', 'rabbbbbbbaw.', 'rrabbbkbbwww', 'rabbbbbbbaw.', '..abbaaaa...', '...aa.......'];
const LAPIN = ['..w....w....', '..wp..wp....', '..wp..wp....', '..wwwwww....', '.wwkwwkww...', '.wwwwwwww...', '.wwrrrrww...', '..wwwwww....', '...rrrr.....', '...yry......', '....y.......'];

function etiquette(g, txt, x, y, c, k) {
  g.save(); g.globalAlpha = Math.min(1, k * 8, (1 - k) * 5); g.translate(x, y); g.rotate(-.03); const e = k < .12 ? 1.5 - k * 4 : 1; g.scale(e, e);
  g.font = '18px "Archivo Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const l = g.measureText(txt).width + 30;
  g.fillStyle = '#111318'; g.fillRect(-l / 2 + 4, -14 + 4, l, 28); g.fillStyle = '#ffffff'; g.fillRect(-l / 2, -14, l, 28); g.fillStyle = c; g.fillRect(-l / 2, -14, 8, 28);
  g.lineWidth = 3; g.strokeStyle = '#111318'; g.strokeRect(-l / 2, -14, l, 28); g.fillStyle = '#111318'; g.fillText(txt, 4, 1); g.restore();
}
const EFFETS = {
  choc(g, f, k) { const r = f.r * (.4 + k); g.globalAlpha = 1 - k; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + f.x, l = r * (i % 2 ? 1 : .6); for (let s = .3; s < 1; s += .12) R(g, f.x + Math.cos(a) * l * s, f.y + Math.sin(a) * l * s, 6 * (1.1 - s), 6 * (1.1 - s), s < .55 ? '#ffffff' : f.c); } },
  eclair(g, f, k, t) { g.globalAlpha = 1 - k; for (let b = 0; b < 4; b++) { let x = f.x - 50, y = f.y; for (let i = 0; i < 9; i++) { const nx = x + 13, ny = f.y + Math.sin(i * 9 + b * 5 + Math.floor(t * 30)) * 30; g.strokeStyle = b % 2 ? '#7ad8ff' : '#ffffff'; g.lineWidth = b % 2 ? 6 : 3; g.beginPath(); g.moveTo(G2(x), G2(y)); g.lineTo(G2(nx), G2(ny)); g.stroke(); x = nx; y = ny; } } },
  bouclier(g, f, k, t) { g.globalAlpha = 1 - k; for (let i = 0; i < 46; i++) { const a = -1.3 + i / 45 * 2.6; for (let r = 0; r < 3; r++) R(g, f.x + Math.cos(a) * (120 + r * 7 + k * 26), f.y + Math.sin(a) * (150 + r * 5 + k * 26), 6, 6, ['#ffffff', '#ffe58a', '#ff7fd0'][r]); } void t; },
  explosion(g, f, k) { const r = f.r * (.35 + .75 * Math.sqrt(k)); g.globalAlpha = 1 - k * k; boule(g, f.x, f.y, r, k < .3 ? ['#ffffff', '#fff2a0', '#ffb02e', '#e8501a'] : ['#ffd83a', '#ff8a1a', '#a8280c', '#3a1016']); g.globalAlpha = 1 - k; for (let i = 0; i < 10; i++) { const a = i * 2.4 + f.x; R(g, f.x + Math.cos(a) * r * (1 + k), f.y + Math.sin(a) * r * (1 + k) - k * 20, 8 * (1 - k), 8 * (1 - k), i % 2 ? '#ffb02e' : '#5a4a52'); } },
  morsure(g, f, k) { g.globalAlpha = 1 - k; const o = 40 * (1 - k); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) for (let q = 0; q < 14; q += 2) R(g, f.x - 48 + i * 15 + q / 2, f.y + s * (o + 14 - q), 15 - q, 2, q < 4 ? '#c8c0a0' : '#fffbe8'); },
  cible(g, f, k, t) { g.globalAlpha = .55 + .35 * Math.sin(t * 20); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = 84; R(g, f.x + Math.cos(a) * r, f.y + 8 + Math.sin(a) * 14, 6, 4, i % 4 < 2 ? '#ff2a3a' : '#ffd0d0'); } g.globalAlpha = .3; g.fillStyle = '#ff2a3a'; g.beginPath(); g.ellipse(f.x, f.y + 8, 84 * k, 14 * k, 0, 0, TAU); g.fill(); },
  aspire(g, f, k, t, X) { const x = X.k.x - 90; g.globalAlpha = .9; for (let i = 0; i < 26; i++) { const p = (i * .137 + t * 1.7) % 1, a = i * 2.4, r = 150 * (1 - p); R(g, x + Math.cos(a) * r, f.y + Math.sin(a) * r * .8, 4 + p * 4, 4 + p * 4, p > .6 ? '#ffffff' : f.c); } boule(g, x, f.y, 6 + 24 * k, ['#ffffff', ton(f.c, .5), f.c, ton(f.c, -.5)]); },
  souffle(g, f, k, t, X) { const x = X.k.x - 98, y = SOL - 127, e = 34 * f.gros * Math.sin(Math.min(1, k * 1.15) * Math.PI) ** .5; faisceau(g, -80, x, y, e, f.c, t); boule(g, x, y, e * 1.6, ['#ffffff', ton(f.c, .5), f.c]); },
  laser(g, f, k, t) { if (k < .45) { g.globalAlpha = Math.sin(t * 40) > 0 ? .9 : .3; R(g, f.x - 3, f.y - 3, 8, 8, '#ffffff'); R(g, f.x - 60 * k * 2, f.y, 120 * k * 2, 2, '#ff2a3a'); return; } const s = (k - .45) / .45; if (s > 1) return; const x2 = f.x2 - s * 620; for (const [l, c] of [[10, '#8a0c18'], [6, '#ff2a3a'], [2, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(x2, SOL); g.stroke(); } },
  lames(g, f, k, t, X) { const x = X.k.x - 40; for (const s of [0, 1]) { const u = clamp(k * 1.7 - s * .6, 0, 1); if (u <= 0 || u >= 1) continue; const a = Math.PI + (s ? -1 : 1) * (1.1 - 2.2 * u), r = 90 + 230 * Math.sin(u * Math.PI); for (let i = 0; i < r; i += 12) R(g, x + Math.cos(a) * i, f.y + Math.sin(a) * i * .7, 7, 5, i % 24 ? '#8a8a94' : '#4a4a54'); for (let i = 0; i < 9; i++) { const b = a - (s ? -1 : 1) * i * .07; g.globalAlpha = 1 - i / 9; for (let q = 0; q < 48; q += 6) R(g, x + Math.cos(b) * (r + q), f.y + Math.sin(b) * (r + q) * .7, 9 - q / 8, 9 - q / 8, i ? (q > 24 ? '#ffb02e' : '#e8501a') : '#f4f4f8'); } g.globalAlpha = 1; } },
  trou(g, f, k, t) { const r = 62 * Math.min(1, k * 5, (1 - k) * 5); for (let i = 0; i < 60; i++) { const p = (i * .071 + t * .9) % 1, a = i * 2.4 + t * 5 + p * 5, q = r + 160 * (1 - p); g.globalAlpha = p; R(g, f.x + Math.cos(a) * q, f.y + Math.sin(a) * q * .55, 8 * p + 2, 4, i % 3 ? '#8a3ad0' : '#d68bff'); } g.globalAlpha = 1; boule(g, f.x, f.y, r, ['#000000', '#05030a', '#120822', '#5a2a9a']); },
  colonne(g, f, k, t) { if (k < .68) { g.globalAlpha = .25 + .2 * Math.sin(t * 24); R(g, f.x - 70, -200, 140, SOL + 210, '#ffe9a0'); g.globalAlpha = .9; R(g, f.x - 70, -200, 2, SOL + 210, '#ffd83a'); R(g, f.x + 68, -200, 2, SOL + 210, '#ffd83a'); return; } const s = (k - .68) / .32; for (const [l, c] of [[78, '#c87a1a'], [66, '#ffc83a'], [46, '#fff0b0'], [24, '#ffffff']]) { g.globalAlpha = 1 - s * s; const w = l * (1 - s * .5) + 4 * Math.sin(t * 60 + l); R(g, f.x - w, -200, w * 2, SOL + 210, c); } },
  or(g, f, k) { for (let i = 0; i < 22; i++) { const x = f.x + i * 13, h = 90 * Math.sin(Math.min(1, Math.max(0, k * 2.2 - i * .045)) * Math.PI) * (1 - i / 34); if (h > 2) { R(g, x, f.y + 44 - h, 10, h, i % 2 ? '#e8a820' : '#ffd83a'); R(g, x, f.y + 44 - h, 4, h, '#fff2a0'); } } },
  susano(g, f, k, t) { const a = -2.1 + 2.5 * Math.min(1, Math.max(0, (k - .2) * 2.6)), L = 330; g.globalAlpha = Math.min(1, (1 - k) * 3); for (let q = 0; q < 8; q++) { const b = a - q * .1; if (b < -2.1) break; g.globalAlpha = Math.min(1, (1 - k) * 3) * (1 - q / 8); for (let i = 40; i < L; i += 8) { const w = 17 * (1 - (i / L) ** 4) * (1 - q / 11); R(g, f.x + Math.cos(b) * i - w / 2, f.y + Math.sin(b) * i - w / 2, w, w, q ? (q % 2 ? '#c23a8e' : '#ff7fd0') : i > L * .8 ? '#ffffff' : '#ffd0ee'); if (!q) R(g, f.x + Math.cos(b) * i - 2, f.y + Math.sin(b) * i - 2, 5, 5, '#ffffff'); } } g.globalAlpha = 1; void t; },
  rayon(g, f, k, t) { const e = 26 * Math.sin(k * Math.PI) ** .6; boule(g, f.x - 10, f.y, 40 * Math.sin(k * Math.PI) ** .5, ['#ffffff', '#fff2a0', '#ffb02e', '#c8501a']); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 2; R(g, f.x - 10 + Math.cos(a) * 54, f.y + Math.sin(a) * 54, 8, 8, '#ffd83a'); } faisceau(g, f.x, f.x2, f.y, e, '#ffb02e', t); },
  cloche(g, f, k, t) { const u = Math.min(1, k / .42), y = f.y - 480 * (1 - u * u), b = k > .42 ? Math.sin((k - .42) * 40) * 6 * (1 - k) : 0; g.globalAlpha = Math.min(1, (1 - k) * 4); g.save(); g.translate(f.x + b, y); for (let i = 0; i < 190; i += 4) { const s = i / 190, l = 34 + 66 * s ** 2.2 + (s < .2 ? -60 * (.2 - s) : 0); R(g, -l, i - 190, l * 2, 4, '#8a5a12'); R(g, -l + 6, i - 190, l * 2 - 14, 4, '#e8a820'); R(g, -l + 12, i - 190, l * .7, 4, '#ffd83a'); R(g, -l + 20, i - 190, l * .22, 4, '#fff6c0'); } R(g, -104, -10, 208, 12, '#ffe27a'); R(g, -104, 0, 208, 4, '#8a5a12'); R(g, -90, -120, 0, 0, '#000'); for (let i = -60; i < 60; i += 12) R(g, i, -118, 8, 8, i % 24 ? '#d8262c' : '#2a9a4a'); boule(g, Math.sin(t * 14) * 20, 10, 18, ['#fff2a0', '#c88a1a', '#6a4008']); R(g, -14, -214, 28, 26, '#c88a1a'); R(g, -8, -208, 16, 12, '#2a1a08'); g.restore(); },
  machine(g, f, k, t) { const y = f.y - 260 * Math.max(0, 1 - k * 5) ** 2; g.globalAlpha = Math.min(1, (1 - k) * 5); R(g, f.x - 84, y - 66, 168, 132, '#111318'); R(g, f.x - 80, y - 62, 160, 124, '#b01a2a'); R(g, f.x - 80, y - 62, 160, 10, '#ff5a5a'); R(g, f.x - 70, y - 42, 140, 74, '#ffd83a'); for (let i = 0; i < 3; i++) { R(g, f.x - 64 + i * 44, y - 36, 40, 62, '#fffdf4'); const fixe = k > .3 + i * .12, v = fixe ? (i < f.r ? 7 : (i * 5 + 2) % 7) : Math.floor(t * 24 + i * 3) % 10; g.font = '44px "Archivo Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = v === 7 ? '#d8142a' : '#2a2a34'; g.fillText(v, f.x - 44 + i * 44, y - 3); } for (let i = 0; i < 13; i++) R(g, f.x - 78 + i * 12.5, y + 44, 8, 8, (i + Math.floor(t * 10)) % 2 ? '#fff2a0' : '#c87a1a'); },
  offrande(g, f, k, t, X) { const but = [X.z.x - 5, SOL - 316], u = k * k, x = f.x + (but[0] - f.x) * u, y = f.y + (but[1] - f.y) * u; for (let i = 0; i < 5; i++) { g.globalAlpha = 1 - i / 5; const q = Math.max(0, u - i * .05); R(g, f.x + (but[0] - f.x) * q - 4, f.y + (but[1] - f.y) * q - 4, 10 - i, 10 - i, i ? f.c : '#ffffff'); } void x; void y; },
};
function dessinerTir(g, p, t) {
  const [x, y] = ou(p, t);
  if (p.k === 'disque') { if (GEANTS.vol) { for (let i = 1; i < 6; i++) { g.globalAlpha = .16 * (6 - i) / 5; R(g, x - Math.sign(p.vx) * i * 26 - 40, y - 46 + i * 6, 60, 92 - i * 12, i % 2 ? '#35e0ff' : '#ff7fd0'); } g.globalAlpha = 1; discoVol(g, 'disque_vol', t, x, y, E); } return; }
  const a = Math.atan2(p.vy + (p.g || 0) * (t - p.t0), p.vx);
  if (p.k === 'requin') { poser(g, sprite('g10requin', REQUIN, { a: '#1a2a5a', b: '#4a8ae8', k: '#ffffff', w: '#f4f4f8', r: '#ff5a2a' }), x, y, a, 3.4, 3.4); for (let i = 1; i < 6; i++) R(g, x - Math.cos(a) * (18 + i * 9), y - Math.sin(a) * (18 + i * 9), 9 - i, 9 - i, i < 3 ? '#ffd83a' : '#8a8090'); }
  else if (p.k === 'lapin') { poser(g, sprite('g10lapin', LAPIN, { w: '#f4f4f8', p: '#ff9ac8', k: '#2a6ae8', r: '#ff3a2a', y: '#ffd83a' }), x, y, a + Math.PI / 2, 3.4, 3.4); for (let i = 1; i < 6; i++) R(g, x - Math.cos(a) * i * 10, y - Math.sin(a) * i * 10, 10 - i, 10 - i, i < 3 ? '#ffd83a' : '#ff6a1a'); }
  else if (p.k === 'bombe') { boule(g, x, y, 21, ['#6a6a7a', '#3a3a48', '#1c1c26', '#08080e']); R(g, x - 12, y - 12, 8, 6, '#c8c8d8'); R(g, x + 6, y - 28, 6, 12, '#c89a5a'); const b = Math.floor(t * 20) % 2; boule(g, x + 9, y - 32, 6 + b * 3, ['#ffffff', '#ffd83a', '#ff6a1a']); R(g, x - 9, y + 2, 5, 5, '#ffffff'); R(g, x + 3, y + 2, 5, 5, '#ffffff'); }
  else if (p.k === 'gelule') { for (let i = -22; i < 22; i += 2) { const h = 12 * Math.sqrt(Math.max(0, 1 - (Math.max(0, Math.abs(i) - 10) / 12) ** 2)), c = i < 0 ? ['#ff9ac0', '#e04080', '#8a1a48'] : ['#ffffff', '#d8dce8', '#8a90a8']; R(g, x + i, y - h, 2, h * .7, c[0]); R(g, x + i, y - h * .3, 2, h * .7, c[1]); R(g, x + i, y + h * .4, 2, h * .6, c[2]); } }
  else if (p.k === 'monde') { poser(g, bloc(p.w), x, y, Math.sin(t * 2 + p.w) * .35, 2, 2); for (let i = 0; i < 9; i++) R(g, x + 30 + i * 9 + Math.sin(i * 7 + t * 20) * 8, y - 60 - i * 13, 10 - i, 10 - i, i % 2 ? '#ff8a3a' : '#b45cff'); }
}
function discoVol(g, anim, t, x, y, e) {
  const G = GEANTS.vol; if (!G) return;
  // le disque seul : dessiné au centre de sa toile, on le recale sur son milieu
  const i = numeroImage(G, anim, t), c = composerGeant(G, anim, i, 0), B = boite(anim, i, c);
  g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(e, e); g.drawImage(c, B[0], B[1], B[2], B[3], -B[2] / 2, -B[3] / 2, B[2], B[3]); g.restore();
}
const BOITES = new Map();
function boite(anim, i, c) {
  const cle = anim + i; if (BOITES.has(cle)) return BOITES.get(cle);
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const b = [x0, y0, Math.max(2, x1 - x0 + 2), Math.max(2, y1 - y0 + 2)]; BOITES.set(cle, b); return b;
}
// le kaiju qui se désintègre : des blocs s'envolent, du bas vers le haut
let poussiere = null;
function desintegrer(g, X, t) {
  const G = GEANTS.kaiju, k = clamp((t - X.k.t0) / 4.2, 0, 1), c = composerGeant(G, 'touche', 2, 0), P = 6;
  if (!poussiere) poussiere = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height });
  const q = poussiere.getContext('2d'); q.clearRect(0, 0, c.width, c.height); q.drawImage(c, 0, 0);
  g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(X.k.x), SOL); g.scale(-E, E);
  const ox = -G.milieu - G.marge, oy = -G.donnees.sol - G.marge;
  for (let y = 0; y < c.height; y += P) for (let x = 0; x < c.width; x += P) {
    const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1, s = k * 1.7 - (h * .5 + (x / c.width) * .35);
    if (s <= 0) continue;
    q.clearRect(x, y, P, P);
    if (s < .4 && (x + y) % 12 === 0) { g.globalAlpha = 1 - s / .4; g.fillStyle = h > .6 ? '#fff6c8' : h > .3 ? '#ffd83a' : '#b45cff'; g.fillRect(ox + x - s * 420 * (1 + h), oy + y - s * 500 * h, P + 2, P + 2); }
  }
  g.globalAlpha = 1; g.drawImage(poussiere, ox, oy); g.restore();
}

export const PEINT = {
  sol(g, X, t) {
    chargerGeants();
    if (!X.g) return;
    // la caméra du duel : elle serre quand ils se touchent, elle recule quand ils s'éloignent
    if (M.controle && X.m === 'duel') { const d = X.k.x - X.z.x; M.cam.plan = { x: (X.k.x + X.z.x) / 2, y: 350, z: clamp(1.62 - (d - 225) / 480, 1.02, 1.5), v: 1.4 }; }
    else if (M.controle && X.m === 'charge') M.cam.plan = { x: X.z.x + 40 + 190 * (1 - X.ch), y: 300, z: 1 + X.ch * .28, v: 1.2 };
  },
  dessus(g, X, t) {
    if (!X.g || !GEANTS.zord) return;
    g.imageSmoothingEnabled = false;
    // les ombres
    for (const [x, l] of [[X.z.x, 130], [X.k.x + 15, 135]]) for (let i = 0; i < 4; i++) { g.globalAlpha = .16; g.fillStyle = '#05020c'; g.beginPath(); g.ellipse(x, SOL + 4, l - i * 22, 15 - i * 3, 0, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
    for (const f of X.F) if (f.k === 'cible') EFFETS.cible(g, f, Math.max(0, (t - f.t0) / f.d), t, X);
    // le kaiju, tourné vers nous
    if (X.m === 'poussiere') desintegrer(g, X, t);
    else if (X.m !== 'fini' && X.m !== 'seul') {
      g.save(); if (X.or) g.filter = 'sepia(1) saturate(5) hue-rotate(-12deg) brightness(1.1)';
      const secoue = X.m === 'charge' ? Math.sin(t * 50) * X.ch * 5 : 0;
      dessinerGeant(g, GEANTS.kaiju, X.k.a, t - X.k.t0, X.k.x + secoue, SOL, { echelle: E, miroir: true }); g.restore();
    }
    // le Zord ; son disque n'est plus dans son dos quand il vole
    const vol = X.P.some(p => p.k === 'disque') || X.lum;
    if (X.sz) return;               // le Zord n'est pas encore là
    let tz = t - X.z.t0; if (X.m === 'charge') { const n = 12 + Math.floor(t * 12) % 8; tz = Math.min(tz, 1) < 1 ? tz : (n + .1) / 12; }
    const pts = dessinerGeant(g, GEANTS.zord, X.z.a, tz, X.z.x, SOL, { echelle: E, sans: vol ? ['disque'] : [] });
    if (X.m === 'charge' && pts.disque) { // le disque de lumière qui grossit au-dessus de lui
      const r = 26 + X.ch * 84, { x, y } = pts.disque;
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + t * 1.5, l = r * (1.25 + .3 * Math.sin(t * 9 + i * 3)); g.globalAlpha = .75; R(g, x + Math.cos(a) * l, y + Math.sin(a) * l, 8, 8, i % 3 ? '#ffe58a' : '#ffffff'); }
      g.globalAlpha = .3; boule(g, x, y, r * 1.5, ['#fff6c8', '#ffd83a']); g.globalAlpha = 1;
      discoVol(g, 'disque_lumiere', t, x, y, E * (.7 + X.ch * 1.1));
    }
    for (const p of X.P) dessinerTir(g, p, t);
    if (X.lum) { const d = t - X.lum, x = X.z.x + 190 + d * 420, y = SOL - 210 + d * 40; for (let i = 0; i < 14; i++) { g.globalAlpha = .5 - i * .033; R(g, x - i * 34 - 60, y - 80 + i * 5, 60, 160 - i * 10, i % 2 ? '#ffe58a' : '#ffffff'); } g.globalAlpha = 1; discoVol(g, 'disque_lumiere', t, x, y, E * 1.9); }
    for (const f of X.F) { const k = (t - f.t0) / f.d; if (k < 0 || k > 1 || f.k === 'cible' || !EFFETS[f.k]) continue; g.save(); EFFETS[f.k](g, f, k, t, X); g.restore(); }
    g.globalAlpha = 1;
  },
  ecran(g, X, t) {
    if (!X.g) return;
    if (!GEANTS.zord) { etiquette(g, 'LE ZORD SE DÉPLIE…', 480, 300, '#35e0ff', .5); return; }
    for (const f of X.F) { const k = (t - f.t0) / f.d; if (k > 0 && k < 1 && (f.k === 'nom' || f.k === 'alerte')) etiquette(g, f.txt, f.k === 'nom' ? 480 : 690, f.k === 'nom' ? 178 : 132, f.c, k); }
    if (!M.controle) return;
    const moi = M.joueur ? idDe(M.joueur) : 'hote', P = X.po[moi] || (M.reseau && M.reseau.role === 'invite' ? 'M' : 'J');
    if (X.m === 'duel') {
      const l = P.length > 3 ? ['◄ ► AVANCE · MAJ ESQUIVE · E BOUCLIER', 'CLIC POING · CLIC LONG DISQUE · R OU 1-5 POUVOIR GÉANT'] : [...P].map(c => NOM_POSTE[c] + ' : ' + AIDE[c]).concat('R OU 1-5 : TON POUVOIR GÉANT');
      g.save(); g.font = '12px "Archivo Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      l.forEach((s, i) => { const y = 530 - (l.length - 1 - i) * 17;   // au-dessus de la barre des pouvoirs
        g.lineWidth = 4; g.strokeStyle = '#111318'; g.strokeText(s, 480, y); g.fillStyle = i === l.length - 1 ? '#f5e63d' : '#ffffff'; g.fillText(s, 480, y); });
      if (X.co > 2) { g.font = '34px "Archivo Black"'; g.textAlign = 'left'; g.lineWidth = 7; g.strokeText('×' + X.co, 40, 170); g.fillStyle = X.co > 9 ? '#ff5340' : '#f5e63d'; g.fillText('×' + X.co, 40, 170); }
      g.restore();
    } else if (X.m === 'charge') {
      // la touche à marteler, en grand, et la jauge
      const b = Math.floor(t * 9) % 2; g.save(); g.translate(480, 470); g.scale(1 + b * .08, 1 + b * .08);
      g.fillStyle = '#111318'; g.fillRect(-46, -40 + b * 6, 92, 92 - b * 6); g.fillStyle = b ? '#ffd83a' : '#ffffff'; g.fillRect(-40, -34 + b * 6, 80, 68); g.fillStyle = b ? '#c88a1a' : '#b8bcc8'; g.fillRect(-40, 34, 80, 12 - b * 6);
      g.font = '46px "Archivo Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#111318'; g.fillText('E', 0, b * 6 + 2); g.restore();
      g.fillStyle = '#111318'; g.fillRect(196, 540, 568, 34); g.fillStyle = '#3a3444'; g.fillRect(202, 546, 556, 22);
      const w = 556 * X.ch; g.fillStyle = '#ffb02e'; g.fillRect(202, 546, w, 22); g.fillStyle = '#fff2a0'; g.fillRect(202, 546, w, 8);
      g.font = '18px "Archivo Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#111318'; g.strokeText('MARTÈLE ! TOUS VOS POUVOIRS DANS LE DISQUE !', 480, 526); g.fillStyle = '#ffffff'; g.fillText('MARTÈLE ! TOUS VOS POUVOIRS DANS LE DISQUE !', 480, 526);
    }
  },
};
void lueur; void POUVOIRS;
