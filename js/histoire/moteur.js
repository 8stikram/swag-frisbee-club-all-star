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
  // l'état partagé d'une salle (ch. 10 : drapeaux, cônes de vision, géants…) : un petit objet
  // JSON que l'hôte envoie avec la photo ; la salle le peint pour tous (salle.peint)
  X: {},
};
// Un son, entendu aussi chez les autres joueurs de la coop
function son(k) { sfx(k); if (M.reseau) M.evts.push(['s', k]); }
export { son };
// Le joueur vivant le plus proche : la cible des ennemis
// Un boss qui remplit l'écran (Jingle, forme ultime) : la caméra prend toute la salle et ne
// bouge plus, et il se dessine derrière tout le monde (ses ailes ne cachent aucun joueur).
// D'après son dessin (ck) : vrai aussi chez les invités en ligne.
const PLEIN_ECRAN = new Set(['jingle_ultime', 'kyubi_ultime', 'duolinguo_ultime', 'pac_ultime', 'rylo_ultime', 'doc_ultime', 'usoprat_ultime', 'torb_ultime']);
const geantLa = () => M.ennemis.some(e => !e.mort && PLEIN_ECRAN.has(e.ck));
// l'écart en hauteur entre un tir et un ennemi ; e.haut : un géant se touche aussi au torse
export function ecartHaut(e, y) { const bas = e.y - 14, d = bas - y; return d > 0 && e.haut ? Math.max(0, d - e.haut) : d; }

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
  M.X = {};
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
// Une zone qui frappe : elle touche ceux que « test » trouve dedans. Un coéquipier en ligne la
// voit frapper un peu plus tard, et sa position met du temps à revenir : on le juge après un
// aller-retour, là où il se tenait quand le coup est tombé SUR SON ÉCRAN.
export function frapper(test, degats, depuis) {
  const S = M.salle, coup = j => { if (!j.mort && test(j)) blesserJoueur(degats, depuis(j), j); };
  for (const j of [...M.joueurs]) {
    if (j.distant && j.ping > .02) setTimeout(() => { if (M.salle === S && M.controle && M.joueurs.includes(j)) coup(j); }, j.ping * 1000);
    else coup(j);
  }
}

export function blesserEnnemi(e, d, depuis) {
  if (e.mort || e.invuln) return false;
  if (depuis && depuis.owner && depuis.owner.rageT > 0) d *= 2;      // la forme de rage (ch. 10)
  // une statue d'or (le Toucher d'or) se brise : +50 % sur elle
  if (e.doreT > 0 && !(depuis && depuis.partage)) { d *= 1.5; if (Math.random() < .5) eclat(e.x, e.y - 30, '#ffd83a', 6, 200); }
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
    if (gesteSalle(j, bas ? 'appuie' : 'lache')) { Mouse.down = bas; return; }
    if (bas) { Mouse.down = true; if (j.holding && j.rechargeT <= 0) { j.charging = true; j.charge = 0; } }
    else { Mouse.down = false; if (j.charging) lancer(j, j.charge); }
  } else if (e.button === 2 && bas) { if (!gesteSalle(j, 'ulti')) ultime(j); }
}
// Une salle peut prendre les commandes à son compte (le Zord du ch. 10) :
// salle.gestes(j, geste, infos) rend true quand elle s'en est servie
function gesteSalle(j, a, g) { return !!(M.salle && M.salle.gestes && M.salle.gestes(j, a, g)); }
export function toucheHistoire(e) {
  const j = M.joueur;
  if (!M.actif || !j || !M.controle || M.pause) return false;
  if (M.reseau && M.reseau.role === 'invite') return M.reseau.touche(e);
  if (e.code === 'KeyE' || e.code === 'KeyF') { if (!gesteSalle(j, 'e')) interagir(j); return true; }
  if (e.code === getKey('dash') || e.code === 'ShiftLeft') { if (!gesteSalle(j, 'dash')) dasher(j); return true; }
  if (e.code === 'KeyR' && j.ulti >= 100) { if (!gesteSalle(j, 'ulti')) ultime(j); return true; }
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
    if (p._mx !== undefined && dt > 0 && Math.hypot(p.x - p._mx, p.y - p._my) < v * dt * .25) p._coince = (p._coince || 0) + dt; else if (dt > 0) p._coince = 0;   // (une image de durée nulle ne compte pas)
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
  if (j.rageT > 0) j.rageT = Math.max(0, j.rageT - dt);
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
  if (gesteSalle(j, g.a, g)) return;
  if (g.a === 'lancer' && j.holding && j.rechargeT <= 0) lancer(j, g.charge, g.vise);
  else if (g.a === 'dash') { if (j.dashCd <= 0) { j.dashT = .2; j.dashCd = .55; j.dashDir = g.dir; j.dashGap = .55; j.ghostT = 0; } }
  else if (g.a === 'ulti') ultime(j);
  else if (g.a === 'e') interagir(j);
  else if (g.a === 'pouvoir' && POUV.geste) POUV.geste(j, g);
}

// les comportements de base, pour un script qui choisit lui-même la cible (la bataille du ch. 10)
export const IA = { gangster: (...a) => iaGangster(...a), robot: (...a) => iaRobot(...a), costaud: (...a) => iaCostaud(...a) };
function majEnnemi(e, dt) {
  if (e.lentT > 0 && !e.mort) { e.lentT = Math.max(0, e.lentT - dt); dt *= .45; }
  majPantin(e, dt);
  // en marche de cinématique : majPantin a déjà déplacé le perso et posé sa
  // vitesse ; deplacer() plus bas la remettrait à zéro (il glisserait sans bouger les jambes)
  const scene = e.cible ? [e.mvx, e.mvy] : null;
  e.t += dt;
  e.touchT = Math.max(0, e.touchT - dt);
  if (e.mort) {
    e.mortT = (e.mortT || 0) + dt; e.stun = 0; e.diveDown = .001; e.charging = false; e.forceFr = null;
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
        if (Math.hypot(e.x - p.x, ecartHaut(e, p.y)) < (e.rayon || 32) + p.r) {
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
        // un seul bandeau à la fois : à sept, ils s'empilaient et cachaient le boss
        for (let i = M.textes.length - 1; i >= 0; i--) if (String(M.textes[i].texte).startsWith('COMBO !')) M.textes.splice(i, 1);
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
        if (Math.hypot(e.x - p.x, ecartHaut(e, p.y)) < (e.rayon || 32) + p.r) { p.touches.add(e); blesserEnnemi(e, p.degats, p); }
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
        // pour un coéquipier en ligne, le tir est encore là où il le voyait il y a un aller-retour
        const rec = j.distant ? j.ping || 0 : 0;
        if (p.mort || j.mort || Math.hypot(j.x - p.x + p.vx * rec, j.y - 12 - p.y + p.vy * rec) >= 15 + p.r) continue;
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
  let vivants = M.actif && M.controle ? M.joueurs.filter(j => !j.mort) : [];
  // une carte géante où l'on se sépare (salle.camLocale) : chacun suit son héros (à terre : un coéquipier)
  if (vivants.length && M.salle && M.salle.camLocale) vivants = [M.joueur && !M.joueur.mort ? M.joueur : vivants[0]];
  const suit = !cb && vivants.length && M.salle && !M.salle.fixe && !geantLa();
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
    // (jamais en jeu, et jamais plus que ce qu'ils couvrent : sinon une bande noire se voit)
    c.bas = (c.bas || 0) + ((largeur > W || M.controle ? 0 : Math.min(50 / c.z, 90 * (c.z - 1) / .28)) - (c.bas || 0)) * .12;
    const bas = c.bas < .5 ? 0 : c.bas;
    const cx = clamp(c.x, hw, largeur - hw), cy = clamp(c.y, hh, Math.max(hh, H - hh + bas));
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.translate(W / 2, H / 2); g.scale(c.z, c.z); g.translate(-cx, -cy);
    c.zv = c.z; c.cx = cx; c.cy = cy;
  } else { c.zv = 1; c.cx = W / 2; c.cy = H / 2; }
  if (M.secousse > .3) g.translate((Math.random() - .5) * M.secousse, (Math.random() - .5) * M.secousse);
  dessinerDecor(g, M.salle, M.temps);
  const peint = M.salle && M.salle.peint;
  if (peint && peint.sol) peint.sol(g, M.X, M.temps);
  // les accessoires posés au sol
  for (const p of M.props) if (p.sol && p.dessiner) dessinerProp(g, p);
  // à plusieurs : un anneau de sa couleur sous chaque joueur (le sien plus épais)
  const sansPersos = !!(M.salle && M.salle.sansPersos && M.salle.sansPersos(M.X));
  if (M.joueurs.length > 1 && !sansPersos) for (const j of M.joueurs) {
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
    .sort((a, b) => (PLEIN_ECRAN.has(a.ck) ? -1e4 : a.y + (a.dy || 0)) - (PLEIN_ECRAN.has(b.ck) ? -1e4 : b.y + (b.dy || 0)));
  const loin = largeur > W * 2 ? W / 2 / c.z + 170 : 1e9;        // une salle immense : on ne peint que ce qui se voit
  if (!sansPersos) for (const o of debout) {
    if (Math.abs(o.x - (c.cx || 480)) > loin && o.y > 0) continue;
    if (o.dessiner && !o.ennemi && !o.pnj && !o.joueur) { dessinerProp(g, o); continue; }
    dessinerPerso(g, o);
  }
  // les projectiles
  for (const p of M.projectiles) dessinerProjectile(g, p);
  if (POUV.sur) POUV.sur(g);
  if (peint && peint.dessus) peint.dessus(g, M.X, M.temps);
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
  if (peint && peint.ecran) peint.ecran(g, M.X, M.temps);
  if (M.controle && !sansPersos) dessinerReperes(g);
  dessinerCombo(g);
  dessinerCutin(g);
  dessinerRang(g);
  // le flash plein écran
  if (M.flash > 0) { g.globalAlpha = Math.min(.5, M.flash); g.fillStyle = M.flashCouleur; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  // le viseur
  if (M.joueur && M.controle && !M.joueur.mort && !sansPersos) dessinerViseur(g);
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

function barreEnnemi(g, p) {
  if (!p.ennemi || p.mort || p.boss || p.vie >= p.vieMax) return;
  const l = 40, k = p.vie / p.vieMax;
  const hy = p.y - 88 - ((p.taille || 1) - 1) * 80;
  g.fillStyle = 'rgba(10,8,16,.8)'; g.fillRect(p.x - l / 2 - 1, hy, l + 2, 6);
  g.fillStyle = p.type === 'robot' ? '#ffd83a' : p.type === 'costaud' ? '#ff9a2a' : '#ff5340'; g.fillRect(p.x - l / 2, hy + 1, l * k, 4);
}
function dessinerPerso(g, p) {
  // parti en l'air, dans un portail, ou remplacé par son accessoire : il ne reste que sa jauge
  if (p.invisible) { barreEnnemi(g, p); return; }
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
    // (un boss : à peine, sinon à sept il reste transparent tout le combat)
    g.save(); g.globalAlpha = p.boss ? .88 + .12 * Math.sin(M.temps * 60) : .55 + .45 * Math.sin(M.temps * 60);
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
  // LA PUCE DE KAEL (lore du ch. 10) : un point violet qui clignote à la tempe de
  // chaque boss ; à sa mort il clignote vite, puis s'éteint.
  if ((p.ennemi && p.boss && p.puce !== false || p.puce === true) && !(p.mort && p.mortT > 2.5)) {
    const H = persoDe(p);
    if (H) {
      const k = H.K * (p.taille || 1), f = p.face || 1;
      const px = p.x - f * H.BW * k * .1, py = p.y + PIEDS - (p.z || 0) - H.BHd * k * .8;   // la tempe, côté nuque
      const per = p.mort ? .18 : 1.3, on = (M.temps % per) < per * (p.mort ? .5 : .22);
      if (on) {
        g.save();
        g.fillStyle = 'rgba(190,80,255,.3)'; g.beginPath(); g.arc(px, py, 4.5, 0, TAU); g.fill();
        g.fillStyle = '#d68bff'; g.fillRect(Math.round(px) - 2, Math.round(py) - 2, 4, 4);
        g.fillStyle = '#ffffff'; g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2);
        g.restore();
      } else { g.fillStyle = '#4a1f66'; g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3); }
    }
  }
  // la barre de vie des ennemis
  barreEnnemi(g, p);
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

// Les projectiles nommés (pour la coop) : ceux des pouvoirs et des alliés. Ceux des
// méchants sont dans FORMES_ENNEMI, plus bas (cherchés d'abord pour un tir ennemi).
export const FORMES_PROJ = {};
// ======================================================================================
// LES ATTAQUES DES MÉCHANTS, EN PIXEL ART
// Tout tombe sur une grille de 2 unités (un pixel de jeu). Les projectiles sont des sprites
// peints une fois dans une petite toile puis posés sans lissage (tournés, ils gardent de
// gros pixels francs). Les zones au sol sont peintes en rangées de pixels.
// Le dessin ne dépend que de ce que la coop envoie (forme, x, y, r, rot, vx, vy, couleur)
// et du temps : jamais d'un état ajouté au projectile.
// ======================================================================================
const G2 = v => Math.round(v / 2) * 2;
// un rectangle sur la grille
export function PP(g, x, y, w, h, c) { if (c) g.fillStyle = c; g.fillRect(G2(x), G2(y), Math.max(2, G2(w)), Math.max(2, G2(h))); }
// une ellipse pleine en rangées de pixels
export function ovaleP(g, cx, cy, rx, ry, c) {
  if (rx < 2 || ry < 1) return;
  g.fillStyle = c; const X = G2(cx);
  for (let y = -ry; y < ry; y += 2) { const k = 1 - ((y + 1) / ry) ** 2; if (k <= 0) continue; const l = G2(rx * Math.sqrt(k)); if (l > 0) g.fillRect(X - l, G2(cy + y), l * 2, 2); }
}
// un hasard qui ne bouge pas (même graine, même valeur : chez tous les joueurs)
const hasard = s => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// les tons d'une couleur : k < 0 vers le noir, k > 0 vers le blanc
const RGB = h => { h = String(h || ''); if (h[0] !== '#') return [255, 216, 58]; if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) || 0); };
export function ton(h, k) { return '#' + RGB(h).map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0')).join(''); }

// ---- Les sprites ----------------------------------------------------------------------
const SPR = new Map();
function toileSpr(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
// un sprite en caractères : un caractère = un pixel, la palette dit sa couleur ('.' : vide)
export function sprite(cle, lignes, pal) {
  let c = SPR.get(cle); if (c) return c;
  c = toileSpr(Math.max(...lignes.map(l => l.length)), lignes.length);
  const g = c.getContext('2d');
  lignes.forEach((l, y) => { for (let x = 0; x < l.length; x++) { const v = pal[l[x]]; if (v) { g.fillStyle = v; g.fillRect(x, y, 1, 1); } } });
  if (!pal.plat) try { c = affiner(c); ombrerSprite(c); } catch (e) { }
  SPR.set(cle, c); return c;
}
// Plus de pixels : le sprite est doublé en Scale2x (les diagonales s'arrondissent au lieu de
// faire des marches), puis son contour redevient fin (1 pixel au lieu de 2). Il se pose à
// l'échelle 1 (c.fin) : même taille à l'écran, deux fois plus de détail (le volume suit).
function affiner(c) {
  const w = c.width, h = c.height, s = new Uint32Array(c.getContext('2d').getImageData(0, 0, w, h).data.buffer);
  const P = (x, y) => s[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
  const W2 = w * 2, H2 = h * 2, c2 = toileSpr(W2, H2), g2 = c2.getContext('2d'), im = g2.createImageData(W2, H2), d = new Uint32Array(im.data.buffer);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const E = P(x, y), A = P(x, y - 1), B = P(x + 1, y), C = P(x - 1, y), D = P(x, y + 1), o = y * 2 * W2 + x * 2;
    d[o] = C === A && C !== D && A !== B ? A : E; d[o + 1] = A === B && A !== C && B !== D ? B : E;
    d[o + W2] = D === C && D !== B && C !== A ? C : E; d[o + W2 + 1] = B === D && B !== A && D !== C ? D : E;
  }
  // le contour de 2 pixels redevient fin : la couche intérieure prend la couleur de la matière
  const sombre = v => (v >>> 24) > 0 && (.3 * (v & 255) + .59 * ((v >> 8) & 255) + .11 * ((v >> 16) & 255)) < 40;
  const Q = (x, y) => x < 0 || y < 0 || x >= W2 || y >= H2 ? 0 : d[y * W2 + x], r = d.slice();
  for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
    const v = d[y * W2 + x]; if (!sombre(v)) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (sombre(Q(x + dx, y + dy)) && !(Q(x + 2 * dx, y + 2 * dy) >>> 24) && Q(x - dx, y - dy) >>> 24 && !sombre(Q(x - dx, y - dy))) { r[y * W2 + x] = Q(x - dx, y - dy); break; }
    }
  }
  d.set(r); g2.putImageData(im, 0, 0); c2.fin = true; return c2;
}
// la taille d'un pixel de sprite à l'écran (1 pour un sprite affiné, 2 sinon)
const tailleE = c => c.fin ? 1 : 2;
// un sprite peint à la main (dans fn, 1 = un pixel de jeu)
export function spriteFn(cle, w, h, fn) { let c = SPR.get(cle); if (c) return c; c = toileSpr(w, h); fn(c.getContext('2d')); SPR.set(cle, c); return c; }
// poser un sprite centré en (x, y), tourné de a, étiré de sx/sy (un pixel = 2 unités)
export function poser(g, c, x, y, a = 0, sx = 1, sy = 1) {
  g.save(); g.translate(G2(x), G2(y)); if (a) g.rotate(a); g.scale(sx * tailleE(c), sy * tailleE(c));
  g.imageSmoothingEnabled = false; g.drawImage(c, -c.width / 2, -c.height / 2); g.restore();
}
const R1 = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
// une ellipse pleine dans un sprite (en pixels)
function ovPx(g, cx, cy, rx, ry, c) {
  g.fillStyle = c;
  for (let y = Math.floor(cy - ry); y < Math.ceil(cy + ry); y++) { const d = (y + .5 - cy) / ry, k = 1 - d * d; if (k <= 0) continue; const l = rx * Math.sqrt(k), a = Math.round(cx - l); g.fillRect(a, y, Math.round(cx + l) - a, 1); }
}
const q8 = a => Math.round(a / (Math.PI / 4)) * (Math.PI / 4);      // un angle parmi 8 (des images, pas un glissé)
const q4 = a => Math.round(a / (Math.PI / 2)) * (Math.PI / 2);
const dirP = p => Math.atan2(p.vy || 0, p.vx || 1);
const argF = (p, i) => String(p.forme || '').split('|')[i];
const img = (t, n, v) => Math.floor(t * v) % n;                       // l'image courante d'une boucle
// une boule d'énergie : frange qui crépite, cœur blanc (couleur, rayon, image)
function orbe(c, r, f, sombre) {
  const R = Math.max(3, Math.round(r / 2)), E = R + 4, n = 2 * E + 1;
  return spriteFn('orbe' + c + R + f + (sombre ? 'n' : ''), n, n, g => {
    g.fillStyle = c;
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + f * .3, l = R + 1 + ((i * 5 + f * 2) % 3); g.fillRect(E + Math.round(Math.cos(a) * l), E + Math.round(Math.sin(a) * l), 1, 1); }
    g.globalAlpha = .45; ovPx(g, E + .5, E + .5, R + 1.6, R + 1.6, c); g.globalAlpha = 1;
    ovPx(g, E + .5, E + .5, R, R, sombre ? '#12081e' : c);
    ovPx(g, E + .5, E + .5, R * .7, R * .7, sombre ? ton(c, -.55) : ton(c, .5));
    ovPx(g, E + .5, E + .5, Math.max(1, R * .38), Math.max(1, R * .38), sombre ? c : '#ffffff');
    if (!sombre) R1(g, E - Math.round(R * .45), E - Math.round(R * .5), 1, 1, '#ffffff');
  });
}
// le frisbee d'un méchant (sa couleur, 4 images : la rayure tourne)
function frisbee(c, f) {
  return spriteFn('fr' + c + f, 16, 10, g => {
    ovPx(g, 8, 5, 8, 5, '#1a1208'); ovPx(g, 8, 5, 7, 4, ton(c, -.38)); ovPx(g, 8, 4.4, 6, 3.2, c);
    ovPx(g, 7, 3.6, 3.5, 1.4, ton(c, .45)); R1(g, 4, 3, 2, 1, '#ffffff');
    const x = [3, 6, 9, 12][f]; R1(g, x, 2 + (f === 0 || f === 3 ? 1 : 0), 1, f === 0 || f === 3 ? 3 : 5, ton(c, -.22));
  });
}

// ---- Les dessins des sprites (lignes de caractères) -----------------------------------------
const SP = {
  chope: ['..ww.ww.....', '.wwwwwwww...', 'wwwwwwwwww..', 'offwwwwffo..', 'ocbbbbbbaooo', 'ocbbbbbbao.o', 'ocbbbbbbao.o', 'ocbbbbbbao.o', 'ocbbbbbbao.o', 'ocbbbbbbaooo', 'ocbbbbbbao..', 'oaabbbbaao..', 'oooooooooo..'],
  ballon: ['..oooooo..', '.owwrrwwo.', 'owwrrrrwso', 'orwwrrwwro', 'orrwwwwrro', 'owwwrrwwso', 'owwrrrrwso', 'orwwrrwsro', '.orwwssro.', '..oooooo..'],
  fromage: ['oooooooooo', 'oLLLLLLLLo', 'oLccccccdo', 'oLcccooooo', 'oLccoyyyyo', 'oLccoyyyyo', 'oLccoywyyo', 'oLddoyyyyo', 'oddddyyyyo', 'oooooooooo'],
  bouteille: ['..ff..', '.offo.', '.oggo.', '.oggo.', 'oggggo', 'ogLggo', 'oeeeeo', 'oeEEeo', 'oeeeeo', 'ogLggo', 'ogLgdo', 'ogggdo', 'oooooo'],
  poisson: ['o....oooooooo..', 'oo.oogggggggoo.', 'odoggsssssssgwo', '.ddgsssssssssko', 'odoggyyyyyyygoo', 'oo.ooggggggoo..', 'o....oooooo....'],
  fricadelle: ['..oooooooooo..', '.obbbbbbbbbbo.', 'obccccccccccbo', 'obbbbbbbbbbbao', '.oaaaaaaaaaao.', '..oooooooooo..'],
  contrat: ['ooooooo..', 'owwwwwwo.', 'owgggwwwo', 'owwwwwwwo', 'owggggwwo', 'owwwwwwwo', 'owgggggwo', 'owwwwwwwo', 'owggwRRwo', 'owwwwRRwo', 'ooooooooo'],
  plateau: ['......oo......', '.....oyyo.....', '...ooyyyyoo...', '..oywyyyyyyo..', '..oywyyyyyao..', '..oyyyyyyaao..', 'oooooooooooooo', 'oGGGGGGGGGGGGo', '.oddddddddddo.', '..oooooooooo..'],
  ventouse: ['..........oooo..', '.........orrrro.', '.........orRRrro', 'oooooooooorRRrro', 'obbbbbbbborRRrro', 'ollllllllorRRrro', 'oooooooooorRRrro', '.........orRRrro', '.........orrrro.', '..........oooo..'],
  eau: ['.....ooo...', '...oobbboo.', '..obbbbwwbo', 'oobbbbbbwbo', 'oobbbbbbbbo', '..obbbbbbbo', '...oobbboo.', '.....ooo...'],
  acide1: ['...oooo...', '.oovvvvoo.', 'ovvvgvvvvo', 'ovvgGgvvvo', 'ovvvgvvVvo', 'ovvvvvvVVo', 'ovVvvvvvvo', '.oovvvvoo.', '...oooo...'],
  acide2: ['...oooo...', '.oovvvvoo.', 'ovvvvvvgvo', 'ovVvvvgGgo', 'ovVVvvvgvo', 'ovvvvvvvvo', 'ovvvgvvVvo', '.oovvvvoo.', '...oooo...'],
  banane: ['ok........', 'oyo.......', 'oyyo......', 'oyyyo.....', 'oyyyyoo...', '.oyyyyyoo.', '.oLyyyyyyo', '..oLLyyyyk', '...ooooook'],
  boule: ['...oooo...', '.oowwwwoo.', '.owSwwwwo.', 'owSwwwwwbo', 'owwwwwwbbo', 'owwwwwbbbo', 'owwwwbbbbo', '.obbbbbbo.', '.oobbbboo.', '...oooo...'],
  cadeau: ['..oo..oo..', '.oYYooYYo.', '..oYYYYo..', 'oooooooooo', 'orRrYYrrro', 'orrrYYrrro', 'oYYYYYYYYo', 'orrrYYrrro', 'orrrYYrrao', 'oaaaYYaaao', 'oooooooooo'],
  note: ['....oo...', '....oco..', '....occo.', '....ocdco', '....oco.o', '....oco..', '....oco..', '....oco..', '.ooooco..', 'occccco..', 'ocwccco..', 'occccoo..', '.oooo....'],
  queue: ['........oo..', '......ooyyo.', '.....oyyyyo.', '....oOOyyo..', '...oOOOoo...', '..oOOdOo....', '.oOOdOo.....', 'oOOdOo......', 'oOdOo.......', '.ooo........'],
  moule: ['...oooooo...', '.oobbbbbboo.', 'obBBbbbbbbbo', 'oyyyyyyyyyyo', 'obbbbbbbbbbo', '.oobbbbbboo.', '...oooooo...'],
  carte: ['ooooooooo', 'orwwwwwwo', 'owwwwwwwo', 'owwrwrwwo', 'owrrrrrwo', 'owrrrrrwo', 'owwrrrwwo', 'owwwrwwwo', 'owwwwwwwo', 'owwwwwwro', 'ooooooooo'],
  dos: ['ooooooooo', 'obbbbbbbo', 'obdbbbdbo', 'obbbdbbbo', 'obbdbdbbo', 'obdbbbdbo', 'obbdbdbbo', 'obbbdbbbo', 'obdbbbdbo', 'obbbbbbbo', 'ooooooooo'],
  tcg: ['ooooooooo', 'offfffffo', 'ofaaaaafo', 'ofaAAaafo', 'ofaAaaafo', 'ofaaaaafo', 'offfffffo', 'ofllllffo', 'offfffffo', 'ofllfllfo', 'ooooooooo'],
  jeton: ['..oooooo..', '.owwccwwo.', 'owccccccwo', 'owcoooocwo', 'occoLLocco', 'occoLLocco', 'owcoooocwo', 'owccccccwo', '.owwccwwo.', '..oooooo..'],
  lame: ['............ooo...', '.........oooyyyo..', '....ooooossswwyo..', 'oo.oocccosssssswyo', 'oaooccccosssssssso', 'oo.oocccossssssoo.', '....oooooorrrrro..', '.........ooooo....'],
  gant: ['..o.o.o...', '.owowowo..', '.owowowo..', '.owwwwwoo.', 'oowwwwwwo.', 'owowwwwwo.', '.owwwwwwo.', '..owwwwo..', '..oCCCCo..', '..oooooo..'],
  plat: ['...oooooo...', '.oowffffwoo.', 'owwfFFffffwo', 'owffffffffwo', 'owwffffffwwo', '.oowwwwwwoo.', '...oooooo...'],
  pilule: ['..oooooooo..', '.oLaaaoBbbo.', 'oaaaaaobbbbo', 'oaaaaaobbbbo', '.oaaaaobbbo.', '..oooooooo..'],
  boulet: ['.........ff', '........f..', '....oooof..', '..oobbbboo.', '.obwwbbbbdo', 'obwwbbbbbbo', 'obwbbbbbbbo', 'obbbbbbbbbo', 'obbbbbbbbdo', '.obbbbbbddo', '..oobbddoo.', '....oooo...'],
  cage: ['..oooooo..', '.ovVvvvvo.', 'ovVvvvvvvo', 'ovvvvvvvvo', 'ooooWWoooo', 'owwwWWwwwo', 'owwwwwwwso', 'owwwwwwsso', '.owwwwsso.', '..oooooo..'],
};
const PAL = {
  chope: { o: '#3a2008', w: '#fff8e8', f: '#e8d8b0', b: '#e09a2a', c: '#ffd27a', a: '#a8621a' },
  ballon: { o: '#14161c', w: '#f4f4f6', r: '#e81e36', s: '#c4c4cc' },
  fromage: { o: '#4a2006', L: '#f0a050', c: '#d4722a', d: '#9a4a14', y: '#fff0c0', w: '#ffffff' },
  bouteille: { o: '#0e2a16', f: '#c8a060', g: '#3a9a5a', L: '#9ae0b0', d: '#1e6a3a', e: '#f4ead0', E: '#c84a3a' },
  hareng: { o: '#2a1a0a', g: '#c8a050', s: '#e8d090', y: '#9a7030', d: '#7a5a28', w: '#ffffff', k: '#111111' },
  poisson: { o: '#0a1a4a', g: '#3a7aff', s: '#8ab8ff', y: '#1a3a8a', d: '#1a3a8a', w: '#ffffff', k: '#f2698c' },
  fricadelle: { o: '#4a2a0a', b: '#e8a94a', c: '#f6cc7a', a: '#a8682a' },
  contrat: { o: '#1a1210', w: '#f4f0e6', g: '#8a8e99', R: '#d8262c' },
  plateau: { o: '#2a2a33', y: '#dfe2ea', w: '#ffffff', a: '#8a8e99', G: '#ffd83a', d: '#a8780a' },
  ventouse: { o: '#3a0a0a', r: '#d8262c', R: '#ff6a6a', b: '#8a5a2a', l: '#c08a4a' },
  eau: { o: '#1a4aa0', b: '#3a9aff', w: '#d8f0ff' },
  acide: { o: '#2a0a4a', v: '#7a2aff', V: '#4a10a8', g: '#5df08a', G: '#d0ffc0' },
  banane: { o: '#7a5a08', k: '#3a2a08', y: '#ffd83a', L: '#fff2a0' },
  boule: { o: '#5a6a8a', w: '#eef4fb', S: '#ffffff', b: '#a8bcda' },
  cadeau: { o: '#3a0a0a', r: '#d42a2e', R: '#ff7a6a', a: '#8a1a1e', Y: '#f0c040' },
  queue: { o: '#3a1204', O: '#ff7a1a', d: '#c84a0a', y: '#fff0c0' },
  moule: { o: '#0a0a14', b: '#2a2a4a', B: '#6a6a9a', y: '#ffb02e' },
  lame: { o: '#1a0a04', y: '#ffae48', w: '#e8ecf0', r: '#e0641a', c: '#7a4a2a', s: '#9a9aa8', a: '#c8c8d0' },
  gant: { o: '#0c0c0c', w: '#f0ede4', C: '#cfcabc' },
  boulet: { o: '#08070a', b: '#2a2834', w: '#6a6a7a', d: '#16141a', f: '#c8a060' },
  cage: { o: '#1a1020', v: '#8a3ad0', V: '#d0a0ff', w: '#f4f4f6', s: '#c8c8d0', W: '#ffd83a' },
};
const spr = (nom, pal = PAL[nom], cle = nom) => sprite(cle, SP[nom], pal);

// ---- Les gros objets qui tombent du ciel (zones) : plus de pixels, pas des pixels plus gros --------
const GROS = {
  cloche: () => spriteFn('gCloche', 18, 20, g => {
    R1(g, 7, 0, 4, 3, '#3a2a10'); R1(g, 8, 1, 2, 1, '#e0a020');
    const L = [[7, 4], [6, 6], [5, 8], [5, 8], [4, 10], [4, 10], [4, 10], [3, 12], [3, 12], [2, 14], [1, 16], [0, 18]];
    L.forEach(([x, w], i) => { R1(g, x, 3 + i, w, 1, '#3a2a10'); R1(g, x + 1, 3 + i, w - 2, 1, '#e0a020'); R1(g, x + 1, 3 + i, 1, 1, '#fff2a0'); R1(g, x + w - 3, 3 + i, 2, 1, '#a86a10'); });
    R1(g, 0, 15, 18, 2, '#3a2a10'); R1(g, 1, 15, 16, 1, '#a86a10'); R1(g, 7, 17, 4, 3, '#3a2a10'); R1(g, 8, 17, 2, 2, '#6a4a10');
  }),
  cadeau: () => spriteFn('gCadeau', 18, 18, g => {
    R1(g, 1, 5, 16, 13, '#3a0a0a'); R1(g, 2, 6, 14, 11, '#d42a2e'); R1(g, 2, 6, 14, 2, '#ff7a6a'); R1(g, 2, 15, 14, 2, '#8a1a1e');
    R1(g, 8, 6, 2, 11, '#f0c040'); R1(g, 2, 10, 14, 2, '#f0c040'); R1(g, 8, 6, 1, 11, '#fff2a0');
    R1(g, 3, 1, 5, 4, '#3a0a0a'); R1(g, 4, 2, 3, 2, '#f0c040'); R1(g, 10, 1, 5, 4, '#3a0a0a'); R1(g, 11, 2, 3, 2, '#f0c040'); R1(g, 7, 3, 4, 3, '#3a0a0a'); R1(g, 8, 3, 2, 2, '#fff2a0');
  }),
  plateau: () => spriteFn('gPlateau', 26, 16, g => {
    R1(g, 12, 0, 2, 2, '#2a2a33'); ovPx(g, 13, 11, 10, 10, '#2a2a33'); ovPx(g, 13, 11, 9, 9, '#dfe2ea');
    g.clearRect(0, 11, 26, 5); R1(g, 6, 4, 2, 5, '#ffffff'); R1(g, 18, 5, 2, 6, '#9aa0b0');
    R1(g, 0, 11, 26, 3, '#2a2a33'); R1(g, 1, 11, 24, 1, '#ffd83a'); R1(g, 2, 14, 22, 2, '#2a2a33'); R1(g, 3, 14, 20, 1, '#a8780a');
  }),
  chaise: () => spriteFn('gChaise', 14, 20, g => {
    R1(g, 1, 0, 5, 13, '#3a2010'); R1(g, 2, 1, 3, 12, '#c09070'); R1(g, 2, 3, 3, 1, '#8a6040'); R1(g, 2, 6, 3, 1, '#8a6040');
    R1(g, 1, 11, 13, 4, '#3a2010'); R1(g, 2, 12, 11, 2, '#c09070'); R1(g, 2, 12, 11, 1, '#e8c098');
    R1(g, 1, 14, 4, 6, '#3a2010'); R1(g, 2, 15, 2, 4, '#8a6040'); R1(g, 10, 14, 4, 6, '#3a2010'); R1(g, 11, 15, 2, 4, '#8a6040');
  }),
  meteore: () => spriteFn('gMeteore', 16, 16, g => {
    ovPx(g, 8, 8, 8, 8, '#1a0a04'); ovPx(g, 8, 8, 7, 7, '#6a3a1a'); ovPx(g, 7, 7, 5, 5, '#9a5a2a'); ovPx(g, 6, 6, 2, 2, '#c88a4a');
    R1(g, 9, 9, 3, 1, '#ffd83a'); R1(g, 11, 10, 1, 2, '#ff8a1a'); R1(g, 4, 10, 2, 1, '#ff8a1a'); R1(g, 10, 4, 1, 2, '#ffd83a');
  }),
  poulet: () => spriteFn('gPoulet', 16, 14, g => {
    R1(g, 9, 0, 3, 2, '#d8262c'); ovPx(g, 10, 5, 4, 4, '#1a3a08'); ovPx(g, 10, 5, 3, 3, '#c8ff3a'); R1(g, 14, 4, 2, 2, '#ff8a1a'); R1(g, 11, 4, 1, 1, '#111');
    ovPx(g, 7, 9, 7, 5, '#1a3a08'); ovPx(g, 7, 9, 6, 4, '#c8ff3a'); ovPx(g, 6, 9, 3, 2, '#90e020'); R1(g, 3, 7, 2, 1, '#f0ffb0');
    R1(g, 5, 13, 1, 1, '#ff8a1a'); R1(g, 9, 13, 1, 1, '#ff8a1a');
  }),
  glacon: () => spriteFn('gGlacon', 10, 22, g => {
    for (let y = 0; y < 22; y++) { const w = Math.max(1, Math.round(10 * (1 - y / 22))), x = Math.round((10 - w) / 2); R1(g, x, y, w, 1, '#3a6a9a'); if (w > 2) R1(g, x + 1, y, w - 2, 1, '#bfe8ff'); if (w > 4) R1(g, x + 1, y, 1, 1, '#ffffff'); }
  }),
  larme: () => spriteFn('gLarme', 10, 14, g => {
    for (let y = 0; y < 6; y++) { const w = 1 + y; R1(g, 5 - Math.ceil(w / 2), y, w, 1, '#1a4aa0'); }
    ovPx(g, 5, 9, 5, 5, '#1a4aa0'); ovPx(g, 5, 9, 4, 4, '#5ab8ff'); R1(g, 3, 7, 2, 2, '#ffffff'); R1(g, 4, 3, 2, 3, '#5ab8ff');
  }),
  ventouse: () => spriteFn('gVentouse', 24, 12, g => {
    R1(g, 9, 0, 6, 3, '#3a0a0a'); R1(g, 10, 0, 4, 3, '#8a5a2a');
    for (let y = 0; y < 9; y++) { const w = 10 + y * 1.6 | 0, x = 12 - (w >> 1); R1(g, x, 3 + y, w, 1, '#3a0a0a'); R1(g, x + 1, 3 + y, w - 2, 1, '#d8262c'); R1(g, x + 2, 3 + y, 2, 1, '#ff7a6a'); }
  }),
  note: c => spriteFn('gNote' + c, 14, 22, g => {
    R1(g, 9, 0, 3, 16, '#111318'); R1(g, 10, 1, 1, 15, c);
    R1(g, 10, 0, 4, 9, '#111318'); R1(g, 11, 1, 2, 2, c); R1(g, 12, 3, 1, 3, c);
    ovPx(g, 6, 16, 6, 4.5, '#111318'); ovPx(g, 6, 16, 5, 3.5, c); R1(g, 3, 15, 2, 1, '#ffffff'); R1(g, 2, 16, 1, 1, ton(c, .5));
  }),
  bloc: () => spriteFn('gBloc', 20, 20, g => {
    R1(g, 0, 0, 20, 20, '#2a1a0a'); R1(g, 1, 1, 18, 18, '#7a5030'); R1(g, 1, 1, 18, 5, '#58a838'); R1(g, 1, 1, 18, 1, '#9ae060');
    R1(g, 3, 6, 2, 2, '#58a838'); R1(g, 12, 6, 2, 3, '#58a838'); R1(g, 5, 11, 3, 3, '#4a2a14'); R1(g, 13, 14, 3, 2, '#4a2a14'); R1(g, 8, 16, 2, 2, '#a07040');
  }),
};
const chuteDe = nom => (GROS[nom] ? GROS[nom]() : null);

// ---- Les projectiles des méchants ----------------------------------------------------------
export const FORMES_ENNEMI = {
  // le disque d'un méchant (sans forme) : un vrai frisbee, à sa couleur, qui tourne
  disque(g, p, t) { poser(g, frisbee(p.couleur || '#ffd83a', img(t * 1.3 + p.x * .01, 4, 16)), p.x, p.y); },
  // la chope de la Bière : mousse, verre ambré, anse ; elle culbute
  chope(g, p) { poser(g, spr('chope'), p.x, p.y, q8(p.rot * .5)); },
  // le ballon du VAFC, rouge et blanc
  ballon(g, p) { poser(g, spr('ballon'), p.x, p.y, q4(p.rot)); },
  // un maroilles (croûte orange, pâte entamée) et ses ondes vertes qui puent
  fromage(g, p, t) {
    poser(g, spr('fromage'), p.x, p.y, q4(p.rot * .4));
    g.save(); g.globalAlpha = .8;
    for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1, y = p.y - 14 - ph * 16; PP(g, p.x - 8 + i * 6 + (Math.floor(ph * 4) % 2) * 2, y, 2, 4, ph < .5 ? '#9ae04a' : '#6ab02a'); }
    g.restore();
  },
  // la bouffée d'odeur : un nuage vert en boules de pixels, deux yeux en croix
  odeur(g, p, t) {
    g.save(); const r = p.r;
    for (let i = 0; i < 5; i++) {
      const a = t * 1.4 + i * 1.26, x = p.x + Math.cos(a) * r * .38, y = p.y + Math.sin(a) * r * .22, rr = r * (.5 + .14 * Math.sin(a * 1.7));
      g.globalAlpha = .45; ovaleP(g, x, y, rr, rr * .8, i % 2 ? '#8ad03a' : '#5aa02a');
    }
    g.globalAlpha = .75; ovaleP(g, p.x, p.y, r * .55, r * .4, '#b0f060');
    g.globalAlpha = 1; const c = '#1e3a08';
    for (const s of [-1, 1]) { const x = p.x + s * 7; PP(g, x - 2, p.y - 4, 2, 2, c); PP(g, x + 2, p.y - 4, 2, 2, c); PP(g, x, p.y - 2, 2, 2, c); PP(g, x - 2, p.y, 2, 2, c); PP(g, x + 2, p.y, 2, 2, c); }
    for (let i = 0; i < 5; i++) PP(g, p.x - 6 + i * 2 + 0, p.y + 5 + ((i + img(t, 2, 6)) % 2) * 2, 2, 2, c);
    // les petites lignes qui ondulent au-dessus
    for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; g.globalAlpha = 1 - ph; PP(g, p.x - 12 + i * 12 + (Math.floor(ph * 6) % 2) * 2, p.y - r * .6 - ph * 18, 2, 4, '#6ab02a'); }
    g.restore();
  },
  // la fricadelle lancée comme un kunaï, traînée rose
  fricadelle(g, p) {
    const a = dirP(p); g.save(); g.translate(G2(p.x), G2(p.y)); g.rotate(a);
    for (let i = 0; i < 4; i++) { g.globalAlpha = .55 - i * .12; g.fillStyle = i % 2 ? '#ff7fd0' : '#ffb0e4'; g.fillRect(-16 - i * 6, -4 + (i % 2) * 2, 6, 6 - (i % 2) * 2); }
    g.restore(); poser(g, spr('fricadelle'), p.x, p.y, a);
  },
  // la bouteille d'un buveur, verte, étiquette rouge
  bouteille(g, p) { poser(g, spr('bouteille'), p.x, p.y, q8(p.rot * .6)); },
  // un hareng saur (il frétille)
  hareng(g, p, t) { poser(g, spr('poisson', PAL.hareng, 'hareng'), p.x, p.y, dirP(p) + (img(t, 2, 14) ? .18 : -.18)); },
  poisson(g, p, t) { poser(g, spr('poisson'), p.x, p.y, dirP(p) + (img(t, 2, 14) ? .18 : -.18)); },
  // le contrat du recruteur : une feuille qui papillonne, tampon rouge
  contrat(g, p, t) { const s = Math.cos(t * 9 + p.x * .05); poser(g, spr('contrat'), p.x, p.y, q8((p.rot || 0) * .3), Math.max(.34, Math.round(Math.abs(s) * 3) / 3) * Math.sign(s || 1), 1); },
  // le plateau du majordome : cloche d'argent sur plateau doré, il tangue
  plateau(g, p, t) { poser(g, spr('plateau'), p.x, p.y, (img(t, 4, 10) - 1.5) * .12); },
  // la ventouse : manche en bois, cloche rouge, droit devant
  ventouse(g, p) { poser(g, spr('ventouse'), p.x, p.y, dirP(p)); },
  // le jet de la chasse d'eau royale : une goutte et ses gouttelettes
  eau(g, p, t) {
    const a = dirP(p), c = Math.cos(a), s = Math.sin(a);
    for (let i = 1; i <= 3; i++) { const k = (t * 6 + i * .33) % 1; g.globalAlpha = 1 - k * .7; PP(g, p.x - c * (10 + i * 6) - s * ((i % 2) * 4 - 2), p.y - s * (10 + i * 6) + c * ((i % 2) * 4 - 2), 4 - (i > 2 ? 2 : 0), 4 - (i > 2 ? 2 : 0), i % 2 ? '#3a9aff' : '#bfe6ff'); }
    g.globalAlpha = 1; poser(g, spr('eau'), p.x, p.y, a);
  },
  // une balle de fusil : douille dorée, traçante
  balle(g, p) {
    const a = dirP(p); g.save(); g.translate(G2(p.x), G2(p.y)); g.rotate(a);
    g.globalAlpha = .35; g.fillStyle = '#ffd83a'; g.fillRect(-24, -2, 14, 4); g.globalAlpha = .7; g.fillRect(-12, -2, 6, 4);
    g.globalAlpha = 1; g.fillStyle = '#3a2a08'; g.fillRect(-6, -4, 14, 8); g.fillStyle = '#c8a040'; g.fillRect(-4, -2, 8, 4);
    g.fillStyle = '#e07a3a'; g.fillRect(4, -2, 4, 4); g.fillStyle = '#fff2b0'; g.fillRect(-4, -2, 8, 2); g.restore();
  },
  // le glaire acide (violet, bulles vertes) qui goutte
  acide(g, p, t) {
    const f = img(t + p.x * .01, 2, 7); poser(g, sprite('acide' + f, SP['acide' + (f + 1)], PAL.acide), p.x, p.y);
    const k = (t * 2 + p.y * .01) % 1; g.globalAlpha = 1 - k; PP(g, p.x + 4, p.y + 10 + k * 12, 2, 4, '#5df08a'); g.globalAlpha = 1;
  },
  // la banane-boomerang
  banane(g, p) { poser(g, spr('banane'), p.x, p.y, q8(p.rot)); },
  // la lumière éteinte de Ducoe Bue : une boule noire cerclée de violet, des rayons qui tournent
  rayon(g, p, t) {
    const c = p.couleur || '#a050ff', f = img(t + p.x * .01, 3, 12), a = q8(t * 4);
    for (let i = 0; i < 4; i++) { const b = a + i * Math.PI / 2; PP(g, p.x + Math.cos(b) * (p.r + 6) - 2, p.y + Math.sin(b) * (p.r + 6) - 2, 4, 4, i % 2 ? c : '#e8d0ff'); }
    poser(g, orbe(c, p.r, f, true), p.x, p.y);
  },
  // une boule de neige qui fume
  boule(g, p, t) {
    const a = dirP(p);
    for (let i = 1; i <= 2; i++) { g.globalAlpha = .5 / i; PP(g, p.x - Math.cos(a) * (p.r + 4 + i * 6) - 2, p.y - Math.sin(a) * (p.r + 4 + i * 6) - 2 + (img(t, 2, 10) * 2), 6 - i * 2, 6 - i * 2, '#eef4fb'); }
    g.globalAlpha = 1; poser(g, spr('boule'), p.x, p.y);
  },
  // un cadeau piégé (papier rouge, ruban d'or) qui culbute
  cadeau(g, p) { poser(g, spr('cadeau'), p.x, p.y, q4(p.rot * .5)); },
  // une vraie note de musique (croche) à la couleur du tir, qui danse
  note(g, p, t) {
    const c = p.couleur || '#ffd83a', d = Math.round(Math.sin(t * 10 + p.x * .05)) * 2;
    poser(g, sprite('note' + c, SP.note, { o: '#111318', c, d: ton(c, -.35), w: '#ffffff' }), p.x, p.y + d - 4, img(t + p.x * .02, 2, 4) ? .2 : -.2);
  },
  // un tir de laser : trait de lumière, cœur blanc
  laserTir(g, p, t) {
    const c = p.couleur || '#ff2a4a', a = dirP(p);
    poser(g, spriteFn('laser' + c, 16, 5, gg => { R1(gg, 4, 0, 11, 5, c); gg.clearRect(4, 0, 2, 1); gg.clearRect(4, 4, 2, 1); R1(gg, 0, 1, 4, 3, ton(c, -.3)); R1(gg, 3, 1, 13, 3, ton(c, .35)); R1(gg, 6, 2, 10, 1, '#ffffff'); gg.clearRect(15, 0, 1, 1); gg.clearRect(15, 4, 1, 1); }), p.x, p.y, a);
  },
  // une queue du démon renard (orange, bout crème) qui tournoie
  queue(g, p, t) { poser(g, spr('queue'), p.x, p.y, q8(t * 9)); },
  // une moule (coquille bleu nuit, chair orange) qui tourne
  moule(g, p, t) { poser(g, spr('moule'), p.x, p.y, q8(t * 6)); },
  // un mot qui frappe (forme « mot|AVOIR » : le mot voyage avec la forme)
  mot(g, p) {
    const m = argF(p, 1) || p.mot || 'LE';
    g.save(); g.font = '900 14px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = G2(g.measureText(m).width + 14), x = G2(p.x - w / 2), y = G2(p.y - 10);
    g.fillStyle = '#111318'; g.fillRect(x + 4, y + 4, w, 20); g.fillRect(x - 2, y - 2, w + 4, 24);
    g.fillStyle = '#5ad83a'; g.fillRect(x, y, w, 20); g.fillStyle = '#9af07a'; g.fillRect(x, y, w, 4); g.fillStyle = '#2a8a1a'; g.fillRect(x, y + 16, w, 4);
    g.fillStyle = '#111318'; g.fillText(m, G2(p.x) + 1, y + 11); g.fillStyle = '#ffffff'; g.fillText(m, G2(p.x), y + 10);
    g.restore();
  },
  // une carte qui vole et se retourne (poker : cœur à la couleur du tir ; Kaibagrid : carte de duel)
  carte(g, p, t) {
    const c = p.couleur || '#e5384f', s = Math.cos(t * 9 + p.x * .03), duel = c === '#f0e8d0';
    const face = duel ? sprite('tcg', SP.tcg, { o: '#1a1020', f: c, a: '#8a3ad0', A: '#d0a0ff', l: '#8a7a5a' })
      : sprite('carte' + c, SP.carte, { o: '#111318', w: '#f4f4f6', r: c });
    const dos = sprite('dos' + (duel ? 'd' : ''), SP.dos, duel ? { o: '#1a1020', b: '#5a2a1a', d: '#c8a060' } : { o: '#111318', b: '#c42a40', d: '#ffd83a' });
    poser(g, s >= 0 ? face : dos, p.x, p.y, q8(t * 3 + p.y * .01), Math.max(.34, Math.round(Math.abs(s) * 3) / 3), 1);
  },
  // un jeton de casino qui roule
  jeton(g, p, t) { const c = p.couleur || '#c42a40', s = Math.cos(t * 9 + p.x * .03); poser(g, sprite('jeton' + c, SP.jeton, { o: '#111318', w: '#f4f4f6', c, L: ton(c, .45) }), p.x, p.y, 0, Math.max(.2, Math.round(Math.abs(s) * 5) / 5), 1); },
  // une lame du chaos : lame recourbée incandescente, chaîne au bout (chez l'hôte)
  lame(g, p, t) {
    if (p.ancre) {
      const ax = p.ancre.x, ay = p.ancre.y - 40, n = Math.max(1, Math.round(Math.hypot(p.x - ax, p.y - ay) / 8));
      for (let i = 0; i <= n; i++) PP(g, ax + (p.x - ax) * i / n - 2, ay + (p.y - ay) * i / n - 2, 4, 4, i % 2 ? '#7a4a2a' : '#3a1a0a');
    }
    for (let i = 0; i < 3; i++) { const b = t * 7 + i * 2.1, k = (t * 3 + i / 3) % 1; g.globalAlpha = 1 - k; PP(g, p.x + Math.cos(b) * 14, p.y + Math.sin(b) * 8 - k * 10, 2, 4, k < .4 ? '#ffd83a' : '#ff7a1a'); }
    g.globalAlpha = 1; poser(g, spr('lame'), p.x, p.y, q8(t * 16));
  },
  // un sabre laser rouge lancé qui tournoie (Vador) : poignée grise, lame et cœur blanc
  sabre(g, p, t) {
    const c = p.couleur || '#ff3a3a', a = t * 11 + p.x * .01;
    g.save(); g.translate(G2(p.x), G2(p.y)); g.rotate(a);
    g.globalAlpha = .35; g.fillStyle = c; g.fillRect(-30, -5, 50, 10);
    g.globalAlpha = 1; g.fillRect(-26, -3, 44, 6); g.fillStyle = ton(c, .55); g.fillRect(-24, -2, 40, 4); g.fillStyle = '#ffffff'; g.fillRect(-22, -1, 36, 2);
    g.fillStyle = '#111318'; g.fillRect(18, -4, 14, 8); g.fillStyle = '#8a8e99'; g.fillRect(20, -2, 10, 4); g.fillStyle = '#c9ccd4'; g.fillRect(20, -2, 10, 2); g.fillStyle = '#2a2a33'; g.fillRect(24, -2, 2, 4);
    g.restore();
  },
  // un gant blanc de vieux cartoon qui tourne
  gant(g, p, t) { poser(g, spr('gant'), p.x, p.y, q4(t * 10)); },
  // un tir d'envahisseur : l'éclair en zigzag de l'arcade (deux images)
  pixel(g, p, t) {
    const c = p.couleur || '#58d854', f = img(t, 2, 12), X = G2(p.x), Y = G2(p.y);
    g.fillStyle = '#05030a'; g.fillRect(X - 6, Y - 10, 12, 20);
    for (let i = 0; i < 4; i++) { g.fillStyle = i ? c : '#d8ffd0'; g.fillRect(X - 4 + (((i + f) % 2) ? 4 : 0), Y - 8 + i * 4, 4, 4); }
  },
  // un plat de Remingo : assiette blanche, la sauce à la couleur du tir
  plat(g, p, t) { const c = p.couleur || '#e05a2a'; poser(g, sprite('plat' + c, SP.plat, { o: '#5a5048', w: '#ece8e0', f: c, F: ton(c, .45) }), p.x, p.y, q8(t * 12)); },
  // une gélule en deux couleurs (forme « pilule|#f4f4f4 » : la seconde couleur voyage avec)
  pilule(g, p, t) { const a = p.couleur || '#e04040', b = argF(p, 1) || p.couleur2 || '#f0d020'; poser(g, sprite('pil' + a + b, SP.pilule, { o: '#2a1020', a, L: ton(a, .55), b, B: ton(b, .55) }), p.x, p.y, q8(dirP(p) + t * 6)); },
  // un boulet noir et sa mèche qui crépite
  boulet(g, p, t) {
    poser(g, spr('boulet'), p.x, p.y);
    const f = img(t, 3, 18); PP(g, p.x + 9 + (f === 1 ? 2 : 0), p.y - 14 - (f === 2 ? 2 : 0), 4, 4, ['#ffd83a', '#ff6a1a', '#ffffff'][f]);
    if (f === 2) PP(g, p.x + 14, p.y - 16, 2, 2, '#ffd83a');
  },
  // une boule d'énergie : frange qui crépite, cœur blanc, petite traînée
  energie(g, p, t) {
    const c = p.couleur || '#ffe060', a = dirP(p), v = Math.hypot(p.vx || 0, p.vy || 0), f = img(t + p.x * .01, 3, 14);
    if (v > 20) for (let i = 1; i <= 3; i++) { g.globalAlpha = .55 - i * .13; const d = p.r * .8 + i * 7, w = Math.max(2, p.r * .9 - i * 3); PP(g, p.x - Math.cos(a) * d - w / 2, p.y - Math.sin(a) * d - w / 2, w, w, i === 1 ? ton(c, .4) : c); }
    g.globalAlpha = 1; poser(g, orbe(c, p.r, f), p.x, p.y);
  },
  // le pneu-boum d'Usoprat : un pneu qui roule, mèche allumée
  pneu(g, p, t) {
    const f = img(t, 4, 14), R = Math.max(8, Math.round(p.r / 2));
    poser(g, spriteFn('pneu' + R + f, 2 * R + 2, 2 * R + 2, gg => {
      const C = R + 1; ovPx(gg, C, C, R + 1, R + 1, '#050505'); ovPx(gg, C, C, R, R, '#2a2a2e');
      for (let i = 0; i < 10; i++) { const b = i / 10 * TAU + f * TAU / 40; R1(gg, Math.round(C + Math.cos(b) * (R - 1.5)) - 1, Math.round(C + Math.sin(b) * (R - 1.5)) - 1, 2, 2, '#4a4a52'); }
      ovPx(gg, C, C, R * .55, R * .55, '#111114'); ovPx(gg, C, C, R * .4, R * .4, '#8a8e99'); ovPx(gg, C - 1, C - 1, R * .18, R * .18, '#c9ccd4');
    }), p.x, p.y);
    const s = img(t, 3, 18); PP(g, p.x - 2, p.y - p.r - 8, 2, 6, '#c8a060'); PP(g, p.x - 2 + (s - 1) * 2, p.y - p.r - 12, 4, 4, ['#ffd83a', '#ff6a1a', '#ffffff'][s]);
  },
  // la capsule de Kaibagrid (une cage à monstre lancée)
  cage(g, p) { poser(g, spr('cage'), p.x, p.y, q8(p.rot * .5)); },
};

// ---- Les zones au sol ------------------------------------------------------------------------
// La marque (toujours lisible) : la zone pâle, le remplissage qui dit le temps, un bord de
// tirets de pixels qui tournent et clignote en blanc juste avant le coup.
export const IMPACT = .6;
function marque(g, x, y, r, c, k, t) {
  const ry = r * .45;
  g.globalAlpha = .12 + .05 * Math.sin(t * 20); ovaleP(g, x, y, r, ry, ton(c, -.45));
  g.globalAlpha = .1; ovaleP(g, x, y, r * .78, ry * .78, c); g.globalAlpha = .1; ovaleP(g, x, y, r * .5, ry * .5, ton(c, .35));
  g.globalAlpha = .3; ovaleP(g, x, y, r * k, ry * k, c);
  g.globalAlpha = .95; const n = Math.max(16, Math.round(r * .5)), d = Math.floor(t * 10);
  g.fillStyle = k > .75 && Math.floor(t * 16) % 2 ? '#ffffff' : c;
  for (let i = 0; i < n; i++) if ((i + d) % 3) { const a = i / n * TAU; g.fillRect(G2(x + Math.cos(a) * r) - 2, G2(y + Math.sin(a) * ry) - 1, 4, 2); }
  g.globalAlpha = 1;
}
// un trait de pixels d'un point à un autre (cœur plus clair si demandé)
function trait(g, xa, ya, xb, yb, ep, c, coeur) {
  const n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya) / 2));
  for (let s = 0; s <= n; s++) { const px = xa + (xb - xa) * s / n, py = ya + (yb - ya) * s / n; PP(g, px - ep / 2, py - 1, ep, 2, c); if (coeur) PP(g, px - ep / 4, py - 1, Math.max(2, ep / 2), 2, coeur); }
}
// des fissures qui partent du centre (longueur selon k), graine fixe
function fissures(g, x, y, r, k, c, graine, n = 6, ry = .45) {
  for (let i = 0; i < n; i++) {
    let a = i / n * TAU + hasard(graine + i) * .8, px = x, py = y;
    const L = r * k * (.6 + .4 * hasard(graine + i * 3));
    for (let s = 0; s < L; s += 4) {
      a += (hasard(graine + i * 31 + s) - .5) * .7;
      px += Math.cos(a) * 4; py += Math.sin(a) * 4 * ry;
      PP(g, px - 2, py - 1, 4, 2, '#120a06'); PP(g, px - 2, py - 3, 2, 2, c);
    }
  }
}
// un objet qui tombe du ciel et touche le sol à k = 1 ; son ombre grandit
function chute(g, s, x, y, k, haut = 260, da = 0) {
  if (!s) return;
  const h = haut * (1 - k) * (1 - k), w = s.width * tailleE(s);
  g.globalAlpha = .2 + .4 * k; ovaleP(g, x, y, w * (.3 + .3 * k), w * .14 * (.4 + .6 * k), '#05030a'); g.globalAlpha = 1;
  if (k > .12) poser(g, s, x + da * (1 - k) * haut * .5, y - s.height * tailleE(s) / 2 - h);
}
// des éclats qui volent à l'impact (u : temps depuis le coup)
function debris(g, x, y, r, u, c1, c2, graine, n = 10) {
  g.globalAlpha = Math.max(0, 1 - u / IMPACT);
  for (let i = 0; i < n; i++) { const a = hasard(graine + i) * Math.PI, v = 120 + hasard(graine + i * 7) * 160; PP(g, x + Math.cos(a) * r * .6 * (hasard(i + graine * 3) - .5) * 2 + Math.cos(a) * v * u * .4, y - Math.sin(a) * v * u + 500 * u * u, 4, 4, i % 2 ? c1 : c2); }
  g.globalAlpha = 1;
}
// un éclair en zigzag, de haut en bas (graine : la forme du zigzag)
function foudre(g, x, y0, y1, c, graine, ep) {
  let px = x; const n = 8, h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const nx = i === n - 1 ? x : x + (hasard(graine * 13 + i) - .5) * 40;
    trait(g, px, y0 + i * h, nx, y0 + (i + 1) * h, ep, c, ep > 4 ? '#ffffff' : null);
    px = nx;
  }
}
// un nuage d'orage en pixels
function nuage(g, x, y, w, c1, c2) {
  ovaleP(g, x - w * .45, y + 4, w * .45, w * .26, c1); ovaleP(g, x + w * .4, y + 4, w * .5, w * .26, c1); ovaleP(g, x, y - 4, w * .55, w * .34, c1);
  ovaleP(g, x - w * .1, y - 10, w * .3, w * .14, c2);
}
// une flaque qui bout (acide, bave, eau) : palette [fond, clair, bulle]
function flaque(g, x, y, r, k, t, pal, graine) {
  const rr = r * (.35 + .55 * k);
  g.globalAlpha = .75; ovaleP(g, x, y, rr, rr * .42, pal[0]); ovaleP(g, x + rr * .35, y - 2, rr * .5, rr * .2, pal[0]);
  ovaleP(g, x - rr * .3, y + 2, rr * .45, rr * .2, pal[0]);
  g.globalAlpha = .9; ovaleP(g, x - rr * .2, y - rr * .08, rr * .35, rr * .1, pal[1]);
  for (let i = 0; i < 4; i++) { const ph = (t * 1.5 + hasard(graine + i)) % 1, bx = x + (hasard(graine + i * 5) - .5) * rr * 1.3, by = y + (hasard(graine + i * 9) - .5) * rr * .5; g.globalAlpha = 1 - ph; PP(g, bx - 2, by - ph * 10 - 2, ph > .7 ? 6 : 4, ph > .7 ? 2 : 4, pal[2]); }
  g.globalAlpha = 1;
}

// Les thèmes des zones rondes : g, x, y (le sol), r, couleur, k (0 → 1 : le temps),
// t, u (null avant le coup ; sinon le temps depuis le coup, pour l'image d'impact)
const ZR = {
  // une gélule qui tombe : seulement son ombre, qui se resserre
  gelule(g, x, y, r, c, k, t, u) { if (u === null) { g.globalAlpha = .2 + .4 * k; ovaleP(g, x, y, r * (.9 - .45 * k), r * (.4 - .2 * k), '#0c0814'); } },
  // le sol se fend (piétinement, saut-écrasement, coup de poing au sol)
  seisme(g, x, y, r, c, k, t, u) {
    fissures(g, x, y, r, u === null ? k * .9 : 1, c, x * .7 + y * 1.3, 6);
    if (u !== null) debris(g, x, y - 6, r, u, c, '#5a4a3a', x + y);
  },
  // le mégaphone : des ondes de son qui se resserrent, des « ! » qui sautent
  cri(g, x, y, r, c, k, t, u) {
    if (u === null) {
      for (let i = 0; i < 3; i++) { const ph = (t * 1.3 + i / 3) % 1, rr = r * (1.25 - .95 * ph); g.globalAlpha = ph; const n = Math.max(12, Math.round(rr * .4)); g.fillStyle = c; for (let j = 0; j < n; j++) if (j % 2) { const a = j / n * TAU; g.fillRect(G2(x + Math.cos(a) * rr) - 2, G2(y + Math.sin(a) * rr * .45) - 2, 4, 4); } }
      g.globalAlpha = 1; const b = Math.abs(Math.sin(t * 9)) * 8;
      for (const s of [-1, 1]) { const ex = x + s * r * .45, ey = y - 34 - b; PP(g, ex - 4, ey - 4, 8, 20, '#111318'); PP(g, ex - 2, ey - 2, 4, 10, c); PP(g, ex - 2, ey + 10, 4, 4, c); }
    } else { g.globalAlpha = 1 - u / IMPACT; const rr = r * (.6 + u * 3); g.fillStyle = '#ffffff'; for (let j = 0; j < 24; j++) { const a = j / 24 * TAU; g.fillRect(G2(x + Math.cos(a) * rr) - 3, G2(y + Math.sin(a) * rr * .45) - 3, 6, 6); } g.globalAlpha = 1; }
  },
  // la foudre : un nuage d'orage s'assombrit au-dessus, puis l'éclair
  eclair(g, x, y, r, c, k, t, u) {
    const ny = y - 200; g.globalAlpha = .55 + .45 * (u === null ? k : 1);
    nuage(g, x, ny, 30 + 14 * (u === null ? k : 1), '#2a2440', '#5a5480'); g.globalAlpha = 1;
    if (u === null) {
      const f = Math.floor(t * 20); for (let i = 0; i < 3; i++) PP(g, x + (hasard(f + i) - .5) * r * 1.5, y + (hasard(f * 3 + i) - .5) * r * .6, 4, 2, i ? c : '#ffffff');
      if (k > .82 && f % 3 === 0) foudre(g, x, ny + 8, y, c, f, 2);
    } else {
      g.globalAlpha = Math.max(0, 1 - u / IMPACT); foudre(g, x, ny + 8, y, c, Math.floor(t * 24), 8);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; trait(g, x, y, x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .3, 4, c, '#ffffff'); }
      g.globalAlpha = 1;
    }
  },
  // un tir de laser du ciel : un viseur qui se resserre, puis la colonne de lumière
  laser(g, x, y, r, c, k, t, u) {
    if (u === null) {
      const d = r * (1.3 - .65 * k), b = Math.floor(t * 12) % 2 ? '#ffffff' : c;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { PP(g, x + sx * d - (sx > 0 ? 8 : 0), y + sy * d * .45 - 1, 10, 2, b); PP(g, x + sx * d - 1, y + sy * d * .45 - (sy > 0 ? 6 : 0), 2, 8, b); }
      PP(g, x - 2, y - 2, 4, 4, b);
    } else {
      g.globalAlpha = Math.max(0, 1 - u / IMPACT);
      PP(g, x - 10, y - 320, 20, 320, c); PP(g, x - 6, y - 320, 12, 320, ton(c, .5)); PP(g, x - 2, y - 320, 4, 320, '#ffffff');
      ovaleP(g, x, y, r * .7, r * .3, c); ovaleP(g, x, y, r * .4, r * .16, '#ffffff'); g.globalAlpha = 1;
    }
  },
  // l'acide (violet, bulles vertes), la bave (vert), l'eau (geyser)
  acide(g, x, y, r, c, k, t, u) { flaque(g, x, y, r, u === null ? k : 1, t, ['#5a1ab0', '#a070ff', '#5df08a'], x); if (u !== null) debris(g, x, y - 4, r, u, '#7a2aff', '#5df08a', x); },
  bave(g, x, y, r, c, k, t, u) { flaque(g, x, y, r, u === null ? k : 1, t, ['#3a9a1a', '#b0ff7a', '#e0ffc0'], y); if (u !== null) debris(g, x, y - 4, r, u, c, '#e0ffc0', y); },
  geyser(g, x, y, r, c, k, t, u) {
    if (u === null) {
      flaque(g, x, y, r, k, t, ['#1a6ad0', '#7ac0ff', '#ffffff'], x);
      for (let i = 0; i < 2; i++) { const ph = (t * 1.4 + i / 2) % 1; g.globalAlpha = 1 - ph; const n = 18; g.fillStyle = '#bfe6ff'; for (let j = 0; j < n; j += 2) { const a = j / n * TAU; g.fillRect(G2(x + Math.cos(a) * r * ph) - 2, G2(y + Math.sin(a) * r * ph * .45) - 1, 4, 2); } }
      g.globalAlpha = 1;
    } else {
      const H = 170 * Math.min(1, u * 9), w = r * .35;
      g.globalAlpha = Math.max(0, 1 - u / IMPACT * .7);
      PP(g, x - w, y - H, w * 2, H, '#3a9aff'); PP(g, x - w * .55, y - H, w * 1.1, H, '#9ad8ff');
      for (let i = 0; i < 6; i++) PP(g, x - w + ((i * 7 + Math.floor(t * 30)) % (w * 2)), y - H + i * H / 6, 4, 6, '#ffffff');
      ovaleP(g, x, y - H, w * 1.3, 10, '#d8f0ff'); debris(g, x, y - H, w * 2, u, '#bfe6ff', '#3a9aff', x, 8);
      g.globalAlpha = 1;
    }
  },
  // la ventouse géante qui descend du ciel
  piston(g, x, y, r, c, k, t, u) {
    const s = chuteDe('ventouse'), kk = u === null ? k : 1, h = 230 * (1 - kk) * (1 - kk), yb = y - s.height * tailleE(s) - h + (u === null ? 0 : 4);
    g.globalAlpha = .2 + .4 * kk; ovaleP(g, x, y, r * (.35 + .35 * kk), r * .15, '#05030a'); g.globalAlpha = 1;
    if (kk > .1) { PP(g, x - 6, yb - 400, 12, 402, '#3a0a0a'); PP(g, x - 4, yb - 400, 8, 400, '#8a5a2a'); PP(g, x - 4, yb - 400, 2, 400, '#c08a4a'); poser(g, s, x, yb + s.height, 0, u === null ? 1 : 1.15, u === null ? 1 : .8); }
    if (u !== null) debris(g, x, y - 4, r, u, '#ff6a6a', '#ffffff', x, 8);
  },
  // un objet qui tombe : plateau, cadeau, cloche, chaise, poulet radioactif, glaçon, larme
  plateau(g, x, y, r, c, k, t, u) { tombe(g, 'plateau', x, y, r, c, k, u); },
  cadeau(g, x, y, r, c, k, t, u) { tombe(g, 'cadeau', x, y, r, c, k, u); if (u !== null) debris(g, x, y - 10, r, u, '#f0c040', '#d42a2e', x); },
  cloche(g, x, y, r, c, k, t, u) { tombe(g, 'cloche', x, y, r, c, k, u); if (u !== null) { g.globalAlpha = 1 - u / IMPACT; for (let i = 0; i < 3; i++) { const rr = r * (.5 + u * 2.5 + i * .25); g.fillStyle = c; for (let j = 0; j < 20; j += 2) { const a = j / 20 * TAU; g.fillRect(G2(x + Math.cos(a) * rr) - 2, G2(y - 20 + Math.sin(a) * rr * .45) - 2, 4, 4); } } g.globalAlpha = 1; } },
  chaise(g, x, y, r, c, k, t, u) { tombe(g, 'chaise', x, y, r, c, k, u); if (u !== null) debris(g, x, y - 8, r, u, '#c09070', '#3a2010', x); },
  poulet(g, x, y, r, c, k, t, u) {
    g.globalAlpha = .25 + .2 * Math.sin(t * 14); ovaleP(g, x, y, r * .8, r * .35, '#c8ff3a'); g.globalAlpha = 1;
    tombe(g, 'poulet', x, y, r, c, k, u); if (u !== null) debris(g, x, y - 8, r, u, '#c8ff3a', '#ffffff', y);
  },
  note(g, x, y, r, c, k, t, u) {
    const kk = u === null ? k : 1; chute(g, GROS.note(c), x, y, kk, 240);
    if (u !== null) { g.globalAlpha = 1 - u / IMPACT; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; poser(g, sprite('note' + c, SP.note, { o: '#111318', c, d: ton(c, -.35), w: '#ffffff' }), x + Math.cos(a) * (14 + u * 160), y - 30 - Math.abs(Math.sin(a)) * u * 120); } g.globalAlpha = 1; }
  },
  larme(g, x, y, r, c, k, t, u) {
    if (u === null) chute(g, chuteDe('larme'), x, y, k, 240);
    else { flaque(g, x, y, r, 1 - u / IMPACT, t, ['#1a6ad0', '#7ac0ff', '#ffffff'], x); debris(g, x, y - 4, r, u, '#5ab8ff', '#ffffff', x, 8); }
  },
  // le blizzard : des flocons qui tourbillonnent, le givre qui prend, un glaçon qui tombe
  blizzard(g, x, y, r, c, k, t, u) {
    g.globalAlpha = .35; ovaleP(g, x, y, r * (.3 + .6 * (u === null ? k : 1)), r * .4 * (.3 + .6 * (u === null ? k : 1)), '#dff6ff'); g.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { const a = t * 2.4 + i / 6 * TAU, fx = x + Math.cos(a) * r * .85, fy = y - 20 + Math.sin(a) * r * .35 - (i % 3) * 14; PP(g, fx - 4, fy - 1, 8, 2, '#ffffff'); PP(g, fx - 1, fy - 4, 2, 8, '#ffffff'); PP(g, fx - 1, fy - 1, 2, 2, c); }
    if (u === null) chute(g, chuteDe('glacon'), x, y, k, 230);
    else debris(g, x, y - 6, r, u, '#ffffff', '#9fe8ff', x, 12);
  },
  // l'astéroïde : un rocher en feu qui tombe en biais
  meteore(g, x, y, r, c, k, t, u) {
    const kk = u === null ? k : 1;
    if (u === null && kk > .12) {
      const h = 260 * (1 - kk) * (1 - kk), mx = x + h * .6, my = y - 32 - h;
      for (let i = 1; i <= 5; i++) { const f = (Math.floor(t * 20) + i) % 2; g.globalAlpha = .9 - i * .15; PP(g, mx + i * 9 - 6 + f * 2, my - i * 15 - 6, 14 - i * 2, 14 - i * 2, i < 2 ? '#ffffff' : i < 3 ? '#ffd83a' : '#ff6a1a'); }
      g.globalAlpha = 1;
    }
    chute(g, u === null ? chuteDe('meteore') : null, x, y, kk, 260, 1.2);
    if (u !== null) { fissures(g, x, y, r, 1, '#ff8a1a', x + y, 7); debris(g, x, y - 6, r, u, '#ff6a1a', '#6a3a1a', y, 12); }
  },
  // une bombe : le cercle d'explosion à pointes, puis la boule de feu
  bombe(g, x, y, r, c, k, t, u) {
    if (u === null) {
      const b = Math.floor(t * (6 + k * 14)) % 2 ? '#ffffff' : c;
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .5, r0 = r * .25, r1 = r * (.4 + .5 * k); trait(g, x + Math.cos(a) * r0, y + Math.sin(a) * r0 * .45, x + Math.cos(a) * r1, y + Math.sin(a) * r1 * .45, 2, i % 2 ? b : c); }
    } else {
      const v = 1 - u / IMPACT, rr = r * (.5 + u * 2.2);
      g.globalAlpha = v; ovaleP(g, x, y - rr * .25, rr, rr * .7, '#ff6a1a'); ovaleP(g, x, y - rr * .28, rr * .72, rr * .5, '#ffd83a'); ovaleP(g, x, y - rr * .3, rr * .4, rr * .28, '#ffffff');
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; PP(g, x + Math.cos(a) * rr * 1.05 - 4, y - rr * .25 + Math.sin(a) * rr * .72 - 4, 8, 8, i % 2 ? '#ff6a1a' : '#3a2a2a'); }
      g.globalAlpha = 1;
    }
  },
  // une entaille de lame : deux traits fins qui se croisent, puis le vrai coup
  lame(g, x, y, r, c, k, t, u) {
    const a0 = hasard(x * .13 + y) * .6 - .3, L = r * 1.05;
    for (let i = 0; i < 2; i++) {
      const a = (i ? -.55 : .55) + a0, dx = Math.cos(a) * L, dy = Math.sin(a) * L * .45;
      if (u === null) { const e = k * 2; g.globalAlpha = .4 + .6 * k; trait(g, x - dx * Math.min(1, e), y - dy * Math.min(1, e) - 8, x + dx * Math.min(1, e), y + dy * Math.min(1, e) - 8, 2, Math.floor(t * 14) % 2 && k > .75 ? '#ffffff' : c); }
      else { g.globalAlpha = Math.max(0, 1 - u / IMPACT); const s = 1 + u * 1.5; trait(g, x - dx * s, y - dy * s - 8, x + dx * s, y + dy * s - 8, 10 * (1 - u / IMPACT) + 2, c, '#ffffff'); }
    }
    g.globalAlpha = 1;
  },
  // la colère du Spartiate : le sol se fend, des flammes lèchent le bord
  sparte(g, x, y, r, c, k, t, u) {
    fissures(g, x, y, r, u === null ? k : 1, '#ff8a1a', x + 3 * y, 9);
    const n = 14, kk = u === null ? k : 1 - u / IMPACT;
    for (let i = 0; i < n; i++) { const a = i / n * TAU, h = (8 + 18 * kk) * (.6 + .4 * hasard(i + Math.floor(t * 12))), fx = x + Math.cos(a) * r, fy = y + Math.sin(a) * r * .45; PP(g, fx - 4, fy - h, 8, h, '#ff3a1a'); PP(g, fx - 2, fy - h * .7, 4, h * .7, '#ffd83a'); }
    if (u !== null) debris(g, x, y - 6, r, u, '#ff6a1a', '#ffd83a', x, 14);
  },
};
// l'objet qui tombe, puis écrasé au sol un instant
function tombe(g, nom, x, y, r, c, k, u) {
  const s = chuteDe(nom); if (!s) return;
  if (u === null) chute(g, s, x, y, k);
  else { g.globalAlpha = Math.max(0, 1 - u / IMPACT); poser(g, s, x, y - s.height * tailleE(s) * .425, 0, 1.15, .85); g.globalAlpha = 1; }
}
// le genre d'une zone, d'après le mot qu'elle crie (ou donné par le chapitre)
const GENRE_ZONE = {
  'PROMO !': 'cri', 'SERVI !': 'plateau', 'eau': 'geyser', 'piston': 'piston', 'BLURP !': 'acide', 'POULET RADIOACTIF !': 'poulet',
  'HO HO !': 'cadeau', 'BLIZZARD !': 'blizzard', 'DONG !': 'cloche', 'BAVE !': 'bave', 'BZZZT !': 'laser', 'ÉCLAIR DE GRAMMAIRE !': 'eclair',
  'SNIF !': 'larme', '♪ !': 'note', 'SPARTE !': 'sparte', 'CHAISE !': 'chaise', 'ZAP !': 'eclair', 'BOUM !': 'bombe', 'KABOUUUM !': 'bombe',
  'SLASH !': 'lame', 'TRANCHÉ !': 'lame', 'TCHAK !': 'lame', 'ASTÉROÏDE !': 'meteore',
};
export const genreZone = texte => GENRE_ZONE[texte] || 'seisme';
// Une zone ronde (centre au sol x, y ; rayon r) lancée à t0 pour `duree` secondes :
// la marque, puis le thème ; l'image d'impact reste IMPACT secondes après le coup.
export function zoneRondeAttaque(g, x, y, r, c, t0, duree, genre, t) {
  const k = Math.max(0, Math.min(1, (t - t0) / duree)), u = t - t0 - duree;
  if (u > IMPACT) return;
  g.save();
  if (u < 0) marque(g, x, y, r, c, k, t);
  try { (ZR[genre] || ZR.seisme)(g, x, y, r, c, k, t, u >= 0 ? u : null); if (u >= 0) eclatCoup(g, x, y, r, c, u, genre); } catch (e) { }
  g.restore();
}

// Les bandes (rectangles au sol) : même idée. horiz : la bande est plus large que haute.
const ZB = {
  // FINAL FLASH : un fil de lumière et des arcs électriques, puis le faisceau jaune à éclairs
  flash(g, B, c, k, t, u, o) {
    const [x0, y0, x1, y1] = B, cy = (y0 + y1) / 2, h = y1 - y0, f = Math.floor(t * 18), elec = o.elec !== false;
    if (u === null) {
      g.globalAlpha = .5 + .5 * k; PP(g, x0, cy - 1 - k * 3, x1 - x0, 2 + k * 6, f % 2 ? '#ffffff' : c);
      if (elec) for (let a = 0; a < 3; a++) { let px = x0, py = cy; g.globalAlpha = k; for (let s = 0; px < x1; s++) { const nx = px + 24, ny = cy + (hasard(f * 7 + a * 101 + s) - .5) * h * .9; trait(g, px, py, nx, ny, 2, a ? c : '#ffffff'); px = nx; py = ny; } }
      else for (let i = 0; i < 14; i++) { const ph = (t * .9 + i / 14) % 1; g.globalAlpha = k * (1 - ph); PP(g, x0 + ((i * 97) % (x1 - x0)) + ph * 60, cy + (hasard(i) - .5) * h * .8, 6, 4, i % 3 ? c : '#ffffff'); }
    } else {
      const v = Math.max(0, 1 - u / IMPACT); g.globalAlpha = v;
      for (let x = x0; x < x1; x += 8) { const j = hasard(x * .1 + f) * 8; PP(g, x, y0 - 6 - j, 8, h + 12 + j * 2, c); }
      PP(g, x0, y0 + h * .2, x1 - x0, h * .6, ton(c, .5)); PP(g, x0, cy - h * .12, x1 - x0, h * .24, '#ffffff');
      if (elec) for (let a = 0; a < 4; a++) { let px = x0, py = y0 + (a % 2 ? h : 0); for (let s = 0; px < x1; s++) { const nx = px + 30, ny = (a % 2 ? y1 : y0) + (hasard(f * 3 + a * 57 + s) - .5) * 40; trait(g, px, py, nx, ny, 4, '#ffffff', null); px = nx; py = ny; } }
      g.globalAlpha = 1;
    }
  },
  // le rayon bonbon : des vermicelles qui filent, puis un faisceau rayé rose et blanc
  bonbon(g, B, c, k, t, u) {
    const [x0, y0, x1, y1] = B, h = y1 - y0, C = ['#ff7fd0', '#ffffff', '#7af0c8', '#ffd83a', '#a070ff'];
    if (u === null) { for (let i = 0; i < 24; i++) { const x = x0 + ((i * 53 + t * 140) % (x1 - x0)), y = y0 + 4 + hasard(i) * (h - 8); g.globalAlpha = k; PP(g, x, y, 6, 2, C[i % 5]); } }
    else { g.globalAlpha = Math.max(0, 1 - u / IMPACT); PP(g, x0, y0, x1 - x0, h, '#ff7fd0'); for (let x = x0 - h + ((t * 120) % 24); x < x1; x += 24) for (let s = 0; s < h; s += 2) PP(g, x + s, y0 + s, 8, 2, '#ffffff'); }
    g.globalAlpha = 1;
  },
  // les gélules qui pleuvent dans la colonne
  pilule(g, B, c, k, t, u) {
    const [x0, y0, x1, y1] = B, cx = (x0 + x1) / 2, h = y1 - y0, s = sprite('pil' + c + '#f4f4f4', SP.pilule, { o: '#2a1020', a: c, L: ton(c, .55), b: '#f4f4f4', B: '#ffffff' });
    if (u === null) for (let i = 0; i < 4; i++) { const y = y0 - 60 + ((t * 260 + i * (h + 60) / 4) % (h + 60)); g.globalAlpha = .5 + .5 * k; poser(g, s, cx + (i % 2 ? 10 : -10), y, Math.PI / 2 + (i % 2 ? .4 : -.4)); }
    else { g.globalAlpha = Math.max(0, 1 - u / IMPACT); PP(g, x0 + 6, y0, x1 - x0 - 12, h, c); PP(g, cx - 6, y0, 12, h, '#ffffff'); }
    g.globalAlpha = 1;
  },
  // le mur de blocs : les blocs tombent du ciel sur la rangée
  blocs(g, B, c, k, t, u) {
    const [x0, y0, x1, y1] = B, s = chuteDe('bloc');
    if (u === null) for (let x = x0 + 20; x < x1; x += 40) { const h = 280 * (1 - k) * (1 - k); g.globalAlpha = .3 + .3 * k; PP(g, x - 18, y0 + 4, 36, 30, '#05030a'); g.globalAlpha = 1; if (k > .15) poser(g, s, x, y0 + 20 - h); }
    else debris(g, (x0 + x1) / 2, y0 + 20, (x1 - x0) / 2, u, '#7a5030', '#58a838', x0);
  },
  // la carte qui se referme : de grandes cartes se dressent le long du bord
  carte(g, B, c, k, t, u) {
    const [x0, y0, x1, y1] = B, w = x1 - x0, s = sprite('dosd', SP.dos, { o: '#1a1020', b: '#5a2a1a', d: '#c8a060' }), haut = s.height * tailleE(s);
    for (let y = y0 + 20; y < y1; y += 34) {
      const kk = u === null ? k : 1, x = x0 + w / 2;
      g.globalAlpha = u === null ? .4 + .6 * k : Math.max(0, 1 - u / IMPACT);
      poser(g, s, x + (hasard(y) - .5) * w * .5, y - haut * .5 * kk, 0, Math.max(1, w / 30), Math.max(.2, kk));
    }
    g.globalAlpha = 1;
  },
  // la mèche de la bombe : l'étincelle court le long de la croix, puis les flammes
  meche(g, B, c, k, t, u, o) {
    const [x0, y0, x1, y1] = B, horiz = x1 - x0 >= y1 - y0, bx = o.cx ?? (x0 + x1) / 2, by = o.cy ?? (y0 + y1) / 2, f = Math.floor(t * 16);
    if (u === null) {
      for (const s of [-1, 1]) {
        const L = horiz ? (s > 0 ? x1 - bx : bx - x0) : (s > 0 ? y1 - by : by - y0), d = L * k;
        for (let e = 0; e < L; e += 8) { const px = horiz ? bx + s * e : bx, py = horiz ? by : by + s * e; PP(g, px - 2, py - 2, 4, 4, e < d ? '#3a2a2a' : '#c8a060'); }
        const sx = horiz ? bx + s * d : bx, sy = horiz ? by : by + s * d;
        PP(g, sx - 4, sy - 4, 8, 8, f % 2 ? '#ffd83a' : '#ffffff'); PP(g, sx - 2 + (f % 3 - 1) * 6, sy - 8, 4, 4, '#ff6a1a');
      }
    } else {
      g.globalAlpha = Math.max(0, 1 - u / IMPACT); const hh = horiz ? y1 - y0 : x1 - x0;
      for (let e = horiz ? x0 : y0; e < (horiz ? x1 : y1); e += 12) {
        const j = hasard(e + f) * hh * .3;
        if (horiz) { PP(g, e, y0 - j, 12, hh + 2 * j, '#ff3a1a'); PP(g, e, y0 + hh * .2, 12, hh * .6, '#ffd83a'); PP(g, e, y0 + hh * .4, 12, hh * .2, '#ffffff'); }
        else { PP(g, x0 - j, e, hh + 2 * j, 12, '#ff3a1a'); PP(g, x0 + hh * .2, e, hh * .6, 12, '#ffd83a'); PP(g, x0 + hh * .4, e, hh * .2, 12, '#ffffff'); }
      }
      g.globalAlpha = 1;
    }
  },
  // la charge de la bête : des chevrons qui filent vers la cible, de la poussière
  charge(g, B, c, k, t, u, o) {
    const [x0, y0, x1, y1] = B, cy = (y0 + y1) / 2, h = y1 - y0, d = o.dir || 1;
    if (u === null) {
      for (let x = x0 + ((t * 160 * d) % 40 + 40) % 40; x < x1; x += 40) { g.globalAlpha = .4 + .6 * k; const b = d > 0 ? x : x1 - (x - x0); for (let s = 0; s < h * .35; s += 2) { PP(g, b - s * d * .6, cy - s, 6, 2, c); PP(g, b - s * d * .6, cy + s, 6, 2, c); } }
      for (let i = 0; i < 6; i++) { const ph = (t * 1.8 + i / 6) % 1; g.globalAlpha = (1 - ph) * k; PP(g, x0 + hasard(i) * (x1 - x0), y1 - 6 - ph * 18, 6 + ph * 6, 4, '#a89878'); }
    } else { g.globalAlpha = Math.max(0, 1 - u / IMPACT); for (let x = x0; x < x1; x += 10) PP(g, x, cy - h * .3 + hasard(x) * h * .2, 10, h * .4, x % 20 ? '#a89878' : '#d8c8a8'); }
    g.globalAlpha = 1;
  },
  // le Susano parfait : l'ombre de la lame au sol, la lame qui se forme au-dessus et descend,
  // puis elle s'abat : entaille lumineuse qui noircit, fissures (l'onde : eclatBande)
  susano(g, B, c, k, t, u) {
    const [x0, y0, x1, y1] = B, cx = (x0 + x1) / 2, w = Math.min(84, (x1 - x0) * .3), H = y1 - y0;
    if (u === null) {
      g.globalAlpha = .22 + .4 * k;
      for (let y = y0 + 8; y < y1 - 6; y += 2) { const f = (y - y0) / H, hw = w * .4 * (f > .85 ? (1 - f) / .15 : 1); PP(g, cx - hw, y, hw * 2, 2, (y >> 1) % 2 ? ton(c, -.8) : ton(c, -.65)); }
      const lev = (1 - k) * 150 + 26;
      dessinerLameSusano(g, cx, y0 - 120 - lev, cx, y1 - 10 - lev, w, c, .25 + .65 * k * k, t);
    } else {
      const v = Math.max(0, 1 - u / IMPACT);
      PP(g, cx - 8, y0 + 4, 16, H - 8, ton(c, -.8));
      g.globalAlpha = v; PP(g, cx - 4, y0 + 4, 8, H - 8, '#ffffff'); PP(g, cx - 8, y0 + 4, 2, H - 8, ton(c, .4)); PP(g, cx + 6, y0 + 4, 2, H - 8, ton(c, .4));
      g.globalAlpha = 1; for (let y = y0 + 40; y < y1 - 20; y += 90) fissures(g, cx, y, Math.min(90, w * .9), 1, c, y + cx, 4, .7);
      dessinerLameSusano(g, cx, y0 - 120 + 8 * Math.sin(Math.min(1, u * 8) * Math.PI), cx, y1 - 10, w, c, v, t);
    }
    g.globalAlpha = 1;
  },

  // le crocodile (tic-tac) : deux mâchoires dentées se referment sur la ligne
  croc(g, B, c, k, t, u) {
    const [x0, y0, x1, y1] = B, cy = (y0 + y1) / 2, h = y1 - y0, kk = u === null ? k * k : 1, ouv = (h / 2 + 26) * (1 - kk);
    g.globalAlpha = u === null ? .55 + .45 * k : Math.max(0, 1 - u / IMPACT);
    for (const s of [-1, 1]) {
      const yb = cy + s * ouv;
      PP(g, x0, s < 0 ? yb - 26 : yb, x1 - x0, 26, ton(c, -.35)); PP(g, x0, s < 0 ? yb - 22 : yb + 4, x1 - x0, 14, c);
      for (let x = x0 + (s < 0 ? 0 : 12); x < x1; x += 24) PP(g, x + 6, s < 0 ? yb - 18 : yb + 8, 6, 4, ton(c, .3));
      for (let x = x0 + (s < 0 ? 0 : 12); x < x1; x += 24) for (let d = 0; d < 12; d += 2) PP(g, x + d / 2, s < 0 ? yb + d : yb - d - 2, 12 - d, 2, '#f4f0e0');
    }
    if (u === null) { const ex = x0 + 60; PP(g, ex - 10, cy - ouv - 40, 20, 14, ton(c, -.35)); PP(g, ex - 6, cy - ouv - 36, 12, 8, '#ffd83a'); PP(g, ex - 2, cy - ouv - 36, 4, 8, '#111318'); }
    g.globalAlpha = 1;
  },
  // GURA GURA : l'air se fend comme une vitre, des fêlures blanches, puis l'onde
  gura(g, B, c, k, t, u) {
    const [x0, y0, x1, y1] = B, cy = (y0 + y1) / 2, cx = (x0 + x1) / 2, h = y1 - y0, kk = u === null ? k : 1;
    for (const s of [-1, 1]) {
      let px = cx, py = cy;
      for (let i = 0; i < 40 && Math.abs(px - cx) < (x1 - x0) / 2 * kk; i++) {
        const nx = px + s * 24, ny = cy + (hasard(i * 11 + s * 3 + cx) - .5) * h * .9;
        trait(g, px, py, nx, ny, 4, '#2a2a40', null); trait(g, px, py - 2, nx, ny - 2, 2, c, null);
        if (i % 3 === 1) trait(g, nx, ny, nx + s * 10, ny + (hasard(i + 5) > .5 ? 1 : -1) * h * .45, 2, c, null);
        px = nx; py = ny;
      }
    }
    if (u === null) { for (let i = 0; i < 6; i++) { const f = Math.floor(t * 10) + i; g.globalAlpha = k; PP(g, cx + (hasard(f) - .5) * (x1 - x0) * kk, cy + (hasard(f * 3) - .5) * h, 4, 4, '#ffffff'); } }
    else { const v = Math.max(0, 1 - u / IMPACT); g.globalAlpha = v * .7; PP(g, x0, y0, x1 - x0, h, '#ffffff'); g.globalAlpha = v; for (let i = 0; i < 3; i++) { const yy = cy + (i - 1) * h * .5 * (1 + u * 4); PP(g, x0, yy - 2, x1 - x0, 4, c); } }
    g.globalAlpha = 1;
  },
};
const GENRE_BANDE = { 'EN GÂTEAU !': 'bonbon', 'PILULE !': 'pilule', 'BLOCS !': 'blocs', 'CARTE !': 'carte', 'BOUM !': 'meche', 'CHARGE !': 'charge', 'TRANCHÉ !': 'susano', 'FLASH !': 'flash', 'CROC !': 'croc', 'CRAC !': 'gura' };
export const genreBande = texte => GENRE_BANDE[texte] || 'flash';
// Une bande au sol [x0, y0, x1, y1] : la marque (fond, bord en tirets), puis le thème
export function bandeAttaque(g, B, c, t0, duree, genre, t, o = {}) {
  const k = Math.max(0, Math.min(1, (t - t0) / duree)), u = t - t0 - duree;
  if (u > IMPACT) return;
  const [x0, y0, x1, y1] = B;
  g.save();
  if (u < 0) {
    g.globalAlpha = .1 + .2 * k + (k > .8 ? Math.sin(t * 40) * .06 : 0); PP(g, x0, y0, x1 - x0, y1 - y0, c);
    g.globalAlpha = .95; g.fillStyle = k > .75 && Math.floor(t * 16) % 2 ? '#ffffff' : c; const d = Math.floor(t * 20) * 2 % 12;
    for (let x = x0 + d; x < x1 - 4; x += 12) { g.fillRect(G2(x), G2(y0), 6, 2); g.fillRect(G2(x), G2(y1) - 2, 6, 2); }
    for (let y = y0 + d; y < y1 - 4; y += 12) { g.fillRect(G2(x0), G2(y), 2, 6); g.fillRect(G2(x1) - 2, G2(y), 2, 6); }
    g.globalAlpha = 1;
  }
  try { (ZB[genre] || ZB.flash)(g, B, c, k, t, u >= 0 ? u : null, o); if (u >= 0) eclatBande(g, B, c, u, genre); } catch (e) { }
  g.restore();
}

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

// ---- La lame du Susano (capitaine ch. 9, Gardien ch. 2) ------------------------------------
// Une grande épée d'énergie translucide, peinte une fois par taille et par couleur : pommeau à
// gemme, poignée tressée tenue par une main spectrale, garde recourbée, lame large au
// tranchant blanc, gorge sombre à runes, pointe. Couchée vers +x (la pointe à droite).
function lameSusanoSprite(c, L, W) {
  L = Math.max(48, Math.round(L / 8) * 8); W = Math.max(8, Math.round(W / 2) * 2);
  const H = Math.round(W * 1.9) + 2, cy = H / 2;
  return spriteFn('susano' + c + L + 'x' + W, L, H, g => {
    const O = ton(c, -.72), D = ton(c, -.38), B = c, Lt = ton(c, .38), LL = ton(c, .72);
    const px = (x, y, col, a) => { g.globalAlpha = a; g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    const pom = Math.max(4, Math.round(W * .45)), poi = Math.round(W * 1.05), gw = Math.max(3, Math.round(W * .28)), b0 = pom + poi + gw, pt = Math.round(W * 1.3);
    for (let x = b0; x < L; x++) {
      const hw = x > L - pt ? (W / 2) * (L - x) / pt : W / 2;
      for (let y = Math.floor(cy - hw - 1); y <= Math.ceil(cy + hw); y++) {
        const d = (y + .5 - cy) / Math.max(.6, hw), ad = Math.abs(d);
        if (ad > 1.15) continue;
        if (ad > .9) px(x, y, O, .95);
        else if (ad > .72) px(x, y, d < 0 ? '#ffffff' : LL, .95);
        else if (ad < .14) px(x, y, (x - b0) % 14 < 2 ? '#ffffff' : D, .72);
        else if (ad < .26 && d < 0) px(x, y, LL, .78);
        else px(x, y, d < 0 ? Lt : B, d < 0 ? .72 : .62);
      }
    }
    const gh = Math.round(W * .95), g0 = pom + poi;
    for (let x = g0; x < b0; x++) for (let y = Math.round(cy - gh); y < Math.round(cy + gh); y++) {
      const e = Math.abs(y + .5 - cy) / gh;
      if (e > .7 && (x - g0) < (e - .7) / .3 * gw) continue;
      px(x, y, x === g0 || x === b0 - 1 || e > .9 ? O : y < cy ? Lt : D, .95);
    }
    const ph = Math.max(2, Math.round(W * .22));
    for (let x = pom; x < g0; x++) for (let y = Math.round(cy - ph); y < Math.round(cy + ph); y++)
      px(x, y, y === Math.round(cy - ph) || y === Math.round(cy + ph) - 1 ? O : (x + y) % 4 < 2 ? D : B, .95);
    const mx = pom + Math.round(poi * .25), mw = Math.max(4, Math.round(poi * .5)), mh = Math.max(3, Math.round(W * .5));
    for (let x = mx; x < mx + mw; x++) for (let y = Math.round(cy - mh); y < Math.round(cy + mh); y++) {
      const ex = (x + .5 - mx - mw / 2) / (mw / 2), ey = (y + .5 - cy) / mh, r2 = ex * ex + ey * ey; if (r2 > 1) continue;
      px(x, y, r2 > .7 ? O : (x - mx) % Math.max(3, Math.round(mw / 4)) === 0 ? D : ey < 0 ? LL : Lt, .62);
    }
    for (let x = 0; x < pom; x++) for (let y = Math.round(cy - pom / 2); y < Math.round(cy + pom / 2); y++) {
      const d = Math.abs(x + .5 - pom / 2) + Math.abs(y + .5 - cy); if (d > pom / 2) continue;
      px(x, y, d > pom / 2 - 1.2 ? O : d < pom / 5 ? '#ffffff' : Lt, .95);
    }
  });
}
// pose la lame du pommeau (xa, ya) à la pointe (xb, yb), large de « larg » : sa lueur additive,
// un reflet qui file le long de la lame, des flammèches au bord (a : opacité, t : le temps)
export function dessinerLameSusano(g, xa, ya, xb, yb, larg, c, a, t) {
  if (a <= 0) return;
  const L = Math.hypot(xb - xa, yb - ya), s = lameSusanoSprite(c, L / 2, larg / 2), W = s.height * 2, ang = Math.atan2(yb - ya, xb - xa);
  g.save(); g.translate(G2(xa), G2(ya)); g.rotate(ang);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 3; i >= 1; i--) { g.globalAlpha = a * .08; g.fillStyle = c; g.fillRect(L * .25, -larg * .32 - i * 6, L * .72, larg * .64 + i * 12); }
  g.restore();
  g.globalAlpha = a; g.imageSmoothingEnabled = false; g.drawImage(s, 0, -W / 2, s.width * 2, W);
  g.globalCompositeOperation = 'lighter';
  const f = (t * .9) % 1, xr = L * (.3 + .62 * f); g.globalAlpha = a * .7 * Math.sin(f * Math.PI); g.fillStyle = '#ffffff'; g.fillRect(G2(xr), -larg * .25, 4, larg * .5);
  const fr = Math.floor(t * 12);
  for (let i = 0; i < 10; i++) { const h = hasard(fr * 5 + i), x = L * (.3 + .62 * hasard(i * 7 + fr)); g.globalAlpha = a * .8 * (1 - h); g.fillStyle = i % 2 ? '#ffffff' : ton(c, .5); g.fillRect(G2(x), G2((i % 2 ? -1 : 1) * (larg * .26 + 2 + h * 12)), 2, 4); }
  g.restore();
}

// ---- La finition : volume, ombre au sol, lueur, traînée, éclats du coup, sons ----------
// Le volume des sprites en caractères, calculé une fois à leur création : reflet chaud sur le
// bord haut-gauche, ombre propre froide en bas à droite, dégradé de haut en bas (lumière
// chaude, ombre froide : le décalage de teinte), et contour sélectif (côté lumière, le
// contour prend la teinte sombre de la matière au lieu du noir).
const CHAUD = [255, 236, 190], FROID = [36, 30, 92];
const melange = (a, b, k) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * k));
function ombrerSprite(c) {
  const w = c.width, h = c.height; if (w < 4 || h < 4) return;
  const g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), s = im.data, d = new Uint8ClampedArray(s);
  const A = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : s[(y * w + x) * 4 + 3];
  const L = i => .3 * s[i] + .59 * s[i + 1] + .11 * s[i + 2];
  const bord = (x, y) => !A(x, y) || L((y * w + x) * 4) < 40;
  let y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A(x, y)) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (!s[i + 3]) continue;
    if (L(i) < 40) {
      if (!A(x - 1, y) || !A(x, y - 1)) for (const [dx, dy] of [[1, 0], [0, 1]]) if (A(x + dx, y + dy) && !bord(x + dx, y + dy)) { const j = ((y + dy) * w + x + dx) * 4, q = melange([s[j], s[j + 1], s[j + 2]], FROID, .62); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; break; }
      continue;
    }
    const v = (y - y0) / Math.max(1, y1 - y0), p = [s[i], s[i + 1], s[i + 2]];
    let q = v < .5 ? melange(p, CHAUD, (.5 - v) * .18) : melange(p, FROID, (v - .5) * .34);
    if (bord(x - 1, y) || bord(x, y - 1)) q = melange(q, CHAUD, .32);
    else if (bord(x + 1, y) || bord(x, y + 1)) q = melange(q, FROID, .3);
    d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2];
  }
  im.data.set(d); g.putImageData(im, 0, 0);
}
// l'ombre portée au sol : un ovale en dégradé (paliers de plus en plus clairs, tramé au bord)
function ombreSol(r) {
  const rx = Math.max(4, Math.min(22, Math.round(r / 2))), ry = Math.max(2, Math.round(rx * .4));
  return spriteFn('ombre' + rx, rx * 2, ry * 2, g => {
    for (let y = 0; y < ry * 2; y++) for (let x = 0; x < rx * 2; x++) {
      const d = Math.hypot((x + .5 - rx) / rx, (y + .5 - ry) / ry); if (d >= 1) continue;
      const a = d < .45 ? .4 : d < .7 ? .28 : d < .88 ? .16 : ((x + y) % 2 ? .1 : 0);
      if (a) { g.fillStyle = `rgba(16,10,44,${a})`; g.fillRect(x, y, 1, 1); }
    }
  });
}
// une lueur en paliers (à poser en mode « lighter ») : pas une boule floue, des anneaux nets
export function lueur(c, r) {
  r = Math.max(4, Math.min(48, Math.round(r / 2)));
  return spriteFn('lueur' + c + r, r * 2, r * 2, g => {
    const [R, G, B] = RGB(c);
    for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
      const d = Math.hypot(x + .5 - r, y + .5 - r) / r; if (d >= 1) continue;
      const a = Math.round((1 - d) ** 2.4 * .6 * 6) / 6; if (a > 0) { g.fillStyle = `rgba(${R},${G},${B},${a})`; g.fillRect(x, y, 1, 1); }
    }
  });
}
function poserLueur(g, c, r, x, y, a) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; poser(g, lueur(c, r), x, y); g.restore(); }
// les tirs qui brillent (énergie, laser, magie…) et la couleur de leur lueur
const BRILLE = { energie: 1, rayon: .9, laserTir: 1, sabre: 1, pixel: .8, note: .7, acide: .6, eau: .45, cage: .6, boulet: .35, pneu: .35, lame: .5, queue: .5 };
const COUL_LUEUR = { boulet: '#ff8a2a', pneu: '#ff8a2a', lame: '#ff7a1a', queue: '#ff9a2a', rayon: '#a050ff', acide: '#7af07a', eau: '#6ac8ff', cage: '#c890ff', bouteille: '#9ae0b0', mot: '#5ad83a' };
const SANS_TRAINEE = { cadeau: 1, plat: 1, moule: 1, plateau: 1, chope: 1, fromage: 1, ventouse: 1, fricadelle: 1, hareng: 1, odeur: 1, mot: 1, bouteille: 1, contrat: 1 };
// sous le tir : son ombre au sol, sa traînée, sa lueur
function finitionAvant(g, p, fk, t) {
  const vx = p.vx || 0, vy = p.vy || 0, sp = Math.hypot(vx, vy), b = BRILLE[fk] || 0, c = COUL_LUEUR[fk] || p.couleur || '#ffd83a', r = p.r || 9;
  poser(g, ombreSol(r * 1.6), p.x, p.y + 52 + r * .4);
  // la traînée : à la couleur du tir, elle s'affine et s'estompe vers l'arrière (pas pour
  // les objets lourds et lents : cadeaux, plats, moules…)
  if (sp > 60 && !SANS_TRAINEE[fk]) {
    const ux = vx / sp, uy = vy / sp, L = r * (b ? 3.4 : 2.4), n = Math.ceil(L / 3), cs = [ton(c, .45), c, ton(c, -.2)];
    g.save(); if (b) g.globalCompositeOperation = 'lighter';
    for (let i = 1; i <= n; i++) { const f = i / n, s = Math.max(2, r * 1.1 * (1 - f)), d = r * .4 + i * 3; g.globalAlpha = (b ? .5 : .32) * (1 - f) ** 1.4; PP(g, p.x - ux * d - s / 2, p.y - uy * d - s / 2, s, s, cs[Math.min(2, Math.floor(f * 3))]); }
    g.restore();
  }
  if (b) poserLueur(g, c, r * 2.5, p.x, p.y, b * (.5 + .2 * Math.sin(t * 14 + p.x * .05)));
}
// sur le tir : des étincelles qui scintillent
function finitionApres(g, p, fk, t) {
  const b = BRILLE[fk]; if (!b) return;
  const r = p.r || 9, f = Math.floor(t * 12);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 2; i++) {
    const h = hasard(f * 3 + i * 17 + Math.round(p.x * .1)), a = h * TAU, d = r * (.8 + hasard(f + i * 5) * .9), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
    g.globalAlpha = b; PP(g, x - 1, y - 1, 2, 2, '#ffffff'); g.globalAlpha = b * .6; PP(g, x - 4, y - 1, 2, 2, COUL_LUEUR[fk] || p.couleur); PP(g, x + 2, y - 1, 2, 2, COUL_LUEUR[fk] || p.couleur); PP(g, x - 1, y - 4, 2, 2, COUL_LUEUR[fk] || p.couleur); PP(g, x - 1, y + 2, 2, 2, COUL_LUEUR[fk] || p.couleur);
  }
  g.restore();
}
// la fumée qui se dissipe : des bouffées en paliers (sombre froid, clair, reflet)
// une volute de fumée à la couleur de l'attaque : quelques pixels tramés, irréguliers, qui
// s'étirent en montant et se dissipent (k : 0 au coup, 1 à la fin)
function volute(g, x, y, c, k, graine) {
  if (k >= 1) return;
  const a = (k < .15 ? k / .15 : 1) * (1 - k), ts = [ton(c, .55), ton(c, .2), ton(c, -.25)];
  for (let i = 0; i < 7; i++) {
    const h1 = hasard(graine + i * 13), h2 = hasard(graine * 3 + i * 7);
    const px = x + (h1 - .5) * 14 * (1 + k * 1.5) + Math.sin(k * 6 + i) * 4 * k, py = y - i * 3 - k * 26 + (h2 - .5) * 6;
    if ((i + Math.floor(k * 10)) % 3 === 2 && k > .4) continue;     // la trame : des trous qui grandissent
    g.globalAlpha = a * (i < 3 ? .8 : .55); PP(g, px, py, i % 3 ? 2 : 4, 2, ts[i % 3]);
  }
}
// les éclats d'un coup, petits (2-4 px) et dans le thème : roche, cristal, note, plume, étoile
const ECLATS = { eclair: 'cristal', laser: 'cristal', flash: 'cristal', gura: 'cristal', blizzard: 'cristal', larme: 'goutte', geyser: 'goutte', acide: 'goutte', bave: 'goutte',
  note: 'note', cloche: 'etoile', cri: 'etoile', sparte: 'etoile', cadeau: 'etoile', bonbon: 'etoile', poulet: 'plume', chaise: 'roche', plateau: 'etoile', susano: 'cristal', lame: 'cristal' };
function eclats(g, x, y, r, u, c, genre, graine, n) {
  const v = Math.max(0, 1 - u / IMPACT), sorte = ECLATS[genre] || 'roche', cl = ton(c, .5), cf = ton(c, -.4);
  for (let i = 0; i < n; i++) {
    const a = hasard(graine + i) * Math.PI, vit = 90 + hasard(graine + i * 7) * 150, d0 = (hasard(i + graine * 3) - .5) * r;
    const px = x + d0 + Math.cos(a) * vit * u * .5, py = y - Math.sin(a) * vit * u + (sorte === 'plume' ? 60 : 380) * u * u;
    g.globalAlpha = v;
    if (sorte === 'cristal') { PP(g, px, py - 2, 2, 6, cl); PP(g, px, py, 2, 2, '#ffffff'); }
    else if (sorte === 'goutte') { PP(g, px, py, 2, 4, cl); PP(g, px, py + 2, 2, 2, cf); }
    else if (sorte === 'note') { PP(g, px, py, 4, 2, c); PP(g, px + 2, py - 6, 2, 6, c); }
    else if (sorte === 'plume') { PP(g, px + Math.sin(u * 12 + i) * 4, py, 2, 4, '#f4f4f0'); PP(g, px + Math.sin(u * 12 + i) * 4, py + 4, 2, 2, cl); }
    else if (sorte === 'etoile') { const f = (i + Math.floor(u * 16)) % 2; PP(g, px, py, 2, 2, '#ffffff'); if (f) { PP(g, px - 2, py, 2, 2, cl); PP(g, px + 2, py, 2, 2, cl); PP(g, px, py - 2, 2, 2, cl); PP(g, px, py + 2, 2, 2, cl); } }
    else { PP(g, px, py, i % 3 ? 2 : 4, 2, i % 2 ? cf : ton(c, -.15)); PP(g, px, py, 2, 2, i % 2 ? ton(c, -.15) : cl); }
  }
  g.globalAlpha = 1;
}
// les gros coups ont une lueur additive et un anneau plus marqué
const ENERGIE_COUP = { eclair: 1, laser: 1, flash: 1, bombe: 1, meteore: 1, sparte: 1, meche: 1, bonbon: 1, gura: .6, susano: .7, note: .6 };
// l'éclat d'un coup rond : flash, anneaux de choc, débris, fumée (u : temps depuis le coup)
function eclatCoup(g, x, y, r, c, u, genre) {
  const v = Math.max(0, 1 - u / IMPACT), graine = Math.round(x * .37 + y * .11), en = ENERGIE_COUP[genre] || 0;
  g.save();
  if (u < .08) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75 * (1 - u / .08); ovaleP(g, x, y, r * 1.05, r * .47, '#ffffff'); g.globalCompositeOperation = 'source-over'; }
  if (en) poserLueur(g, ton(c, .2), r * 2, x, y - r * .2, en * v * .8);
  for (const [k, e] of [[1, 1], [.62, .55]]) {
    const R = r * (.55 + u / IMPACT * 1.25 * k), n = Math.max(14, Math.round(R * .55)); g.globalAlpha = v * e;
    for (let i = 0; i < n; i++) if (i % 4 !== 3) { const a = i / n * TAU; PP(g, x + Math.cos(a) * R - 2, y + Math.sin(a) * R * .45 - 1, 4, 2, i % 2 ? '#ffffff' : ton(c, .45)); }
  }
  const nv = r > 70 ? 5 : r > 45 ? 3 : 2;
  for (let i = 0; i < nv; i++) { const a = hasard(graine + i) * TAU, d = r * (.35 + .45 * hasard(graine + i * 3)); volute(g, x + Math.cos(a) * d, y + Math.sin(a) * d * .45, c, u / IMPACT, graine + i * 31); }
  eclats(g, x, y - 6, r, u, c, genre, graine + 5, r > 45 ? 9 : 6);
  g.restore();
}
// l'éclat d'un coup en bande : flash, lignes de choc qui s'écartent, fumée, débris
function eclatBande(g, B, c, u, genre) {
  const [x0, y0, x1, y1] = B, w = x1 - x0, h = y1 - y0, horiz = w >= h, v = Math.max(0, 1 - u / IMPACT), en = ENERGIE_COUP[genre] || 0, graine = Math.round(x0 * .3 + y0 * .7);
  g.save();
  if (u < .08) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6 * (1 - u / .08); PP(g, x0, y0, w, h, '#ffffff'); g.globalCompositeOperation = 'source-over'; }
  if (en) { g.save(); g.globalCompositeOperation = 'lighter'; for (let s = 3; s >= 1; s--) { g.globalAlpha = en * v * .14; if (horiz) PP(g, x0, y0 - s * 10, w, h + s * 20, ton(c, .2)); else PP(g, x0 - s * 10, y0, w + s * 20, h, ton(c, .2)); } g.restore(); }
  const e = u / IMPACT * 46; g.globalAlpha = v * .9;
  if (horiz) for (let x = x0; x < x1; x += 16) { PP(g, x, y0 - 6 - e, 8, 2, '#ffffff'); PP(g, x + 8, y1 + 4 + e, 8, 2, ton(c, .45)); }
  else for (let y = y0; y < y1; y += 16) { PP(g, x0 - 6 - e, y, 2, 8, '#ffffff'); PP(g, x1 + 4 + e, y + 8, 2, 8, ton(c, .45)); }
  const n = Math.min(14, Math.max(3, Math.round((horiz ? w : h) / 70)));
  for (let i = 0; i < n; i++) {
    const f = (i + .5) / n, px = horiz ? x0 + f * w : (x0 + x1) / 2 + (hasard(graine + i) - .5) * w * .6, py = horiz ? (y0 + y1) / 2 + (hasard(graine + i) - .5) * h * .6 : y0 + f * h;
    if (i % 2 === 0) volute(g, px, py, c, u / IMPACT, graine + i * 31);
    eclats(g, px, py, 30, u, c, genre, graine + i * 9, 3);
  }
  g.restore();
}
// les sons d'une attaque : au départ (télégraphe) et au coup, avec les sons du jeu. Plusieurs
// zones lancées ensemble (une par joueur) ne font qu'un son.
const SONS_ATTAQUE = {
  eclair: ['charge', 'stun'], laser: ['charge', 'hack'], meteore: ['bjWhoosh', 'bjExplosion'], bombe: [null, 'bjExplosion'], cloche: [null, 'bell'], note: [null, 'bell'],
  acide: [null, 'splat'], bave: [null, 'splat'], poulet: [null, 'splat'], larme: [null, 'splat'], geyser: ['vent', 'splat'], lame: ['swish', 'swish'], sparte: ['roar', null],
  blizzard: ['vent', null], cri: ['roar', null], chaise: ['bjWhoosh', null], plateau: ['bjWhoosh', null], cadeau: ['bjWhoosh', null], piston: [null, 'wall'],
  flash: ['charge', 'special'], susano: ['susanoo', 'swish'], croc: ['rlTic', 'roar'], gura: ['charge', 'stun'], meche: ['bjTension', 'bjExplosion'], charge: ['roar', 'skid'],
  bonbon: ['charge', 'superthrow'], pilule: [null, 'splat'], blocs: ['rlChute', null], carte: ['bjCarte', 'bjCarte'],
};
const dernierSon = new Map();
export function sonAttaque(genre, coup) {
  const k = (SONS_ATTAQUE[genre] || [])[coup ? 1 : 0]; if (!k) return;
  const n = performance.now(); if (n - (dernierSon.get(k) || 0) < 120) return;
  dernierSon.set(k, n); son(k);
}

// (exporté pour les planches d'essai)
export { dessinerProjectile as dessinerTir };
function dessinerProjectile(g, p) {
  const fk = p.forme && String(p.forme).split('|')[0];
  if (p.camp !== 'ennemi' && fk && (FORMES_PROJ[fk] || FORMES_ENNEMI[fk])) { (FORMES_PROJ[fk] || FORMES_ENNEMI[fk])(g, p, M.temps); return; }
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
  // un tir de méchant : sa forme en pixel art (FORMES_ENNEMI d'abord : « note », « carte »…
  // y sont uniques), sinon un frisbee à sa couleur
  const f = fk && (FORMES_ENNEMI[fk] || FORMES_PROJ[fk]);
  try { finitionAvant(g, p, fk, M.temps); (f || FORMES_ENNEMI.disque)(g, p, M.temps); finitionApres(g, p, fk, M.temps); } catch (e) { }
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

// attirer les joueurs vers un point (aspiration, trou noir) : le joueur local ici, les coéquipiers
// en ligne le reçoivent dans la photo (coop.js) et le subissent chez eux
export function attirer(x, y, force, dt) {
  if (!M.attNet || M.attNet.length > 8) M.attNet = [];
  M.attNet.push([Math.round(x), Math.round(y), Math.round(force)]);
  for (const j of M.joueurs) {
    if (j.mort || j.distant || j.dashT > 0) continue;
    const dx = x - j.x, dy = y - j.y, n = Math.hypot(dx, dy) || 1;
    if (n < 30) continue;
    const b = M.salle.bornes;
    j.x = Math.max(b[0], Math.min(b[2], j.x + dx / n * force * dt));
    j.y = Math.max(b[1], Math.min(b[3], j.y + dy / n * force * dt));
  }
}
