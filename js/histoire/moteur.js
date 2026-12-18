// ---------------------------------------------------------------------------
// LE MOTEUR DES SALLES DU MODE HISTOIRE.
//
// Une salle = un écran (le même 960×600 que le terrain), vu comme le match :
// de trois quarts, les persos HD debout. On s'y déplace (ZQSD/WASD selon les
// touches réglées), on DASHE (invincible le temps du dash), et l'arme est le
// disque : clic maintenu pour charger, relâché pour lancer vers le viseur. Il
// part comme un boomerang, ricoche sur ce qu'il touche et revient dans la main.
// Clic droit : l'ultime, quand la jauge est pleine. E : parler, ouvrir.
//
// Les chapitres (chapitre1.js) pilotent les salles par des promesses :
//   await M.vague([...]) ; await M.tousVaincus() ; await M.parler(pnj) …
// ---------------------------------------------------------------------------
import { W, H, ctx } from '../core/dom.js';
import { Mouse } from '../game/state.js';
import { keys } from '../game/input.js';
import { getKey } from '../data/keymap.js';
import { dessinerHD, fantomeHD, persoDe, mainHD } from '../render/hd/persos-hd.js';
import { drawSkinDisc, getSkinId } from '../data/skins.js';
import { dessinerDisqueHeros, disqueDuPerso } from './disque-perso.js';
import { sfx } from '../audio/audio.js';
import { invite, majHud, toast, UI_CAM, bilanEquipe } from './ui.js';
import { dessinerDecor, dessinerDevant, dessinerEnPixels, textePixel } from './decors.js';

const PIEDS = 48;                     // les pieds d'un perso HD : p.y + 30 × 1,6
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const norm = (x, y) => { const d = Math.hypot(x, y) || 1; return { x: x / d, y: y / d }; };
const rand = (a, b) => a + Math.random() * (b - a);

// ---- L'état du monde ---------------------------------------------------------
export const M = {
  actif: false, temps: 0, pause: false, salle: null,
  joueur: null, joueurs: [], distants: [], ennemis: [], pnjs: [], props: [], projectiles: [], butins: [], particules: [], textes: [], ondes: [], cam: { z: 1, x: 480, y: 300, cible: null }, combo: { n: 0, t: 0, max: 0 }, cutin: null, rang: null,
  attentes: [],               // promesses en attente d'un état du monde
  gel: 0,                     // arrêt sur image après un coup
  secousse: 0, flash: 0, flashCouleur: '#fff',
  controle: true,             // le joueur a la main (pas pendant les cinématiques)
  surMort: null, surInteraction: null, surButin: null,
  difficulte: { vie: 1, degats: 1 }, niveau: 10,
  boss: null,
  // la coop : null en solo ; { role: 'hote'|'invite', ... } branché par coop.js
  reseau: null, evts: [],
};
// Un son, entendu aussi chez les autres joueurs de la coop
function son(k) { sfx(k); if (M.reseau) M.evts.push(['s', k]); }
export { son };
// Le joueur vivant le plus proche : la cible des ennemis
export function cibleProche(e) {
  let mieux = null, dm = 1e9;
  for (const j of M.joueurs) {
    if (j.mort) continue;
    const d = Math.hypot(j.x - e.x, j.y - e.y);
    if (d < dm) { dm = d; mieux = j; }
  }
  return mieux;
}
export const statsNet = j => j.sNet || (j.sNet = { di: 0, dr: 0, en: 0 });
const vivants = () => M.joueurs.filter(j => !j.mort);
export { vivants };
// Les pouvoirs des héros (pouvoirs.js) se branchent ici, sans import croisé
// les cinématiques branchées par cinema.js (pas d'import circulaire)
export const CINE_HOOKS = { mortBoss: null };
export const POUV = { touche: null, maj: null, geste: null, perso: null, filtre: null, sur: null, hud: null, annoncer: null, envoyerPv: null };
// ---- À plusieurs : couleur de chaque joueur, transparence des alliés, relève -------------
// Réglages locaux (chacun les siens) : l'opacité des alliés pour ne pas se confondre.
export const OPTS = { allies: Math.min(1, Math.max(.2, +(localStorage.getItem('sbcbOpaciteAllies') || 1))) };
export function reglerOpaciteAllies(v) { OPTS.allies = v; try { localStorage.setItem('sbcbOpaciteAllies', String(v)); } catch (e) { } }
// Chaque joueur a sa couleur, la même sur tous les écrans (rangée par identifiant)
const COULEURS_J = ['#35e0ff', '#ff5ad8', '#5df08a', '#ffd83a', '#ff8a3a', '#b08aff', '#ff5a5a', '#ffffff', '#3aa0ff', '#c8ff3a', '#ff9ac8', '#3affd0', '#d0a060', '#a0a8ff'];
export const couleurIdParmi = (id, ids) => COULEURS_J[Math.max(0, [...ids].sort().indexOf(id)) % COULEURS_J.length];
export const MAX_COOP = 12;
export function couleurJ(p) {
  const ids = M.joueurs.map(q => q.idNet || 'hote').sort();
  return COULEURS_J[Math.max(0, ids.indexOf(p.idNet || 'hote')) % COULEURS_J.length];
}
// Un joueur K.O. se relève si un coéquipier reste près de lui RELEVE_T secondes,
// ou tout seul au bout de KO_AUTO secondes. La salle est perdue si tout le monde tombe.
export const RELEVE_T = 2.2, KO_AUTO = 30;
function majReleve(dt) {
  if (M.reseau && M.reseau.role === 'invite') return;
  if (M.joueurs.length < 2 || !M.controle) return;
  for (const d of M.joueurs) {
    if (!d.mort) { d.koT = 0; d.reanimT = 0; continue; }
    d.koT = (d.koT || 0) + dt;
    const aide = M.joueurs.some(q => q !== d && !q.mort && Math.hypot(q.x - d.x, q.y - d.y) < 72);
    d.reanimT = aide ? (d.reanimT || 0) + dt : Math.max(0, (d.reanimT || 0) - dt * .5);
    if (d.reanimT >= RELEVE_T || d.koT >= KO_AUTO) {
      if (d.reanimT >= RELEVE_T) { const s = M.joueurs.filter(q => q !== d && !q.mort).sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y))[0]; if (s) bilanDe(s).releve++; }
      d.mort = false; d.vie = Math.round(d.vieMax * .4); d.invulT = 2; d.diveDown = 0; d.forceFr = null;
      d.koT = 0; d.reanimT = 0;
      texteFlottant(d.x, d.y - 96, d.nom + ' SE RELÈVE !', '#5df08a', 15);
      onde(d.x, d.y + 30, '#5df08a', 90, .45); son('catch');
    }
  }
}
const Gfaux = { now: 0, replay: null, bell: null };

// ---- Un pantin : ce que le dessin HD lit sur un joueur du match --------------
export function pantin(o) {
  return Object.assign({
    x: 480, y: 360, face: 1, side: 1, ck: null, hd: null, skinId: null,
    vx: 0, vy: 0, mvx: 0, mvy: 0, dashV: { x: 0, y: 0 }, dashDir: { x: 1, y: 0 }, dashT: 0, dashGap: 0,
    stun: 0, diveT: 0, diveDown: 0, holding: false, charging: false, charge: 0, throwPoseT: 0, viseT: 0,
    forceFr: null, moving: false, walk: 0, sixT: 0, ghosts: [], ghostT: 0,
  }, o);
}

// ---- Le joueur ----------------------------------------------------------------
// stats : celles de la partie (statsEffectives) ; hd : son perso HD composé
export function creerJoueur(hd, stats, nom) {
  const s = stats;
  const vieMax = 100 + 15 * s.sante;
  const j = pantin({
    hd, nom, vie: vieMax, vieMax, invulT: 0, dashCd: 0, ulti: 0, holding: true, joueur: true,
    vitesse: 270 + 12 * s.vitesse,
    degats: 10 + 3.2 * s.attaque,
    chargeT: Math.max(.32, .85 - .05 * s.cadence),
    recharge: Math.max(.12, .38 - .025 * s.cadence),
    portee: 330 + 34 * s.portee,
    defense: s.defense || 0, precision: s.precision || 0, recup: s.recuperation || 0,
    rechargeT: 0, disque: null, ultime: 'nova', jp: 0, pcd: {}, pv: null,
  });
  return j;
}

// ---- Une salle -------------------------------------------------------------------
// def : { id, decor, bornes: [x0, y0, x1, y1], murs: [[x0,y0,x1,y1]…], depart: [x, y], sortie: [x0,y0,x1,y1] }
export function chargerSalle(def, joueur) {
  M.salle = def; M.actif = true;
  M.ennemis.length = 0; M.pnjs.length = 0; M.props.length = 0; M.projectiles.length = 0; M.butins.length = 0;
  M.particules.length = 0; M.textes.length = 0; M.attentes.length = 0; M.boss = null;
  M.ondes.length = 0; M.combo.n = 0; M.combo.t = 0; M.rang = null; M.cutin = null; M.cam.plan = null; M.ralenti = null; M.nuit = 0; M.lumieres = null;
  // pour le rang de la salle : quand on y entre, et les dégâts déjà pris
  M.salleT0 = M.temps; M.salleDr = M.stats ? M.stats.degatsRecus : 0; M.salleEnnemis = 0;
  for (const q of M.joueurs || []) q.bilan = null;
  // les objets qui cassent (seulement chez l'hôte / en solo : les coéquipiers les reçoivent)
  if (M.creerCassable && !(M.reseau && M.reseau.role === 'invite')) for (const c of def.cassables || []) M.creerCassable(c);
  M.sortieOuverte = false;
  M.joueur = joueur;
  if (joueur) joueur.local = true;
  M.joueurs = joueur ? [joueur, ...M.distants] : [...M.distants];
  M.joueurs.forEach((j, i) => {
    // les coéquipiers en arc de cercle autour du départ
    const a = i === 0 ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 46;
    j.x = clamp(def.depart[0] + a, def.bornes[0], def.bornes[2]); j.y = clamp(def.depart[1] + (i ? 18 : 0), def.bornes[1], def.bornes[3]);
    j.face = def.face || 1;
    j.disque = null; j.holding = true; j.dashT = 0; j.vx = j.vy = 0; j.cible = null;
    j.tp = (j.tp || 0) + 1;          // « je t'ai placé » : le coéquipier reprend cette position
    if (j !== joueur) { j.vie = j.vieMax; j.mort = false; j.diveDown = 0; j.ulti = j.ulti || 0; j.invulT = 0; j.charging = false; }
  });
  for (const p of def.props || []) M.props.push({ ...p });
  M.temps = 0;
}

// ---- Les attentes (pour les scripts) -----------------------------------------------
function attendreQue(test) {
  return new Promise(resolve => M.attentes.push({ test, resolve }));
}
export const tousVaincus = () => attendreQue(() => M.ennemis.every(e => e.mort));
export const atteindre = (x0, y0, x1, y1) => attendreQue(() => vivants().some(j => j.x >= x0 && j.x <= x1 && j.y >= y0 && j.y <= y1));
export const quand = test => attendreQue(test);
export function ouvrirSortie() { M.sortieOuverte = true; }
export const sortir = () => attendreQue(() => {
  const s = M.salle && M.salle.sortie;
  return M.sortieOuverte && s && vivants().some(j => j.x >= s[0] && j.x <= s[2] && j.y >= s[1] && j.y <= s[3]);
});

// ---- Les PNJ (on leur parle avec E) -------------------------------------------------
export function ajouterPnj(o) {
  const p = pantin({ ...o, pnj: true });
  M.pnjs.push(p);
  return p;
}

// ---- Les accessoires : caisses à ouvrir, obstacles -----------------------------------
export function ajouterProp(o) { M.props.push(o); return o; }

// ---- Les ennemis -------------------------------------------------------------------
// type : 'gangster' (mêlée à la batte), 'robot' (lance des disques dorés),
// 'boss' (un comportement fourni : o.ia)
export function ajouterEnnemi(o) {
  const base = TYPES[o.type] || {};
  // à plusieurs, les ennemis sont PLUS FORTS (pas plus nombreux) : +50 % de vie par joueur en plus.
  // Les boss : +85 % (essai à sept : avec +50 %, un boss tombait en 20 à 35 s, sans moment fort)
  const groupe = 1 + (o.boss || o.type === 'boss' ? .85 : .5) * Math.max(0, M.joueurs.length - 1);
  const vie = (o.vie || base.vie || 30) * M.difficulte.vie * (1 + .045 * Math.max(0, M.niveau - 10)) * groupe;
  const e = pantin({
    side: 2, face: -1, ...base, ...o, vie, vieMax: vie, ennemi: true, etat: 'approche', t: 0, cd: rand(.4, 1.2),
    frappeT: 0, recul: { x: 0, y: 0 }, touchT: 0, mort: false, entreeT: o.entree ? .9 : 0,
  });
  M.ennemis.push(e);
  return e;
}
// Le nombre d'ennemis ne change plus avec la taille du groupe (ils sont plus forts à la place)
export function selonGroupe(n) { return Math.max(1, Math.round(n)); }
const TYPES = {
  gangster: { vie: 30, vitesse: 150, degats: 9, portee: 64, credits: [4, 9] },
  rapide: { vie: 18, vitesse: 245, degats: 7, portee: 54, credits: [5, 10], armeT: .22, taille: .9 },
  lanceur: { vie: 24, vitesse: 120, degats: 8, portee: 270, credits: [6, 12], projCouleur: '#5df08a' },
  costaud: { vie: 120, vitesse: 90, degats: 18, portee: 70, credits: [18, 30], lourd: true, rayon: 40, taille: 1.22 },
  robot: { vie: 80, vitesse: 85, degats: 11, portee: 300, credits: [10, 20] },
  boss: { vie: 600, vitesse: 120, degats: 12, portee: 280, credits: [0, 0] },
};
export function vague(liste) {
  for (const o of liste) ajouterEnnemi(o);
}

// ---- Les projectiles -------------------------------------------------------------------
// camp 'joueur' : le disque du héros (boomerang) ; camp 'ennemi' : disques
// dorés, balles, projectiles du boss
export function tirEnnemi(o) {
  const p = { camp: 'ennemi', r: 9, vie: 3, rot: 0, couleur: '#ffd83a', degats: 10, ...o };
  M.projectiles.push(p);
  return p;
}

// ---- Effets ---------------------------------------------------------------------
function eclat(x, y, couleur, n = 10, v = 220) {
  if (M.reseau) M.evts.push(['e', Math.round(x), Math.round(y), couleur, n, v]);
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), s = rand(.3, 1) * v;
    M.particules.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, vie: rand(.3, .6), t: 0, couleur, r: rand(1.5, 3.5) });
  }
}
export function texteFlottant(x, y, texte, couleur = '#fff', taille = 14, o = {}) {
  M.textes.push({ x, y, texte, couleur, taille, t: 0, vie: o.vie || .9, vx: o.vx ?? (Math.random() - .5) * 60, pop: o.pop ?? 1 });
}
// une onde de choc en anneau de pixels
function onde(x, y, couleur, r = 60, vie = .35) {
  if (M.reseau) M.evts.push(['o', Math.round(x), Math.round(y), couleur, r, vie]);
  M.ondes.push({ x, y, couleur, r, vie, t: 0 });
}
export { onde };
export { eclat };

// ---- Dégâts ----------------------------------------------------------------------
function blesserJoueur(d, depuis, j = M.joueur) {
  if (!j || j.invulT > 0 || j.dashT > 0 || j.mort) return false;
  const degats = d * M.difficulte.degats * (1 + .02 * Math.max(0, M.niveau - 10)) * (1 - Math.min(.5, .045 * j.defense))
    * (1 + .08 * Math.max(0, M.joueurs.length - 1))                  // à plusieurs, ils tapent un peu plus fort
    * (j.susT > 0 ? .5 : 1);                                         // le Susano encaisse la moitié
  const perdu = Math.min(degats, j.vie);
  j.vie -= degats;
  j.invulT = 1.05;
  M.secousse = Math.max(M.secousse, 7); M.flash = .22; M.flashCouleur = '#ff2a3a';
  if (depuis) {
    const n = norm(j.x - depuis.x, j.y - depuis.y); j.recul = { x: n.x * 320, y: n.y * 320 };
    // un coéquipier en ligne tient sa position lui-même : on lui envoie le recul
    if (j.distant) j.reculNet = { n: ((j.reculNet && j.reculNet.n) || 0) + 1, x: j.recul.x, y: j.recul.y };
  }
  texteFlottant(j.x, j.y - 70, '-' + Math.round(degats), '#ff5340', 16);
  son('bigbounce');
  bilanDe(j).coups++;
  if (j.distant) statsNet(j).dr += perdu; else if (M.stats) M.stats.degatsRecus += perdu;
  if (j.vie <= 0) {
    j.vie = 0; j.mort = true; j.stun = 0; j.charging = false; bilanDe(j).ko++;
    if (j.distant || M.joueurs.length > 1) texteFlottant(j.x, j.y - 96, j.nom + ' EST K.O.', '#ff5340', 14);
    // la salle n'est perdue que quand toute l'équipe est à terre
    if (vivants().length === 0 && M.surMort) M.surMort();
  }
  return true;
}
export { blesserJoueur };

export function blesserEnnemi(e, d, depuis) {
  if (e.mort || e.invuln) return false;
  const reel = Math.max(0, Math.min(d, e.vie));
  e.vie -= d;
  // un boss à phases ne peut pas sauter sa phase (ni mourir) d'un seul gros coup
  if (e.plancher != null && e.vie < e.plancher) e.vie = e.plancher;
  e.touchT = .14; e.bloqueT = Math.max(e.bloqueT || 0, e.lourd ? .05 : .22);
  if (depuis) { const n = norm(e.x - depuis.x, e.y - depuis.y); e.recul = { x: n.x * (e.lourd ? 120 : 380), y: n.y * (e.lourd ? 120 : 380) }; }
  const crit = depuis && depuis.plein;
  texteFlottant(e.x, e.y - 74, Math.round(d) + (crit ? '!' : ''), crit ? '#ff7a2a' : '#ffd83a', crit ? 22 : 15, { pop: crit ? 1.8 : 1.3 });
  eclat(e.x, e.y - 30, '#ffffff', crit ? 12 : 6, crit ? 240 : 160);
  if (crit) onde(e.x, e.y - 30, '#ff7a2a', 46, .25);
  M.gel = crit ? .075 : .045;
  const j = (depuis && depuis.owner) || M.joueur;
  // le compteur de combo (les coups du héros local qui s'enchaînent)
  if (!j || j.local) { M.combo.n++; M.combo.t = 2.2; M.combo.max = Math.max(M.combo.max, M.combo.n); }
  // les stats de chacun : chez l'hôte pour lui, mises de côté pour les coéquipiers
  if (j && j.distant) statsNet(j).di += reel; else if (M.stats) M.stats.degatsInfliges += reel;
  if (j && j.joueur) bilanDe(j).deg += reel;
  if (j) { j.ulti = Math.min(100, j.ulti + 6); if (j.joueur && !(depuis && depuis.partage)) j.jp = Math.min(100, (j.jp || 0) + 3.5); }
  // la constellation : la moitié du coup pour chaque ennemi relié
  if (e.lienT > 0 && !(depuis && depuis.partage)) for (const o of M.ennemis) if (o !== e && !o.mort && o.lienT > 0 && o.lienG === e.lienG) blesserEnnemi(o, d * .5, { x: e.x, y: e.y, owner: j, partage: true });
  if (e.vie <= 0) mourir(e, j);
  else son('catch');
  return true;
}
function mourir(e, j = M.joueur) {
  e.mort = true; e.vie = 0; e.mortT = 0;
  e.diveDown = .001; e.stun = 0;          // à terre, pour de bon
  son('goal');
  eclat(e.x, e.y - 20, e.couleur || '#35e0ff', 18, 260);
  eclat(e.x, e.y - 20, '#ffffff', 8, 380);
  onde(e.x, e.y - 20, e.couleur || '#ffffff', e.boss ? 140 : 70, e.boss ? .6 : .32);
  M.gel = Math.max(M.gel, e.boss ? .3 : .09); M.secousse = Math.max(M.secousse, e.boss ? 16 : 6);
  // éjecté : il glisse loin du coup (le recul du dernier coup, gonflé)
  if (!e.boss && !e.lourd) { const r = e.recul || { x: 0, y: 0 }, n = Math.hypot(r.x, r.y) || 1; e.ejecte = { x: r.x / n * 520, y: r.y / n * 260 }; }
  texteFlottant(e.x, e.y - 100, 'K.O.', '#ffffff', 16, { vx: 0, pop: 1.6, vie: .7 });
  // le coup final, au ralenti : sur un boss (la caméra plonge sur lui), ou sur le
  // dernier ennemi debout d'une salle
  if (e.boss) {
    if (!M.ennemis.some(x => x !== e && x.boss && !x.mort)) setTimeout(bilanSalle, 1600);
    M.ralenti = { k: .18, fin: performance.now() + 1400 }; M.flash = .7; M.flashCouleur = '#ffffff';
    const plan = { p: e, z: 1.6, v: 2.2 }; if (!M.cam.plan) { M.cam.plan = plan; setTimeout(() => { if (M.cam.plan === plan) M.cam.plan = null; }, 1500); }
    texteFlottant(e.x, e.y - 140, 'K.O. !!', '#ffd83a', 34, { vx: 0, pop: 2.2, vie: 1.6 });
    if (CINE_HOOKS.mortBoss) CINE_HOOKS.mortBoss(e);
  } else if (M.salleEnnemis >= 2 && M.ennemis.every(x => x.mort || x === e)) {
    M.ralenti = { k: .3, fin: performance.now() + 550 };
  }
  M.salleEnnemis++;
  if (!e.boss && M.salleEnnemis >= 3 && M.ennemis.every(x => x.mort) && M.joueur) rangSalle();
  if (j && j.distant) statsNet(j).en++; else if (M.stats) M.stats.ennemis++;
  if (j) j.ulti = Math.min(100, j.ulti + 12);
  // le butin : des crédits, parfois un objet
  if (e.credits && e.credits[1] > 0) {
    const n = Math.round(rand(e.credits[0], e.credits[1]));
    M.butins.push({ x: e.x, y: e.y + 20, type: 'credits', n, t: 0, vy: -160 });
  }
  if (M.surButin) { const o = M.surButin(e); if (o) M.butins.push({ x: e.x + 14, y: e.y + 24, type: 'objet', id: o, t: 0, vy: -200 }); }
  if (e.surMort) e.surMort(e);
}

// ---- Le disque du héros ----------------------------------------------------------
// La souris en coordonnées du monde (la caméra peut zoomer et glisser)
export function sourisMonde() {
  const c = M.cam, z = c.zv || 1;
  return { x: (Mouse.x - W / 2) / z + (c.cx ?? W / 2), y: (Mouse.y - H / 2) / z + (c.cy ?? H / 2) };
}
function versEcran(x, y) {
  const c = M.cam, z = c.zv || 1;
  return { x: (x - (c.cx ?? W / 2)) * z + W / 2, y: (y - (c.cy ?? H / 2)) * z + H / 2 };
}
function viseeDe(j) { return j.local ? sourisMonde() : (j.entree ? j.entree.vise : { x: j.x + j.face * 100, y: j.y - 22 }); }
function lancer(j, charge, vise = viseeDe(j)) {
  const dir0 = norm(vise.x - j.x, vise.y - (j.y - 22));
  let dir = dir0;
  // la précision : le disque file vers l'ennemi le plus proche de la visée
  if (j.precision > 0) {
    let mieux = null, am = .12 + .05 * j.precision;
    for (const e of M.ennemis) {
      if (e.mort) continue;
      const d = norm(e.x - j.x, e.y - 30 - (j.y - 22));
      const a = Math.acos(clamp(d.x * dir0.x + d.y * dir0.y, -1, 1));
      if (a < am) { am = a; mieux = d; }
    }
    if (mieux) dir = mieux;
  }
  const v = 560 + 420 * charge;
  j.disque = {
    camp: 'joueur', x: j.x + dir.x * 24, y: j.y - 22 + dir.y * 24, vx: dir.x * v, vy: dir.y * v, r: 11,
    degats: j.degats * (1 + .9 * charge), parcouru: 0, portee: j.portee * (.75 + .45 * charge), retour: false,
    touches: new Set(), rot: 0, charge, plein: charge >= .98, owner: j,
  };
  M.projectiles.push(j.disque);
  j.holding = false; j.charging = false; j.charge = 0;
  j.face = dir.x >= 0 ? 1 : -1;
  j.throwPoseT = .28;
  j.rechargeT = j.recharge;
  son(charge >= .98 ? 'perfect' : 'throw');
}
export { lancer };
function rattraper(j) {
  const i = M.projectiles.indexOf(j.disque);
  if (i >= 0) M.projectiles.splice(i, 1);
  j.disque = null; j.holding = true;
  son('catch');
}

// ---- L'ultime ---------------------------------------------------------------------
export const ULTIMES = {
  nova: { nom: 'DISQUE NOVA', desc: 'Douze disques jaillissent tout autour.' },
  meteore: { nom: 'PLUIE DE MÉTÉORES', desc: 'Des disques tombent sur chaque ennemi.' },
};
// Les gros effets d'écran (flash, secousse, gel) lancés par un joueur. À six ou sept,
// ceux de tout le monde s'enchaînaient : l'écran tremblait et clignotait sans arrêt.
// Les siens : en entier ; ceux des coéquipiers (à trois et plus) : atténués, sans gel.
export function fxEcran(j, flash, couleur, secousse, gel = 0) {
  const moi = !j || j.local || M.joueurs.length <= 2;
  const f = flash * (moi ? 1 : .35);
  if (f >= M.flash) { M.flash = f; M.flashCouleur = couleur; }
  M.secousse = Math.max(M.secousse, secousse * (moi ? 1 : .4));
  if (moi && gel) M.gel = Math.max(M.gel || 0, gel);
}
function ultime(j) {
  if (j.ulti < 100 || j.mort) return;
  j.ulti = 0;
  fxEcran(j, .35, '#35e0ff', 10, .12);
  const nomU = ULTIMES[j.ultime] ? ULTIMES[j.ultime].nom : 'ULTIME !';
  if (j.local) { M.cutin = { j, nom: nomU, t: 0 }; M.gel = .55; }
  else texteFlottant(j.x, j.y - 96, nomU, '#35e0ff', 20);
  onde(j.x, j.y - 22, '#35e0ff', 160, .5);
  son('special');
  if (j.ultime === 'meteore') {
    let k = 0;
    for (const e of M.ennemis) {
      if (e.mort) continue;
      M.projectiles.push({ camp: 'meteore', x: e.x + rand(-30, 30), y: -40 - k * 60, cible: e, vx: 0, vy: 900, r: 14, degats: j.degats * 2.6, rot: 0, vie: 2, owner: j });
      k++;
    }
    return;
  }
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    M.projectiles.push({ camp: 'nova', x: j.x, y: j.y - 22, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, r: 10, degats: j.degats * 1.6, vie: .9, rot: 0, touches: new Set(), owner: j });
  }
  eclat(j.x, j.y - 22, '#35e0ff', 30, 320);
}
export { ultime };

// ---- Les commandes (appelées par le mode libre) -------------------------------------
export function sourisHistoire(e, bas) {
  const j = M.joueur;
  if (!M.actif || !j || !M.controle || M.pause) return;
  if (M.reseau && M.reseau.role === 'invite') { M.reseau.souris(e, bas); return; }
  if (e.button === 0) {
    if (bas) { Mouse.down = true; if (j.holding && j.rechargeT <= 0) { j.charging = true; j.charge = 0; } }
    else { Mouse.down = false; if (j.charging) lancer(j, j.charge); }
  } else if (e.button === 2 && bas) ultime(j);
}
export function toucheHistoire(e) {
  const j = M.joueur;
  if (!M.actif || !j || !M.controle || M.pause) return false;
  if (M.reseau && M.reseau.role === 'invite') return M.reseau.touche(e);
  if (e.code === 'KeyE' || e.code === 'KeyF') { interagir(j); return true; }
  if (e.code === getKey('dash') || e.code === 'ShiftLeft') { dasher(j); return true; }
  if (e.code === 'KeyR' && j.ulti >= 100) { ultime(j); return true; }
  if (POUV.touche && POUV.touche(j, e)) return true;
  return false;
}
function dasher(j, dir) {
  if (j.dashCd > 0 || j.dashT > 0 || j.mort) return;
  let d = dir || dirDe(j);
  if (!d.x && !d.y) d = { x: j.face, y: 0 };
  d = norm(d.x, d.y);
  j.dashT = .2; j.dashCd = j.rollers ? .26 : .4; j.dashDir = d; j.dashV = { x: d.x * 760, y: d.y * 760 }; j.dashGap = .55;
  j.invulT = Math.max(j.invulT, .38);   // l'esquive pardonne : un peu d'invincibilité après le dash
  j.face = d.x >= 0 ? 1 : (d.x < 0 ? -1 : j.face);
  son('dash');
}
export { dasher };
function dirDe(j) {
  const d = j.local ? dirClavier() : { x: (j.entree && j.entree.dx) || 0, y: (j.entree && j.entree.dy) || 0 };
  // « recalcul de l'itinéraire » (ch. 9) : les commandes à l'envers
  return j.local && performance.now() < (M.inverseFin || 0) ? { x: -d.x, y: -d.y } : d;
}
export function dirClavier() {
  let x = 0, y = 0;
  if (keys.has(getKey('moveUp')) || keys.has('ArrowUp')) y -= 1;
  if (keys.has(getKey('moveDown')) || keys.has('ArrowDown')) y += 1;
  if (keys.has(getKey('moveLeft')) || keys.has('ArrowLeft')) x -= 1;
  if (keys.has(getKey('moveRight')) || keys.has('ArrowRight')) x += 1;
  return { x, y };
}

// ce qui est à portée de main (PNJ, caisse, porte…)
function aPortee(j = M.joueur) {
  if (!j || j.mort) return null;
  let mieux = null, dm = 1e9;
  for (const p of M.pnjs) {
    if (!p.parler || p.cache) continue;
    const d = dist(p, j);
    if (d < 92 && d < dm) { dm = d; mieux = { type: 'pnj', o: p, x: p.x, y: p.y - 92, texte: p.invite || 'PARLER' }; }
  }
  for (const p of M.props) {
    if (!p.action || p.fait || (p.par && p.par.has(j))) continue;   // p.par : ceux qui l'ont déjà fait (un jeu par joueur)
    const d = Math.hypot(p.x - j.x, p.y - j.y);
    if (d < (p.portee || 80) && d < dm) { dm = d; mieux = { type: 'prop', o: p, x: p.x, y: p.y - (p.h || 50), texte: p.invite || 'OUVRIR' }; }
  }
  return mieux;
}
function interagir(j = M.joueur) {
  const c = aPortee(j);
  if (!c) return;
  // un jeu PERSONNEL (p.perso : une table du casino…) n'occupe que celui qui joue :
  // à sept, les autres continuent de bouger et de jouer ailleurs pendant ce temps
  if (c.type === 'prop' && c.o.perso) {
    if (j.occupe) return;
    j.occupe = true; if (j === M.joueur) invite(null);
    const fin = () => { j.occupe = false; };
    const r = c.o.action(c.o, j);
    if (r && r.then) r.then(fin, fin); else fin();
    return;
  }
  if (M.interaction) return;
  M.interaction = true;
  invite(null);
  const fin = () => { M.interaction = false; };
  const r = c.type === 'pnj' ? c.o.parler(c.o, j) : c.o.action(c.o, j);
  if (r && r.then) r.then(fin, fin); else fin();
}

// ---- La mise à jour ------------------------------------------------------------------
export function majMonde(dt) {
  if (!M.salle) return;                 // entre deux salles (ou partie relancée) : rien à mettre à jour
  M.temps += dt; Gfaux.now = M.temps;
  // le cut-in de l'ultime et le rang avancent en temps réel (pas ralentis)
  if (M.cutin) { M.cutin.t += dt; if (M.cutin.t > 1.1) M.cutin = null; }
  if (M.rang) { M.rang.t += dt; if (M.rang.t > 3.2) M.rang = null; }
  if (M.gel > 0) { M.gel -= dt; dt *= .08; }
  if (M.ralenti) { if (performance.now() > M.ralenti.fin) M.ralenti = null; else dt *= M.ralenti.k; }
  const j = M.joueur;
  if (!M.controle && M.joueur && M.joueurs.length > 1 && !(M.reseau && M.reseau.role === 'invite')) suivreEnCine();
  for (const jj of M.joueurs) majJoueur(jj, dt);
  if (POUV.maj) POUV.maj(dt);
  majReleve(dt);
  for (const e of M.ennemis) majEnnemi(e, dt);
  for (const p of M.pnjs) { if (p.maj && M.controle) p.maj(p, dt, M); majPantin(p, dt); }
  majProjectiles(dt);
  majButins(dt);
  for (const p of M.particules) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
  M.particules = M.particules.filter(p => p.t < p.vie);
  for (const t of M.textes) { t.t += dt; t.y -= 36 * dt; t.x += (t.vx || 0) * dt; }
  M.textes = M.textes.filter(t => t.t < t.vie);
  for (const o of M.ondes) o.t += dt;
  M.ondes = M.ondes.filter(o => o.t < o.vie);
  if (M.combo.t > 0) { M.combo.t -= dt; if (M.combo.t <= 0) M.combo.n = 0; }
  M.secousse = Math.max(0, M.secousse - dt * 30);
  M.flash = Math.max(0, M.flash - dt);
  // les promesses des scripts
  for (const a of [...M.attentes]) if (a.test()) { M.attentes.splice(M.attentes.indexOf(a), 1); a.resolve(); }
  // l'invite d'interaction
  if (j && !j.mort && M.controle && !M.interaction) {
    const c = aPortee();
    if (c) { const e = versEcran(c.x, c.y); invite(`<kbd>E</kbd>${c.texte}`, e.x, e.y); } else invite(null);
  } else invite(null);
  if (j) majHud({ vie: j.vie, vieMax: j.vieMax, ulti: j.ulti });
}

// Pendant une cinématique, toute l'équipe est dans le plan : les coéquipiers se
// rangent en V derrière le héros (deux par rang, de part et d'autre), et le
// suivent quand le script le fait marcher. Seulement chez l'hôte (les autres
// reçoivent les positions).
function suivreEnCine() {
  const h = M.joueur, b = M.salle.bornes, f = h.face || 1;
  let k = 0;
  for (const j of M.joueurs) {
    if (j === h || j.mort) continue;
    k++;
    const rang = Math.ceil(k / 2), cote = k % 2 ? -1 : 1;
    const x = clamp(h.x - f * (34 + 30 * rang), b[0], b[2]), y = clamp(h.y + cote * (16 + 8 * rang), b[1], b[3]);
    const d = Math.hypot(x - j.x, y - j.y);
    if (d > 260) { j.x = x; j.y = y; j.tp = (j.tp || 0) + 1; j.cible = null; }
    else if (d > 26 && !j.cible) j.cible = { x, y, v: Math.max(150, d * 1.6), suivi: true };
    if (!j.cible) j.face = f;
  }
}
// une cinématique finie : les coéquipiers en route vers leur place s'arrêtent
export function lacherSuivi() { for (const j of M.joueurs) if (j.cible && j.cible.suivi) j.cible = null; }

function majPantin(p, dt) {
  // ce que lit le dessin HD : vitesse vraiment parcourue, foulée, poses tenues
  p.throwPoseT = Math.max(0, p.throwPoseT - dt);
  p.dashGap = Math.max(0, (p.dashGap || 0) - dt);
  p.viseT = Math.max(0, (p.viseT || 0) - dt);
  if (p.cible) {
    // un PNJ qui marche vers un point (les cinématiques)
    const dx = p.cible.x - p.x, dy = p.cible.y - p.y, d = Math.hypot(dx, dy);
    const v = p.cible.v || 140;
    // coincé (bord de salle, mur) : il n'avance plus → on n'attend pas pour
    // toujours, la marche se termine là où il est (sinon la scène se bloque)
    if (p._mx !== undefined && dt > 0 && Math.hypot(p.x - p._mx, p.y - p._my) < v * dt * .25) p._coince = (p._coince || 0) + dt; else p._coince = 0;
    p._mx = p.x; p._my = p.y;
    if (p._coince > .5) { const fin = p.cible.fin; p.cible = null; p._coince = 0; p._mx = undefined; p.mvx = p.mvy = 0; p.moving = false; if (fin) fin(); return; }
    if (d < v * dt + 1) { p.x = p.cible.x; p.y = p.cible.y; const fin = p.cible.fin; p.cible = null; p._mx = undefined; p.mvx = p.mvy = 0; p.moving = false; if (fin) fin(); }
    else { p.x += dx / d * v * dt; p.y += dy / d * v * dt; p.mvx = dx / d * v; p.mvy = dy / d * v; p.moving = true; p.face = dx >= 0 ? 1 : -1; p.walk += dt * 10; }
  }
}

function deplacer(p, dx, dy) {
  // les bornes de la salle et ses murs (par les pieds : y + 40)
  const b = M.salle.bornes;
  let nx = clamp(p.x + dx, b[0], b[2]), ny = clamp(p.y + dy, b[1], b[3]);
  for (const m of M.salle.murs || []) {
    const pied = ny + PIEDS;
    if (nx > m[0] - 14 && nx < m[2] + 14 && pied > m[1] - 6 && pied < m[3] + 6) {
      // on glisse le long du mur : on garde l'axe qui ne rentre pas dedans
      const piedX = p.y + PIEDS;
      if (!(nx > m[0] - 14 && nx < m[2] + 14 && piedX > m[1] - 6 && piedX < m[3] + 6)) ny = p.y;
      else if (!(p.x > m[0] - 14 && p.x < m[2] + 14 && pied > m[1] - 6 && pied < m[3] + 6)) nx = p.x;
      else { nx = p.x; ny = p.y; }
    }
  }
  p.mvx = (nx - p.x) / (M.dt || 1 / 60); p.mvy = (ny - p.y) / (M.dt || 1 / 60);
  p.x = nx; p.y = ny;
}

export function majJoueur(j, dt) {
  M.dt = dt;
  majPantin(j, dt);
  if (j.cible) { for (const g of j.ghosts) g.life -= dt; return; }   // il marche tout seul (cinématique)
  j.invulT = Math.max(0, j.invulT - dt);
  j.dashCd = Math.max(0, j.dashCd - dt);
  j.rechargeT = Math.max(0, j.rechargeT - dt);
  j.stun = Math.max(0, j.stun - dt);
  if (j.recup > 0 && !j.mort && j.vie < j.vieMax) j.vie = Math.min(j.vieMax, j.vie + .35 * j.recup * dt);
  if (j.mort) { j.diveDown = .001; j.mvx = j.mvy = 0; return; }
  j.diveDown = 0;
  if (j.distant && M.controle) { majDistant(j, dt); return; }
  let mx = 0, my = 0;
  if (j.dashT > 0) {
    j.dashT -= dt;
    mx = j.dashV.x * dt; my = j.dashV.y * dt;
    j.ghostT -= dt;
    if (j.ghostT <= 0) { j.ghosts.push({ x: j.x, y: j.y, face: j.face, fr: 'dash', life: .55 }); j.ghostT = .035; }
    if (j.dashT <= 0) j.dashV = { x: 0, y: 0 };
  } else if (M.controle && j.stun <= 0 && !j.occupe) {
    const d = dirDe(j);
    if (d.x || d.y) {
      const n = norm(d.x, d.y);
      const v = j.vitesse * (j.charging ? .55 : 1) * (j.rollers ? 1.45 : 1);
      mx = n.x * v * dt; my = n.y * v * dt;
      j.walk += dt * 10;
    }
  }
  if (j.recul && (j.recul.x || j.recul.y)) {
    mx += j.recul.x * dt; my += j.recul.y * dt;
    j.recul.x *= Math.pow(.002, dt); j.recul.y *= Math.pow(.002, dt);
    if (Math.abs(j.recul.x) + Math.abs(j.recul.y) < 4) j.recul = { x: 0, y: 0 };
  }
  deplacer(j, mx, my);
  j.moving = Math.abs(mx) + Math.abs(my) > .2 && j.dashT <= 0;
  for (const g of j.ghosts) g.life -= dt;
  j.ghosts = j.ghosts.filter(g => g.life > 0);
  // il regarde vers le viseur
  if (M.controle && j.dashT <= 0) j.face = viseeDe(j).x >= j.x ? 1 : -1;
  if (j.charging) j.charge = Math.min(1, j.charge + dt / j.chargeT);
  // TIR AUTO : disque en main, pas de charge en cours, un ennemi dans l'axe de la visée → il part tout seul
  if (j.local && M.controle && j.holding && !j.charging && j.rechargeT <= 0 && !(M.reseau && M.reseau.role === 'invite')) {
    const v = viseeDe(j), d0 = norm(v.x - j.x, v.y - (j.y - 22));
    let mieux = null, am = .42;
    for (const e of M.ennemis) {
      if (e.mort || e.entreeT > 0 || e.invuln) continue;
      const dx = e.x - j.x, dy = e.y - 30 - (j.y - 22), dist = Math.hypot(dx, dy);
      if (dist > j.portee * .95) continue;
      const a = Math.acos(clamp((dx * d0.x + dy * d0.y) / (dist || 1), -1, 1));
      if (a < am) { am = a; mieux = e; }
    }
    if (mieux) lancer(j, .3, { x: mieux.x, y: mieux.y - 30 });
  }
  // le disque qui revient se rattrape au contact
  if (j.disque && j.disque.retour && Math.hypot(j.disque.x - j.x, j.disque.y - (j.y - 22)) < 34) rattraper(j);
}

// Un coéquipier en ligne : il envoie sa position (il la calcule chez lui, sans
// délai) ; ici on la suit, et on garde ce qui fait foi (vie, disque, dash).
function majDistant(j, dt) {
  const E = j.entree;
  if (!E || (E.tp || 0) < (j.tp || 0)) return;
  const ox = j.x, oy = j.y;
  const b = M.salle.bornes;
  j.x = clamp(E.x, b[0], b[2]); j.y = clamp(E.y, b[1], b[3]);
  j.mvx = (j.x - ox) / Math.max(dt, 1e-3); j.mvy = (j.y - oy) / Math.max(dt, 1e-3);
  j.moving = !!E.bouge && j.dashT <= 0;
  if (j.moving) j.walk += dt * 10;
  j.face = E.face || j.face;
  j.charging = !!E.charge && j.holding; j.charge = E.niveau || 0;
  if (j.dashT > 0) { j.dashT -= dt; j.ghostT -= dt; if (j.ghostT <= 0) { j.ghosts.push({ x: j.x, y: j.y, face: j.face, fr: 'dash', life: .55 }); j.ghostT = .035; } }
  for (const g of j.ghosts) g.life -= dt;
  j.ghosts = j.ghosts.filter(g => g.life > 0);
  if (j.disque && j.disque.retour && Math.hypot(j.disque.x - j.x, j.disque.y - (j.y - 22)) < 40) rattraper(j);
}
// Les gestes d'un coéquipier (reçus par coop.js)
export function gesteDistant(j, g) {
  if (!M.actif || j.mort || !M.controle) return;
  if (g.a === 'lancer' && j.holding && j.rechargeT <= 0) lancer(j, g.charge, g.vise);
  else if (g.a === 'dash') { if (j.dashCd <= 0) { j.dashT = .2; j.dashCd = .55; j.dashDir = g.dir; j.dashGap = .55; j.ghostT = 0; } }
  else if (g.a === 'ulti') ultime(j);
  else if (g.a === 'e') interagir(j);
  else if (g.a === 'pouvoir' && POUV.geste) POUV.geste(j, g);
}

function majEnnemi(e, dt) {
  if (e.lentT > 0 && !e.mort) { e.lentT = Math.max(0, e.lentT - dt); dt *= .45; }
  majPantin(e, dt);
  // en marche de cinématique : majPantin a déjà déplacé le perso et posé sa
  // vitesse ; deplacer() plus bas la remettrait à zéro (il glisserait sans bouger les jambes)
  const scene = e.cible ? [e.mvx, e.mvy] : null;
  e.t += dt;
  e.touchT = Math.max(0, e.touchT - dt);
  if (e.mort) {
    e.mortT += dt; e.stun = 0; e.diveDown = .001; e.charging = false; e.forceFr = null;
    if (e.ejecte) {
      const b = M.salle.bornes;
      e.x = clamp(e.x + e.ejecte.x * dt, b[0], b[2]); e.y = clamp(e.y + e.ejecte.y * dt, b[1], b[3]);
      e.ejecte.x *= Math.pow(.002, dt); e.ejecte.y *= Math.pow(.002, dt);
      if (Math.abs(e.ejecte.x) + Math.abs(e.ejecte.y) > 120 && Math.random() < .5) M.particules.push({ x: e.x + rand(-10, 10), y: e.y + 36, vx: rand(-30, 30), vy: -rand(20, 80), vie: .4, t: 0, couleur: '#8a8aa0', r: 3 });
    }
    return;
  }
  if (e.entreeT > 0) { e.entreeT -= dt; e.alphaHD = 1 - e.entreeT / .9; return; }
  e.alphaHD = undefined;
  e.stun = Math.max(0, e.stun - dt);
  e.bloqueT = Math.max(0, (e.bloqueT || 0) - dt);
  e.cd = Math.max(0, e.cd - dt);
  let mx = 0, my = 0;
  if (e.recul && (e.recul.x || e.recul.y)) {
    mx += e.recul.x * dt; my += e.recul.y * dt;
    e.recul.x *= Math.pow(.004, dt); e.recul.y *= Math.pow(.004, dt);
  }
  const j = cibleProche(e);
  if (e.ia) { if (!(e.stun > 0 && !e.boss && (e.doreT > 0 || e.gelT > 0))) e.ia(e, dt, M); }
  else if (j && !j.mort && e.stun <= 0 && e.bloqueT <= 0 && M.controle) {
    if (e.type === 'gangster' || e.type === 'rapide') iaGangster(e, j, dt);
    else if (e.type === 'robot' || e.type === 'lanceur') iaRobot(e, j, dt);
    else if (e.type === 'costaud') iaCostaud(e, j, dt);
  }
  if (e.dep) { mx += e.dep.x * dt; my += e.dep.y * dt; }
  M.dt = dt;
  deplacer(e, mx, my);
  if (scene) { e.mvx = scene[0]; e.mvy = scene[1]; }
  e.moving = !!(e.cible || (e.dep && (Math.abs(e.dep.x) + Math.abs(e.dep.y) > 5)));
  if (e.moving) e.walk += dt * 10;
  e.dep = null;
  for (const g of e.ghosts) g.life -= dt;
  e.ghosts = e.ghosts.filter(g => g.life > 0);
}

// Les hommes de main : ils s'approchent, armen la batte (on la voit venir) et frappent.
function iaGangster(e, j, dt) {
  const dx = j.x - e.x, dy = j.y - e.y, d = Math.hypot(dx, dy);
  e.face = dx >= 0 ? 1 : -1;
  if (e.etat === 'arme') {
    e.forceFr = 'throw'; e.charging = true; e.charge = Math.min(1, (e.charge || 0) + dt / (e.armeT || .45));
    if (e.charge >= 1) {
      e.etat = 'frappe'; e.charging = false; e.charge = 0; e.throwPoseT = .28; e.forceFr = 'throw';
      if (d < e.portee + 18 && Math.sign(dx) === e.face) blesserJoueur(e.degats, e, j);
      son('throw');
      e.cd = rand(.9, 1.4);
    }
    return;
  }
  if (e.etat === 'frappe') { if (e.throwPoseT <= 0) { e.etat = 'approche'; e.forceFr = null; } return; }
  // s'écarter un peu des autres, sinon ils se superposent en un seul tas
  let sx = 0, sy = 0;
  for (const o of M.ennemis) {
    if (o === e || o.mort) continue;
    const od = Math.hypot(e.x - o.x, e.y - o.y);
    if (od < 46 && od > 0) { sx += (e.x - o.x) / od * 120; sy += (e.y - o.y) / od * 120; }
  }
  if (d > e.portee - 6) {
    const n = norm(dx, dy * 1.3);
    e.dep = { x: n.x * e.vitesse + sx, y: n.y * e.vitesse + sy };
  } else {
    e.dep = { x: sx, y: sy };
    if (e.cd <= 0) { e.etat = 'arme'; e.charge = 0; }
  }
}

// Les robots dorés : ils gardent leurs distances et lancent des disques.
function iaRobot(e, j, dt) {
  const dx = j.x - e.x, dy = j.y - e.y, d = Math.hypot(dx, dy);
  e.face = dx >= 0 ? 1 : -1;
  if (e.etat === 'vise') {
    e.forceFr = 'throw'; e.charging = true; e.charge = Math.min(1, (e.charge || 0) + dt / .5);
    if (e.charge >= 1) {
      e.etat = 'approche'; e.charging = false; e.charge = 0; e.throwPoseT = .28; e.forceFr = null;
      const n = norm(dx, dy - 10);
      const v = 340 + 25 * Math.max(0, M.niveau - 10);
      if (e.eventail) for (const off of [-.32, 0, .32]) {
        const a = Math.atan2(n.y, n.x) + off;
        tirEnnemi({ x: e.x + n.x * 30, y: e.y - 24, vx: Math.cos(a) * v, vy: Math.sin(a) * v, degats: e.degats, couleur: e.projCouleur || '#ffd83a', forme: e.projForme });
      } else tirEnnemi({ x: e.x + n.x * 30, y: e.y - 24, vx: n.x * v, vy: n.y * v, degats: e.degats, couleur: e.projCouleur || '#ffd83a', forme: e.projForme });
      son('throw');
      e.cd = rand(1.3, 2.1);
    }
    return;
  }
  const voulu = e.portee * .85;
  const n = norm(dx, dy);
  const vers = d > voulu + 40 ? 1 : d < voulu - 60 ? -1 : 0;
  // ils tournent autour du joueur
  e.dep = { x: n.x * e.vitesse * vers - n.y * 40 * Math.sin(e.t * .7 + e.x), y: n.y * e.vitesse * vers + n.x * 40 * Math.sin(e.t * .7 + e.x) };
  if (e.cd <= 0 && d < e.portee * 1.4) { e.etat = 'vise'; e.charge = 0; }
}

// Le costaud : il prépare une charge (on la voit venir : il gonfle et rougit),
// fonce tout droit, puis reste essoufflé un instant : c'est le moment de le punir.
function iaCostaud(e, j, dt) {
  const dx = j.x - e.x, dy = j.y - e.y, d = Math.hypot(dx, dy);
  if (e.etat === 'prepare') {
    e.charging = true; e.charge = Math.min(1, (e.charge || 0) + dt / .75); e.forceFr = 'throw';
    e.dep = { x: (Math.random() - .5) * 40, y: 0 };
    if (e.charge >= 1) {
      e.etat = 'fonce'; e.charging = false; e.charge = 0; e.fonceT = .6; e.touche = false;
      const n = norm(dx, dy); e.fonceDir = n; e.face = n.x >= 0 ? 1 : -1; son('dash');
    }
    return;
  }
  if (e.etat === 'fonce') {
    e.fonceT -= dt; e.forceFr = 'dash';
    e.dep = { x: e.fonceDir.x * 560, y: e.fonceDir.y * 560 };
    if (Math.random() < .6) M.particules.push({ x: e.x + rand(-14, 14), y: e.y + 40, vx: -e.fonceDir.x * 80, vy: -rand(20, 70), vie: .35, t: 0, couleur: '#8a8aa0', r: 4 });
    for (const p of M.joueurs) if (!e.touche && !p.mort && Math.hypot(p.x - e.x, p.y - e.y) < 56) { e.touche = true; blesserJoueur(e.degats, e, p); M.secousse = Math.max(M.secousse, 9); }
    if (e.fonceT <= 0) { e.etat = 'souffle'; e.souffleT = 1.1; e.forceFr = null; onde(e.x, e.y + 30, '#ffd83a', 60, .3); }
    return;
  }
  if (e.etat === 'souffle') { e.souffleT -= dt; e.forceFr = 'idle'; if (e.souffleT <= 0) { e.etat = 'approche'; e.cd = rand(.6, 1.2); } return; }
  e.face = dx >= 0 ? 1 : -1;
  // de près : un grand coup de poing (même préparation que les batteurs)
  if (e.etat === 'arme' || e.etat === 'frappe' || (d < e.portee && e.cd <= 0)) { e.armeT = .6; iaGangster(e, j, dt); return; }
  const n = norm(dx, dy * 1.3);
  e.dep = { x: n.x * e.vitesse, y: n.y * e.vitesse };
  if (e.cd <= 0 && d > 140 && d < 380) { e.etat = 'prepare'; e.charge = 0; }
}

// ---- Le décor qui casse ----------------------------------------------------------
const DEBRIS = { baril: ['#2a4ab0', '#ffd83a'], poubelle: ['#6a7088', '#9aa0b8'], cartons: ['#a8784a', '#d8a86a'], bouteilles: ['#3a9a5a', '#7ae0a0'], vase: ['#ffd83a', '#fff2b0'], borne: ['#35e0ff', '#c9ccd4'] };
function toucherCassables(p) {
  for (const o of M.props) {
    if (!o.cassable || o.fait) continue;
    if (Math.abs(o.x - p.x) < (o.rayon || 26) + p.r && p.y > o.y - 60 && p.y < o.y + 14) casser(o, p);
  }
}
function casser(o, p) {
  o.fait = true;
  const [c1, c2] = DEBRIS[o.type] || ['#888888', '#cccccc'];
  eclat(o.x, o.y - 24, c1, 14, 300); eclat(o.x, o.y - 24, c2, 8, 220);
  onde(o.x, o.y - 20, c2, 50, .25);
  M.secousse = Math.max(M.secousse, 5); M.gel = Math.max(M.gel, .04);
  son(o.type === 'bouteilles' || o.type === 'vase' ? 'perfect' : 'bigbounce');
  texteFlottant(o.x, o.y - 70, 'CRAC !', c2, 14, { vx: 0, pop: 1.6, vie: .6 });
  // parfois un peu de butin dedans
  if (Math.random() < .45) M.butins.push({ x: o.x, y: o.y + 10, type: 'credits', n: 2 + Math.floor(Math.random() * 6), t: 0, vy: -180 });
}

function majProjectiles(dt) {
  for (const p of M.projectiles) {
    p.rot += dt * 18;
    if (p.camp === 'joueur') {
      const j = p.owner || M.joueur;
      if (!p.retour) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.parcouru += Math.hypot(p.vx, p.vy) * dt;
        if (p.parcouru >= p.portee) p.retour = true;
      } else {
        const n = norm(j.x - p.x, j.y - 22 - p.y);
        const v = 720;
        p.vx += (n.x * v - p.vx) * Math.min(1, dt * 7); p.vy += (n.y * v - p.vy) * Math.min(1, dt * 7);
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
      // les murs de la salle : le disque ricoche
      const b = M.salle.bornes;
      if (!p.retour && (p.x < b[0] - 30 || p.x > b[2] + 30)) { p.vx *= -1; p.x = clamp(p.x, b[0] - 30, b[2] + 30); p.parcouru += 60; }
      if (!p.retour && (p.y < b[1] - 60 || p.y > b[3] + 40)) { p.vy *= -1; p.y = clamp(p.y, b[1] - 60, b[3] + 40); p.parcouru += 60; }
      for (const e of M.ennemis) {
        if (e.mort || p.touches.has(e) || e.entreeT > 0) continue;
        if (Math.hypot(e.x - p.x, e.y - 14 - p.y) < (e.rayon || 32) + p.r) {
          p.touches.add(e);
          if (e.renvoie && e.renvoie(e, p)) { continue; }
          blesserEnnemi(e, p.degats, p);
          // il ricoche : il repart vers le joueur
          if (!p.retour) { p.retour = true; p.vx *= -.4; p.vy *= -.4; }
        }
      }
      toucherCassables(p);
      // COMBO : le disque d'un pote touche le mien en vol → ils fusionnent en un super-disque
      if (M.joueurs.length > 1 && !p.combo) for (const q of M.projectiles) {
        if (q === p || q.camp !== 'joueur' || q.mort || q.combo || (q.owner || M.joueur) === j) continue;
        if (Math.hypot(q.x - p.x, q.y - p.y) > 34) continue;
        const a = q.owner || M.joueur;
        p.combo = q.combo = true;
        p.degats = (p.degats + q.degats) * 1.8; p.r += 7; p.plein = true;
        const vx = p.vx + q.vx, vy = p.vy + q.vy, n = Math.hypot(vx, vy) || 1;
        p.vx = vx / n * 860; p.vy = vy / n * 860; p.retour = false; p.parcouru = 0; p.portee = Math.max(p.portee, 420) + 160;
        p.touches = new Set();
        q.retour = true; q.degats = 0;
        for (const o of [j, a]) { bilanDe(o).combo++; o.ulti = Math.min(100, (o.ulti || 0) + 15); }
        onde(p.x, p.y, '#ffd83a', 110, .45); onde(p.x, p.y, '#ffffff', 60, .3);
        eclat(p.x, p.y, '#ffd83a', 22, 380); eclat(p.x, p.y, '#ffffff', 10, 300);
        M.gel = Math.max(M.gel, .09); M.secousse = Math.max(M.secousse, 9);
        texteFlottant(p.x, p.y - 40, 'COMBO ! ' + (j.nom || '') + ' + ' + (a.nom || ''), '#ffd83a', 20, { pop: 1.9, vie: 1.2 });
        son('coGain');
        break;
      }
      // un disque en pleine charge fait aussi ricocher les projectiles ennemis
      if (p.plein) for (const q of M.projectiles) {
        if (q.camp === 'ennemi' && !q.mort && Math.hypot(q.x - p.x, q.y - p.y) < 22 && !q.indestructible) { q.mort = true; eclat(q.x, q.y, '#ffd83a', 6); }
      }
    } else if (p.camp === 'nova') {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vie -= dt;
      if (p.vie <= 0) p.mort = true;
      for (const e of M.ennemis) {
        if (e.mort || p.touches.has(e)) continue;
        if (Math.hypot(e.x - p.x, e.y - 14 - p.y) < (e.rayon || 32) + p.r) { p.touches.add(e); blesserEnnemi(e, p.degats, p); }
      }
    } else if (p.camp === 'pouvoir') {
      if (p.maj) p.maj(p, dt, M); else { p.x += p.vx * dt; p.y += p.vy * dt; p.vie -= dt; if (p.vie <= 0) p.mort = true; }
    } else if (p.camp === 'meteore') {
      if (p.cible && !p.cible.mort) p.x += (p.cible.x - p.x) * Math.min(1, dt * 4);
      p.y += p.vy * dt; p.vie -= dt;
      const ty = p.cible ? p.cible.y - 30 : 400;
      if (p.y >= ty) {
        p.mort = true;
        eclat(p.x, p.y, '#ffd83a', 16, 260); M.secousse = Math.max(M.secousse, 5);
        for (const e of M.ennemis) if (!e.mort && Math.hypot(e.x - p.x, e.y - 30 - p.y) < 70) blesserEnnemi(e, p.degats, p);
      }
    } else {
      // un projectile ennemi
      if (p.maj) p.maj(p, dt, M);
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vie -= dt;
      if (p.vie <= 0) p.mort = true;
      const b = M.salle.bornes;
      if (p.x < b[0] - 80 || p.x > b[2] + 80 || p.y < b[1] - 120 || p.y > b[3] + 80) p.mort = true;
      for (const j of M.joueurs) {
        if (p.mort || j.mort || Math.hypot(j.x - p.x, j.y - 12 - p.y) >= 15 + p.r) continue;
        if (blesserJoueur(p.degats, p, j)) { p.mort = true; eclat(p.x, p.y, p.couleur, 8); }
      }
    }
  }
  M.projectiles = M.projectiles.filter(p => !p.mort);
}

function majButins(dt) {
  for (const b of M.butins) {
    b.t += dt;
    if (b.vy) { b.y += b.vy * dt; b.vy += 900 * dt; if (b.vy > 0 && b.t > .25) b.vy = 0; }
    // le plus proche des joueurs vivants l'attire
    let j = null, dm = 1e9;
    for (const q of M.joueurs) { if (q.mort) continue; const d = Math.hypot(q.x - b.x, q.y + 20 - b.y); if (d < dm) { dm = d; j = q; } }
    if (j && b.t > .4) {
      const d = Math.hypot(j.x - b.x, j.y + 20 - b.y);
      if (d < 120) { const n = norm(j.x - b.x, j.y + 20 - b.y); b.x += n.x * 520 * dt; b.y += n.y * 520 * dt; }
      if (d < 26) {
        b.pris = true;
        if (M.surRamasser) M.surRamasser(b, j);
      }
    }
  }
  M.butins = M.butins.filter(b => !b.pris);
}

// ---- Le dessin --------------------------------------------------------------------
// ---- La caméra des cinématiques : elle s'approche de celui qui parle ----------
UI_CAM.surLigne = l => {
  if (!l || l.narrateur || !l.qui) { M.cam.cible = null; return; }
  if (l.cle === 'heros' && M.joueur) { M.cam.cible = M.joueur; return; }
  const nom = String(l.qui).toUpperCase();
  const tous = [...M.joueurs, ...M.pnjs, ...M.ennemis];
  M.cam.cible = (l.cle && tous.find(p => !p.mort && (p.ck === l.cle || p.cle === l.cle || p.id === l.cle))) || tous.find(p => !p.mort && p.nom && String(p.nom).toUpperCase() === nom)
    || tous.find(p => !p.mort && p.nom && nom.includes(String(p.nom).toUpperCase())) || null;
};
let camAvant = 0;
function majCamera() {
  const now = performance.now(), dt = Math.min(.1, (now - (camAvant || now)) / 1000); camAvant = now;
  const c = M.cam, cb = c.cible && M.actif && !M.controle ? c.cible : null;
  // en jeu, la caméra suit le groupe d'un peu près (elle glisse avec le héros)
  const vivants = M.actif && M.controle ? M.joueurs.filter(j => !j.mort) : [];
  const suit = !cb && vivants.length && M.salle && !M.salle.fixe;
  const gx = suit ? vivants.reduce((s, j) => s + j.x, 0) / vivants.length : 480;
  const gy = suit ? vivants.reduce((s, j) => s + j.y, 0) / vivants.length : 300;
  // à plusieurs, si le groupe s'étale, la caméra recule pour garder tout le monde
  let etal = 0;
  for (const j of vivants) etal = Math.max(etal, Math.abs(j.x - gx) * 2, Math.abs(j.y - gy) * 3.2);
  const zSuit = 1.12 - .12 * Math.min(1, Math.max(0, (etal - 380) / 320));
  // en cinématique, sur celui qui parle : un lent travelling avant (la caméra s'approche
  // pendant qu'il parle), et on le cadre un peu de côté, regard vers le centre
  if (cb !== c.dernier) { c.dernier = cb; c.cibleT = 0; }
  c.cibleT = (c.cibleT || 0) + dt;
  const pousse = cb ? .16 * Math.min(1, c.cibleT / 4) : 0;
  const cote = cb ? -(cb.face || 1) * 34 : 0;
  let z = cb ? 1.28 + pousse : suit ? zSuit : 1, x = cb ? cb.x + cote : gx, y = cb ? cb.y + 10 : gy;
  let k = 1 - Math.pow(.02, dt);
  // un plan de cinéma (cinema.js) passe avant tout le reste
  const pl = c.plan;
  if (pl) { z = pl.z; x = pl.p ? pl.p.x : pl.x; y = pl.p ? pl.p.y + 6 : pl.y; k = 1 - Math.pow(.02, dt * (pl.v || 1)); }
  // caméra à l'épaule : en cinématique, l'image respire un peu (jamais immobile)
  if (M.actif && !M.controle) { const t = now / 1000; x += Math.sin(t * .9) * 5 + Math.sin(t * 2.3) * 1.5; y += Math.cos(t * .7) * 3.5; }
  c.z += (z - c.z) * k; c.x += (x - c.x) * k; c.y += (y - c.y) * k;
}
export function dessinerMonde(g = ctx) {
  const k = g.canvas.width / W;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.imageSmoothingEnabled = false;
  g.save();
  majCamera();
  const c = M.cam;
  const largeur = (M.salle && M.salle.largeur) || W;
  if (c.z > 1.001 || largeur > W) {
    // on garde l'image pleine : le centre ne s'approche pas trop des bords
    const hw = W / 2 / c.z, hh = H / 2 / c.z;
    // en bas, on peut dépasser un peu : le bandeau et la boîte de dialogue couvrent
    const bas = largeur > W ? 0 : 90 * (c.z - 1) / .28;
    const cx = clamp(c.x, hw, largeur - hw), cy = clamp(c.y, hh, Math.max(hh, H - hh + bas));
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.translate(W / 2, H / 2); g.scale(c.z, c.z); g.translate(-cx, -cy);
    c.zv = c.z; c.cx = cx; c.cy = cy;
  } else { c.zv = 1; c.cx = W / 2; c.cy = H / 2; }
  if (M.secousse > .3) g.translate((Math.random() - .5) * M.secousse, (Math.random() - .5) * M.secousse);
  dessinerDecor(g, M.salle, M.temps);
  // les accessoires posés au sol
  for (const p of M.props) if (p.sol && p.dessiner) dessinerProp(g, p);
  // à plusieurs : un anneau de sa couleur sous chaque joueur (le sien plus épais)
  if (M.joueurs.length > 1) for (const j of M.joueurs) {
    const c = couleurJ(j), moi = j === M.joueur;
    g.save(); g.globalAlpha = j.mort ? .5 : moi ? .95 : .7; g.strokeStyle = j.mort ? '#ff5340' : c; g.lineWidth = moi ? 4 : 2.5;
    g.beginPath(); g.ellipse(j.x, j.y + PIEDS - 2, moi ? 30 : 26, moi ? 9 : 8, 0, 0, TAU); g.stroke();
    // la relève : l'anneau se remplit en vert
    if (j.mort && j.reanimT > 0) { g.globalAlpha = 1; g.strokeStyle = '#5df08a'; g.lineWidth = 5; g.beginPath(); g.ellipse(j.x, j.y + PIEDS - 2, 34, 11, 0, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, j.reanimT / RELEVE_T)); g.stroke(); }
    g.restore();
  }
  // la sortie, quand elle est ouverte : une flèche qui pulse
  if (M.sortieOuverte && M.salle.sortie) dessinerSortie(g, M.salle.sortie);
  // les butins au sol
  for (const b of M.butins) dessinerButin(g, b);
  // tout ce qui se tient debout, rangé par les pieds
  const debout = [...M.props.filter(p => !p.sol && p.dessiner), ...M.pnjs.filter(p => !p.cache), ...M.ennemis, ...M.joueurs]
    .sort((a, b) => (a.y + (a.dy || 0)) - (b.y + (b.dy || 0)));
  for (const o of debout) {
    if (o.dessiner && !o.ennemi && !o.pnj && !o.joueur) { dessinerProp(g, o); continue; }
    dessinerPerso(g, o);
  }
  // les projectiles
  for (const p of M.projectiles) dessinerProjectile(g, p);
  if (POUV.sur) POUV.sur(g);
  for (const p of M.particules) {
    g.globalAlpha = Math.max(0, 1 - p.t / p.vie);
    g.fillStyle = p.couleur; g.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
  }
  g.globalAlpha = 1;
  // les ondes de choc : un anneau de pixels qui s'ouvre
  for (const o of M.ondes) {
    const k = o.t / o.vie, r = o.r * (1 - Math.pow(1 - k, 3));
    g.globalAlpha = 1 - k; g.fillStyle = o.couleur;
    const n = Math.max(16, Math.round(r * .5));
    for (let i = 0; i < n; i++) { const a = i / n * TAU; g.fillRect(Math.round((o.x + Math.cos(a) * r) / 2) * 2 - 2, Math.round((o.y + Math.sin(a) * r * .55) / 2) * 2 - 2, 4, 4); }
  }
  g.globalAlpha = 1;
  dessinerDevant(g, M.salle, M.temps, M.joueur ? M.joueur.x : 480);
  // les chiffres et les mots qui s'envolent, dans la D.A. du compteur de coups
  for (const t of M.textes) dessinerTexteVolant(g, t);
  g.globalAlpha = 1;
  if (M.nuit > 0) dessinerNuit(g);
  g.restore();
  // un filtre sur toute l'image, propre à la salle (le vieux film, la vieille console…)
  if (M.salle && M.salle.filtre) M.salle.filtre(g, M.temps);
  if (M.controle) dessinerReperes(g);
  dessinerCombo(g);
  dessinerCutin(g);
  dessinerRang(g);
  // le flash plein écran
  if (M.flash > 0) { g.globalAlpha = Math.min(.5, M.flash); g.fillStyle = M.flashCouleur; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  // le viseur
  if (M.joueur && M.controle && !M.joueur.mort) dessinerViseur(g);
}

// Les accessoires sont en pixel art comme le décor (sauf ceux marqués « brut » :
// un perso HD posé dessus, qui garde sa finesse)
function dessinerProp(g, p) {
  if (p.brut) { p.dessiner(g, p, M.temps); return; }
  // plein écran : la fenêtre suit la caméra (les salles larges dépassent 960)
  if (p.y <= 0) { dessinerEnPixels(g, Math.round(M.cam.cx || 480), 300, v => p.dessiner(v, p, M.temps), 480, 300, 300); return; }
  dessinerEnPixels(g, p.x, p.y, v => p.dessiner(v, p, M.temps));
}

// ---- Le style du combat : combo, cut-in d'ultime, rang de la salle -----------------
// L'habillage du combat reprend la D.A. des menus : plaques blanches penchées,
// trait d'encre épais, ombre portée franche, étiquette jaune.
const ENCRE = '#111318', JAUNE = '#f5e63d', POLICE = '"Archivo Black", "Arial Black", sans-serif';
// une plaque en parallélogramme (penche : décalage du haut vers la droite)
function plaque(g, x, y, w, h, fond, penche = 10, ombre = 6, trait = 4) {
  const forme = (dx, dy) => { g.beginPath(); g.moveTo(x + penche + dx, y + dy); g.lineTo(x + w + penche + dx, y + dy); g.lineTo(x + w - penche + dx, y + h + dy); g.lineTo(x - penche + dx, y + h + dy); g.closePath(); };
  if (ombre) { g.fillStyle = ENCRE; forme(ombre, ombre); g.fill(); }
  forme(0, 0); g.fillStyle = fond; g.fill(); g.lineWidth = trait; g.strokeStyle = ENCRE; g.lineJoin = 'round'; g.stroke();
}
function texteUI(g, txt, x, y, taille, couleur, align = 'center', contour = 0) {
  g.font = `${taille}px ${POLICE}`; g.textAlign = align; g.textBaseline = 'middle';
  if (contour) { g.lineWidth = contour; g.strokeStyle = ENCRE; g.lineJoin = 'round'; g.strokeText(txt, x, y); }
  g.fillStyle = couleur; g.fillText(txt, x, y);
}
function dessinerCombo(g) {
  const c = M.combo;
  if (c.n < 3) return;
  // le pop à chaque coup, puis le palier de couleur
  if (c.vu !== c.n) { c.pop = 1; c.vu = c.n; }
  c.pop = Math.max(0, (c.pop || 0) - .08);
  const palier = c.n >= 20 ? 2 : c.n >= 10 ? 1 : 0;
  const fond = ['#ffffff', JAUNE, '#ff5340'][palier], chiffre = palier === 2 ? '#ffffff' : ENCRE;
  const x = 764, y = 96, w = 150, h = 58, k = 1 + c.pop * .18;
  g.save(); g.globalAlpha = Math.min(1, c.t * 3);
  g.translate(x + w / 2, y + h / 2); g.rotate(-.05); g.scale(k, k); g.translate(-(x + w / 2), -(y + h / 2));
  plaque(g, x, y, w, h, fond);
  texteUI(g, String(c.n), x + 62, y + h / 2 + 2, 40, chiffre, 'center', palier === 2 ? 6 : 0);
  // l'étiquette HITS
  plaque(g, x + 98, y + 12, 50, 26, palier === 1 ? '#ffffff' : JAUNE, 6, 0, 3);
  texteUI(g, 'HITS', x + 123, y + 26, 14, ENCRE);
  // la mèche qui brûle
  plaque(g, x + 6, y + h + 10, w - 12, 10, '#ffffff', 4, 3, 3);
  g.fillStyle = palier ? '#ff5340' : ENCRE; g.fillRect(x + 8, y + h + 13, Math.max(0, (w - 20) * c.t / 2.2), 4);
  g.restore();
}
// Les textes volants : les chiffres de dégâts en gros caractères cerclés
// d'encre avec une ombre franche ; « K.O. » et les phrases sur une plaque
// penchée ; les cris courts (CRAC !, DING !) cerclés. Tous entrent en
// claquant (trop grands, puis ils se posent) et penchent un peu.
function dessinerTexteVolant(g, t) {
  const vie = 1 - t.t / t.vie;
  const a = Math.max(0, Math.min(1, vie * 2.2));
  if (a <= 0) return;
  const p = t.pop || 1.2, e = Math.min(1, t.t / .16);
  const sur = Math.min(.5, (p - .8) * .4), k = e < 1 ? .4 + e * (.6 + sur) : 1 + sur - Math.min(sur, (t.t - .16) * 4);
  const txt = String(t.texte), nombre = /^[-+]?\d+!?$/.test(txt), ko = txt.startsWith('K.O.');
  const penche = ((Math.round(t.x * 7 + t.taille) & 1) ? -.07 : .06);
  g.save(); g.globalAlpha = a;
  g.translate(Math.round(t.x), Math.round(t.y)); g.rotate(penche); g.scale(k, k);
  if (nombre) {
    const tl = Math.round(t.taille * 1.55);
    g.font = `${tl}px ${POLICE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = tl * .3; g.strokeStyle = ENCRE;
    g.strokeText(txt, 3, 3); g.fillStyle = ENCRE; g.fillText(txt, 3, 3);   // l'ombre franche
    g.strokeText(txt, 0, 0); g.fillStyle = t.couleur; g.fillText(txt, 0, 0);
    if (txt.endsWith('!')) {                                              // coup critique : l'étiquette
      const w = g.measureText(txt).width;
      plaque(g, w / 2 - 6, -tl * .95, 46, 18, JAUNE, 5, 3, 3);
      texteUI(g, 'CRIT', w / 2 + 17, -tl * .95 + 9, 11, ENCRE);
    }
  } else if (ko || txt.length > 8) {
    const tl = Math.round(t.taille * (ko ? (t.taille > 20 ? 1.1 : .95) : 1));
    g.font = `${tl}px ${POLICE}`;
    const w = g.measureText(txt).width + tl * 1.2, h = tl * 1.7;
    const fond = ko ? (t.couleur === '#ffffff' ? '#ffffff' : t.couleur) : '#ffffff';
    plaque(g, -w / 2, -h / 2, w, h, fond, h * .22, 5, Math.max(3, tl * .2));
    texteUI(g, txt, 0, 1, tl, ko ? ENCRE : t.couleur === '#ffffff' ? ENCRE : t.couleur, 'center', ko ? 0 : Math.max(3, tl * .28));
    if (!ko) texteUI(g, txt, 0, 1, tl, t.couleur);
  } else {
    const tl = Math.round(t.taille * 1.35);
    g.font = `${tl}px ${POLICE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = tl * .32; g.strokeStyle = ENCRE;
    g.strokeText(txt, 3, 3); g.fillStyle = ENCRE; g.fillText(txt, 3, 3);
    g.strokeText(txt, 0, 0); g.fillStyle = t.couleur; g.fillText(txt, 0, 0);
  }
  g.restore();
}
const portraitCache = new WeakMap();
function dessinerCutin(g) {
  const c = M.cutin;
  if (!c) return;
  const t = c.t, ent = Math.min(1, t / .14), sor = Math.max(0, (t - .85) / .25);
  const h = 150, y = 300 - h / 2;
  g.save();
  // le voile sombre et la bande oblique
  g.globalAlpha = .55 * (1 - sor); g.fillStyle = '#05040c'; g.fillRect(0, 0, W, H);
  g.globalAlpha = 1;
  const dx = (1 - ent) * -W + sor * W;
  g.translate(dx, 0);
  g.fillStyle = '#111318'; g.beginPath(); g.moveTo(0, y - 10); g.lineTo(W, y - 34); g.lineTo(W, y + h - 10); g.lineTo(0, y + h + 14); g.fill();
  g.fillStyle = '#35e0ff'; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y - 24); g.lineTo(W, y + h - 20); g.lineTo(0, y + h + 4); g.fill();
  // les lignes de vitesse
  g.fillStyle = '#c8f8ff';
  for (let i = 0; i < 14; i++) { const ly = y + 8 + ((i * 37) % (h - 16)), lx = ((i * 211 - t * 2400) % (W + 300) + W + 300) % (W + 300) - 150; g.fillRect(Math.round(lx / 2) * 2, Math.round(ly / 2) * 2, 120 + (i % 3) * 60, 2); }
  // le héros, en grand
  const P = persoDe(c.j);
  const img = P && P.image ? P.image('attente', 0) : null;
  if (img) {
    g.save(); g.imageSmoothingEnabled = false;
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y - 24); g.lineTo(W, y + h - 20); g.lineTo(0, y + h + 4); g.clip();
    const k = 4, ix = 120 + t * 30;
    g.drawImage(img, Math.round(ix), Math.round(y - 70), img.width * k, img.height * k);
    g.restore();
  }
  // le nom de l'ultime
  textePixel(g, 'ULTIME', 520, y + 44, '#111318', 20, { align: 'left', ombre: null });
  textePixel(g, c.nom, 520, y + 88, '#ffffff', 24, { align: 'left', ombre: '#111318' });
  g.restore();
}
// Le rang de fin de salle : temps et dégâts pris dans la salle
// ---- LE BILAN D'ÉQUIPE (à plusieurs) : à la fin d'une salle, qui a tout fait, qui a tout pris
export function bilanDe(j) { return j.bilan || (j.bilan = { deg: 0, coups: 0, ko: 0, releve: 0, combo: 0 }); }
function bilanSalle() {
  if (M.joueurs.length < 2 || (M.reseau && M.reseau.role === 'invite')) return;
  const J = M.joueurs.map(j => ({ nom: j.nom, ...bilanDe(j) }));
  if (J.every(b => b.deg < 1)) return;
  const max = (k) => J.reduce((a, b) => (b[k] > a[k] ? b : a));
  const l = [];
  const mvp = max('deg'); l.push(['🏆 MVP', mvp.nom, Math.round(mvp.deg) + ' dégâts']);
  const co = max('combo'); if (co.combo > 0) l.push(['💥 ROI DU COMBO', co.nom, co.combo + ' combo' + (co.combo > 1 ? 's' : '')]);
  const re = max('releve'); if (re.releve > 0) l.push(['🤝 SAUVEUR', re.nom, re.releve + ' pote' + (re.releve > 1 ? 's' : '') + ' relevé' + (re.releve > 1 ? 's' : '')]);
  const bo = max('coups'); if (bo.coups > 0) l.push(['🤡 LE BOULET', bo.nom, bo.coups + ' coup' + (bo.coups > 1 ? 's' : '') + ' pris' + (bo.ko ? ' · ' + bo.ko + ' K.O.' : '')]);
  bilanEquipe(l);
  if (M.surBilan) M.surBilan(l);
  for (const q of M.joueurs) q.bilan = null;
}
export { bilanSalle };
function rangSalle() {
  bilanSalle();
  const vieMax = M.joueur.vieMax || 100;
  const dr = (M.stats ? M.stats.degatsRecus : 0) - (M.salleDr || 0);
  const temps = M.temps - (M.salleT0 || 0);
  const score = dr / vieMax + temps / 120 - Math.min(.3, M.combo.max / 60);
  const lettre = score < .2 ? 'S' : score < .5 ? 'A' : score < .9 ? 'B' : 'C';
  M.rang = { lettre, t: 0, temps, dr: Math.round(dr), combo: M.combo.max };
  if (M.stats) (M.stats.rangs = M.stats.rangs || []).push(lettre);
  son(lettre === 'S' ? 'perfect' : 'select');
}
const COUL_RANG = { S: JAUNE, A: '#5df08a', B: '#35e0ff', C: '#c9ccd4' };
function dessinerRang(g) {
  const r = M.rang;
  if (!r) return;
  const t = r.t, coul = COUL_RANG[r.lettre];
  // la carte entre par la droite, reste, ressort
  const ent = Math.min(1, t / .22), sor = Math.max(0, (t - 2.8) / .4);
  const eo = 1 - Math.pow(1 - ent, 3);
  const x = 742 + (1 - eo) * 260 + sor * 260, y = 196, w = 196, h = 196;
  g.save(); g.globalAlpha = 1 - sor;
  g.translate(x + w / 2, y + h / 2); g.rotate(-.04); g.translate(-(x + w / 2), -(y + h / 2));
  plaque(g, x, y, w, h, '#ffffff', 0, 8, 5);
  // le bandeau du haut
  g.fillStyle = ENCRE; g.fillRect(x, y, w, 34);
  texteUI(g, 'SALLE NETTOYÉE', x + w / 2, y + 18, 15, '#ffffff');
  // le tampon : il tombe de haut, s'écrase, vibre
  const cx = x + w / 2, cy = y + 94;
  const ts = Math.max(0, t - .18), tombe = Math.min(1, ts / .16);
  const k = tombe < 1 ? 2.6 - 1.6 * tombe : 1 + Math.max(0, .12 - (ts - .16)) * 2;
  const tremble = ts > .16 && ts < .36 ? Math.sin(ts * 90) * 3 : 0;
  if (ts > 0) {
    g.save(); g.translate(cx + tremble, cy); g.rotate(-.18 + (1 - tombe) * .5); g.scale(k, k);
    if (r.lettre === 'S') { // des rayons derrière le S
      g.save(); g.rotate(M.temps * .8); g.fillStyle = JAUNE; g.globalAlpha *= .5;
      for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(80, -10); g.lineTo(80, 10); g.fill(); }
      g.restore();
    }
    g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.fillStyle = ENCRE; g.fill();
    g.beginPath(); g.arc(-3, -3, 42, 0, TAU); g.fillStyle = coul; g.fill(); g.lineWidth = 4; g.strokeStyle = ENCRE; g.stroke();
    texteUI(g, r.lettre, -3, 0, 62, ENCRE);
    g.restore();
  }
  // les trois pastilles : temps, vie perdue, meilleur combo
  const vals = [['TEMPS', Math.round(r.temps) + 's'], ['PV', '-' + r.dr], ['COMBO', '×' + r.combo]];
  vals.forEach(([lab, v], i) => {
    const px = x + 12 + i * 60, py = y + 152, ti = Math.max(0, Math.min(1, (t - .45 - i * .08) / .15));
    if (!ti) return;
    g.save(); g.globalAlpha *= ti;
    g.fillStyle = '#eef0f4'; g.fillRect(px, py, 52, 32); g.lineWidth = 3; g.strokeStyle = ENCRE; g.strokeRect(px, py, 52, 32);
    texteUI(g, lab, px + 26, py + 9, 8, '#5a5e6a'); texteUI(g, v, px + 26, py + 22, 13, ENCRE);
    g.restore();
  });
  g.restore();
}

function dessinerPerso(g, p) {
  // ombre
  const ow = p.lourd ? 30 : 24, oz = p.z ? Math.max(.55, 1 - p.z / 160) : 1;   // en l'air, l'ombre rétrécit
  g.fillStyle = 'rgba(0,0,20,.32)';
  g.beginPath(); g.ellipse(p.x, p.y + PIEDS - 2, ow * oz, 7 * oz, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(0,0,20,.26)';
  g.beginPath(); g.ellipse(p.x, p.y + PIEDS - 2, ow * .55 * oz, 4 * oz, 0, 0, TAU); g.fill();
  // les fantômes du dash
  for (const gh of p.ghosts || []) fantomeHD(g, p, gh, Gfaux);
  if (p.avant) p.avant(g, p, M.temps);
  const fxf = p.fx ? FX[String(p.fx).split('|')[0]] : null;
  if (fxf) fxf(g, p, M.temps, true);
  if (POUV.perso) POUV.perso(g, p, true);
  if (p.touchT > 0) {
    // touché : il clignote en blanc
    g.save(); g.globalAlpha = .55 + .45 * Math.sin(M.temps * 60);
  }
  if (p.mort && p.ennemi) { g.save(); if (!p.boss) g.globalAlpha = Math.max(0, 1 - Math.max(0, p.mortT - 1.2) / .8); }
  const transparent = p.joueur && p !== M.joueur && M.joueurs.length > 1 && OPTS.allies < 1;
  if (transparent) { g.save(); g.globalAlpha = OPTS.allies; }
  if (p.z) { g.save(); g.translate(0, -p.z); }
  const filtre = POUV.filtre && POUV.filtre(p);
  if (filtre) { g.save(); g.filter = filtre; }
  // le geste de cinéma d'un boss (son entrée) : le corps entier bouge autour de ses pieds
  const gs = p.geste && gesteDe(p);
  if (gs) {
    g.save(); g.translate(p.x + (gs.dx || 0), p.y + PIEDS + (gs.dy || 0)); g.rotate((gs.rot || 0) * (p.face || 1));
    g.scale(gs.sx || 1, gs.sy || 1); g.translate(-p.x, -(p.y + PIEDS));
    if (gs.filtre) g.filter = gs.filtre;
  }
  if (p.invulT > 0 && p.joueur && Math.floor(M.temps * 18) % 2) { g.save(); g.globalAlpha = .45; dessinerHD(g, p, null, Gfaux); g.restore(); }
  else if (persoDe(p)) {
    if (p.taille && p.taille !== 1) {
      g.save(); g.translate(p.x, p.y + PIEDS); g.scale(p.taille, p.taille); g.translate(-p.x, -(p.y + PIEDS));
      // le costaud qui prépare sa charge gonfle et vire au rouge
      if (p.etat === 'prepare') g.filter = `saturate(${1 + p.charge}) brightness(${1 + p.charge * .25})`;
      dessinerHD(g, p, frDe(p), Gfaux); g.restore();
    } else dessinerHD(g, p, frDe(p), Gfaux);
  }
  if (gs) g.restore();
  if (filtre) g.restore();
  if (p.z) g.restore();
  if (p.mort && p.ennemi) g.restore();
  if (p.touchT > 0) g.restore();
  if (transparent) g.restore();
  if (p.apres) p.apres(g, p, M.temps);
  if (fxf) fxf(g, p, M.temps, false);
  if (POUV.perso) POUV.perso(g, p, false);
  if (p.bouclier > 0) FX.bouclier(g, p, M.temps);
  // le disque en main du héros
  if (p.joueur && p.holding && !p.mort) {
    const m = mainHD(p, Gfaux);
    if (m) try { dessinerDisqueHeros(g, m.x, m.y, 9, disqueDuPerso(p), 0); } catch (e) { }
  }
  // la barre de vie des ennemis
  if (p.ennemi && !p.mort && !p.boss && p.vie < p.vieMax) {
    const l = 40, k = p.vie / p.vieMax;
    const hy = p.y - 88 - ((p.taille || 1) - 1) * 80;
    g.fillStyle = 'rgba(10,8,16,.8)'; g.fillRect(p.x - l / 2 - 1, hy, l + 2, 6);
    g.fillStyle = p.type === 'robot' ? '#ffd83a' : p.type === 'costaud' ? '#ff9a2a' : '#ff5340'; g.fillRect(p.x - l / 2, hy + 1, l * k, 4);
  }
  // l'arme qui se lève : un éclat rouge prévient du coup
  if (p.ennemi && p.charging && p.charge > .4) {
    g.save(); g.globalAlpha = .5 + .5 * Math.sin(M.temps * 30);
    g.fillStyle = p.type === 'robot' ? '#ffd83a' : '#ff2a3a';
    g.beginPath(); g.arc(p.x + p.face * 22, p.y - 40, 4 + p.charge * 4, 0, TAU); g.fill(); g.restore();
  }
  // l'anneau de charge du joueur
  if (p.joueur && p.charging && p.charge > 0) {
    g.strokeStyle = p.charge >= 1 ? '#ff5340' : '#35e0ff'; g.lineWidth = 3;
    g.beginPath(); g.arc(p.x, p.y + 4, 36, -Math.PI / 2, -Math.PI / 2 + TAU * p.charge); g.stroke();
  }
  // le nom des coéquipiers, et sa jauge de vie
  if (p.joueur && M.joueurs.length > 1 && p !== M.joueur) {
    placerNoms();
    const ny = p.y + 48 - 146 * (p.taille || 1) - (p.nomDy || 0);
    g.font = '9px "Archivo Black", system-ui, sans-serif'; g.textAlign = 'center';
    g.lineWidth = 3; g.strokeStyle = '#111318'; g.strokeText(p.nom || '', p.x, ny); g.fillStyle = couleurJ(p); g.fillText(p.nom || '', p.x, ny);
    if (p.mort) {
      const reste = Math.max(0, Math.ceil(KO_AUTO - (p.koT || 0)));
      textePixel(g, 'K.O.', p.x, p.y - 124 + Math.sin(M.temps * 6) * 2, '#ff5340', 14, { ombre: '#0a0612' });
      textePixel(g, M.joueur && !M.joueur.mort ? 'VA LE RELEVER · ' + reste + 'S' : reste + 'S', p.x, p.y - 108, '#ffffff', 8, { ombre: '#0a0612' });
    }
    const l = 40, k = Math.max(0, p.vie / p.vieMax);
    g.fillStyle = 'rgba(10,8,16,.8)'; g.fillRect(p.x - l / 2 - 1, p.y - 94, l + 2, 6);
    g.fillStyle = '#5df08a'; g.fillRect(p.x - l / 2, p.y - 93, l * k, 4);
  }
  // soi-même, à plusieurs : une petite flèche de sa couleur au-dessus de la tête
  if (p === M.joueur && M.joueurs.length > 1 && !p.mort) {
    const y = p.y - 104 + Math.sin(M.temps * 5) * 3, c = couleurJ(p);
    g.fillStyle = '#111318'; g.beginPath(); g.moveTo(p.x - 9, y - 3); g.lineTo(p.x + 9, y - 3); g.lineTo(p.x, y + 9); g.closePath(); g.fill();
    g.fillStyle = c; g.beginPath(); g.moveTo(p.x - 6, y - 1); g.lineTo(p.x + 6, y - 1); g.lineTo(p.x, y + 6); g.closePath(); g.fill();
  }
  if (p === M.joueur && M.joueurs.length > 1 && p.mort) {
    textePixel(g, 'K.O. · ATTENDS UN COÉQUIPIER · ' + Math.max(0, Math.ceil(KO_AUTO - (p.koT || 0))) + 'S', p.x, p.y - 112, '#ff5340', 9, { ombre: '#0a0612' });
  }
  // le nom des PNJ
  if (p.pnj && p.nom && p.montrerNom !== false) {
    g.font = '9px "Archivo Black", system-ui, sans-serif'; g.textAlign = 'center';
    g.lineWidth = 3; g.strokeStyle = '#111318'; g.strokeText(p.nom, p.x, p.y + 48 - 140 * (p.taille || 1)); g.fillStyle = p.couleurNom || '#eaf2ff'; g.fillText(p.nom, p.x, p.y + 48 - 140 * (p.taille || 1));
  }
}
// À six ou sept, les noms des coéquipiers groupés s'empilaient en bouillie : chaque
// image, on les range (du plus bas à l'écran au plus haut), un nom qui en chevauche
// un autre monte d'une ligne. Une seule fois par image.
let nomsVus = -1;
function placerNoms() {
  if (nomsVus === M.temps) return;
  nomsVus = M.temps;
  const ps = M.joueurs.filter(q => q !== M.joueur).sort((a, b) => b.y - a.y);
  const poses = [];
  for (const q of ps) {
    const l = Math.max(30, (q.nom || '').length * 6.5);
    let y = q.y + 48 - 146 * (q.taille || 1), dy = 0;
    for (let n = 0; n < 8 && poses.some(o => Math.abs(o.x - q.x) < (o.l + l) / 2 + 2 && Math.abs(o.y - (y - dy)) < 11); n++) dy += 11;
    q.nomDy = dy; poses.push({ x: q.x, y: y - dy, l });
  }
}
// ---- Les gestes d'entrée des boss (lancés par cinema.js : p.geste = { type, t0, d }) ----
// Chaque geste rend un déplacement du corps (autour des pieds) et la pose à prendre.
// Le temps est réel : le ralenti de la mise en scène ne les fige pas.
const ondule = (t, f) => Math.sin(t * f * Math.PI * 2);
export const GESTES = {
  // il saute et retombe de tout son poids (Gros Tony, le Géant)
  pietine: t => { const h = t < .45 ? Math.sin(t / .45 * Math.PI) * 46 : 0, ec = t >= .45 && t < .7 ? Math.sin((t - .45) / .25 * Math.PI) : 0;
    return { dy: -h, sx: 1 + ec * .22, sy: 1 - ec * .2, fr: t < .45 ? 'dash' : 'idle' }; },
  // la révérence, lente et polie (le Majordome, le Recruteur)
  salut: t => { const k = Math.sin(Math.min(1, t / 1.1) * Math.PI); return { rot: .42 * k, dy: 4 * k, fr: 'idle' }; },
  // il sort de terre, immense (L'Géant Gayant)
  surgit: t => { const k = Math.min(1, t / .8), e = 1 - Math.pow(1 - k, 3); return { dy: (1 - e) * 120, sy: .7 + .3 * e + (k >= 1 ? 0 : .08 * ondule(t, 6)), fr: k < 1 ? 'dash' : 'throw' }; },
  // il gonfle, gonfle, et souffle (la Bière, le Maroilles, le Père Noël)
  gonfle: t => { const k = Math.min(1, t / .7), r = t > .7 ? Math.max(0, 1 - (t - .7) / .3) : 1; const b = .2 * k * r;
    return { sx: 1 + b + .03 * ondule(t, 7), sy: 1 + b * .6, fr: 'charge', filtre: `brightness(${1 + b})` }; },
  // trois bonds de lapin, chacun plus haut (les lapins, le Lapin-Roi)
  bonds: t => { const i = Math.min(2, Math.floor(t / .36)), u = (t % .36) / .36; const h = t < 1.08 ? Math.sin(u * Math.PI) * (16 + i * 14) : 0;
    return { dy: -h, sx: 1 + (u < .15 ? .12 : 0), sy: 1 - (u < .15 ? .1 : 0), fr: h > 4 ? 'dash' : 'idle' }; },
  // il concentre sa force : il tremble, il brille (la Fricadelle, la cheffe Rakkor)
  charge: t => { const k = Math.min(1, t / .9); return { dx: (Math.random() - .5) * 5 * k, sy: 1 + .05 * k, fr: t < .9 ? 'charge' : 'lancer', filtre: `brightness(${1 + .5 * k}) saturate(${1 + k})` }; },
  // il se cabre et hurle (Mordicus, Yuki)
  cabre: t => { const k = Math.sin(Math.min(1, t / 1) * Math.PI); return { rot: -.38 * k, sy: 1 + .12 * k, dx: (Math.random() - .5) * 3 * k, fr: k > .3 ? 'charge' : 'idle' }; },
  // il ne bouge pas. Il flotte un peu. Puis il lève une seule main (Jingle, le Capitaine)
  calme: t => { const k = Math.min(1, t / 1.1); return { dy: -6 * Math.sin(k * Math.PI / 2) - 2 * ondule(t, .8), fr: t > .8 ? 'lancer' : 'idle', filtre: t > .8 ? 'brightness(1.4)' : null }; },
  // il ricane : petits sursauts (Ducoe Bue, Neegy)
  ricane: t => { const s = t < 1.1 ? Math.abs(ondule(t, 5)) : 0; return { dy: -s * 7, sy: 1 + s * .05, rot: .06 * ondule(t, 2.5), fr: 'idle' }; },
  // il tourne sur lui-même (le VAFC, comme un supporter qui fait l'avion)
  tourne: t => { const k = Math.min(1, t / 1); return { sx: Math.cos(k * Math.PI * 4), dy: -10 * Math.sin(k * Math.PI), fr: 'dash' }; },
};
function gesteDe(p) {
  const G = p.geste, t = (performance.now() - G.t0) / 1000;
  if (t > (G.d || 1.3)) { p.geste = null; p.forceFr = null; return null; }
  const f = GESTES[G.type];
  if (!f) { p.geste = null; return null; }
  const r = f(t);
  p.forceFr = r.fr || null;
  return r;
}

// Un perso HD dessiné hors de la liste (les invocations des pouvoirs : les lapins)
export function dessinerCorpsHD(g, p) {
  const k = p.taille || 1;
  g.save(); g.translate(p.x, p.y + PIEDS); g.scale(k, k); g.translate(-p.x, -(p.y + PIEDS));
  dessinerHD(g, p, frDe(p), Gfaux); g.restore();
}
function frDe(p) {
  if (p.forceFr) return p.forceFr;
  if (p.diveT > 0 || p.diveDown > 0) return 'dive';
  if (p.dashT > 0 || p.dashGap > .27) return 'dash';
  if (p.charging || p.throwPoseT > 0) return 'throw';
  if (p.moving) return (Math.floor(p.walk) % 2) ? 'run1' : 'run2';
  return 'idle';
}

// Les projectiles ennemis qui ne sont pas des disques : nommés, pour la coop
export const FORMES_PROJ = {
  // la chope de la Bière : verre ambré, mousse, anse
  chope(g, p, t) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.rot * .5);
    g.fillStyle = '#3a2008'; g.fillRect(-9, -11, 18, 22);
    g.fillStyle = '#e09a2a'; g.fillRect(-7, -6, 14, 15); g.fillStyle = '#ffd27a'; g.fillRect(-5, -4, 3, 11);
    g.fillStyle = '#fff8e8'; g.fillRect(-8, -12, 16, 7); g.fillRect(-5, -15, 6, 4);
    g.strokeStyle = '#3a2008'; g.lineWidth = 3; g.beginPath(); g.arc(9, 1, 5, -1.3, 1.3); g.stroke();
    g.restore();
  },
  // le ballon du VAFC, rouge et blanc
  ballon(g, p, t) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
    g.fillStyle = '#14161c'; g.beginPath(); g.arc(0, 0, p.r + 2, 0, TAU); g.fill();
    g.fillStyle = '#f4f4f6'; g.beginPath(); g.arc(0, 0, p.r, 0, TAU); g.fill();
    g.fillStyle = '#e81e36'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.beginPath(); g.arc(Math.cos(a) * p.r * .62, Math.sin(a) * p.r * .62, p.r * .28, 0, TAU); g.fill(); }
    g.beginPath(); g.arc(0, 0, p.r * .3, 0, TAU); g.fill();
    g.restore();
  },
  // un maroilles qui tourne, croûte orange
  fromage(g, p, t) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.rot * .4);
    const r = p.r;
    g.fillStyle = '#5a2a08'; g.fillRect(-r - 2, -r - 2, 2 * r + 4, 2 * r + 4);
    g.fillStyle = '#d4722a'; g.fillRect(-r, -r, 2 * r, 2 * r);
    g.fillStyle = '#f0a050'; g.fillRect(-r, -r, 2 * r, 4); g.fillStyle = '#fff0c0'; g.fillRect(r * .1, r * .1, r * .8, r * .8);
    g.restore();
    g.save(); g.globalAlpha = .35; g.fillStyle = '#9ae04a'; g.beginPath(); g.arc(p.x, p.y - r - 6 - Math.sin(t * 6) * 3, 6, 0, TAU); g.fill(); g.restore();
  },
  // la bouffée d'odeur : un nuage vert qui traîne
  odeur(g, p, t) {
    g.save();
    for (let i = 0; i < 5; i++) {
      const a = t * 1.5 + i * 1.3, rr = p.r * (.55 + .2 * Math.sin(a * 1.7));
      g.globalAlpha = .28; g.fillStyle = i % 2 ? '#9ae04a' : '#6ab02a';
      g.beginPath(); g.arc(p.x + Math.cos(a) * p.r * .35, p.y + Math.sin(a) * p.r * .25, rr, 0, TAU); g.fill();
    }
    g.globalAlpha = .9; g.fillStyle = '#2a4a0a';
    g.fillRect(p.x - 4, p.y - 2, 2, 2); g.fillRect(p.x + 3, p.y - 2, 2, 2); g.fillRect(p.x - 2, p.y + 3, 5, 1);
    g.restore();
  },
  // la fricadelle lancée comme un kunaï, dorée, traînée rose
  fricadelle(g, p, t) {
    const a = Math.atan2(p.vy, p.vx);
    g.save(); g.translate(p.x, p.y); g.rotate(a);
    g.globalAlpha = .35; g.fillStyle = '#ff7fd0'; g.fillRect(-30, -4, 26, 8); g.globalAlpha = 1;
    g.fillStyle = '#6d3f12'; g.beginPath(); g.roundRect(-13, -6, 26, 12, 6); g.fill();
    g.fillStyle = '#e8a94a'; g.beginPath(); g.roundRect(-12, -5, 24, 10, 5); g.fill();
    g.fillStyle = '#f6cc7a'; g.fillRect(-9, -4, 18, 2);
    g.restore();
  },
  // la bouteille d'un buveur, verte
  bouteille(g, p, t) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.rot * .6);
    g.fillStyle = '#123a1e'; g.fillRect(-5, -10, 10, 20); g.fillRect(-2, -15, 4, 6);
    g.fillStyle = '#3a9a5a'; g.fillRect(-4, -9, 8, 17); g.fillStyle = '#9ae0b0'; g.fillRect(-3, -7, 2, 10);
    g.fillStyle = '#f4ead0'; g.fillRect(-4, -2, 8, 5);
    g.restore();
  },
  // un hareng saur, lancé par les pêcheurs en ciré
  hareng(g, p, t) {
    const a = Math.atan2(p.vy, p.vx);
    g.save(); g.translate(p.x, p.y); g.rotate(a + Math.sin(t * 30) * .2);
    g.fillStyle = '#3a2a14'; g.beginPath(); g.ellipse(0, 0, 14, 6, 0, 0, TAU); g.fill();
    g.fillStyle = '#c8a050'; g.beginPath(); g.ellipse(0, 0, 12, 4.5, 0, 0, TAU); g.fill();
    g.fillStyle = '#e8d090'; g.fillRect(-8, -2, 14, 2);
    g.fillStyle = '#3a2a14'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(-19, -6); g.lineTo(-19, 6); g.closePath(); g.fill();
    g.fillStyle = '#111'; g.fillRect(8, -2, 2, 2);
    g.restore();
  },
};

// Le Susanoo dans le dos d'un Gardien (chapitre 2) : il est branché ici par
// chapitre2.js (pour ne pas charger son dessin dans le chapitre 1).
export const SUSANO = { dessiner: null };

// Les effets accrochés à un perso (le boss) : nommés, pour que la coop les dessine aussi
export const FX = {
  susano_fricadelle(g, e, t, avant) { if (avant && SUSANO.dessiner) SUSANO.dessiner(g, e, t, 'fricadelle'); },
  susano_biere(g, e, t, avant) { if (avant && SUSANO.dessiner) SUSANO.dessiner(g, e, t, 'biere'); },
  susano_vafc(g, e, t, avant) { if (avant && SUSANO.dessiner) SUSANO.dessiner(g, e, t, 'vafc'); },
  susano_maroilles(g, e, t, avant) { if (avant && SUSANO.dessiner) SUSANO.dessiner(g, e, t, 'maroilles'); },
  bouclier(g, e, t) { g.save(); g.strokeStyle = '#ffd83a'; g.globalAlpha = .5 + .3 * Math.sin(t * 20); g.lineWidth = 4; g.shadowColor = '#ffd83a'; g.shadowBlur = 16; g.beginPath(); g.arc(e.x, e.y - 14, 58, 0, TAU); g.stroke(); g.restore(); },
  statue(g, e, t, avant) { if (avant) return; g.save(); g.globalAlpha = .25 + .15 * Math.sin(t * 3); g.fillStyle = '#fff6c8'; g.beginPath(); g.ellipse(e.x, e.y - 10, 40, 66, 0, 0, TAU); g.fill(); g.restore(); },
  halo(g, e, t, avant) {
    if (!avant) return;
    g.save(); g.translate(e.x, e.y - 62 + Math.sin(t * 2) * 3);
    g.strokeStyle = '#ffd83a'; g.lineWidth = 5; g.shadowColor = '#ffd83a'; g.shadowBlur = 22;
    g.beginPath(); g.ellipse(0, 0, 34, 10, 0, 0, TAU); g.stroke(); g.restore();
  },
};

function dessinerProjectile(g, p) {
  const fk = p.forme && String(p.forme).split('|')[0];
  if (p.camp !== 'ennemi' && fk && FORMES_PROJ[fk]) { FORMES_PROJ[fk](g, p, M.temps); return; }
  if (p.camp === 'joueur' || p.camp === 'nova' || p.camp === 'meteore') {
    // le disque du héros, à son skin de disque
    if (p.camp === 'joueur' && p.charge > .5) {
      g.save(); g.globalAlpha = .35; g.fillStyle = p.plein ? '#ff5340' : '#35e0ff';
      g.beginPath(); g.arc(p.x - p.vx * .02, p.y - p.vy * .02, p.r + 5, 0, TAU); g.fill(); g.restore();
    }
    // celui de son lanceur (id ou dessin) ; chez un coéquipier, il arrive avec la photo
    try { dessinerDisqueHeros(g, p.x, p.y, p.r, p.disqueHeros !== undefined ? p.disqueHeros : disqueDuPerso(p.owner), p.rot); }
    catch (e) { g.fillStyle = '#ffd83a'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
    return;
  }
  if (p.dessiner) { p.dessiner(g, p, M.temps); return; }
  if (p.forme && FORMES_PROJ[p.forme]) { FORMES_PROJ[p.forme](g, p, M.temps); return; }
  // un disque doré ennemi
  g.save();
  g.shadowColor = p.couleur; g.shadowBlur = 10;
  g.fillStyle = p.couleur; g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * .6, 0, 0, TAU); g.fill();
  g.shadowBlur = 0;
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(p.x - p.r * .25, p.y - p.r * .2, p.r * .35, p.r * .18, 0, 0, TAU); g.fill();
  g.strokeStyle = '#8a5a10'; g.lineWidth = 2; g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * .6, 0, 0, TAU); g.stroke();
  g.restore();
}

function dessinerButin(g, b) {
  const flot = Math.sin(M.temps * 5 + b.x) * 3;
  if (b.type === 'credits') {
    g.fillStyle = '#ffd83a'; g.strokeStyle = '#8a5a10'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(b.x, b.y - 9 + flot); g.lineTo(b.x + 7, b.y + flot); g.lineTo(b.x, b.y + 9 + flot); g.lineTo(b.x - 7, b.y + flot); g.closePath(); g.fill(); g.stroke();
  } else {
    g.save(); g.shadowColor = '#b45cff'; g.shadowBlur = 14;
    g.fillStyle = '#b45cff'; g.fillRect(b.x - 9, b.y - 9 + flot, 18, 18);
    g.restore();
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(b.x - 9, b.y - 9 + flot, 18, 18);
  }
}

function dessinerSortie(g, s) {
  const cx = (s[0] + s[2]) / 2, cy = (s[1] + s[3]) / 2, a = .5 + .5 * Math.sin(M.temps * 5);
  g.save();
  g.globalAlpha = .25 + .25 * a; g.fillStyle = '#35e0ff';
  g.fillRect(s[0], s[1], s[2] - s[0], s[3] - s[1]);
  g.globalAlpha = .9;
  g.fillStyle = '#fff'; g.font = '14px "Archivo Black", system-ui, sans-serif'; g.textAlign = 'center';
  g.lineWidth = 4; g.strokeStyle = '#111318';
  const t = M.salle.texteSortie || 'SORTIE ►';
  g.strokeText(t, cx, cy - 6 - a * 4); g.fillText(t, cx, cy - 6 - a * 4);
  g.restore();
}

// Ce qui est hors de l'écran : coéquipiers (leur couleur, rouge si K.O.), la sortie,
// et les derniers ennemis. Une flèche au bord, avec une étiquette.
function fleche(g, x, y, coul, texte) {
  const m = 26, cx = W / 2, cy = H / 2;
  const dx = x - cx, dy = y - cy;
  const k = Math.min((W / 2 - m) / Math.max(1, Math.abs(dx)), (H / 2 - m - 30) / Math.max(1, Math.abs(dy)));
  const ex = cx + dx * k, ey = cy + dy * k, a = Math.atan2(dy, dx);
  g.save(); g.translate(ex, ey); g.rotate(a);
  g.fillStyle = '#111318'; g.beginPath(); g.moveTo(16, 0); g.lineTo(-8, -12); g.lineTo(-8, 12); g.closePath(); g.fill();
  g.fillStyle = coul; g.beginPath(); g.moveTo(12, 0); g.lineTo(-5, -8); g.lineTo(-5, 8); g.closePath(); g.fill();
  g.restore();
  if (texte) textePixel(g, texte, ex - Math.cos(a) * 26, ey - Math.sin(a) * 22 - 4, coul, 8, { ombre: '#0a0612' });
}
function dessinerReperes(g) {
  const dehors = e => e.x < 14 || e.x > W - 14 || e.y < 14 || e.y > H - 60;
  const multi = M.joueurs.length > 1;
  if (multi) for (const j of M.joueurs) {
    if (j === M.joueur) continue;
    const e = versEcran(j.x, j.y - 20);
    if (dehors(e)) fleche(g, e.x, e.y, j.mort ? '#ff5340' : couleurJ(j), j.mort ? (j.nom || '') + ' K.O.' : (j.nom || ''));
  }
  const s = M.sortieOuverte && M.salle && M.salle.sortie;
  if (s) {
    const sx = (s[0] + s[2]) / 2, sy = (s[1] + s[3]) / 2, e = versEcran(sx, sy);
    if (dehors(e)) fleche(g, e.x, e.y, '#35e0ff', 'SORTIE');
    // à côté de soi, des chevrons qui montrent le chemin
    const j = M.joueur;
    if (j && !j.mort && Math.hypot(sx - j.x, sy - j.y) > 200) {
      const a = Math.atan2(sy - j.y, sx - j.x), p0 = versEcran(j.x, j.y + 10), z = M.cam.zv || 1;
      g.save(); g.fillStyle = '#35e0ff';
      for (let i = 0; i < 3; i++) {
        const d = (52 + i * 14) * z, al = .25 + .75 * ((Math.floor(M.temps * 6) - i) % 3 === 0 ? 1 : .3);
        g.globalAlpha = al; g.save(); g.translate(p0.x + Math.cos(a) * d, p0.y + Math.sin(a) * d * .7); g.rotate(a);
        g.beginPath(); g.moveTo(6, 0); g.lineTo(-4, -7); g.lineTo(-1, 0); g.lineTo(-4, 7); g.closePath(); g.fill(); g.restore();
      }
      g.restore();
    }
  }
  // les derniers ennemis, pour ne pas les chercher partout
  const restants = M.ennemis.filter(e => !e.mort);
  if (restants.length && restants.length <= 3 && !M.boss) for (const en of restants) {
    const e = versEcran(en.x, en.y - 20);
    if (dehors(e)) fleche(g, e.x, e.y, '#ff5340', null);
  }
}

// La Nuit Éternelle (chapitre 4) : tout est noir sauf autour des joueurs et des
// lumières de la salle (M.lumieres : [{ x, y, r }]).
let nuitC = null;
function dessinerNuit(g) {
  const l = (M.salle && M.salle.largeur) || W;
  if (!nuitC || nuitC.width !== l) { nuitC = document.createElement('canvas'); nuitC.width = l; nuitC.height = H; }
  const n = nuitC.getContext('2d');
  n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, l, H);
  n.fillStyle = `rgba(6,2,16,${Math.min(.94, M.nuit)})`; n.fillRect(0, 0, l, H);
  n.globalCompositeOperation = 'destination-out';
  const trou = (x, y, r) => {
    const d = n.createRadialGradient(x, y, r * .25, x, y, r);
    d.addColorStop(0, 'rgba(0,0,0,1)'); d.addColorStop(1, 'rgba(0,0,0,0)');
    n.fillStyle = d; n.beginPath(); n.arc(x, y, r, 0, TAU); n.fill();
  };
  for (const j of M.joueurs) if (!j.mort) trou(j.x, j.y + 10, 95);
  for (const q of M.lumieres || []) trou(q.x, q.y, q.r);
  g.drawImage(nuitC, 0, 0);
}

function dessinerViseur(g) {
  const x = Mouse.x, y = Mouse.y, j = M.joueur;
  g.save();
  g.strokeStyle = j.holding ? '#35e0ff' : 'rgba(234,242,255,.45)'; g.lineWidth = 2;
  g.beginPath(); g.arc(x, y, 9, 0, TAU); g.stroke();
  g.beginPath(); g.moveTo(x - 15, y); g.lineTo(x - 6, y); g.moveTo(x + 6, y); g.lineTo(x + 15, y);
  g.moveTo(x, y - 15); g.lineTo(x, y - 6); g.moveTo(x, y + 6); g.lineTo(x, y + 15); g.stroke();
  // la trajectoire, pendant la charge
  if (j.charging) {
    const sm = sourisMonde();
    const n = norm(sm.x - j.x, sm.y - (j.y - 22)), l = j.portee * (.75 + .45 * j.charge);
    const a = versEcran(j.x, j.y - 22), b = versEcran(j.x + n.x * l, j.y - 22 + n.y * l);
    g.setLineDash([6, 8]); g.globalAlpha = .55;
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    g.setLineDash([]);
  }
  g.restore();
}
