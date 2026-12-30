// ---------------------------------------------------------------------------
// LA COOP EN LIGNE DU MODE HISTOIRE (de 2 à 12 joueurs).
//
// L'hôte fait tourner le chapitre, comme en solo : ennemis, dégâts, scripts,
// dialogues. Chaque coéquipier lui envoie ses gestes (où il est, où il vise,
// quand il lance, dashe, déclenche l'ultime, parle) et reçoit, quinze fois par
// seconde, une photo du monde qu'il dessine avec le même moteur de dessin.
//
// Le coéquipier calcule lui-même sa position (aucun délai sur ses propres
// déplacements) ; tout le reste fait foi chez l'hôte. Les phases à un seul
// joueur (le duel contre Don Kirkito : la visée puis le match) sont jouées par
// l'hôte, les autres le regardent faire sur un écran d'attente.
// ---------------------------------------------------------------------------
import { M, pantin, creerJoueur, majJoueur, gesteDistant, dasher, eclat, onde, dirClavier, sourisMonde, MAX_COOP, POUV } from './moteur.js';
import { pvDe, nettoyerPv, debloquerPouvoir, slotTouche, POUVOIRS, pret } from './pouvoirs.js';
import { ModeLibre } from '../core/mode-libre.js';
import { heberger, rejoindre, envoyerA } from '../reseau/groupe.js';
import { persoHeros, portraitHeros } from './heros-hd.js';
import { prechargerPerso } from '../render/hd/persos-hd.js';
import { C, QUI } from './contexte.js';
import { etatDecor, poserEtatDecor } from './decors-hd/index.js';
import { apparenceComplete } from './machines.js';
import { statsEffectives, sauver, DIFFICULTES } from './sauvegarde.js';
import { OBJETS } from './donnees/objets.js';
import { SALLES as SALLES1, DESSINS_PROPS, recevoirDon } from './chapitre1.js';
import { SALLES as SALLES2 } from './chapitre2.js';
import { SALLES as SALLES3 } from './chapitre3.js';
import { SALLES as SALLES4 } from './chapitre4.js';
import { SALLES as SALLES5 } from './chapitre5.js';
import { SALLES as SALLES6 } from './chapitre6.js';
import { SALLES as SALLES7 } from './chapitre7.js';
import { SALLES as SALLES8 } from './chapitre8.js';
import { SALLES as SALLES9 } from './chapitre9.js';
import { SALLES as SALLES10 } from './chapitre10.js';
const SALLES = { ...SALLES1, ...SALLES2, ...SALLES3, ...SALLES4, ...SALLES5, ...SALLES6, ...SALLES7, ...SALLES8, ...SALLES9, ...SALLES10 };
import {
  UI_ETAT, ecran, el, echapper, fermerEcrans, toast, objectif, barreBoss, modeCine, fondu, titreSalle,
  ligneSpectateur, hud, majHud, couches, VOTE, voterDialogue, SPECTATEUR, PASSE, voterPasse,
  voterChoix, choixSpectateur, CHOIX_SPECTATEUR, bilanEquipe, DIFFUSER,
} from './ui.js';
import { impact, mortBossInvite } from './cinema.js';
import { Mouse } from '../game/state.js';
import { sfx } from '../audio/audio.js';
import { SANDWICH_NET, recevoirSandwich, ouvrirCuisine } from './sandwich.js';

export const COOP = { role: null, G: null, lien: null, equipe: [], monId: null, hote: '', phase: null, vaisseau: false };
const r2 = v => Math.round(v * 100) / 100;

// ---- Les apparences : un numéro par perso composé, envoyé une fois ---------------
const APPS = new Map(), APPS_VUS = new Map();
let nApps = 0;
function appId(p) {
  if (p.ck && !p.hd) return 'ck:' + p.ck;
  const a = p.hd && p.hd.apparence;
  if (!a) return null;
  const cle = JSON.stringify(a);
  if (!APPS.has(cle)) { APPS.set(cle, ++nApps); COOP.G && COOP.G.diffuser({ t: 'app', id: nApps, app: a }, true); }
  return APPS.get(cle);
}

// ---- Ce qui se lit d'un perso pour le dessiner ----------------------------------------
// clé courte → champ ; seules les valeurs utiles partent (zéro, faux, vide restent ici)
const CH = {
  x: 'x', y: 'y', f: 'face', ff: 'forceFr', dT: 'diveT', dD: 'diveDown', sT: 'dashT', sG: 'dashGap', c: 'charging', k: 'charge',
  tP: 'throwPoseT', vT: 'viseT', m: 'moving', w: 'walk', st: 'stun', h: 'holding', a: 'alphaHD', sx: 'sixT', v: 'vie', vm: 'vieMax',
  mo: 'mort', mT: 'mortT', tT: 'touchT', iT: 'invulT', bo: 'bouclier', fx: 'fx', n: 'nom', cn: 'couleurNom', mn: 'montrerNom',
  ca: 'cache', B: 'boss', ty: 'type', l: 'lourd', u: 'ulti', tp: 'tp', ta: 'taille', et: 'etat',
  sf: 'susForce', sb: 'sabre', tr: 'trace', se: 'susEchelle', rn: 'reanimT', ko: 'koT', rg: 'rageT', pu: 'puce', z: 'z',
  // les pouvoirs : statue d'or, glace, lenteur, constellation, rollers, Susano, jauge
  do: 'doreT', gl: 'gelT', le: 'lentT', lt: 'lienT', lg: 'lienG', ro: 'rollers', su: 'susT', jp: 'jp', sF: 'susFrappe', inv: 'invisible',
};
// un zéro qui compte (un perso effacé), et ce que vaut un champ absent chez le coéquipier
const GARDER_ZERO = { alphaHD: 1 };
const ABSENT = { taille: undefined, etat: undefined, alphaHD: undefined, montrerNom: undefined, forceFr: null, fx: null, nom: null, couleurNom: null, cache: false, boss: false, mort: false, holding: false, charging: false, moving: false };
let nUid = 0;
// Ce qui ne change presque jamais (nom, type, taille…) part une fois, sur le canal fiable :
// dans une grande bataille, ces mots répétés quinze fois par seconde pesaient plus que le jeu.
const FIXES = ['n', 'cn', 'mn', 'ty', 'vm', 'l', 'B', 'pu', 'ta', 'fx'], FICHES = new Map();
function fiche(p, o) {
  const f = { A: o.A }; for (const k of FIXES) if (o[k] !== undefined) { f[k] = o[k]; delete o[k]; }
  delete o.A;
  const cle = JSON.stringify(f);
  if (p._f !== cle || !FICHES.has(o.i)) { p._f = cle; FICHES.set(o.i, f); COOP.G && COOP.G.diffuser({ t: 'fiche', i: o.i, f }, true); }
  return o;
}
// un ennemi tombé et déjà effacé de l'écran n'a plus rien à faire dans la photo
const visible = e => !(e.mort && !e.boss && (e.mortT || 0) > 2.3);
function emballerPerso(p) {
  if (!p._u) p._u = ++nUid;
  const o = { i: p._u, A: appId(p) };
  for (const [k, champ] of Object.entries(CH)) {
    let v = p[champ];
    if (v === undefined || v === null || v === false || v === '' || (v === 0 && !(champ in GARDER_ZERO))) continue;
    if (typeof v === 'number') v = (k === 'x' || k === 'y') ? Math.round(v) : r2(v);
    o[k] = v;
  }
  if (p.joueur) o.id = p.idNet || 'hote';
  if (p.reculNet) o.rc = [p.reculNet.n, Math.round(p.reculNet.x), Math.round(p.reculNet.y)];
  return fiche(p, o);
}

// =====================================================================================
// L'HÔTE
// =====================================================================================
export async function ouvrirSalon(partie, nom) {
  COOP.role = 'hote'; COOP.equipe = []; COOP.hote = nom;
  APPS.clear(); nApps = 0; FICHES.clear(); ENVOIS.clear();
  const G = await heberger({ hote: nom, difficulte: partie.difficulte }, {
    arrivee() { },
    message: (pair, m) => messageHote(pair, m),
    depart: pair => departCoequipier(pair),
  });
  COOP.G = G;
  return G.code;
}
function equipeVue() {
  return [{ id: 'hote', nom: COOP.hote, app: apparenceComplete(C.partie) },
    ...M.distants.map(j => ({ id: j.idNet, nom: j.nom, app: j.hd.apparence }))];
}
export const surEquipe = { fn: null };
function annoncerEquipe() {
  COOP.equipe = equipeVue();
  COOP.diff = C.partie.difficulte;
  COOP.G && COOP.G.diffuser({ t: 'equipe', liste: COOP.equipe, diff: COOP.diff }, true);
  if (surEquipe.fn) surEquipe.fn(COOP.equipe, COOP.diff);
}
// l'hôte change la difficulté (dans le salon ou en pause) : tout le monde le sait
export function annoncerDifficulte() { if (COOP.role === 'hote' && COOP.G) annoncerEquipe(); }
function messageHote(pair, m) {
  if (m.t === 'salut') {
    if (COOP.vaisseau) return;          // le vaisseau en coop : plus personne n'entre
    if (M.distants.some(j => j.idNet === pair.id)) return;
    if (M.distants.length + 1 >= MAX_COOP) { envoyerA(pair, { t: 'quitte', raison: 'Le salon est plein (' + MAX_COOP + ' joueurs).' }, true); return; }
    const app = m.app;
    const j = creerJoueur(persoHeros(app), m.stats, String(m.nom || 'JOUEUR').slice(0, 16).toUpperCase());
    j.distant = true; j.idNet = pair.id; j.pair = pair; j.ultime = m.ultime === 'meteore' ? 'meteore' : 'nova';
    j.pv = nettoyerPv(m.pv);
    j.couleurNom = '#5df08a';
    M.distants.push(j);
    if (M.actif && M.salle) {
      // arrivé en cours de route : il apparaît près de l'hôte
      const h = M.joueur || { x: 480, y: 420 };
      j.x = h.x + 40; j.y = h.y; j.tp = (j.tp || 0) + 1;
      if (!M.joueurs.includes(j)) M.joueurs.push(j);
    }
    envoyerA(pair, { t: 'bienvenue', id: pair.id, hote: COOP.hote, difficulte: C.partie.difficulte, lance: !!COOP.lance }, true);
    annoncerEquipe();
    if (COOP.lance) { envoyerA(pair, { t: 'go' }, true); renvoyerTout(pair); }
    toast('👋 ' + j.nom + ' a rejoint la partie', '#5df08a');
    sfx('select');
    return;
  }
  const j = M.distants.find(q => q.idNet === pair.id);
  if (!j) return;
  if (m.t === 'passe') { voterDialogue(pair.id); return; }
  if (m.t === 'choix') { voterChoix(pair.id, m.i | 0); return; }
  if (m.t === 'passeCine') { voterPasse(pair.id); return; }
  if (m.t === 'pv') { j.pv = nettoyerPv(m.pv); return; }
  if (m.t === 'sw') { relaisCuisine(j.idNet, m.m); return; }
  if (m.t === 'jeuRes') { const f = JEUX_ATTENTE.get(m.k); if (f) { JEUX_ATTENTE.delete(m.k); f(+m.g || 0); } return; }
  if (!ModeLibre.actif) return;          // l'hôte joue son match : on ne touche à rien
  if (m.t === 'in') {
    // le temps d'un aller-retour (0,3 s au plus) : l'hôte juge les coups d'après ce que lui voyait
    const parti = ENVOIS.get(m.pn);
    if (parti) { const a = Math.max(0, Math.min(.3, (performance.now() - parti - (m.ph || 0)) / 1000)); j.ping = j.ping === undefined ? a : j.ping + (a - j.ping) * .08; }
    // la position, la visée, la charge : on garde le dernier état reçu
    const E = j.entree || (j.entree = { g: {} });
    if ((m.n || 0) < (E.n || 0) && (E.n - m.n) < 120) return;
    Object.assign(E, { n: m.n, x: m.x, y: m.y, face: m.f, bouge: m.b, charge: m.c, niveau: m.k, dx: m.dx, dy: m.dy, vise: { x: m.vx, y: m.vy }, tp: m.tp });
    // les gestes : des compteurs (un paquet perdu se rattrape au suivant)
    const g = m.g || {};
    if ((g.l || 0) > (E.g.l || 0)) { E.g.l = g.l; gesteDistant(j, { a: 'lancer', charge: m.lc || 0, vise: { x: m.lx, y: m.ly } }); }
    if ((g.d || 0) > (E.g.d || 0)) { E.g.d = g.d; gesteDistant(j, { a: 'dash', dir: { x: m.ddx || j.face, y: m.ddy || 0 } }); }
    if ((g.u || 0) > (E.g.u || 0)) { E.g.u = g.u; gesteDistant(j, { a: 'ulti' }); }
    if ((g.e || 0) > (E.g.e || 0)) { E.g.e = g.e; gesteDistant(j, { a: 'e' }); }
    for (let i = 0; i < 5; i++) { const k = 'p' + i; if ((g[k] || 0) > (E.g[k] || 0)) { E.g[k] = g[k]; gesteDistant(j, { a: 'pouvoir', i, vise: E.vise }); } }
  }
}
function departCoequipier(pair) {
  const i = M.distants.findIndex(j => j.idNet === pair.id);
  if (i < 0) return;
  const j = M.distants[i];
  M.distants.splice(i, 1);
  const k = M.joueurs.indexOf(j);
  if (k >= 0) M.joueurs.splice(k, 1);
  // son disque en vol disparaît avec lui
  M.projectiles = M.projectiles.filter(p => p.owner !== j);
  toast('🚪 ' + j.nom + ' a quitté la partie', '#ff5340');
  annoncerEquipe();
}
// La partie commence : plus personne n'entre par le code (mais on garde ceux qui sont là)
export function lancerCoop() {
  COOP.lance = true;
  VOTE.total = () => (COOP.role === 'hote' ? 1 + M.distants.length : 1);
  PASSE.total = VOTE.total;
  M.reseau = {
    role: 'hote',
    donner(j, quoi) { if (j.pair) envoyerA(j.pair, { t: 'don', quoi }, true); },
    jouerChez: (j, id, secours) => jouerChez(j, id, secours),
  };
  // le bilan d'équipe de fin de salle part aussi chez les coéquipiers
  // les conseils à l'écran, les gros titres et la chute d'un boss : chez toute l'équipe
  DIFFUSER.fn = (q, a) => { if (COOP.G) COOP.G.diffuser({ t: 'jouer', q, a }, true); };
  M.surBilan = l => { if (COOP.G) COOP.G.diffuser({ t: 'bilan', l }, true); };
  COOP.G.diffuser({ t: 'go' }, true);
}
function renvoyerTout(pair) {
  for (const [cle, id] of APPS) envoyerA(pair, { t: 'app', id, app: JSON.parse(cle) }, true);
  const la = new Set([...M.joueurs, ...M.ennemis, ...M.pnjs].map(p => p._u));
  for (const [i, f] of FICHES) { if (la.has(i)) envoyerA(pair, { t: 'fiche', i, f }, true); else FICHES.delete(i); }
  envoyerA(pair, { t: 'ui', ...UI_ETAT }, true);
  if (phaseEnCours) envoyerA(pair, phaseEnCours, true);
  dernierProps = ''; dernierDecor = '';
}

// Une invocation (cloche, machine, lapin…) : sa vraie vitesse, mesurée entre deux photos (son « vx »
// est parfois une portée), et l'état qu'il faut pour la dessiner
function etatPouvoir(p) {
  const d = M.temps - (p._tn || 0), v = p._tn && d > 0 ? [Math.round((p.x - p._xn) / d), Math.round((p.y - p._yn) / d)] : [0, 0];
  p._tn = M.temps; p._xn = p.x; p._yn = p.y;
  return [...v, r2(p.t || 0), r2(p.vie || 0), p.tombe ? 1 : 0, Math.round(p.ty || 0), p.etat || 0, p.res || 0];
}
// Chaque image de l'hôte : la photo du monde, quinze fois par seconde
const ENVOIS = new Map();
let accu = 0, nPhoto = 0, uiEnvoye = -1, dernierProps = '', formeProps = '', propsT = 0, dernierDecor = '', decorT = 0;
export function majHote(dt) {
  if (COOP.role !== 'hote' || !COOP.G || !COOP.lance) return;
  if (!COOP.G.connectes().length) { M.evts.length = 0; return; }
  // l'interface : envoyée (fiable) dès qu'elle change
  if (UI_ETAT.n !== uiEnvoye) { uiEnvoye = UI_ETAT.n; COOP.G.diffuser({ t: 'ui', ...UI_ETAT }, true); }
  // les accessoires : rarement changés, envoyés (fiable) quand ils changent
  const props = M.props.filter(p => p.net).map(p => [p.net, Math.round(p.x), Math.round(p.y), p.dy || 0, p.sol ? 1 : 0, p.fait ? 1 : 0, p.brut ? 1 : 0]);
  // un accessoire qui arrive ou s'en va part tout de suite ; un accessoire qui bouge, quinze fois
  // par seconde (à chaque image, il bouchait le canal fiable et retardait tout le reste)
  const S = M.salle, murs = (S && S.murs) || [], sig = (S ? S.id : '') + JSON.stringify([props, murs, S && S.bornes]);
  propsT += dt;
  if (sig !== dernierProps) {
    const forme = (S ? S.id : '') + murs.length + props.map(p => p[0][0]).join();
    if (forme !== formeProps || propsT >= 1 / 15) { dernierProps = sig; formeProps = forme; propsT = 0; COOP.G.diffuser({ t: 'props', sa: S && S.id, l: props, m: murs, b: S && S.bornes }, true); }
  }
  // l'état du décor (alarme, lasers, écran, mur qui tombe) ; la rue 8-bit envoie déjà ses dalles
  decorT += dt;
  const ed = S && S.decor !== 'rue_8bit' && etatDecor(S.decor), sd = ed ? S.decor + JSON.stringify(ed) : '';
  if (sd && sd !== dernierDecor && decorT >= 1 / 15) { dernierDecor = sd; decorT = 0; COOP.G.diffuser({ t: 'decor', id: S.decor, e: ed }, true); }
  accu += dt;
  if (accu < 1 / 15) return;
  accu = Math.min(accu - 1 / 15, 1 / 15);   // le reste compte : sinon 12 photos par seconde au lieu de 15
  if (!M.salle) return;
  const photo = {
    t: 's', n: ++nPhoto, sa: M.salle.id, tm: r2(M.temps), ct: M.controle ? 1 : 0, so: M.sortieOuverte ? 1 : 0,
    J: M.joueurs.map(emballerPerso),
    E: M.ennemis.filter(visible).map(emballerPerso),
    N: M.pnjs.map(emballerPerso),
    R: M.projectiles.map(p => [p.camp === 'ennemi' ? 0 : p.camp === 'joueur' ? 1 : p.camp === 'nova' ? 2 : 3, Math.round(p.x), Math.round(p.y), p.r, r2(p.rot), p.camp === 'ennemi' ? p.couleur : (p.charge > .5 ? (p.plein ? 2 : 1) : 0), p.forme || 0, r2(p.vx || 0), r2(p.vy || 0), (p.camp !== 'ennemi' && p.owner && p.owner.hd && appId(p.owner)) || 0, p.camp === 'pouvoir' ? etatPouvoir(p) : 0]),
    B: M.butins.map(b => [Math.round(b.x), Math.round(b.y), b.type === 'credits' ? 0 : 1]),
    T: M.textes.map(t => [Math.round(t.x), Math.round(t.y), t.texte, t.couleur, t.taille, r2(t.t), t.vie]),
    fx: [r2(M.secousse), r2(M.flash), M.flashCouleur],
    ev: M.evts.splice(0),
    // ce que les coéquipiers subissent chez eux : commandes inversées (ms restantes), aspirations
    iv: Math.max(0, Math.round((M.inverseFin || 0) - performance.now())),
    X: M.salle.peint ? M.X : 0,
    // la nuit d'une salle, et les ronds de lumière où l'on y voit
    nu: M.nuit > 0 ? [r2(M.nuit), (M.lumieres || []).map(q => [Math.round(q.x), Math.round(q.y), q.r])] : 0,
    ga: M.attNet && M.attNet.length ? [M.attNet.splice(0).pop()] : 0,
  };
  ENVOIS.set(nPhoto, performance.now()); ENVOIS.delete(nPhoto - 40);
  COOP.G.diffuser(photo, false);
}
// Les moments que l'hôte joue seul (la visée, le match) : les autres patientent
// (gardées en mémoire : un ami qui arrive à ce moment-là les reçoit aussi)
let phaseEnCours = null;
export function annoncerPhase(p, texte) {
  if (COOP.role !== 'hote' || !COOP.G) return;
  phaseEnCours = p ? { t: 'phase', p, texte } : null;
  COOP.G.diffuser({ t: 'phase', p, texte }, true);
}
export function annoncerKO() {
  if (COOP.role !== 'hote' || !COOP.G) return;
  phaseEnCours = { t: 'ko' };
  COOP.G.diffuser({ t: 'ko' }, true);
}
export function annoncerFin(info) { if (COOP.role === 'hote' && COOP.G) COOP.G.diffuser({ t: 'fin', ...info }, true); }

// Un onglet fermé en pleine partie : on raccroche tout de suite (sinon les autres attendaient
// une dizaine de secondes un joueur immobile, que les ennemis continuaient de viser)
addEventListener('pagehide', () => {
  try {
    if (COOP.role === 'invite' && COOP.lien) COOP.lien.fermer();
    else if (COOP.role === 'hote' && COOP.G) for (const p of COOP.G.connectes()) p.pc.close();
  } catch (e) { }
});
export async function fermerCoop(raison) {
  DIFFUSER.fn = null;
  if (COOP.role === 'hote' && COOP.G) {
    COOP.G.diffuser({ t: 'quitte', raison }, true);
    const G = COOP.G;
    setTimeout(() => G.fermer(), 400);
  }
  if (COOP.role === 'invite' && COOP.lien) COOP.lien.fermer();
  COOP.role = null; COOP.G = null; COOP.lien = null; COOP.lance = false; COOP.phase = null; phaseEnCours = null;
  COOP.vaisseau = false; SANDWICH_NET.actif = false;
  VOTE.total = () => 1; PASSE.total = () => 1; SPECTATEUR.voter = null; SPECTATEUR.ligne = null; CHOIX_SPECTATEUR.voter = null; M.surBilan = null; choixSpectateur(null);
  M.reseau = null; M.distants = []; M.evts.length = 0;
  if (M.joueurs) M.joueurs = M.joueurs.filter(j => !j.distant);
}

// =====================================================================================
// UN COÉQUIPIER
// =====================================================================================
const I = { moi: null, photo: null, persos: new Map(), fiches: new Map(), apps: new Map(), g: { l: 0, d: 0, u: 0, e: 0 }, lance: null, dd: null,
  n: 0, envoiT: 0, rc: 0, tpVu: 0, uiN: -1, titreN: -1, dlgN: -1, quand: null };

export async function rejoindrePartie(code, partie, quand) {
  COOP.role = 'invite';
  I.quand = quand;
  I.persos.clear(); I.fiches.clear(); I.apps.clear(); I.photo = null; I.g = { l: 0, d: 0, u: 0, e: 0 }; I.tpVu = 0; I.uiN = -1; I.titreN = -1; I.dlgN = -1;
  const lien = await rejoindre(code, {
    message: (pair, m) => messageInvite(m),
    depart: () => { if (COOP.vaisseau) { fermerCoop(); return; } if (COOP.role === 'invite' && I.quand) I.quand.quitte('L\'hôte a fermé la partie.'); },
  });
  COOP.lien = lien;
  SPECTATEUR.voter = () => { if (COOP.lien) envoyerA(COOP.lien.pair, { t: 'passe' }, true); };
  CHOIX_SPECTATEUR.voter = i => { if (COOP.lien) envoyerA(COOP.lien.pair, { t: 'choix', i }, true); };
  COOP.hote = lien.fiche.hote || 'HÔTE';
  const app = apparenceComplete(partie);
  envoyerA(lien.pair, { t: 'salut', nom: partie.heros.nom, app, stats: statsEffectives(partie, OBJETS), ultime: partie.ultime || 'nova', pv: pvDe(partie) }, true);
  return lien.fiche;
}

function persona(A) {
  if (A === null || A === undefined) return { hd: null };
  if (typeof A === 'string' && A.startsWith('ck:')) return { ck: A.slice(3), hd: null };
  const app = I.apps.get(A);
  return { hd: app ? persoHeros(app) : null };
}
function messageInvite(m) {
  switch (m.t) {
    case 'bienvenue': COOP.monId = m.id; COOP.hote = m.hote; break;
    case 'equipe':
      if (I.moi && m.diff && COOP.diff && m.diff !== COOP.diff && DIFFICULTES[m.diff]) toast('⚙ L\'hôte passe en ' + DIFFICULTES[m.diff].nom, DIFFICULTES[m.diff].couleur);
      COOP.equipe = m.liste; COOP.diff = m.diff;
      if (surEquipe.fn) surEquipe.fn(m.liste, m.diff);
      break;
    case 'app': I.apps.set(m.id, m.app); for (const p of I.persos.values()) if (p._A === m.id) Object.assign(p, persona(m.id)); break;
    case 'fiche': I.fiches.set(m.i, m.f); break;
    case 'go': if (I.quand) I.quand.go(); break;
    case 's': if (!I.photo || m.n > I.photo.n || I.photo.n - m.n > 60) I.photo = m, I.photoNeuve = true, I.photoT = performance.now(); break;
    case 'props': propsInvite(m); break;
    case 'decor': if (m.id && m.e) poserEtatDecor(m.id, m.e); break;
    case 'jouer': jouerInvite(m.q, m.a || []); break;
    case 'ui': uiInvite(m); break;
    case 'don': recevoirDon(m.quoi, null); majHud({ credits: C.partie.monnaie }); break;
    case 'phase': phaseInvite(m.p, m.texte); break;
    case 'ko': phaseInvite('ko'); break;
    case 'bilan': bilanEquipe(m.l || []); break;
    case 'pouvoir': debloquerPouvoir(m.id, { reseau: false }); break;
    case 'sw': if (m.m && typeof m.m.t === 'string') recevoirSandwich(m.de, m.m); break;
    case 'jeu': jouerJeuInvite(m); break;
    case 'fin': if (I.quand) I.quand.fin(m); break;
    case 'quitte': if (COOP.vaisseau) { fermerCoop(); toast('Le vaisseau de ton équipe s\'est déconnecté', '#ff5340'); break; } if (I.quand) I.quand.quitte(m.raison || 'L\'hôte a quitté la partie.'); break;
  }
}
function jouerInvite(q, a) {
  if (q === 'toast') toast(String(a[0]), a[1]);
  else if (q === 'impact') impact(String(a[0]), a[1]).catch(() => { });
  else if (q === 'mortBoss') mortBossInvite(I.persos.get(a[0]));
}
function propsInvite({ l, sa, m, b }) {
  // les murs qui apparaissent en plein combat et les bords de la salle : les mêmes que chez l'hôte
  const S = SALLES[sa];
  if (S) { S.murs = m || []; if (b) S.bornes = b; }
  M.props = l.map(([net, x, y, dy, sol, fait, brut]) => {
    const [nom, ...args] = net;
    // brut : dessiné tel quel, comme chez l'hôte (sinon un grand dessin sort de sa fenêtre et disparaît)
    return { x, y, dy, sol: !!sol, fait: !!fait, brut: !!brut, dessiner(g, p, t) { if (DESSINS_PROPS[nom]) DESSINS_PROPS[nom](g, p, t, ...args); } };
  });
}
function uiInvite(u) {
  if (u.obj !== UI_ETAT.obj) objectif(u.obj);
  if (u.boss) barreBoss(u.boss[0], u.boss[1]); else barreBoss(null);
  modeCine(u.cine); hud(!u.cine);
  couches().fondu.classList.toggle('noir', !!u.fondu);
  if (u.titre && u.titre[2] !== I.titreN) { I.titreN = u.titre[2]; titreSalle(u.titre[0], u.titre[1]); }
  choixSpectateur(u.choix || null);
  const d = u.dlg;
  const n = d ? d.n : -1;
  if (n !== I.dlgN) {
    I.dlgN = n;
    let face = null;
    if (d && d.cle && QUI[d.cle]) try { const q = QUI[d.cle](); face = q.face; if (d.cle === 'heros') { d.qui = q.qui; } } catch (e) { }
    ligneSpectateur(d, face);
  }
}
let ecranPhase = null;
function phaseInvite(p, texte) {
  COOP.phase = p;
  if (ecranPhase) { ecranPhase.remove(); ecranPhase = null; }
  if (!p) return;
  const t = p === 'ko' ? '<div class="gros">K.O.</div><div class="hAide" style="font-size:2.2cqh">Toute l\'équipe est à terre. L\'hôte relance la salle…</div>'
    : `<div class="gros" style="font-size:5cqh">⚔ DUEL</div><div class="hAide" style="font-size:2.4cqh">${echapper(texte || (COOP.hote + ' affronte Don Kirkito…'))}</div><div class="hAide">Tu reprends la main juste après.</div>`;
  ecranPhase = ecran(`<div class="hFin">${t}</div>`, 'transparent');
}

// La boucle d'un coéquipier : son perso bouge chez lui, le reste vient de l'hôte
export function demarrerInvite(partie) {
  const app = apparenceComplete(partie);
  const moi = creerJoueur(persoHeros(app), statsEffectives(partie, OBJETS), partie.heros.nom);
  moi.local = true; moi.idNet = COOP.monId; moi.ultime = partie.ultime || 'nova'; moi.pv = pvDe(partie);
  I.moi = moi;
  M.joueur = moi; M.joueurs = [moi]; M.ennemis = []; M.pnjs = []; M.projectiles = []; M.butins = []; M.textes = []; M.particules = [];
  M.actif = true; M.controle = false; M.salle = null;
  M.reseau = { role: 'invite', souris: sourisInvite, touche: toucheInvite };
  majHud({ nom: partie.heros.nom, vie: moi.vie, vieMax: moi.vieMax, ulti: 0, credits: partie.monnaie, portrait: portraitHeros(app) });
}
function sourisInvite(e, bas) {
  const j = I.moi;
  if (!j || j.mort) return;
  if (e.button === 0) {
    if (bas) { Mouse.down = true; if (j.holding) { j.charging = true; j.charge = 0; } }
    else {
      Mouse.down = false;
      if (j.charging) {
        I.g.l++; I.lance = (sm => ({ c: j.charge, x: sm.x, y: sm.y }))(sourisMonde());
        j.charging = false; j.charge = 0; j.holding = false; j.throwPoseT = .28; j.attenteRetour = 1.2;
        sfx('throw');
      }
    }
  } else if (e.button === 2 && bas && j.ulti >= 100) I.g.u++;
}
function toucheInvite(e) {
  const j = I.moi;
  if (!j || j.mort) return false;
  if (e.code === 'KeyE' || e.code === 'KeyF') { I.g.e++; return true; }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'Space') {
    if (j.dashCd > 0 || j.dashT > 0) return true;
    dasher(j); I.g.d++; I.dd = j.dashDir; return true;
  }
  if (e.code === 'KeyR' && j.ulti >= 100) { I.g.u++; return true; }
  const i = slotTouche(e);
  if (i >= 0) {
    const id = j.pv && j.pv.equipes[i];
    if (!id || !pret(j, id)) return true;
    const d = POUVOIRS[id];
    if (d.type === 'cd') { j.pcd = j.pcd || {}; j.pcd[id] = d.cd; }        // la recharge, estimée ici
    if (id === 'rollers') j.rollers = !j.rollers;                      // la vitesse se calcule chez moi
    I.g['p' + i] = (I.g['p' + i] || 0) + 1;
    return true;
  }
  return false;
}

export function majInvite(dt) {
  const j = I.moi;
  if (!j) return;
  M.temps += dt;
  const P = I.photo;
  if (P && I.photoNeuve) { I.photoNeuve = false; appliquerPhoto(P); }
  // mes déplacements : calculés ici, tout de suite
  if (M.salle && M.controle && !j.mort) majJoueur(j, dt);
  else { j.charging = false; }
  j.attenteRetour = Math.max(0, (j.attenteRetour || 0) - dt);
  // les autres : lissés vers leur dernière position connue
  const k = Math.min(1, dt * 14);
  for (const p of [...M.ennemis, ...M.pnjs, ...M.joueurs]) {
    if (p === j && M.controle && !j.mort) continue;
    if (p.tx === undefined) continue;
    if (Math.hypot(p.tx - p.x, p.ty - p.y) > 160) { p.x = p.tx; p.y = p.ty; }
    else { p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; }
  }
  // les projectiles avancent entre deux photos
  for (const p of M.projectiles) {
    if (p.pouvoir) { p.x += p.ix * dt; p.y += p.iy * dt; p.t += dt; p.vie -= dt; }
    else { p.rot += dt * 18; p.x += p.vx * dt; p.y += p.vy * dt; }
  }
  // les ondes de choc s'ouvrent puis disparaissent (oubliées, elles s'empilaient toute la partie)
  for (const o of M.ondes) o.t += dt;
  M.ondes = M.ondes.filter(o => o.t < o.vie);
  for (const p of M.particules) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
  M.particules = M.particules.filter(p => p.t < p.vie);
  for (const t of M.textes) { t.t += dt; t.y -= 36 * dt; }
  M.textes = M.textes.filter(t => t.t < t.vie);
  M.secousse = Math.max(0, M.secousse - dt * 30);
  M.flash = Math.max(0, M.flash - dt);
  M.evts.length = 0;
  // une aspiration de l'hôte (trou noir, gros mangeur) : on la subit ici
  if (I.att && performance.now() < I.attFin && !j.mort && !(j.dashT > 0) && M.salle) {
    const b = M.salle.bornes;
    for (const [x, y, f] of I.att) { const dx = x - j.x, dy = y - j.y, n = Math.hypot(dx, dy) || 1; if (n < 30) continue; j.x = Math.max(b[0], Math.min(b[2], j.x + dx / n * f * dt)); j.y = Math.max(b[1], Math.min(b[3], j.y + dy / n * f * dt)); }
  }
  majHud({ vie: j.vie, vieMax: j.vieMax, ulti: j.ulti });
  if (j.pcd) for (const k in j.pcd) j.pcd[k] = Math.max(0, j.pcd[k] - dt);
  if (POUV.hud) POUV.hud();
  // mes gestes, trente fois par seconde
  I.envoiT -= dt;
  if (I.envoiT <= 0 && COOP.lien) {
    I.envoiT = 1 / 30;
    const d = dirLocale();
    const m = { t: 'in', n: ++I.n, pn: I.photo ? I.photo.n : 0, ph: Math.round(performance.now() - (I.photoT || 0)), x: Math.round(j.x), y: Math.round(j.y), f: j.face, b: j.moving ? 1 : 0, c: j.charging ? 1 : 0, k: r2(j.charge || 0),
      dx: d.x, dy: d.y, vx: Math.round(sourisMonde().x), vy: Math.round(sourisMonde().y), tp: I.tpVu, g: I.g };
    if (I.lance) { m.lc = r2(I.lance.c); m.lx = Math.round(I.lance.x); m.ly = Math.round(I.lance.y); }
    if (I.dd) { m.ddx = r2(I.dd.x); m.ddy = r2(I.dd.y); }
    envoyerA(COOP.lien.pair, m, false);
  }
}
const dirLocale = () => dirClavier();

// Les gros dessins se chargent à part : l'invité prend de l'avance dès l'entrée
// de la salle, sinon le boss transformé resterait invisible quelques secondes.
const GROS_DESSINS = { arene: ['kyubi_ultime'], ciel: ['duolinguo_ultime'], ecran: ['pac_ultime'], infirmerie: ['doc_ultime'], arsenal: ['usoprat_ultime'], atelier: ['torb_ultime'], dojo: ['rylo_ultime'], trone: ['mega_lapin'], cloches: ['jingle_ultime'], coque: ['dark_ganondara_ultime'], pont_capitaine: ['dark_ganondara_ultime'], forge10: ['flowser_boss', 'giga_flowser'], patchwork: ['kael', 'giga_flowser'], vide10: ['kael', 'kael_torse'] };
function appliquerPhoto(P) {
  M.temps = P.tm;
  M.controle = !!P.ct;
  M.sortieOuverte = !!P.so;
  M.X = P.X || {};
  const S = SALLES[P.sa];
  if (S && (!M.salle || M.salle.id !== P.sa)) { M.salle = S; M.particules = []; for (const ck of GROS_DESSINS[P.sa] || []) prechargerPerso(ck); }
  if (!S) return;
  const vus = new Set();
  const lire = (brut, liste) => {
    const F = I.fiches.get(brut.i);
    const o = F ? { ...F, ...brut } : brut;
    let p = I.persos.get(o.i);
    if (o.id && o.id === COOP.monId) p = I.moi;
    if (!p) { p = pantin({}); I.persos.set(o.i, p); }
    if (o.id && !p.idNet) p.idNet = o.id;
    vus.add(o.i);
    if (p !== I.moi && p._A !== o.A) { p._A = o.A; Object.assign(p, persona(o.A)); }
    for (const [k, champ] of Object.entries(CH)) {
      if (p === I.moi && ['x', 'y', 'f', 'w', 'm', 'c', 'k', 'h', 'sT', 'sG', 'tP', 'ro'].includes(k)) continue;
      const v = o[k] === undefined ? (champ in ABSENT ? ABSENT[champ] : 0) : o[k];
      if (k === 'x') { p.tx = v; if (p.x === undefined) p.x = v; continue; }
      if (k === 'y') { p.ty = v; if (p.y === undefined) p.y = v; continue; }
      p[champ] = v;
    }
    p.ennemi = liste === 'E'; p.pnj = liste === 'N'; p.joueur = liste === 'J';
    if (p.joueur && p !== I.moi) { p.couleurNom = '#5df08a'; }
    return p;
  };
  M.joueurs = P.J.map(o => lire(o, 'J'));
  M.ennemis = P.E.map(o => lire(o, 'E'));
  M.pnjs = P.N.map(o => lire(o, 'N'));
  for (const id of [...I.persos.keys()]) if (!vus.has(id)) I.persos.delete(id);
  if (I.fiches.size > 300) for (const id of [...I.fiches.keys()]) { if (I.fiches.size <= 150) break; if (!vus.has(id)) I.fiches.delete(id); }
  // moi : ce que l'hôte décide (vie, ultime, disque en main, à terre, placé)
  const moiP = P.J.find(o => o.id === COOP.monId);
  const j = I.moi;
  if (moiP) {
    if ((moiP.tp || 0) !== I.tpVu || !M.controle || j.mort) {
      if ((moiP.tp || 0) !== I.tpVu) { I.tpVu = moiP.tp || 0; j.x = moiP.x; j.y = moiP.y; j.recul = { x: 0, y: 0 }; }
      else { j.tx = moiP.x; j.ty = moiP.y; j.x += (moiP.x - j.x) * .5; j.y += (moiP.y - j.y) * .5; }
      if (!M.controle) { j.face = moiP.f || j.face; j.moving = !!moiP.m; j.walk = moiP.w || j.walk; }
    }
    // le disque : l'hôte dit s'il est revenu ; juste après un lancer on attend sa réponse
    if (!(j.attenteRetour > 0) || moiP.h) j.holding = !!moiP.h;
    if (moiP.rc && moiP.rc[0] !== I.rc) { I.rc = moiP.rc[0]; j.recul = { x: moiP.rc[1], y: moiP.rc[2] }; }
    if (j.mort) { j.charging = false; j.diveDown = .001; }
  }
  if (!M.joueurs.includes(j)) M.joueurs.unshift(j);
  // le disque d'un joueur : celui de son lanceur (A = le numéro de son apparence)
  M.projectiles = P.R.map(([c, x, y, r, rot, x2, forme, vx, vy, A, pv]) => ({
    camp: ['ennemi', 'joueur', 'nova', 'meteore'][c], x, y, r, rot, vx: vx || 0, vy: vy || 0, forme: forme || null,
    couleur: c === 0 ? x2 : '#ffd83a', charge: c === 1 && x2 ? 1 : 0, plein: x2 === 2,
    disqueHeros: A && I.apps.has(A) ? I.apps.get(A).disque : undefined,
    ...(pv ? { pouvoir: true, ix: pv[0], iy: pv[1], t: pv[2], vie: pv[3], tombe: !!pv[4], ty: pv[5], etat: pv[6] || null, res: pv[7] || null } : null),
  }));
  M.butins = P.B.map(([x, y, t]) => ({ x, y, type: t ? 'objet' : 'credits' }));
  M.textes = P.T.map(([x, y, texte, couleur, taille, t, vie]) => ({ x, y, texte, couleur, taille, t, vie }));
  M.secousse = Math.max(M.secousse, P.fx[0]); M.flash = Math.max(M.flash, P.fx[1]); M.flashCouleur = P.fx[2];
  M.nuit = P.nu ? P.nu[0] : 0; M.lumieres = P.nu ? P.nu[1].map(([x, y, r]) => ({ x, y, r })) : null;
  M.inverseFin = P.iv > 0 ? performance.now() + P.iv : 0;
  if (P.ga) { I.att = P.ga; I.attFin = performance.now() + 140; }
  for (const e of P.ev || []) {
    if (e[0] === 's') sfx(e[1]);
    else if (e[0] === 'e') eclat(e[1], e[2], e[3], e[4], e[5]);
    else if (e[0] === 'o') onde(e[1], e[2], e[3], e[4], e[5]);
  }
}
export function finInvite() {
  I.moi = null; I.photo = null;
  if (ecranPhase) { ecranPhase.remove(); ecranPhase = null; }
  ligneSpectateur(null); choixSpectateur(null);
}

// ---- Les pouvoirs en coop ------------------------------------------------------------
// l'hôte débloque un pouvoir en pleine histoire : chaque coéquipier le reçoit dans SA partie ;
// un coéquipier change ses pouvoirs : l'hôte (qui les joue pour lui) le sait.
POUV.annoncer = id => { if (COOP.role === 'hote' && COOP.G) COOP.G.diffuser({ t: 'pouvoir', id }, true); };
POUV.envoyerPv = pv => { if (COOP.role === 'invite' && COOP.lien) envoyerA(COOP.lien.pair, { t: 'pv', pv }, true); };


// ---- Le vaisseau en coop -------------------------------------------------------------
// À la fin d'un chapitre, l'équipe ne se sépare plus : chacun rentre dans SON vaisseau
// (sa sauvegarde, ses meubles), mais le lien reste ouvert. La cuisine des sandwichs se
// joue alors à plusieurs : l'hôte lance le repas, les coéquipiers sont invités.
// Le lien se ferme quand quelqu'un relance un chapitre ou quitte.
const ID_HOTE = 'hote';
function relaisCuisine(de, m) {
  if (!m || typeof m.t !== 'string' || !m.t.startsWith('sw:')) return;
  // l'hôte fait suivre aux autres, puis le joue chez lui
  for (const q of M.distants) if (q.idNet !== de && q.pair) envoyerA(q.pair, { t: 'sw', de, m }, true);
  recevoirSandwich(de, m);
}
export function passerAuVaisseau() {
  if (!COOP.role) return;
  DIFFUSER.fn = null;
  COOP.vaisseau = true; COOP.lance = false; COOP.phase = null; phaseEnCours = null;
  VOTE.total = () => 1; PASSE.total = () => 1; SPECTATEUR.voter = null; SPECTATEUR.ligne = null; CHOIX_SPECTATEUR.voter = null; M.surBilan = null; choixSpectateur(null);
  M.reseau = null; M.evts.length = 0;
  if (M.joueurs) M.joueurs = M.joueurs.filter(j => !j.distant);
  const hote = COOP.role === 'hote';
  Object.assign(SANDWICH_NET, {
    actif: true, hote,
    moi: hote ? ID_HOTE : COOP.monId,
    envoyer(m) {
      if (COOP.role === 'hote') { for (const q of M.distants) if (q.pair) envoyerA(q.pair, { t: 'sw', de: ID_HOTE, m }, true); }
      else if (COOP.lien) envoyerA(COOP.lien.pair, { t: 'sw', m }, true);
    },
    joueurs: () => [{ qui: ID_HOTE, nom: (C.partie && C.partie.heros && C.partie.heros.nom) || COOP.hote || 'HÔTE' },
      ...M.distants.map(q => ({ qui: q.idNet, nom: q.nom }))],
    surInvitation: () => ouvrirCuisine(C.partie, () => {}),
  });
  toast('🍞 Vaisseau en coop : la cuisine se joue à plusieurs', '#ffd83a');
}

// Échap en cinématique, chez un coéquipier : son vote part chez l'hôte
export function envoyerPasse() { if (COOP.role === 'invite' && COOP.lien) envoyerA(COOP.lien.pair, { t: 'passeCine' }, true); }

// ---- Les jeux personnels en coop (tables du casino) ----------------------------------
// L'hôte demande au coéquipier de jouer SA table chez lui ; le gain revient par message.
// Sans réponse (déconnecté, onglet fermé) : un résultat tiré au hasard au bout d'une minute.
const JEUX_ATTENTE = new Map();
let nJeu = 0;
export function jouerChez(j, id, secours) {
  if (!j.pair || COOP.role !== 'hote') return Promise.resolve(secours());
  const k = ++nJeu;
  envoyerA(j.pair, { t: 'jeu', id, k }, true);
  return new Promise(res => {
    JEUX_ATTENTE.set(k, res);
    setTimeout(() => { if (JEUX_ATTENTE.has(k)) { JEUX_ATTENTE.delete(k); res(secours()); } }, 60000);
  });
}
async function jouerJeuInvite(m) {
  const { jouerTable } = await import('./casino-jeux.js');
  let g = 0;
  try { g = await jouerTable(m.id); } catch (e) { g = 0; }
  if (COOP.lien) envoyerA(COOP.lien.pair, { t: 'jeuRes', k: m.k, g }, true);
}
