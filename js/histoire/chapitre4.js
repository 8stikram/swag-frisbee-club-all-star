// ---------------------------------------------------------------------------
// CHAPITRE 4 — « LE PROJET ALPHONSE ».
//
// Tiré de la Saison 1 du JDR des potes : la Triade (MARCO le narcoleptique aux
// lunettes hantées, ALBERTO le cow-boy au grappin et son hamster Bulldozer,
// EDOUARD le révolutionnaire de Bobigny) braque un coffre à Zaun et tombe sur
// une cage d'Umbra : « Projet Alphonse — Ing. D. Bue ». Le héros passe par une
// Faille et se retrouve au milieu. Zaun → Targon → Ecopoint → le labo poulet →
// le sommet du labo de Ducoe Bue, le singe savant qui a volé le corps d'Alphonse.
// Jinx finit le travail sur sa roquette. La Triade se bat à tes côtés.
//
// Ton : n'importe quoi assumé, cartoon. Les blagues de derrière restent des
// blagues : on comprend, on ne montre rien.
// ---------------------------------------------------------------------------
import { M, ajouterPnj, ajouterEnnemi, ajouterProp, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, onde, texteFlottant, blesserJoueur, blesserEnnemi, cibleProche, son, selonGroupe, FORMES_PROJ } from './moteur.js';
import { L, parler, cine, marcher, attendre, entrerSalle } from './contexte.js';
import { APPARENCES, hdDe, faceDe, apparenceRobot } from './personnages.js';
import { objectif, titreSalle, fondu, toast, barreBoss, choix } from './ui.js';
import { DESSINS_PROPS, propDessine, propCaisse, logoUmbra } from './chapitre1.js';
import { SALLE_VAISSEAU } from './vaisseau.js';
import { portraitHD } from '../render/hd/persos-hd.js';
import { prechargerHD } from './decors-hd/index.js';
import { cadre, cadrePerso, impact, onomato, ralenti, choc, clignote } from './cinema.js';
import { debloquerPouvoir } from './pouvoirs.js';
import * as DZ from './decors-hd/zaun.js';
import * as DT from './decors-hd/targon.js';
import * as DE from './decors-hd/ecopoint.js';
import * as DL from './decors-hd/labopoulet.js';
import * as DS from './decors-hd/sommet.js';

const B = [50, 250, 910, 540];
export const SALLES = {
  zaun: { id: 'zaun', decor: 'zaun', bornes: B, depart: [110, 420], sortie: [870, 300, 960, 520], texteSortie: 'LA FAILLE ►', titre: 'ENTREPÔT DES FOSSES', sous: 'ZAUN · SALLE 1',
    cassables: [['cartons', 260, 520], ['bouteilles', 700, 300]] },
  targon: { id: 'targon', decor: 'targon', bornes: B, depart: [100, 440], sortie: [870, 300, 960, 520], texteSortie: 'LA FAILLE ►', titre: 'LE MONT TARGON', sous: 'SALLE 2' },
  ecopoint: { id: 'ecopoint', decor: 'ecopoint', bornes: B, depart: [100, 440], sortie: [860, 280, 960, 420], texteSortie: 'LE LABO ►', titre: 'ECOPOINT ANTARCTICA', sous: 'SALLE 3',
    cassables: [['cartons', 200, 300], ['borne', 760, 520]] },
  labopoulet: { id: 'labopoulet', decor: 'labopoulet', bornes: B, depart: [100, 440], sortie: [860, 280, 960, 420], texteSortie: '▲ LE SOMMET', titre: 'LE LABO POULET', sous: 'SALLE 4' },
  sommet: { id: 'sommet', decor: 'sommet', bornes: B, depart: [480, 500], titre: 'LE SOMMET DU LABO', sous: 'SALLE 5 · DUCOE BUE' },
};
SALLES.vaisseau_cine4 = { ...SALLE_VAISSEAU, id: 'vaisseau_cine4' };
// (branché plus bas, une fois la fonction définie)
export const ORDRE = ['zaun', 'targon', 'ecopoint', 'labopoulet', 'sommet'];
export const BOSS_FINAL = 'sommet';
// Les vraies dimensions des décors (quand leur module les donne)
export function brancherDecors(mods) {
  for (const [id, m] of Object.entries(mods)) {
    const S = SALLES[id]; if (!S || !m) continue;
    if (m.LARGEUR) S.largeur = m.LARGEUR;
    if (m.BORNES) S.bornes = [m.BORNES[0], m.BORNES[1] - 48, m.BORNES[2], m.BORNES[3] - 48];
    if (m.OBSTACLES) S.murs = m.OBSTACLES;
    if (m.SORTIE) S.sortie = m.SORTIE;
  }
}
brancherDecors({ zaun: DZ, targon: DT, ecopoint: DE, labopoulet: DL, sommet: DS });

// ---- LES GENS ----------------------------------------------------------------------------
// Un visage : le dessin HD du perso s'il existe, sinon sa version « pièces »
function visage(ck) {
  try { const f = portraitHD(ck); if (f) return f; } catch (e) { }
  return APPARENCES[ck] ? faceDe(APPARENCES[ck]) : null;
}
const GENS = {
  marco: () => ({ qui: 'MARCO', face: visage('marco'), couleur: '#35e0ff', droite: true }),
  alberto: () => ({ qui: 'ALBERTO', face: visage('alberto'), couleur: '#c8302a', droite: true }),
  edouard: () => ({ qui: 'EDOUARD', face: visage('edouard'), couleur: '#d8262c', droite: true }),
  alphonse: () => ({ qui: 'ALPHONSE (HOLOGRAMME)', face: visage('marco'), couleur: '#9fe8ff', droite: true }),
  rakkor: () => ({ qui: 'LA CHEFFE RAKKOR', face: visage('cheffe_rakkor'), couleur: '#e0b040', droite: true }),
  taureau: () => ({ qui: 'TAUREAU NOIR 76', face: visage('taureau76'), couleur: '#ff5340', droite: true }),
  jingle: () => ({ qui: 'JINGLE BELLS', face: visage('jingle'), couleur: '#ffd83a', droite: true }),
  bue: () => ({ qui: 'DUCOE BUE', face: visage('ducoebue'), couleur: '#a050ff', droite: true }),
  jinx: () => ({ qui: 'JINX', face: visage('jinx'), couleur: '#3a7aff', droite: true }),
  winston: () => ({ qui: 'WINSTON', face: visage('winston'), couleur: '#9fe8ff', droite: true }),
  batisseur: () => ({ qui: 'LE BÂTISSEUR', face: visage('batisseur'), couleur: '#d8262c', droite: true }),
  hurleur: () => ({ qui: 'LE HURLEUR', face: visage('hurleur'), couleur: '#ffd83a', droite: true }),
  pompeur: () => ({ qui: 'LE POMPEUR', face: visage('pompeur'), couleur: '#f4f4f6', droite: true }),
  mrfeast: () => ({ qui: 'MRFEAST', face: visage('mrfeast'), couleur: '#1a6aff', droite: true }),
  leon: () => ({ qui: 'LÉON', face: visage('leon'), couleur: '#9fe8ff', droite: true }),
};
const memo = new Map();
const G_ = k => { if (!memo.has(k)) memo.set(k, GENS[k]()); return memo.get(k); };
const D = (k, texte, plus) => L(G_(k), texte, plus);
const N = (texte, plus) => L(null, texte, plus);

// ---- LES PROJECTILES ------------------------------------------------------------------------------
Object.assign(FORMES_PROJ, {
  balle(g, p) { const a = Math.atan2(p.vy || 0, p.vx || 1); g.save(); g.translate(p.x, p.y); g.rotate(a); g.fillStyle = '#c8a040'; g.fillRect(-6, -2, 10, 4); g.fillStyle = '#fff2b0'; g.fillRect(-6, -2, 10, 1); g.fillStyle = '#ffd83a'; g.globalAlpha = .5; g.fillRect(-18, -1, 12, 2); g.restore(); },
  gale(g, p) { g.save(); g.fillStyle = '#5df08a'; g.globalAlpha = .85; g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8ffb0'; g.fillRect(p.x - 3, p.y - 4, 3, 3); g.fillRect(p.x + 2, p.y + 1, 2, 2); g.restore(); },
  acide(g, p) { g.save(); g.fillStyle = '#7a2aff'; g.globalAlpha = .8; g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill(); g.fillStyle = '#5df08a'; g.beginPath(); g.arc(p.x - p.r * .3, p.y - p.r * .3, p.r * .4, 0, Math.PI * 2); g.fill(); g.restore(); },
  banane(g, p) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot || 0); g.strokeStyle = '#ffd83a'; g.lineWidth = 6; g.beginPath(); g.arc(0, 4, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.fillStyle = '#5a3a10'; g.fillRect(-9, -2, 3, 3); g.restore(); },
  rayon(g, p) { g.save(); g.fillStyle = '#2a0a4a'; g.beginPath(); g.arc(p.x, p.y, p.r + 3, 0, Math.PI * 2); g.fill(); g.fillStyle = '#a050ff'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill(); g.restore(); },
  poisson(g, p) {
    const a = Math.atan2(p.vy || 0, p.vx || 1);
    g.save(); g.translate(p.x, p.y); g.rotate(a);
    g.fillStyle = '#3a7aff'; g.beginPath(); g.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1a3a8a'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(-22, -8); g.lineTo(-22, 8); g.closePath(); g.fill();
    g.fillStyle = '#f2698c'; g.fillRect(6, -2, 4, 4); g.fillStyle = '#ffd83a'; g.fillRect(-6, -9, 2, 4); g.fillRect(-2, -9, 2, 3);
    g.restore();
  },
});
if (!DESSINS_PROPS.zoneRond) DESSINS_PROPS.zoneRond = (g, p, t, x, y, r, coul, t0, duree) => {
  const k = Math.min(1, (t - t0) / duree);
  g.save(); g.translate(x, y); g.scale(1, .45);
  g.globalAlpha = .16 + .1 * Math.sin(t * 28); g.fillStyle = coul; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.globalAlpha = .5; g.beginPath(); g.arc(0, 0, r * k, 0, Math.PI * 2); g.fill();
  g.globalAlpha = .9; g.strokeStyle = coul; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
  g.restore();
};
// le mur de « boules » translucides de Marco (on ne pose pas de questions)
DESSINS_PROPS.murBoules = (g, p, t, x) => {
  g.save();
  for (let i = 0; i < 28; i++) {
    const yy = 250 + (i % 14) * 22, xx = x + (i >= 14 ? 22 : 0) + Math.sin(t * 3 + i) * 2;
    g.globalAlpha = .45; g.fillStyle = '#ffd0e0';
    g.beginPath(); g.arc(xx - 7, yy, 9, 0, Math.PI * 2); g.arc(xx + 7, yy, 9, 0, Math.PI * 2); g.fill();
    g.globalAlpha = .8; g.fillStyle = '#ffffff'; g.fillRect(xx - 10, yy - 5, 3, 3); g.fillRect(xx + 4, yy - 5, 3, 3);
  }
  g.globalAlpha = 1; g.font = 'bold 14px monospace'; g.fillStyle = '#ff7fd0'; g.textAlign = 'center';
  g.fillText('×112', x + 11, 236);
  g.restore();
};
// le Gîte Cazou d'Edouard : une cabane blindée montée en dix secondes
DESSINS_PROPS.gite = (g, p, t, x, y) => {
  g.save();
  g.fillStyle = '#3a2a1a'; g.fillRect(x - 46, y - 64, 92, 64);
  g.fillStyle = '#6a4a2a'; for (let i = 0; i < 4; i++) g.fillRect(x - 44, y - 62 + i * 16, 88, 12);
  g.fillStyle = '#8a8e99'; g.fillRect(x - 50, y - 68, 100, 6); g.fillRect(x - 50, y - 4, 100, 6);
  g.fillStyle = '#d8262c'; g.beginPath(); g.moveTo(x - 56, y - 66); g.lineTo(x, y - 100); g.lineTo(x + 56, y - 66); g.closePath(); g.fill();
  g.fillStyle = '#ffd83a'; g.font = 'bold 11px monospace'; g.textAlign = 'center'; g.fillText('GÎTE CAZOU', x, y - 72);
  g.fillStyle = '#1a1210'; g.fillRect(x - 10, y - 34, 20, 34);
  g.restore();
};
// le champignon atomique… de paillettes
DESSINS_PROPS.champignon = (g, p, t, x, y, t0) => {
  const k = Math.min(1, (t - t0) / 1.2), f = Math.max(0, 1 - Math.max(0, t - t0 - 3) / 1.5);
  if (f <= 0) return;
  g.save(); g.globalAlpha = f;
  const cols = ['#ff7fd0', '#ffd83a', '#35e0ff', '#ffffff', '#b08aff'];
  // le pied
  for (let i = 0; i < 40; i++) { g.fillStyle = cols[i % 5]; const yy = y - k * 220 * (i / 40); g.fillRect(x - 18 + Math.sin(i * 1.7 + t * 4) * 12, yy, 4, 4); }
  // la tête
  for (let i = 0; i < 160; i++) {
    const a = i * 2.39996, r = Math.sqrt(i / 160) * 120 * k;
    g.fillStyle = cols[i % 5]; g.fillRect(x + Math.cos(a) * r * 1.4, y - 230 * k + Math.sin(a) * r * .6 + Math.sin(t * 5 + i) * 2, 4, 4);
  }
  g.restore();
};

function danger($, x, y, r, delai, degats, coul, texte = 'SPLOTCH !') {
  const prop = propDessine('zoneRond', [x, y, r, coul, M.temps, delai], { x, y: 0, sol: true });
  $(attendre(delai * 1000)).then(() => {
    const i = M.props.indexOf(prop); if (i >= 0) M.props.splice(i, 1);
    M.secousse = Math.max(M.secousse, 8); son('bigbounce');
    onde(x, y - 10, coul, r * 1.1, .4); eclat(x, y - 20, coul, 14, 260);
    texteFlottant(x, y - 60, texte, coul, 18);
    for (const j of M.joueurs) if (!j.mort && Math.hypot(j.x - x, (j.y + 40 - y) / .45) < r + 10) blesserJoueur(degats, { x, y }, j);
  }).catch(() => { });
}

// ---- LES ENNEMIS ---------------------------------------------------------------------------------------
let nR = 0;
const rakkor = (x, y, o = {}) => ajouterEnnemi({ type: 'gangster', x, y, ck: 'rakkor', hd: null, entree: true, couleur: '#e0b040', taille: .92, ...o });
const rakkorLance = (x, y, o = {}) => ajouterEnnemi({ type: 'lanceur', x, y, ck: 'rakkor', hd: null, entree: true, couleur: '#e0b040', projCouleur: '#ffd83a', taille: .92, ...o });
const tourelle = (x, y, o = {}) => ajouterEnnemi({ type: 'robot', x, y, hd: hdDe(apparenceRobot(nR++)), entree: true, couleur: '#35e0ff', projCouleur: '#35e0ff', ...o });
const poulet = (x, y, o = {}) => ajouterEnnemi({ type: 'gangster', x, y, ck: 'poulet', hd: null, entree: true, couleur: '#e0a040', taille: .9, ...o });
const pouletVif = (x, y, o = {}) => ajouterEnnemi({ type: 'rapide', x, y, ck: 'poulet', hd: null, entree: true, couleur: '#e0a040', taille: .75, ...o });
const pouletGras = (x, y, o = {}) => ajouterEnnemi({ type: 'costaud', x, y, ck: 'poulet', hd: null, entree: true, couleur: '#e0a040', taille: 1.35, ...o });
const FABRIQUE = { r: rakkor, l: rakkorLance, t: tourelle, p: poulet, v: pouletVif, g: pouletGras };
const MAX_DEBOUT = 8;
const debout = () => M.ennemis.filter(e => !e.mort && !e.boss).length;
// encore : si donné, le groupe s'arrête dès qu'il renvoie faux (un groupe lancé sans
// attendre pendant un boss ne doit plus faire apparaître personne une fois le boss tombé)
async function groupe($, v, ou, pause = 140, encore = null) {
  const l = [];
  for (const [k, n] of Object.entries(v)) for (let i = 0; i < selonGroupe(n); i++) l.push(k);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  for (const k of l) {
    if (encore && !encore()) return;
    await $(quand(() => debout() < MAX_DEBOUT || (encore && !encore())));
    if (encore && !encore()) return;
    const [x, y] = ou(k); FABRIQUE[k](x, y); await $(attendre(pause));
  }
}
const cote = c => () => {
  const b = M.salle.bornes, l = (M.salle.largeur || 960);
  const cx = M.cam.cx ?? 480;
  if (c === 'g') return [Math.max(b[0], cx - 470), b[1] + 30 + Math.random() * (b[3] - b[1] - 30)];
  if (c === 'd') return [Math.min(b[2], cx + 470), b[1] + 30 + Math.random() * (b[3] - b[1] - 30)];
  return [Math.max(b[0] + 60, Math.min(Math.min(b[2], l) - 60, cx - 340 + Math.random() * 680)), b[1] - 10];
};
const bords = () => { const r = Math.random(); return r < .45 ? cote('d')() : r < .8 ? cote('g')() : cote('h')(); };
const vieBoss = base => base * selonGroupe(10) / 10;

// ---- LA TRIADE : trois alliés, chacun son truc ------------------------------------------------------------
// MARCO s'endort par moments (Narcolepsie Coupable) et se réveille en rafale de 9 mm ;
// ALBERTO tire au grappin (il ramène un ennemi et l'assomme : « YIHAAAH ») et
// Bulldozer rote une onde rose ; EDOUARD refile la Gale de Bobigny (ça gratte, ça fait mal).
function ennemiProche(p, portee = 9999) {
  let c = null, dm = portee;
  for (const e of M.ennemis) { if (e.mort || e.entreeT > 0 || e.invuln) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < dm) { dm = d; c = e; } }
  return c;
}
function tirAllie(p, cible, forme, couleur, degats, v = 640) {
  const ex = cible.x - p.x, ey = cible.y - 30 - (p.y - 22), n = Math.hypot(ex, ey) || 1;
  M.projectiles.push({ camp: 'nova', x: p.x + ex / n * 20, y: p.y - 22 + ey / n * 20, vx: ex / n * v, vy: ey / n * v, r: 8, degats, vie: 1.1, rot: 0, touches: new Set(), owner: M.joueur, forme, couleur });
  p.throwPoseT = .28; son('throw');
}
function suivreOuViser(p, dt, cible, distance = 200) {
  const b = M.salle.bornes, j = M.joueur || p;
  let bx, by;
  if (cible) { const n = Math.hypot(p.x - cible.x, p.y - cible.y) || 1; bx = cible.x + (p.x - cible.x) / n * distance; by = cible.y + (p.y - cible.y) / n * 110; }
  else { bx = j.x + (p.cote || -1) * 90; by = j.y + (p.rang || 0) * 26; }
  const dx = bx - p.x, dy = by - p.y, d = Math.hypot(dx, dy);
  if (d > 14) { const v = 190; p.x = Math.max(b[0], Math.min(b[2], p.x + dx / d * v * dt)); p.y = Math.max(b[1], Math.min(b[3], p.y + dy / d * v * dt)); p.moving = true; }
  else p.moving = false;
  if (cible) p.face = cible.x >= p.x ? 1 : -1; else if (d > 14) p.face = dx >= 0 ? 1 : -1;
}
const hote = () => !(M.reseau && M.reseau.role === 'invite');
function marcoAllie(p) {
  p.cd = 1; p.eveilT = 6 + Math.random() * 3; p.dortT = 0;
  p.maj = (p, dt) => {
    if (!hote()) return;
    if (p.dortT > 0) {
      p.dortT -= dt; p.moving = false;
      if (Math.random() < dt * 1.5) texteFlottant(p.x + 10, p.y - 80, 'Zzz…', '#9fe8ff', 12);
      if (p.dortT <= 0) {
        // réveil en sursaut : rafale
        texteFlottant(p.x, p.y - 96, 'HEIN ?! PAN PAN PAN !', '#ffd83a', 15);
        const c = ennemiProche(p, 700);
        if (c) for (let i = 0; i < 4; i++) setTimeout(() => { if (!c.mort) tirAllie(p, c, 'balle', '#ffd83a', 10, 900); }, i * 110);
        p.eveilT = 6 + Math.random() * 4;
      }
      return;
    }
    p.eveilT -= dt;
    if (p.eveilT <= 0) { p.dortT = 2.6 + Math.random(); texteFlottant(p.x, p.y - 96, 'NARCOLEPSIE COUPABLE', '#9fe8ff', 12); return; }
    const c = ennemiProche(p);
    suivreOuViser(p, dt, c, 230);
    p.cd -= dt;
    if (c && p.cd <= 0 && Math.hypot(c.x - p.x, c.y - p.y) < 560) { p.cd = 1.05; tirAllie(p, c, 'balle', '#ffd83a', 9, 900); }
  };
  return p;
}
function albertoAllie(p) {
  p.cd = 1.4; p.grapCd = 5; p.rotCd = 9;
  p.maj = (p, dt) => {
    if (!hote()) return;
    const c = ennemiProche(p);
    suivreOuViser(p, dt, c, 170);
    p.cd -= dt; p.grapCd -= dt; p.rotCd -= dt;
    if (!c) return;
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (p.grapCd <= 0 && d < 520 && !c.boss) {
      // le grappin : il le ramène et il l'assomme
      p.grapCd = 7 + Math.random() * 2;
      texteFlottant(p.x, p.y - 96, 'YIHAAAAAH !', '#ffd83a', 16);
      const tx = p.x + p.face * 60, ty = p.y;
      c.x += (tx - c.x) * .7; c.y += (ty - c.y) * .7; c.stun = Math.max(c.stun || 0, 1.4);
      onde(c.x, c.y, '#c8a060', 50, .3); son('catch');
      blesserEnnemi(c, 10, { x: p.x, y: p.y, owner: M.joueur });
      return;
    }
    if (p.rotCd <= 0 && d < 220) {
      // Bulldozer rote : une onde rose
      p.rotCd = 11 + Math.random() * 3;
      texteFlottant(p.x, p.y - 104, 'BULLDOZER : *ROT*', '#ff7fd0', 15);
      onde(p.x, p.y, '#ff7fd0', 170, .5); M.secousse = Math.max(M.secousse, 6); son('bigbounce');
      for (const e of [...M.ennemis]) if (!e.mort && Math.hypot(e.x - p.x, e.y - p.y) < 170) { blesserEnnemi(e, 14, { x: p.x, y: p.y, owner: M.joueur }); e.stun = Math.max(e.stun || 0, .8); }
      for (const q of M.projectiles) if (q.camp === 'ennemi' && Math.hypot(q.x - p.x, q.y - p.y) < 170) q.mort = true;
      return;
    }
    if (p.cd <= 0 && d < 520) { p.cd = 1.3; tirAllie(p, c, null, '#c8302a', 8); }
  };
  return p;
}
function edouardAllie(p) {
  p.cd = 1.2; p.galeCd = 3;
  p.maj = (p, dt) => {
    if (!hote()) return;
    // la gale : ça gratte et ça pique, tant que ça dure
    for (const e of M.ennemis) {
      if (e.mort || !(e.galeT > 0)) continue;
      e.galeT -= dt; e.galeTic = (e.galeTic || 0) - dt;
      if (e.galeTic <= 0) { e.galeTic = .5; blesserEnnemi(e, 3, { x: e.x, y: e.y, owner: M.joueur }); if (Math.random() < .3) texteFlottant(e.x, e.y - 84, '*gratte*', '#5df08a', 10); }
    }
    const c = ennemiProche(p);
    suivreOuViser(p, dt, c, 240);
    p.cd -= dt; p.galeCd -= dt;
    if (!c) return;
    if (p.galeCd <= 0) {
      p.galeCd = 6 + Math.random() * 2;
      texteFlottant(p.x, p.y - 96, 'LA GALE DE BOBIGNY !', '#5df08a', 14);
      const l = M.ennemis.filter(e => !e.mort && !e.invuln).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 3);
      for (const e of l) { e.galeT = 4.5; onde(e.x, e.y, '#5df08a', 40, .3); }
      return;
    }
    if (p.cd <= 0 && Math.hypot(c.x - p.x, c.y - p.y) < 520) { p.cd = 1.1; tirAllie(p, c, 'gale', '#5df08a', 7); }
  };
  return p;
}
const TRIADE = { marco: marcoAllie, alberto: albertoAllie, edouard: edouardAllie };
const NOMS = { marco: 'MARCO', alberto: 'ALBERTO', edouard: 'EDOUARD', taureau76: 'TAUREAU NOIR 76', edouard_poulet: 'EDOUARD',
  marco_targon: 'MARCO', marco_soude: 'MARCO', marco_final: 'MARCO', alberto_targon: 'ALBERTO', alberto_beau: 'ALBERTO', edouard_bave: 'EDOUARD', edouard_os: 'EDOUARD' };
const COULS = { marco: '#35e0ff', alberto: '#ffb347', edouard: '#5df08a', taureau76: '#ff5340', edouard_poulet: '#ffd890' };
for (const k of Object.keys(NOMS)) COULS[k] ??= COULS[k.split('_')[0]];
function appelerTriade(j, quiAlberto = 'alberto', quiEdouard = 'edouard', quiMarco = 'marco') {
  const l = [];
  const mk = (ck, dx, dy, ia, rang, coteV) => {
    const b = M.salle.bornes, p = ajouterPnj({ ck, x: Math.max(b[0] + 30, Math.min(b[2] - 30, j.x + dx)), y: Math.max(b[1], Math.min(b[3], j.y + dy)), face: 1, nom: NOMS[ck], couleurNom: COULS[ck] });
    p.allie = true; p.rang = rang; p.cote = coteV; ia(p); l.push(p); return p;
  };
  mk(quiMarco, -70, -30, marcoAllie, -1, -1);
  mk(quiAlberto, -90, 20, albertoAllie, 1, -1);
  mk(quiEdouard, 60, 30, edouardAllie, 1, 1);
  return l;
}
const triadeDe = () => ({
  marco: M.pnjs.find(p => p.ck && p.ck.startsWith('marco') && p.nom === 'MARCO'),
  alberto: M.pnjs.find(p => p.ck && (p.ck.startsWith('alberto') || p.ck === 'taureau76')),
  edouard: M.pnjs.find(p => p.ck && p.ck.startsWith('edouard')),
});
// pendant une cinématique, la Triade se tient tranquille
const figer = l => { for (const p of l) { p._maj = p.maj; p.maj = null; p.moving = false; } };
const lacher = l => { for (const p of l) { if (p._maj) p.maj = p._maj; } };

// ---- LA CINÉMATIQUE D'OUVERTURE ---------------------------------------------------------------------------
async function ouverture($) {
  prechargerHD(ORDRE);
  const j = entrerSalle(SALLES.vaisseau_cine4);
  cine(true);
  const lx = j.x - 160;
  ajouterPnj({ ck: 'leon', x: lx, y: j.y, face: 1, nom: 'LÉON', couleurNom: '#9fe8ff' });
  cadre(j.x - 80, j.y - 60, .95, 9); await $(attendre(60));
  await $(fondu(false));
  cadre(j.x - 80, j.y - 20, 1.2, .3);
  await $(parler([N('Le vaisseau file vers le Pôle. Trois jours de voyage.')]));
  // l'alarme : tout passe au rouge, l'image tremble, la caméra se rapproche d'un coup
  const alarme = clignote('#ff2a3a', '#2a0610', 330, .22);
  choc(10, '#ff2a3a', .5);
  cadre(j.x - 80, j.y - 20, 1.55, 2.5);
  await $(parler([
    N('Puis l\'alarme hurle.'),
    D('leon', 'Une Faille vient de s\'ouvrir juste devant nous. Et elle émet un signal. Un vieux code d\'Umbra.'),
    D('leon', '« PROJET ALPHONSE — Ing. D. Bue ». Signé d\'un petit parapluie noir. Comme les enveloppes de Kirkito.'),
    L('heros', 'Umbra fabrique encore des monstres ?'),
    D('leon', 'Je sais pas. Mais de l\'autre côté, il y a un entrepôt, trois types qui braquent un coffre… et un truc de quatre mètres qui leur fonce dessus.'),
  ]));
  alarme();
  cadrePerso(j, 2.1, 2.2); ralenti(.45, 900);
  await $(parler([L('heros', 'J\'y vais. Le Pôle peut attendre deux heures.')]));
  M.flash = .8; M.flashCouleur = '#a050ff'; son('sixpaths');
  await $(impact('FAILLE !', '#a050ff'));
  await $(fondu(true));
  cadre(null);
}

// ---- SALLE 1 : ENTREPÔT DES FOSSES (ZAUN) — MORDICUS -------------------------------------------------------
async function zaun($) {
  const S = SALLES.zaun;
  const j = entrerSalle(S); objectif('');
  const l = appelerTriade(j); const { marco, alberto, edouard } = triadeDe();
  marco.x = 300; marco.y = 290; alberto.x = 380; alberto.y = 320; edouard.x = 250; edouard.y = 350;
  const porte = DZ.PORTE_BLAIREAU || [1240, 206, 1360, 242], px = (porte[0] + porte[2]) / 2, py = (porte[1] + porte[3]) / 2 + 60;
  figer(l);
  cine(true);
  cadre(300, 320, 1.5, .7);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(parler([
    N('Les Fosses de Zaun. Un entrepôt qui pue le métal chaud et la chimie. Trois silhouettes devant un coffre.'),
    D('marco', '(il avale une balle de 9 mm) …C\'est pour les stocker. Une poche, c\'est volable. Un estomac, non.'),
    D('alberto', 'Il fait ça à chaque braquage. On s\'y fait, compadre.'),
    D('marco', 'Je crochète… je crochète… je cro…'),
    N('Marco s\'endort debout, la main sur la serrure. NARCOLEPSIE COUPABLE.'),
  ]));
  marco.forceFr = 'plonge';
  texteFlottant(marco.x, marco.y - 80, 'Zzz…', '#9fe8ff', 16);
  await $(parler([
    D('edouard', 'Il dort. Encore. Et il rêve qu\'il achète une île privée à MrFeast, je le vois à sa tête.'),
    L('heros', 'Euh… salut ? Je viens d\'une Faille. Il y a un truc énorme qui…'),
    D('alberto', 'Un nouveau ! Bienvenue dans la Triade, l\'ami. Le coffre est ouvert ! Il y a…'),
    N('Pas d\'or. Une cage. À l\'intérieur, une roue de hamster. Une étiquette : « PROJET ALPHONSE — Ing. D. Bue ».'),
    D('edouard', 'Une roue de hamster. On a braqué Umbra pour une roue de hamster.'),
  ]));
  // MORDICUS défonce la porte
  cadre(px, py, 1.25, 1.6);
  M.secousse = 20; son('bigbounce');
  await $(impact('BRAAAOUM !', '#a050ff'));
  const mo = ajouterEnnemi({ type: 'boss', boss: true, x: px, y: py, ck: 'mordicus', hd: null, face: -1, vie: vieBoss(900), entree: false, lourd: true, rayon: 54, nom: 'MORDICUS', invuln: true, taille: 2.4 });
  mo.ia = () => { };
  eclat(px, py - 30, '#a050ff', 30, 360); eclat(px, py - 30, '#5df08a', 20, 300);
  await $(marcher(mo, px - 220, py + 20, 120));
  cadrePerso(mo, 1.6, .9);
  await $(parler([
    N('Un blaireau. Quatre mètres. Les veines qui brillent violet. La bave qui ronge le béton.'),
    D('edouard', 'C\'est du Shimmer. Il est bourré au Shimmer jusqu\'aux moustaches.'),
    D('alberto', 'Personne ne touche à mon hamster.'),
    D('edouard', 'Ton hamster est dans ta poche, Alberto.'),
    D('alberto', 'JUSTEMENT.'),
    N('Edouard s\'allonge par terre pour régler son complexe d\'infériorité face à un truc de quatre mètres. Échec. Il aboie.'),
    D('edouard', 'WOUF ! …Pardon. WOUF !'),
  ]));
  onomato('WOUF !', edouard.x, edouard.y - 50, '#ffd83a', 18);
  cadre(null); lacher(l); marco.forceFr = null; marco.dortT = 3;
  cine(false);
  M.boss = mo; mo.invuln = false;
  const barre = () => barreBoss('MORDICUS', Math.max(0, mo.vie / mo.vieMax));
  objectif('Abats Mordicus');
  // PHASE 1 : coups de griffes et bulles d'acide
  mo.tirT = 1.6; mo.coupT = 2.4;
  const ia1 = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    e.tirT -= dt; e.coupT -= dt;
    const q = cibleProche(e); if (!q) return;
    e.face = q.x >= e.x ? 1 : -1;
    const dx = q.x - e.x, dy = q.y - e.y, d = Math.hypot(dx, dy) || 1;
    e.dep = d > 140 ? { x: dx / d * (e.rage ? 120 : 85), y: dy / d * 70 } : { x: 0, y: 0 };
    if (e.coupT <= 0 && d < 190) {
      e.coupT = 2.2; e.throwPoseT = .35;
      onde(e.x + e.face * 70, e.y + 20, '#a050ff', 110, .3); son('bigbounce'); M.secousse = Math.max(M.secousse, 8);
      for (const j of M.joueurs) if (!j.mort && Math.hypot(j.x - (e.x + e.face * 70), j.y - e.y) < 110) blesserJoueur(14, e, j);
    }
    if (e.tirT <= 0) {
      e.tirT = e.rage ? 1.5 : 2.2;
      // des bulles d'acide en éventail, puis des flaques qui tombent
      const a0 = Math.atan2(q.y - e.y, q.x - e.x);
      for (let i = 0; i < 5; i++) { const a = a0 + (i - 2) * .26; tirEnnemi({ x: e.x, y: e.y - 40, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, degats: 9, r: 11, couleur: '#7a2aff', forme: 'acide' }); }
      if (e.rage) for (const j of M.joueurs) if (!j.mort) danger($, j.x, j.y + 40, 60, 1, 12, '#7a2aff', 'BLURP !');
      son('throw');
    }
  };
  mo.ia = ia1;
  mo.plancher = mo.vieMax * .6;
  await $(quand(() => { barre(); return mo.vie <= mo.vieMax * .6; }));
  // CINÉ : LE GRAPPIN DE L'EXTRÊME
  mo.invuln = true; for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  cine(true); figer(l);
  cadrePerso(alberto, 1.7, 1.2);
  await $(parler([
    D('alberto', 'Bon. Il me faut un point d\'accroche solide.'),
    N('Alberto vise. Pas la patte. Pas la queue. Un peu plus haut. Enfin… un peu plus bas. Là où le blaireau ne s\'y attend pas du tout.'),
  ]));
  son('catch');
  cadrePerso(mo, 1.5, 1.4);
  await $(impact('RÉUSSITE CRITIQUE', '#ffd83a'));
  await $(parler([
    D('alberto', 'ACCROCHÉ ! YIIIIHAAAAAAAAAAAAH !!!'),
    N('Alberto fait tournoyer un blaireau de quatre mètres comme un lasso. Le blaireau ne comprend pas ce qui lui arrive. Personne ne comprend.'),
    D('edouard', 'Je profite qu\'il tourne. CONTACT CUTANÉ. Gale de Bobigny, cadeau.'),
  ]));
  mo.galeT = 99; texteFlottant(mo.x, mo.y - 140, '*GRATTE GRATTE*', '#5df08a', 18);
  cadre(null); lacher(l); cine(false);
  // PHASE 2 : il tourne autour d'Alberto, en jetant de l'acide en anneaux, et ça le gratte
  mo.invuln = false; mo.rage = true; mo.angle = 0; mo.anneauT = 1.5;
  mo.ia = (e, dt) => {
    if (!M.controle) return;
    e.angle += dt * 1.6;
    const cx = alberto.x, cy = alberto.y;
    const b = M.salle.bornes;
    const tx = Math.max(b[0] + 60, Math.min(b[2] - 60, cx + Math.cos(e.angle) * 220)), ty = Math.max(b[1] + 20, Math.min(b[3] - 20, cy + Math.sin(e.angle) * 120));
    e.dep = { x: (tx - e.x) * 3, y: (ty - e.y) * 3 }; e.face = Math.cos(e.angle + Math.PI / 2) >= 0 ? 1 : -1;
    e.anneauT -= dt;
    if (e.anneauT <= 0) {
      e.anneauT = 2.4;
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + M.temps; tirEnnemi({ x: e.x, y: e.y - 40, vx: Math.cos(a) * 200, vy: Math.sin(a) * 160, degats: 8, r: 10, couleur: '#7a2aff', forme: 'acide', vie: 3.5 }); }
    }
    if (Math.random() < dt * .8) texteFlottant(e.x, e.y - 150, ['*gratte*', 'GRRRR', '*GRATTE*'][Math.floor(Math.random() * 3)], '#5df08a', 13);
    if (e.galeTic === undefined || (e.galeTic -= dt) <= 0) { e.galeTic = .6; blesserEnnemi(e, 2, { x: e.x, y: e.y, owner: M.joueur }); }
  };
  mo.plancher = mo.vieMax * .25;
  await $(quand(() => { barre(); return mo.vie <= mo.vieMax * .25; }));
  // CINÉ : BULLDOZER ET LES BALLES DE 9 MM
  mo.invuln = true; for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  mo.ia = () => { }; mo.dep = { x: 0, y: 0 };
  cine(true); figer(l);
  cadrePerso(mo, 1.4, 1);
  await $(parler([N('Mordicus crache une énorme bulle d\'acide droit sur Alberto.')]));
  cadrePerso(alberto, 1.8, 1.6);
  await $(parler([
    D('alberto', 'BULLDOZER ! BOUCLIER !'),
    N('Le hamster bondit hors de la poche, ouvre grand la bouche… et aspire tout le gaz.'),
  ]));
  const bull = ajouterPnj({ ck: 'bulldozer', x: alberto.x + alberto.face * 40, y: alberto.y + 10, face: 1, nom: 'BULLDOZER', couleurNom: '#ffb347', taille: .55 });
  await $(marcher(bull, mo.x - 140, mo.y + 10, 320));
  ralenti(.2, 900);
  onde(alberto.x, alberto.y - 20, '#ff7fd0', 260, .7); M.flash = .5; M.flashCouleur = '#ff7fd0'; M.secousse = 16;
  await $(impact('*ROOOOT*', '#ff7fd0'));
  await $(marcher(bull, alberto.x, alberto.y + 6, 360)); bull.cache = true;
  cadrePerso(marco, 1.8, 1.4);
  await $(parler([
    N('L\'onde de choc rose réveille Marco en sursaut.'),
    D('marco', 'HEIN ?! QUOI ?! J\'AI ACHETÉ L\'ÎLE ?!'),
    D('edouard', 'Marco. Les balles. MAINTENANT.'),
    D('marco', 'Ah. Les balles. Elles sont… pas exactement dans le chargeur.'),
    N('Marco s\'éloigne derrière une caisse. Il récupère ses munitions par la voie naturelle. On n\'en montrera rien. On entend juste « plop ». Deux fois.'),
    D('marco', 'Rechargé. Ne me serrez pas la main.'),
  ]));
  cadre(mo.x - 120, mo.y - 30, 1.6, 2);
  ralenti(.15, 1400);
  for (let i = 0; i < 2; i++) setTimeout(() => tirAllie(marco, mo, 'balle', '#ffd83a', 0, 1200), i * 240);
  await $(attendre(700));
  await $(impact('EN PLEINE CIBLE !!', '#ff5340'));
  await $(parler([N('Deux balles. Même trou. Celui qu\'Alberto avait déjà visé. Mordicus se fige. Il gonfle. Il brille.')]));
  // il explose en paillettes
  M.flash = 1; M.flashCouleur = '#ffffff'; M.secousse = 26; son('sixpaths');
  for (const c of ['#ff7fd0', '#ffd83a', '#35e0ff', '#ffffff', '#b08aff']) eclat(mo.x, mo.y - 60, c, 40, 520);
  onomato('POUF ! ✦ PAILLETTES ✦', mo.x, mo.y - 140, '#ff7fd0', 30);
  mo.vie = 0; mo.mort = true; mo.invisible = true; mo.cache = true;
  barreBoss(null); M.boss = null;
  await $(attendre(1300));
  cadre(480, 330, 1.2, 1);
  await $(parler([
    N('Dans les paillettes, un collier de laboratoire roule aux pieds du héros. Une étiquette : « SUJET 12 — ESSAI DE FUSION ». Et un petit parapluie noir.'),
    D('edouard', 'Bon. On va pas dormir dehors. Donnez-moi dix secondes.'),
  ]));
  propDessine('gite', [520, 300], { x: 520, y: 300, h: 100 });
  eclat(520, 260, '#c8a060', 20, 240); son('catch');
  await $(parler([
    N('Dix secondes plus tard : un Gîte Cazou blindé, toit rouge, porte en chêne. Edouard s\'essuie les mains.'),
    D('alberto', 'Pas le temps de dormir, compadre. La cage. Elle bouge.'),
    N('Dans la cage, la roue de hamster s\'est mise à tourner toute seule. Elle projette une carte : une montagne qui perce le ciel.'),
    D('alberto', 'Le Targon. Accrochez-vous, je nous téléporte. Avec la cage.'),
    L('heros', 'Tu sais téléporter des gens ?'),
    D('alberto', 'Personne ne sait vraiment, l\'ami. On fait juste semblant très fort.'),
  ]));
  cadre(null);
  M.flash = .9; M.flashCouleur = '#a050ff';
  await $(fondu(true));
}

// ---- SALLE 2 : LE MONT TARGON — LA DIPLOMATIE DU CHAOS ----------------------------------------------------------
async function targon($) {
  const S = SALLES.targon;
  const j = entrerSalle(S); objectif('');
  const l = appelerTriade(j, 'alberto_targon', 'edouard_bave', 'marco_targon'); const { marco, alberto, edouard } = triadeDe();
  // d'abord, la montée : le chemin des braseros jusqu'au sommet
  cine(true); figer(l);
  cadre(j.x + 300, j.y - 60, 1.05, .5);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(parler([
    N('Le Mont Targon. Si haut que les étoiles sont à portée de main. Si froid que les cils gèlent.'),
    D('alberto', 'La cage tire vers le haut. Elle veut aller au sommet. On grimpe.'),
  ]));
  cadre(null); lacher(l); cine(false);
  objectif('Grimpe jusqu\'au sommet ►');
  // n'importe quel joueur de l'équipe arrivé en haut déclenche la scène (pas seulement l'hôte)
  const enTete = () => M.joueurs.filter(q => !q.mort).sort((a, b) => b.x - a.x)[0];
  await $(quand(() => { const q = enTete(); return q && q.x > S.bornes[2] - 720; }));
  // la cheffe et ses guerriers qui encerclent
  cine(true); figer(l);
  const meneur = enTete() || M.joueur;
  for (const p of l) { p.x = Math.max(p.x, meneur.x - 120); }
  const jx = meneur.x, jy = meneur.y;
  const cheffe = ajouterPnj({ ck: 'cheffe_rakkor', x: jx + 380, y: jy - 40, face: -1, nom: 'LA CHEFFE RAKKOR', couleurNom: '#e0b040', taille: 1 });
  const gardes = [];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    gardes.push(ajouterPnj({ ck: 'rakkor', x: jx + 80 + Math.cos(a) * 200, y: Math.max(S.bornes[1], Math.min(S.bornes[3], jy + Math.sin(a) * 90)), face: Math.cos(a) > 0 ? -1 : 1, nom: 'RAKKOR', couleurNom: '#c8a060', taille: .92 }));
  }
  objectif('');
  cadre(jx + 120, jy - 20, 1.15, .7);
  for (const g of gardes) eclat(g.x, g.y - 30, '#e0b040', 6, 160);
  son('catch');
  await $(parler([
    N('En une seconde, des lances partout. L\'élite des Rakkors. Et leur cheffe, qui ne cligne pas des yeux.'),
    D('rakkor', 'Des étrangers sur la montagne sacrée. Avec une cage d\'Umbra. Donnez-moi une raison de ne pas vous jeter dans le vide.'),
  ]));
  cadrePerso(cheffe, 1.5, .9);
  const r = await $(choix('Qui parle pour le groupe ?', [
    'MARCO : se rouler par terre en hurlant « GRIBOUCHE BADOUCHE »',
    'ALBERTO : draguer la cheffe',
    'EDOUARD : un discours révolutionnaire en direct',
  ], { qui: 'LA TRIADE' }));
  let combat = { r: 4, l: 2 }, cheffeCombat = true, bisous = false;
  if (r === 0) {
    cadrePerso(marco, 1.7, 1.2);
    await $(parler([
      N('Marco se jette au sol. Il se roule dans la neige. Il hurle.'),
      D('marco', 'GRIBOUCHE !!! BADOUCHE !!! GRIBOUCHE BADOUCHEEEEEE !!!'),
      N('CHARISME : 19. La moitié des guerriers recule, terrifiée. Un Rakkor fait le signe contre le mauvais œil.'),
      D('rakkor', '…Qu\'est-ce que c\'est que cette chose.'),
    ]));
    combat = { r: 2, l: 1 };
    for (const g of gardes.slice(0, 3)) { g.cache = true; }
  } else if (r === 1) {
    cadrePerso(alberto, 1.7, 1.2);
    await $(parler([
      D('alberto', '(il soulève son chapeau) Madame. Je vois dans vos yeux un avenir radieux. Une maison. Un ranch. Un hamster.'),
      D('alberto', 'Bébééééééééééééééééééééé.'),
      D('rakkor', '…'),
      D('rakkor', '(elle rougit sous son casque) Gardes. Occupez-vous des autres. Lui, je le garde pour moi.'),
    ]));
    cheffeCombat = false;
  } else {
    cadrePerso(edouard, 1.7, 1.2);
    await $(parler([
      D('edouard', '(il sort un mégaphone) CAMARADES RAKKORS ! On vous fait garder un caillou pour des dieux qui ne vous ont JAMAIS dit merci ! Live en direct, partagez !'),
      D('edouard', 'L\'oppression céleste, c\'est FINI ! Et pour sceller notre fraternité…'),
      N('Edouard embrasse le premier guerrier. Sur la bouche. Puis le deuxième. Puis tous. Chacun tombe K.O., des cœurs autour de la tête.'),
      N('Les guerriers tombent les uns sur les autres en un gros tas moelleux. Edouard saute dessus : BOING. Trois mètres de haut. Un trampoline humain.'),
      D('edouard', 'RÉUSSITE CRITIQUE !'),
    ]));
    onomato('boing', edouard.x, edouard.y - 40, '#ff7fd0', 16);
    bisous = true;
  }
  // de toute façon, ça finit en bagarre
  cadre(null); lacher(l);
  for (const g of gardes) g.cache = true;
  const ennemisGardes = gardes.filter(g => !(r === 0 && gardes.indexOf(g) < 3)).map(g => rakkor(g.x, g.y, { entree: false, face: g.face }));
  if (bisous) for (const e of ennemisGardes) { e.stun = 3.5; texteFlottant(e.x, e.y - 90, '♥ ♥ ♥', '#ff7fd0', 14); }
  let cheffeE = null;
  if (cheffeCombat) { cheffe.cache = true; cheffeE = ajouterEnnemi({ type: 'costaud', x: cheffe.x, y: cheffe.y, ck: 'cheffe_rakkor', hd: null, entree: false, couleur: '#e0b040', taille: 1, vie: vieBoss(260), nom: 'LA CHEFFE RAKKOR', boss: true }); }
  cine(false);
  objectif(cheffeCombat ? 'Les Rakkors attaquent ! Mets la cheffe au tapis' : 'Les Rakkors attaquent !');
  if (cheffeE) await $(quand(() => { barreBoss('LA CHEFFE RAKKOR', Math.max(0, cheffeE.vie / cheffeE.vieMax)); return cheffeE.mort || cheffeE.vie < cheffeE.vieMax * .2; }));
  await $(groupe($, combat, bords));
  await $(tousVaincus());
  barreBoss(null);
  // la cage s'ouvre : Alphonse
  cine(true); figer(l); objectif('');
  if (cheffeE && !cheffeE.mort) { cheffeE.mort = true; cheffeE.cache = true; }
  cheffe.cache = false; cheffe.x = jx + 260; cheffe.y = jy - 30; cheffe.face = -1;
  const holo = ajouterPnj({ ck: 'marco', x: marco.x + 40, y: marco.y - 10, face: -1, nom: 'ALPHONSE', couleurNom: '#9fe8ff', alphaHD: .5 });
  M.flash = .5; M.flashCouleur = '#35e0ff'; son('special');
  cadrePerso(holo, 1.8, 1);
  await $(parler([
    N('La cage s\'ouvre dans un déclic. Les lunettes de Marco s\'allument. Un hologramme cyan en sort.'),
    D('alphonse', 'Marco ! Enfin ! C\'est moi, Alphonse ! Ton cousin ! Je suis coincé dans tes lunettes depuis le mariage de tata !'),
    D('marco', 'Je croyais que c\'était un bug.'),
    D('alphonse', 'Écoutez-moi. Le singe Ducoe Bue n\'est PAS mort. L\'« Ingénieur D. Bue », c\'est lui. Il bosse pour Umbra.'),
    D('edouard', '…Ducoe Bue. Mon maître. Le singe qui m\'a tout appris. Il est vivant ?'),
    D('alphonse', 'Vivant, et au sommet de son labo. Il m\'a volé mon CORPS, Edouard. Il s\'en sert comme… je préfère pas dire. Le Projet Alphonse, c\'est moi.'),
  ]));
  holo.cache = true;
  cadrePerso(cheffe, 1.5, 1);
  await $(parler([
    D('rakkor', 'Un singe qui vole des corps. Sur MA montagne, il est passé il y a trois lunes. Je viens avec vous.'),
    D('alberto', 'Bébé…'),
    D('rakkor', 'Pas maintenant.'),
  ]));
  await $(parler([
    N('Le vent tombe d\'un coup. Au-dessus du pic, les étoiles descendent une à une et se mettent à tourner autour de toi.'),
    D('rakkor', 'Le Targon parle à ceux qui grimpent jusqu\'ici. Il t\'offre une étoile. Choisis bien, étranger.'),
  ]));
  await $(debloquerPouvoir('targon'));
  await $(parler([
    D('edouard', 'Avant de partir… petit cadeau d\'adieu à vos dieux muets.'),
    N('Edouard sort de son sac un engin rond, rose, couvert de strass. Il y a écrit dessus : « BOMBE ATOMIQUE À PAILLETTES — NE PAS SECOUER ». Il la secoue.'),
  ]));
  const bx = Math.min(S.largeur || 960, jx + 420);
  cadre(jx + 160, jy - 120, .95, .7);
  propDessine('champignon', [bx, S.bornes[1] - 20, M.temps], { x: bx, y: 0, sol: true });
  M.flash = 1; M.flashCouleur = '#ff7fd0'; M.secousse = 30; son('sixpaths');
  await $(impact('BOUM PAILLETÉ !!!', '#ff7fd0'));
  await $(parler([
    N('Un champignon atomique de paillettes s\'élève au-dessus du Targon. Rose, doré, magnifique. Les Rakkors s\'enfuient en hurlant, couverts de strass pour dix ans.'),
    D('rakkor', 'Vous… vous avez paillettisé le pic sacré.'),
    D('edouard', 'Il brille enfin comme il le mérite, ma sœur.'),
    D('alberto', 'Direction le sud. Tout au sud. Je nous téléporte. Tout le monde se tient. Même toi, bébé.'),
  ]));
  cadre(null);
  M.flash = .9; M.flashCouleur = '#a050ff';
  await $(fondu(true));
}

// ---- SALLE 3 : ECOPOINT ANTARCTICA — TAUREAU NOIR 76, JINGLE ET LE TIRAMISU ------------------------------------------
async function ecopoint($) {
  const S = SALLES.ecopoint;
  const j = entrerSalle(S); objectif('');
  propCaisse(860, 520);
  const l = appelerTriade(j, 'alberto_targon', 'edouard_os', 'marco_soude'); const { marco, alberto, edouard } = triadeDe();
  figer(l);
  const cheffe = ajouterPnj({ ck: 'cheffe_rakkor', x: alberto.x + 50, y: alberto.y, face: -1, nom: 'LA CHEFFE RAKKOR', couleurNom: '#e0b040' });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(alberto.x + 20, alberto.y - 20, 1.6, .8);
  await $(parler([
    N('Ecopoint Antarctica. Une base scientifique enterrée sous la neige, au bout du monde. Le blizzard hurle.'),
    D('alberto', 'Bébé, il fait moins quarante. Il n\'y a qu\'une solution.'),
    D('rakkor', 'Ne dis pas…'),
    D('alberto', 'LA FUSION.'),
  ]));
  M.flash = 1; M.flashCouleur = '#ff5340'; son('sixpaths'); onde(alberto.x, alberto.y, '#ff5340', 200, .6);
  cheffe.cache = true;
  // Alberto devient TAUREAU NOIR 76 (il garde son cerveau, c'est-à-dire pas grand-chose)
  const t76 = ajouterPnj({ ck: 'taureau76', x: Math.max(M.salle.bornes[0] + 30, alberto.x), y: alberto.y, face: 1, nom: NOMS.taureau76, couleurNom: COULS.taureau76 });
  t76.allie = true; t76.rang = 1; t76.cote = -1; albertoAllie(t76); figer([t76]);
  alberto.cache = true; alberto.maj = null; alberto._maj = null;
  await $(impact('TAUREAU NOIR 76 !', '#ff5340'));
  await $(parler([
    D('taureau', 'Je me sens… tactique. Et cornu. Les deux voix dans ma tête sont d\'accord : on fonce.'),
    D('marco', 'J\'ai une meilleure idée. Pour finir la montagne, j\'appelle un pro. J\'ai son numéro depuis Noël.'),
    N('Marco sonne une petite clochette en or. La neige s\'arrête de tomber. Une seule seconde.'),
  ]));
  // JINGLE BELLS, apparition
  const jingle = ajouterPnj({ ck: 'jingle', x: marco.x + 180, y: marco.y - 10, face: -1, nom: 'JINGLE BELLS', couleurNom: '#ffd83a' });
  M.flash = 1; M.flashCouleur = '#ffd83a'; son('goal');
  cadrePerso(jingle, 1.9, 1.2); ralenti(.3, 1200);
  await $(impact('DING.', '#ffd83a'));
  await $(parler([
    D('jingle', 'On m\'a sonné.'),
    D('marco', 'Ouais ! Salut ! Alors, j\'ai besoin que tu rases le Mont Targon, et en échange je te donne… euh… un tiramisu ?'),
    D('jingle', '« Un tiramisu ». Contrat accepté.'),
    N('Jingle claque des doigts. Un tiramisu parfait apparaît dans les mains de Marco. Jingle repart.'),
    D('marco', 'Attends, non, c\'est MOI qui devais te donner le…'),
    N('Sur le bras de Marco, une marque dorée s\'allume et brûle : une petite cloche. DETTE CÉLESTE.', { fx: 'revel' }),
    D('jingle', '(sa voix, de très loin) Je lis toujours les contrats, Marco. Toi, jamais. On se reverra.'),
  ]));
  jingle.cache = true;
  cadre(null);
  await $(parler([
    L('heros', '…Attends. Jingle Bells ? C\'est lui qu\'on allait chercher au Pôle !'),
    D('edouard', 'Marco. Tu viens de t\'endetter auprès d\'un chevalier de Noël pour un dessert.'),
    D('marco', 'Il est très bon, en plus. Le tiramisu.'),
  ]));
  lacher([...l, t76]);
  cine(false);
  objectif('Les défenses de la base se réveillent !');
  await $(groupe($, { t: 3 }, () => cote('d')()));
  // l'arnaque Tasty Crousty : le drone livre ici, et le poulet est radioactif
  toast('MARCO A COMMANDÉ UN TASTY CROUSTY… LE DRONE ARRIVE ICI.', '#ffb347');
  let pluie = true;
  (async () => {
    while (pluie) {
      for (const q of M.joueurs) if (!q.mort) danger($, q.x + (Math.random() - .5) * 120, q.y + 40, 56, 1.1, 10, '#c8ff3a', 'POULET RADIOACTIF !');
      await $(attendre(1900));
    }
  })().catch(() => { });
  await $(groupe($, { t: 2 }, bords));
  await $(tousVaincus());
  pluie = false;
  // la porte scellée
  cine(true); figer([...l, t76]); objectif('');
  cadre(880, 330, 1.4, .8);
  await $(parler([
    N('Une porte blindée. Un clavier. « MOT DE PASSE ».'),
    D('edouard', 'Je connais mon maître. (il tape) « Ducoe Bue m\'a bue mais pue s\'il a bu ».'),
    N('BIP. Accès refusé. Puis : verrouillage total du labo.'),
    D('edouard', 'Ah. Il a changé.'),
    D('taureau', 'Laissez faire le Taureau. (il se racle la gorge) « Salut. C\'est Winston. Je rentre du travail. Où est mon beurre de cacahuète. »'),
    N('Imitation PARFAITE du gorille scientifique. Le panneau latéral s\'ouvre dans un soupir.'),
  ]));
  await $(impact('RÉUSSITE CRITIQUE', '#35e0ff'));
  cadre(null); lacher([...l, t76]); cine(false);
  ouvrirSortie();
  objectif('Entre dans le labo ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 4 : LE LABO POULET ------------------------------------------------------------------------------
async function labopoulet($) {
  const S = SALLES.labopoulet;
  const j = entrerSalle(S); objectif('');
  logoUmbra(760, 160, 1, .55); // sur une caisse du Projet Horizon
  const l = appelerTriade(j, 'taureau76', 'edouard_os', 'marco_soude'); const { marco, alberto, edouard } = triadeDe();
  figer(l);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(marco.x + 20, marco.y - 20, 1.7, .8);
  await $(parler([
    N('Le labo. Des serveurs du sol au plafond. Et, sur un mur, un cercle de transmutation tracé à la craie.'),
    D('marco', 'Alphonse. On va te rendre un corps. Le mien, à moitié. Pas de bras, pas de jambes, juste… on partage.'),
    D('alphonse', 'Marco, NON, tu n\'as pas les compétences, tu as eu 4 en physique…'),
    N('Marco entre dans le cercle. Ça brille. Ça fume. Ça sent le cheveu brûlé.'),
  ]));
  M.flash = 1; M.flashCouleur = '#35e0ff'; M.secousse = 18; son('sixpaths');
  await $(impact('ÉCHEC CRITIQUE', '#ff5340'));
  await $(parler([
    N('Les lunettes sont soudées au crâne de Marco. Pour toujours. Alphonse est devenu son copilote mental permanent.'),
    D('alphonse', '…Bon. Au moins je vois le monde. Marco, tourne la tête, je veux voir le labo. Pas par là. PAR LÀ.'),
    D('marco', 'Ça me démange l\'intérieur des yeux.'),
    D('alphonse', 'Et toi, le nouveau : je vois les sorties à travers les murs. Je te guiderai. Suis les flèches.'),
  ]));
  await $(parler([
    N('Les alarmes. Les tourelles. Marco, rouge de rage, lève les mains.'),
    D('marco', 'J\'en ai MARRE. MAGIE DES RUES DE ZAUN ! VERSION BOBIGNY !'),
  ]));
  M.flash = 1; M.flashCouleur = '#ffb347'; M.secousse = 24; son('sixpaths');
  for (let i = 0; i < 8; i++) eclat(120 + i * 100, 200, '#e0a040', 14, 260);
  await $(impact('POULET FRIT !!!', '#ffb347'));
  await $(parler([
    N('Tout. Tout le labo. Chaque serveur, chaque câble, chaque écran : du poulet frit. Croustillant. Encore chaud.'),
    N('Et les robots de sécurité… aussi. Ils sont toujours armés. Ils sont juste en poulet, maintenant.'),
    D('edouard', 'Attends. Je récupère les os.'),
  ]));
  M.flash = .6; M.flashCouleur = '#ffd890';
  const ed2 = ajouterPnj({ ck: 'edouard_poulet', x: edouard.x, y: edouard.y, face: 1, nom: NOMS.edouard_poulet, couleurNom: COULS.edouard_poulet });
  ed2.allie = true; ed2.rang = 1; ed2.cote = 1; edouardAllie(ed2); figer([ed2]);
  edouard.cache = true; edouard.maj = null; edouard._maj = null;
  await $(parler([D('edouard', '(dans une armure exosquelette en os de poulet) Je n\'ai jamais été aussi beau.')]));
  cadre(null); lacher([marco, alberto, ed2]);
  cine(false);
  objectif('Les poulets-robots attaquent !');
  await $(groupe($, { p: 5, v: 3 }, bords));
  await $(quand(() => debout() <= 2));
  toast('Alphonse : « Attention, le gros, là ! Il est fourré ! »', '#9fe8ff');
  await $(groupe($, { p: 3, v: 2, g: 1 }, bords));
  await $(tousVaincus());
  cine(true); objectif('');
  await $(parler([
    D('alphonse', 'L\'ascenseur. Tout en haut. Il est là-haut, avec mon corps.'),
    D('taureau', 'Alors on monte. Et on lui botte le derrière.'),
    D('edouard', 'Laissez-moi son derrière. J\'ai… une idée.'),
    D('marco', 'Personne n\'aime quand Edouard a une idée.'),
  ]));
  cine(false);
  ouvrirSortie();
  objectif('Suis les flèches d\'Alphonse jusqu\'à l\'ascenseur ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 5 : LE SOMMET — DUCOE BUE ET LA NUIT ÉTERNELLE ---------------------------------------------------------
async function sommet($) {
  const S = SALLES.sommet;
  const j = entrerSalle(S); objectif('');
  const l = appelerTriade(j, 'alberto_beau', 'edouard_poulet', 'marco_final'); const { marco, alberto, edouard } = triadeDe();
  figer(l);
  const bue = ajouterEnnemi({ type: 'boss', boss: true, x: 480, y: 290, ck: 'ducoebue', hd: null, face: -1, vie: vieBoss(1300), entree: false, rayon: 40, nom: 'DUCOE BUE', invuln: true, taille: 1.5 });
  bue.ia = () => { };
  const winston = ajouterPnj({ ck: 'winston', x: 820, y: 330, face: -1, nom: 'WINSTON', couleurNom: '#9fe8ff', cache: true, taille: 1.25 });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadrePerso(alberto, 1.7, .8);
  await $(parler([
    N('Dans l\'ascenseur, la fusion a lâché d\'un coup. La cheffe Rakkor est restée en bas, vexée. Alberto, lui, en est ressorti sans un seul piercing. Illégalement beau.'),
  ]));
  cadrePerso(bue, 1.8, .7);
  await $(parler([
    N('Le sommet du labo. Un dôme ouvert sur un ciel noir, une machine immense, un anneau autour d\'un orbe violet. Et devant, blouse blanche, lunettes rondes, nœud papillon…'),
    D('bue', 'Edouard. Mon petit Edouard. Tu as grandi. Tu t\'habilles en poulet, maintenant ?'),
    D('edouard', 'Maître. Rendez son corps à Alphonse.'),
    D('bue', 'Son corps ? Oh, il est rangé. Quelque part. Un singe a besoin de mains en plus pour la science, tu sais.'),
    D('bue', 'Umbra m\'a demandé une arme. Je leur offre mieux : LA NUIT ÉTERNELLE. Un monde où plus rien ne vole, parce que plus personne ne voit.'),
    L('heros', 'Un monde figé. Comme Lumen.'),
    D('bue', 'Oh, tu connais tes classiques ! Assez parlé. LUMIÈRE… ÉTEINTE.'),
  ]));
  cadre(null); lacher(l);
  cine(false);
  M.boss = bue; bue.invuln = false;
  const barre = () => barreBoss('DUCOE BUE', Math.max(0, bue.vie / bue.vieMax));
  objectif('Bats Ducoe Bue');
  const tirs = (n, ecart, vit, forme = 'banane', coul = '#ffd83a') => {
    const q = cibleProche(bue); if (!q) return;
    const a0 = Math.atan2(q.y - bue.y, q.x - bue.x);
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * ecart; tirEnnemi({ x: bue.x, y: bue.y - 30, vx: Math.cos(a) * vit, vy: Math.sin(a) * vit, degats: 10, r: 10, couleur: coul, forme }); }
    bue.throwPoseT = .3; son('throw');
  };
  bue.tirT = 1.2; bue.phase = 1;
  const iaBue = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    e.tirT -= dt;
    const q = cibleProche(e); if (q) e.face = q.x >= e.x ? 1 : -1;
    if (!e.but || Math.hypot(e.but.x - e.x, e.but.y - e.y) < 12) e.but = { x: 200 + Math.random() * 560, y: 270 + Math.random() * 80 };
    const n = Math.hypot(e.but.x - e.x, e.but.y - e.y) || 1;
    e.dep = { x: (e.but.x - e.x) / n * 90, y: (e.but.y - e.y) / n * 90 };
    if (e.tirT <= 0) {
      e.tirT = e.phase >= 3 ? 1.1 : 1.5;
      if (Math.random() < .5) tirs(e.phase >= 2 ? 5 : 3, .25, 320); else tirs(e.phase >= 3 ? 9 : 6, .5, 240, 'rayon', '#a050ff');
    }
  };
  bue.ia = iaBue;
  // les renforts lancés pendant le combat s'arrêtent quand Jinx finit le singe
  let bueFini = false;
  const renforts = () => !bueFini;
  groupe($, { p: 2, v: 1 }, bords, 140, renforts).catch(() => { });
  bue.plancher = bue.vieMax * .66;
  await $(quand(() => { barre(); return bue.vie <= bue.vieMax * .66; }));
  // LA NUIT ÉTERNELLE
  bue.invuln = true; for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  cine(true); figer(l);
  cadrePerso(bue, 1.6, 1);
  await $(parler([D('bue', 'Phase deux, mes chéris. NUIT… ÉTERNELLE.')]));
  M.flash = 1; M.flashCouleur = '#000000'; son('sixpaths');
  M.nuit = .93;
  await $(impact('NUIT ÉTERNELLE', '#a050ff'));
  cadrePerso(alberto, 1.7, 1);
  await $(parler([
    D('alberto', 'On n\'y voit RIEN ! Pas de panique. Il nous faut de la lumière. Et du rythme.'),
    N('Alberto lève les bras. Une boule à facettes hextech descend du plafond. Une techno hardstyle démarre de nulle part.'),
  ]));
  winston.cache = false; winston.x = 760; winston.y = 360;
  M.flash = .5; M.flashCouleur = '#35e0ff'; son('goal');
  cadrePerso(winston, 1.8, 1.2);
  await $(parler([
    N('Le mur explose. Un gorille cyborg en lunettes, attiré par l\'odeur du poulet frit. Il entend la musique. Il s\'arrête. Il commence… à danser.'),
    D('winston', 'Je… ne contrôle plus mes jambes. C\'est la meilleure soirée de ma vie.'),
    D('alberto', 'Et maintenant… LES FLÈCHES DE STAND !'),
    N('Alberto tire des flèches dorées… sur ses propres amis. Ça transperce. Ça brille. Tout le monde se sent soudain BEAUCOUP plus fort.'),
  ]));
  for (const q of M.joueurs) { q.ulti = Math.max(q.ulti || 0, 100); texteFlottant(q.x, q.y - 100, 'STAND ÉVEILLÉ !', '#ffd83a', 16); onde(q.x, q.y, '#ffd83a', 80, .4); }
  // les lumières : la boule à facettes et ses taches qui tournent, Winston qui brille
  const spots = [];
  for (let i = 0; i < 5; i++) spots.push({ x: 480, y: 400, r: 120 });
  spots.push({ x: winston.x, y: winston.y, r: 110 });
  M.lumieres = spots;
  const tourne = () => { for (let i = 0; i < 5; i++) { const a = M.temps * .7 + i / 5 * Math.PI * 2; spots[i].x = 480 + Math.cos(a) * 300; spots[i].y = 400 + Math.sin(a) * 110; } spots[5].x = winston.x; spots[5].y = winston.y; };
  // (si la salle est relancée, M.lumieres change : l'intervalle s'arrête tout seul)
  const disco = setInterval(() => { if (M.lumieres !== spots) { clearInterval(disco); return; } tourne(); }, 30);
  cadre(null); lacher(l); cine(false);
  bue.invuln = false; bue.phase = 2;
  objectif('Reste dans la lumière ! Bats Ducoe Bue');
  groupe($, { p: 3, v: 2 }, bords, 140, renforts).catch(() => { });
  bue.plancher = bue.vieMax * .33;
  await $(quand(() => { barre(); return bue.vie <= bue.vieMax * .33; }));
  // LE COUP DU DESTIN ET LA BOÎTE ROUGE
  bue.invuln = true; for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  bue.ia = () => { }; bue.dep = { x: 0, y: 0 };
  cine(true); figer(l);
  cadrePerso(edouard, 1.7, 1);
  await $(parler([
    D('edouard', '(à genoux) Maître… pardonnez-moi… j\'ai toujours voulu être votre élève préféré…'),
    D('bue', 'Oh, Edouard. Tu as toujours été pathétique. C\'était mignon.'),
    N('Ducoe Bue se retourne pour savourer sa victoire. Il présente son dos. Et son… arrière. Edouard se relève sans un bruit. Il tend un doigt. Un seul. Précision chirurgicale.'),
  ]));
  cadrePerso(bue, 2, 2);
  ralenti(.1, 900);
  M.flash = 1; M.flashCouleur = '#ffffff'; M.secousse = 20;
  await $(impact('LE COUP DU DESTIN', '#5df08a'));
  await $(parler([
    N('RÉUSSITE CRITIQUE. On ne décrira pas. Ducoe Bue se fige, les yeux grands ouverts. Un choc existentiel. Il revoit toute sa vie de singe.'),
    D('bue', '…POURQUOI. Pourquoi là. Il y avait tellement d\'autres endroits.'),
    D('edouard', 'Vous m\'avez appris à viser là où l\'ennemi ne protège rien, maître.'),
    D('bue', '(furieux) LE RAYON ! CHARGEZ LE RAYON DE LA NUIT ! TOUT LE MONDE Y PASSE !'),
  ]));
  bue.stun = 2;
  // le rayon charge
  cadre(480, 300, 1, 1);
  onde(bue.x, bue.y, '#a050ff', 300, 1.2); son('special');
  cadrePerso(marco, 1.7, 1.2);
  await $(parler([
    D('marco', 'Ok. OK. Plan B. J\'appelle des renforts. Les meilleurs. LA BOÎTE ROUGE !'),
  ]));
  const bat = ajouterPnj({ ck: 'batisseur', x: 180, y: 470, face: 1, nom: 'LE BÂTISSEUR', couleurNom: '#d8262c' });
  const hur = ajouterPnj({ ck: 'hurleur', x: 250, y: 520, face: 1, nom: 'LE HURLEUR', couleurNom: '#ffd83a' });
  const pom = ajouterPnj({ ck: 'pompeur', x: 120, y: 520, face: 1, nom: 'LE POMPEUR', couleurNom: '#f4f4f6' });
  M.flash = .8; M.flashCouleur = '#d8262c'; son('goal');
  cadre(190, 470, 1.6, 1.2);
  await $(impact('LA BOÎTE ROUGE !', '#d8262c'));
  await $(parler([
    N('Trois silhouettes dans une boîte rouge géante. Le premier sort un marteau et commence à construire un bunker. Sans raison.'),
    D('batisseur', '(trois parpaings plus tard) …Hmm. C\'est un bon bunker.'),
    D('hurleur', '(les mains sur les joues, trempé de sueur) OH P… C\'EST QUOI CE SINGE ?!?'),
    N('Le cri est si sincère que Ducoe Bue doute de lui-même. Sa puissance baisse de 15 %.'),
    D('bue', 'Pourquoi… pourquoi il crie comme ça… je suis un SCIENTIFIQUE…'),
    D('pompeur', '(il fait des pompes sur un poulet-robot K.O.) ON EST BIEN, LES COACHÉS ?!'),
    D('marco', 'Ça ne suffira pas. Il faut un mur. Un VRAI mur.'),
    N('Marco ferme les yeux. Il se concentre. Il se multiplie. Enfin… pas lui. Juste une partie de lui. Une partie qui va par deux.'),
  ]));
  propDessine('murBoules', [600], { x: 600, y: 0, sol: true });
  M.flash = .6; M.flashCouleur = '#ffd0e0';
  await $(impact('×112', '#ff7fd0'));
  await $(parler([
    N('Un mur de 112 paires translucides se dresse entre le singe et l\'équipe. Personne ne pose de question. Personne ne regarde directement.'),
    D('alphonse', 'Je vois tout à travers les lunettes, Marco. TOUT. Je ne pourrai plus jamais oublier.'),
  ]));
  // le rayon frappe le mur
  cadre(560, 330, 1.2, 1.4);
  ralenti(.3, 1500);
  for (let i = 0; i < 18; i++) setTimeout(() => { onde(600, 280 + (i % 6) * 40, '#a050ff', 40, .2); eclat(600, 300 + (i % 6) * 40, '#a050ff', 4, 180); }, i * 60);
  M.secousse = 22; son('sixpaths');
  await $(impact('ABSORBÉ !', '#ff7fd0'));
  await $(parler([D('bue', 'Mon rayon… absorbé par… NON. NON. Je refuse que ce soit écrit dans les livres d\'histoire.')]));
  // Phase 3 : il devient fou, la nuit pulse, à toi de finir
  for (const p of [bat, hur, pom]) p.cache = true;
  cadre(null); lacher(l); cine(false);
  bue.invuln = false; bue.phase = 3; bue.ia = iaBue;
  objectif('Finis-le ! Il est presque à terre');
  for (const q of M.joueurs) q.ulti = Math.max(q.ulti || 0, 60);
  groupe($, { p: 2, g: 1 }, bords, 140, renforts).catch(() => { });
  bue.plancher = bue.vieMax * .06;
  await $(quand(() => { barre(); return bue.vie <= bue.vieMax * .06; }));
  // JINX
  bueFini = true;
  bue.invuln = true; bue.ia = () => { }; bue.dep = { x: 0, y: 0 };
  for (const e of M.ennemis) if (!e.mort && e !== bue) { e.vie = 0; e.mort = true; }
  for (const p of M.projectiles) p.mort = true;
  cine(true); figer(l);
  cadre(480, 200, 1.1, 1);
  await $(parler([D('bue', '(à bout de souffle) Vous… ne m\'aurez… pas… J\'ai encore… un plan…')]));
  const jinx = ajouterPnj({ ck: 'jinx', x: -40, y: 120, face: 1, nom: 'JINX', couleurNom: '#3a7aff' });
  son('special');
  cadrePerso(jinx, 1.5, 1.6);
  await $(marcher(jinx, 300, 300, 700));
  eclat(300, 300, '#ff7fd0', 20, 300); M.secousse = 14;
  await $(impact('YOU-HOU !!!', '#3a7aff'));
  await $(parler([
    D('jinx', 'Quelqu\'un a commandé une fin explosive ?! J\'ai entendu de la techno, j\'ai pas pu résister !'),
    D('jinx', 'Toi, le singe. Tu sais ce qui est mieux qu\'une Nuit Éternelle ? UN FEU D\'ARTIFICE ÉTERNEL ! HA HA HA !'),
    D('jinx', 'Allez, les poissons ! Mordez !'),
  ]));
  cadre(390, 300, 1.25, 1.4);
  ralenti(.35, 2200);
  for (let i = 0; i < 10; i++) setTimeout(() => {
    const a = Math.atan2(bue.y - 30 - 290, bue.x - 300) + (Math.random() - .5) * .5;
    M.projectiles.push({ camp: 'deco', x: 300, y: 290, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, r: 12, degats: 0, vie: .6, rot: 0, touches: new Set(), forme: 'poisson', couleur: '#3a7aff' });
    son('throw');
  }, i * 120);
  await $(attendre(1300));
  M.flash = 1; M.flashCouleur = '#ff7fd0'; M.secousse = 34; son('sixpaths');
  for (const c of ['#a050ff', '#7a2aff', '#ff7fd0', '#ffd83a']) eclat(bue.x, bue.y - 40, c, 40, 560);
  await $(impact('KA-BOOOOM !!!', '#ff7fd0'));
  bue.vie = 0; bue.mort = true; bue.cache = true; bue.invisible = true;
  barreBoss(null); M.boss = null;
  onomato('…cendres violettes', bue.x, bue.y - 80, '#a050ff', 18);
  clearInterval(disco); M.lumieres = null;
  // la nuit se lève
  for (let k = 0; k < 20; k++) { M.nuit = Math.max(0, .93 - k * .05); await $(attendre(60)); }
  M.nuit = 0;
  await $(attendre(500));
}

// ---- LA FIN : ALPHONSE S'ENVOLE --------------------------------------------------------------------------------
async function fin($, entrerVaisseau) {
  cine(true);
  for (const p of M.projectiles) p.mort = true;
  const { marco, alberto, edouard } = triadeDe();
  figer([marco, alberto, edouard].filter(Boolean));
  cadrePerso(marco, 1.8, .7);
  await $(parler([
    N('Le silence. Des paillettes et des cendres violettes qui tombent doucement. Winston danse encore, tout seul.'),
    N('Les lunettes de Marco se fissurent. Une lumière cyan s\'en échappe.'),
    D('alphonse', 'Marco. Le singe est mort, le sort est rompu. Je… je suis libre.'),
    D('marco', 'Tu… tu pars ?'),
    D('alphonse', 'Je ne serai plus coincé dans tes yeux. Mais je resterai un peu dans ta tête. Comme tous les cousins.'),
  ]));
  const holo = ajouterPnj({ ck: 'marco', x: marco.x, y: marco.y - 10, face: 1, nom: 'ALPHONSE', couleurNom: '#9fe8ff', alphaHD: .5 });
  M.flash = .6; M.flashCouleur = '#9fe8ff'; son('special');
  await $(marcher(holo, marco.x + 40, 60, 90));
  holo.cache = true;
  onomato('ting', marco.x + 10, marco.y + 30, '#ffd83a', 14);
  await $(parler([
    N('Alphonse s\'envole à travers le dôme. Il laisse tomber une seule chose : une pièce d\'un centime de Piltover. Elle roule jusqu\'aux pieds du héros.'),
    D('jinx', 'Bon, c\'était super, on se refait ça quand vous voulez faire sauter un truc ! Bisous !'),
    N('Jinx repart sur sa roquette en hurlant de rire. La cheffe Rakkor rentre au Targon, le cœur brisé et pailleté. Le Bâtisseur termine son bunker : personne ne lui a dit que c\'était fini.'),
    D('edouard', 'Alors, le nouveau. Tu es des nôtres, maintenant. La Triade… à quatre.'),
    D('alberto', 'On t\'appelle quand on braque le prochain coffre, l\'ami.'),
    D('marco', '(il regarde son bras) Euh. Les gars. La cloche sur mon bras. Elle… sonne toute seule.'),
    N('DING. DING. DING. Très loin, au Pôle, quelque chose vient de se réveiller. Et il réclame ce qu\'on lui doit.', { fx: 'choc' }),
    N('Dans les ruines du labo, une main gantée ramasse un dossier brûlé : un parapluie noir, « PROJET HORIZON », et à la main « recoller ce qui a été brisé ». Le nouveau Chimbaron sourit.', { fx: 'revel' }),
  ]));
  await $(fondu(true));
  await $(entrerVaisseau(true));
}

export const SCRIPTS = { ouverture, zaun, targon, ecopoint, labopoulet, sommet, fin };
// Les vêtements gagnés salle par salle
export const DEBLOCAGES = {
  zaun: [['chapeau', 'cowboy']], ecopoint: [['veste', 'doudoune']], labopoulet: [['haut', 'techwear']],
};
