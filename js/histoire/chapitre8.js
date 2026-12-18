// ---------------------------------------------------------------------------
// CHAPITRE 8 — « LE MONDE DES OUBLIÉS ».
//
// Le trou sur la carte, après le casino : FORGOTTEN WORLD, la décharge où
// finissent les mondes que plus personne ne joue. Un premier essai du plan de
// Kael : des bouts de mondes recousus n'importe comment. Luminae vient seule
// avec le héros (« ce trou-là, je le connais »).
//
//  1. LA DÉCHARGE : bouts de mondes recousus ; un vieux fantôme retraité
//     raconte l'endroit ; les oubliés attaquent.
//  2. LA SALLE D'ARCADE GÉANTE : une formation d'envahisseurs qui descend ;
//     puis on glisse une pièce dans la borne géante… et elle nous aspire.
//  3. DANS LA BORNE : un vieux jeu de plateforme vu de haut, des dalles qui
//     tombent dans le vide (le dash fait sauter les trous), deux tuyaux.
//  4. LA VILLE CARTOON : noir et blanc, vieux film ; une bobine devant le
//     cinéma. Le souvenir : une petite fille aux cheveux d'argent, et son
//     père. Kael. Luminae est sa fille. Le héros choisit (les deux finissent
//     pareil : on y va ensemble).
//  5. LE GRAND ÉCRAN : PAC-MICKELIX INVADER, fusion de vieilles mascottes
//     oubliées. Trois jeux, trois phases : PALETS (on renvoie la balle dans
//     son camp), BRIQUES (les blocs tombent et restent en murs), LABYRINTHE
//     (il est invincible… sauf après une super-pastille).
// ---------------------------------------------------------------------------
import { M, ajouterPnj, ajouterEnnemi, ajouterProp, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, onde, texteFlottant, blesserJoueur, blesserEnnemi, cibleProche, son, selonGroupe, FORMES_PROJ } from './moteur.js';
import { L, parler, cine, marcher, attendre, entrerSalle } from './contexte.js';
import { APPARENCES, hdDe, faceDe } from './personnages.js';
import { objectif, titreSalle, fondu, toast, barreBoss, choix } from './ui.js';
import { propDessine, logoUmbra, donner } from './chapitre1.js';
import { SALLE_VAISSEAU } from './vaisseau.js';
import { portraitHD, hdDe as hdPerso } from '../render/hd/persos-hd.js';
import { prechargerHD } from './decors-hd/index.js';
import { cadre, cadrePerso, impact, ralenti, defaiteBoss, phaseBoss } from './cinema.js';
import { BLOCS } from './decors-hd/oublie.js';
import * as DD from './decors-hd/decharge.js';
import * as DA from './decors-hd/arcade.js';
import * as DR from './decors-hd/rue_8bit.js';
import * as DT from './decors-hd/ville_toon.js';
import * as DE from './decors-hd/ecran.js';

const B = [50, 262, 910, 588];
const W = 960, H = 600;

// ---- LES FILTRES : le vieux film, la vieille console ------------------------------------------
const OFF = typeof document !== 'undefined' ? document.createElement('canvas') : null;
// la console : l'image en gros pixels, des lignes de balayage
function filtreConsole(g) {
  const c = g.canvas, w = Math.round(W / 2.4), h = Math.round(H / 2.4);
  if (OFF.width !== w) { OFF.width = w; OFF.height = h; }
  const o = OFF.getContext('2d'); o.imageSmoothingEnabled = false;
  o.drawImage(c, 0, 0, w, h);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  g.drawImage(OFF, 0, 0, c.width, c.height);
  const k = c.height / H;
  g.globalAlpha = .1; g.fillStyle = '#000';
  for (let y = 0; y < c.height; y += 4 * k) g.fillRect(0, y, c.width, 2 * k);
  g.restore();
}
// le vieux film : la couleur s'en va (pas tout à fait), grain, rayures, papillotement, vignette
function filtreFilm(force) {
  return g => {
    const c = g.canvas, k = c.height / H;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (force > .5) { g.globalCompositeOperation = 'saturation'; g.globalAlpha = .8; g.fillStyle = '#808080'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = (.03 + Math.random() * .05) * force; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    g.globalAlpha = .35 * force;
    for (let i = 0; i < 140; i++) { g.fillStyle = i & 1 ? '#f0ede4' : '#0c0c0c'; const s = (1 + (i % 3)) * k; g.fillRect(Math.random() * c.width, Math.random() * c.height, s, s); }
    if (Math.random() < .45) { g.globalAlpha = .28 * force; g.fillStyle = '#e8e4d8'; const x = Math.random() * c.width; g.fillRect(x, 0, Math.max(1, k), c.height); }
    const gr = g.createRadialGradient(c.width / 2, c.height / 2, c.height * .3, c.width / 2, c.height / 2, c.height * .9);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,' + (.5 * force) + ')');
    g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    g.restore();
  };
}

export const SALLES = {
  decharge: { id: 'decharge', decor: 'decharge', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'L\'ARCADE ►', titre: 'FORGOTTEN WORLD', sous: 'LA DÉCHARGE DES MONDES · SALLE 1' },
  arcade: { id: 'arcade', decor: 'arcade', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'INSERT COIN ►', titre: 'LA SALLE D\'ARCADE', sous: 'GAME OVER POUR TOUJOURS · SALLE 2' },
  rue_8bit: { id: 'rue_8bit', decor: 'rue_8bit', bornes: B, depart: [100, 420], sortie: [870, 300, 960, 520], texteSortie: 'LE DRAPEAU ►', titre: 'DANS LA BORNE', sous: 'MONDE 1-1 · SALLE 3', filtre: filtreConsole },
  ville_toon: { id: 'ville_toon', decor: 'ville_toon', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'LE CINÉMA ►', titre: 'LA VILLE CARTOON', sous: 'MIL NEUF CENT TRENTE · SALLE 4', filtre: filtreFilm(1) },
  ecran: { id: 'ecran', decor: 'ecran', bornes: B, depart: [480, 520], titre: 'LE GRAND ÉCRAN', sous: 'SALLE 5 · PAC-MICKELIX INVADER', filtre: filtreFilm(.35) },
};
SALLES.vaisseau_cine8 = { ...SALLE_VAISSEAU, id: 'vaisseau_cine8' };
export const ORDRE = ['decharge', 'arcade', 'rue_8bit', 'ville_toon', 'ecran'];
export const BOSS_FINAL = 'ecran';
export function brancherDecors(mods) {
  for (const [id, m] of Object.entries(mods)) {
    const S = SALLES[id]; if (!S || !m) continue;
    if (m.BORNES) S.bornes = [m.BORNES[0], m.BORNES[1] - 48, m.BORNES[2], m.BORNES[3] - 48];
    if (m.OBSTACLES) S.murs = m.OBSTACLES;
    if (m.SORTIE !== undefined) { if (m.SORTIE) S.sortie = m.SORTIE; else delete S.sortie; }
  }
}
brancherDecors({ decharge: DD, arcade: DA, rue_8bit: DR, ville_toon: DT, ecran: DE });
const Y = y => y - 48;   // décor → monde

// ---- LES GENS -------------------------------------------------------------------------------
function visage(ck, app) {
  try { const f = portraitHD(ck); if (f) return f; } catch (e) { }
  return app ? faceDe(app) : null;
}
const SECOURS = {
  luminae: { peau: '#f2d4c0', yeux: '#d8a42a', cheveux: ['long_lisse', '#d8dce8', null], haut: ['tunique', '#f4f4f6', '#e0aa2a'], bas: ['jupe', '#2a2a7a', '#e0aa2a'], chaussures: ['bottes_combat', '#f4f4f6', '#e0aa2a'] },
  toon_sbire: { peau: '#f0ede4', yeux: '#0c0c0c', cheveux: ['rase', '#0c0c0c', null], haut: ['peluche', '#1e1e1e', '#0c0c0c'], bas: ['collant', '#1e1e1e', '#0c0c0c'], chaussures: ['geantes', '#1e1e1e', '#0c0c0c'] },
  envahisseur: { peau: '#58d854', yeux: '#0c0c0c', cheveux: null, haut: ['peluche', '#58d854', '#00a800'], bas: ['collant', '#58d854', '#00a800'], chaussures: ['geantes', '#58d854', '#00a800'] },
  fantome_rond: { peau: '#b48aea', yeux: '#2038c8', cheveux: null, haut: ['peluche', '#b48aea', '#7a48b0'], bas: ['collant', '#b48aea', '#7a48b0'], chaussures: ['geantes', '#b48aea', '#7a48b0'] },
  pac_mickelix: { peau: '#f8b800', yeux: '#0c0c0c', cheveux: null, haut: ['peluche', '#1e1e1e', '#0c0c0c'], bas: ['short', '#808080', '#5a5a5a'], chaussures: ['geantes', '#1e1e1e', '#0c0c0c'] },
};
function dessin(ck) {
  try { if (hdPerso(ck)) return { ck, hd: null }; } catch (e) { }
  return { ck: null, hd: hdDe(SECOURS[ck] || SECOURS.toon_sbire) };
}
const GENS = {
  luminae: () => ({ qui: 'LUMINAE', face: visage('luminae', APPARENCES.femme), couleur: '#f2d46a', droite: true }),
  mata: () => ({ qui: 'MATA (RADIO)', face: visage('mata'), couleur: '#5df08a', droite: true }),
  jingle: () => ({ qui: 'JINGLE (RADIO)', face: visage('jingle'), couleur: '#ffd83a', droite: true }),
  bouh: () => ({ qui: 'BOUH, FANTÔME RETRAITÉ', face: visage('fantome_rond'), couleur: '#b48aea', droite: true }),
  pac: () => ({ qui: 'PAC-MICKELIX INVADER', face: visage('pac_mickelix'), couleur: '#f8b800', droite: true }),
  film: () => ({ qui: 'LE FILM', face: null, couleur: '#d0d0d0', droite: true }),
  kael: () => ({ qui: 'L\'HOMME DU FILM', face: null, couleur: '#b07aff', droite: true }),
};
const memo = new Map();
const G_ = k => { if (!memo.has(k)) memo.set(k, GENS[k]()); return memo.get(k); };
const D = (k, texte, plus) => L(G_(k), texte, plus);
const N = (texte, plus) => L(null, texte, plus);

// ---- PROJECTILES ---------------------------------------------------------------------------------
Object.assign(FORMES_PROJ, {
  // un gant blanc de vieux cartoon qui tourne
  gant(g, p, t) {
    g.save(); g.translate(p.x, p.y); g.rotate(t * 10);
    g.fillStyle = '#0c0c0c'; g.beginPath(); g.ellipse(0, 0, 11, 9, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f0ede4'; g.beginPath(); g.ellipse(0, 0, 9, 7, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0c0c0c'; g.fillRect(-3, -6, 1.5, 6); g.fillRect(1, -6, 1.5, 6);
    g.restore();
  },
  // un pixel de lumière verte (les envahisseurs)
  pixel(g, p, t) {
    const c = Math.floor(t * 12) & 1;
    g.fillStyle = '#05030a'; g.fillRect(p.x - 5, p.y - 9, 10, 18);
    g.fillStyle = p.couleur || '#58d854'; g.fillRect(p.x - 3, p.y - 7 + (c ? 2 : 0), 6, 12);
  },
  // le disque de lumière de Luminae
  disqueLumiere(g, p, t) {
    g.save(); g.translate(p.x, p.y);
    g.globalAlpha = .35; g.fillStyle = '#fff4c0'; g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1; g.rotate(t * 20); g.fillStyle = '#ffd862';
    g.beginPath(); g.ellipse(0, 0, 10, 4, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(-2, -2, 4, 4);
    g.restore();
  },
});

// ---- LUMINAE, l'alliée --------------------------------------------------------------------------
function ennemiProche(p, portee = 9999) {
  let c = null, dm = portee;
  for (const e of M.ennemis) { if (e.mort || e.entreeT > 0 || e.invuln) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < dm) { dm = d; c = e; } }
  return c;
}
function tirAllie(p, cible, forme, couleur, degats, v = 640) {
  const ex = cible.x - p.x, ey = cible.y - 30 - (p.y - 22), n = Math.hypot(ex, ey) || 1;
  M.projectiles.push({ camp: 'nova', x: p.x + ex / n * 20, y: p.y - 22 + ey / n * 20, vx: ex / n * v, vy: ey / n * v, r: 9, degats, vie: 1.1, rot: 0, touches: new Set(), owner: M.joueur, forme, couleur });
  p.throwPoseT = .28; son('throw');
}
const hote = () => !(M.reseau && M.reseau.role === 'invite');
function suivre(p, dt, cible, distance) {
  const b = M.salle.bornes, j = M.joueur || p;
  let bx, by;
  if (cible) { const n = Math.hypot(p.x - cible.x, p.y - cible.y) || 1; bx = cible.x + (p.x - cible.x) / n * distance; by = cible.y + (p.y - cible.y) / n * 60; }
  else { bx = j.x - (j.face || 1) * 80; by = j.y + 24; }
  // dans la borne, elle vole (une aile) : le vide ne la gêne pas
  const dx = bx - p.x, dy = by - p.y, d = Math.hypot(dx, dy);
  if (d > 14) { const v = 210; p.x = Math.max(b[0], Math.min(b[2], p.x + dx / d * v * dt)); p.y = Math.max(b[1], Math.min(b[3], p.y + dy / d * v * dt)); p.moving = true; }
  else p.moving = false;
  if (cible) p.face = cible.x >= p.x ? 1 : -1; else if (d > 14) p.face = dx >= 0 ? 1 : -1;
}
function luminaeAllie(p) {
  p.cd = 1; p.lameCd = 0; p.soinCd = 5;
  p.maj = (p, dt) => {
    if (!hote()) return;
    p.cd -= dt; p.lameCd -= dt; p.soinCd -= dt;
    // ses disques de lumière soignent : +10 à celui qui en a le plus besoin
    if (p.soinCd <= 0) {
      const b = M.joueurs.filter(j => !j.mort && j.vie < j.vieMax * .85).sort((a, c) => a.vie / a.vieMax - c.vie / c.vieMax)[0];
      if (b) {
        p.soinCd = 8; b.vie = Math.min(b.vieMax, b.vie + 10);
        texteFlottant(b.x, b.y - 84, '+10', '#ffe27a', 18); eclat(b.x, b.y - 30, '#fff4c0', 14, 200); onde(b.x, b.y, '#ffe27a', 60, .4);
        p.throwPoseT = .3; son('coGain');
      } else p.soinCd = 1.5;
    }
    const c = ennemiProche(p);
    const d = c ? Math.hypot(c.x - p.x, c.y - p.y) : 1e9;
    suivre(p, dt, c, 250);
    if (!c) return;
    if (d < 100 && p.lameCd <= 0) {
      // la lame-clé : un grand arc de lumière devant elle
      p.lameCd = 2.2; p.chargePoseT = .25;
      for (const e of M.ennemis) if (!e.mort && !e.invuln && Math.hypot(e.x - p.x, e.y - p.y) < 120 && (e.x - p.x) * (p.face || 1) > -20) { blesserEnnemi(e, 8, { x: p.x, y: p.y, owner: M.joueur }); eclat(e.x, e.y - 30, '#ffd862', 8, 200); }
      onde(p.x + (p.face || 1) * 50, p.y, '#ffd862', 90, .3);
      if (Math.random() < .3) texteFlottant(p.x, p.y - 100, 'LAME-CLÉ !', '#ffd862', 14);
      son('dash');
    } else if (p.cd <= 0 && d < 620) { p.cd = 1.5; tirAllie(p, c, 'disqueLumiere', '#ffd862', 6, 700); }
  };
  return p;
}
function appelerLuminae(j) {
  const p = ajouterPnj({ ...dessin('luminae'), x: j.x - 80, y: j.y - 24, face: 1, nom: 'LUMINAE', couleurNom: '#f2d46a' });
  p.allie = true;
  return p;
}
const lacher = p => luminaeAllie(p);
const figer = p => { p.maj = null; p.moving = false; };

// ---- LES OUBLIÉS ---------------------------------------------------------------------------------
const ennemi = (type, ck, o) => ajouterEnnemi({ type, ...dessin(ck), entree: true, ...o });
// trois têtes par sorte de monstre, tirées au hasard : la décharge est variée
const varie = ck => ck + ['', '_b', '_c'][Math.random() * 3 | 0];
const sbire = (x, y, o = {}) => ennemi('gangster', varie('toon_sbire'), { x, y, couleur: '#d0d0d0', vie: 30, ...o });
const gantier = (x, y, o = {}) => ennemi('lanceur', varie('toon_sbire'), { x, y, couleur: '#f0ede4', projForme: 'gant', projCouleur: '#f0ede4', vie: 26, ...o });
const fantome = (x, y, o = {}) => ennemi('rapide', varie('fantome_rond'), { x, y, couleur: '#b48aea', vie: 18, ...o });
const envahisseur = (x, y, o = {}) => ennemi('lanceur', varie('envahisseur'), { x, y, couleur: '#58d854', taille: 1.5, projForme: 'pixel', projCouleur: '#58d854', vie: 16, ...o });
const FABRIQUE = { s: sbire, g: gantier, f: fantome, e: envahisseur };
const MAX_DEBOUT = 8;
const debout = () => M.ennemis.filter(e => !e.mort && !e.boss).length;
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
function errer(e, vitesse, zone = [160, 280, 800, 480]) {
  if (!e.but || Math.hypot(e.but.x - e.x, e.but.y - e.y) < 12) e.but = { x: zone[0] + Math.random() * (zone[2] - zone[0]), y: zone[1] + Math.random() * (zone[3] - zone[1]) };
  const n = Math.hypot(e.but.x - e.x, e.but.y - e.y) || 1;
  e.dep = { x: (e.but.x - e.x) / n * vitesse, y: (e.but.y - e.y) / n * vitesse };
  const q = cibleProche(e); if (q) e.face = q.x >= e.x ? 1 : -1;
}
// Une FORMATION d'envahisseurs : ils marchent ensemble de gauche à droite, descendent d'un cran au bord, tirent vers le bas
function formation($, rangs, cols, x0, y0) {
  const F = { dir: 1, cran: 0, membres: [] };
  for (let r = 0; r < rangs; r++) for (let c = 0; c < cols; c++) {
    const e = envahisseur(x0 + c * 70, y0 + r * 44, { entree: false });
    e.ia = (e, dt) => {
      if (!M.controle || e.stun > 0) return;
      const b = M.salle.bornes;
      if (F.membres.some(m => !m.mort && ((F.dir > 0 && m.x > b[2] - 20) || (F.dir < 0 && m.x < b[0] + 20)))) { F.dir *= -1; F.cran = .35; }
      e.dep = { x: F.dir * 90, y: F.cran > 0 ? 70 : 0 };
      e.face = F.dir;
      if (Math.random() < dt * .18) { tirEnnemi({ x: e.x, y: e.y - 10, vx: 0, vy: 280, degats: 8, r: 7, couleur: '#58d854', forme: 'pixel' }); e.throwPoseT = .2; }
    };
    F.membres.push(e);
  }
  // le cran de descente s'use (un seul pour toute la formation)
  const t = setInterval(() => { if (F.cran > 0) F.cran -= .05; if (F.membres.every(m => m.mort)) clearInterval(t); }, 50);
  return F;
}

// ---- L'OUVERTURE : le trou sur la carte ----------------------------------------------------------
async function ouverture($) {
  prechargerHD(ORDRE);
  const j = entrerSalle(SALLES.vaisseau_cine8);
  cine(true);
  const lu = ajouterPnj({ ...dessin('luminae'), x: j.x - 150, y: j.y, face: 1, nom: 'LUMINAE', couleurNom: '#f2d46a' });
  ajouterPnj({ ...dessin('jingle'), x: j.x + 170, y: j.y - 10, face: -1, nom: 'JINGLE BELLS', couleurNom: '#ffd83a', taille: 1.2 });
  cadre(j.x, j.y - 20, 1.45, .6);
  await $(fondu(false));
  await $(parler([
    N('Le vaisseau flotte au bord du trou. Dehors, des morceaux de mondes dérivent : une colline en gros pixels, une maison qui respire, une rangée de briques avec un point d\'interrogation dessus.'),
    D('jingle', 'Forgotten World. On en parle au Pôle comme d\'un cimetière. Les jouets cassés finissent là. Les mondes aussi, quand plus personne ne les joue.'),
    D('luminae', '(elle a posé la main sur la vitre) Je viens avec toi. Cette fois, je ne garde pas le vaisseau.'),
    L('heros', 'Tu ne viens jamais en mission.'),
    D('luminae', 'Ce trou-là, je l\'ai déjà vu. Dans un rêve, petite. Des cheveux d\'argent, une main qui tient la mienne… et ces collines vertes. (elle sourit, pas tout à fait) Je veux savoir si c\'était un rêve.'),
    D('jingle', 'Je garde le vaisseau. C\'est mon métier. (il fait tinter sa cloche) Si ça tourne mal, sonne. J\'entendrai.'),
  ]));
  M.flash = .8; M.flashCouleur = '#b48aea'; son('sixpaths');
  await $(impact('LE MONDE DES OUBLIÉS', '#b48aea'));
  await $(fondu(true));
  cadre(null);
  void lu;
}

// ---- SALLE 1 : LA DÉCHARGE — Bouh, le fantôme retraité -------------------------------------------
async function decharge($) {
  const S = SALLES.decharge;
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j);
  const bouh = ajouterPnj({ ...dessin('fantome_rond'), x: 520, y: Y(330), face: -1, nom: 'BOUH', couleurNom: '#b48aea', taille: 1.1 });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(480, 300, 1.3, .7);
  await $(parler([
    N('Le sol est fait de trois sols cousus ensemble : une pelouse en damier, des pavés gris, un carrelage violet. Les coutures luisent. Elles respirent.'),
    D('luminae', 'Ces coutures… Ce n\'est pas un accident. Quelqu\'un a recousu ces mondes. Avec soin.'),
    D('bouh', 'Bouh. (silence) …Non ? Personne n\'a peur ? Bon. Bienvenue à Forgotten World. Je suis Bouh. Avant, je hantais un labyrinthe. Quatre fantômes, une boule jaune, des pastilles. Le grand luxe.'),
    D('bouh', 'Et puis plus personne n\'a mis de pièce. Le labyrinthe s\'est éteint. Je me suis réveillé ici, avec les autres. Les oubliés.'),
    L('heros', 'Qui a recousu tout ça ?'),
    D('bouh', 'Un homme en manteau. Des cheveux d\'argent. Il a promis une suite à tout le monde. « Une deuxième partie. » (il baisse les yeux) Les autres l\'ont cru. Ils deviennent méchants, à force d\'attendre.'),
  ]));
  cadre(null); cine(false);
  bouh.parler = async () => {
    await $(parler([D('bouh', ['La salle d\'arcade, c\'est tout droit. N\'insère pas de pièce dans la grande borne. …Bon, si. Il faut. Mais je t\'aurai prévenu.', 'Les envahisseurs descendent toujours d\'un cran quand ils touchent le bord. Toujours. Ils n\'ont jamais appris autre chose.', 'Si tu vois une super-pastille, mange-la. Crois-moi.'][Math.floor(Math.random() * 3)])]));
  };
  bouh.invite = 'PARLER';
  lacher(lu);
  objectif('Les oubliés attaquent !');
  logoUmbra(790, 70, .35, .25);   // cousu dans l'enseigne
  await $(groupe($, { s: 4, f: 3 }, bords));
  await $(quand(() => debout() <= 2));
  toast('Des sbires de cartoon lancent leurs gants !', '#f0ede4');
  await $(groupe($, { g: 3, s: 2, f: 2 }, bords));
  await $(tousVaincus());
  figer(lu);
  await $(parler([D('luminae', 'Ils ne voulaient pas se battre. Ils voulaient qu\'on joue avec eux.')]));
  lacher(lu);
  ouvrirSortie();
  objectif('Va à la salle d\'arcade ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 2 : L'ARCADE — la formation, puis INSERT COIN -----------------------------------------
async function arcade($) {
  const S = SALLES.arcade;
  DA.ETAT.insert = 0;
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(520, 250, 1.3, .7);
  await $(parler([
    N('Une salle d\'arcade grande comme une cathédrale. Pas une lampe : seuls les écrans éclairent. Ils jouent tout seuls, pour personne.'),
    D('luminae', '(elle s\'arrête devant une borne de palets) Je connais ce bruit. Plip. Plop. Il y avait une borne comme ça… chez moi.'),
    N('Sur tous les écrans, en même temps, les petits aliens verts s\'arrêtent. Ils tournent la tête vers vous. Puis ils sortent des écrans.'),
  ]));
  cadre(null); cine(false);
  lacher(lu);
  objectif('La formation descend ! Détruis les envahisseurs');
  const b = S.bornes;
  // le nombre d'envahisseurs ne grandit plus avec le groupe (leur vie, si) : à sept, on en avait 24 à l'écran
  formation($, 3, 6, b[0] + 120, b[1] + 10);
  await $(attendre(1500));
  await $(quand(() => debout() <= 4));
  toast('Des fantômes sortent des bornes !', '#b48aea');
  await $(groupe($, { f: 4 }, bords));
  await $(tousVaincus());
  formation($, 2, 7, b[0] + 100, b[1] + 10);
  await $(groupe($, { g: 2, f: 2 }, cote('g')));
  await $(tousVaincus());
  // LA BORNE GÉANTE
  figer(lu);
  await $(parler([
    D('luminae', 'La grande borne. « INSERT COIN ». (elle fouille sa veste) Tiens. Une pièce. Je l\'ai toujours eue sur moi. Je ne sais même pas d\'où elle vient.'),
  ]));
  lacher(lu);
  const fente = ajouterProp({ x: 842, y: Y(330), portee: 110, h: 90, invite: 'INSÉRER LA PIÈCE' });
  let inseree = false;
  fente.action = async () => { if (inseree) return; inseree = true; fente.fait = true; };
  objectif('Insère la pièce dans la borne géante');
  await $(quand(() => inseree));
  son('coGain'); M.flash = .6; M.flashCouleur = '#f8b800';
  for (let k = 0; k <= 20; k++) { DA.ETAT.insert = k / 20; await $(attendre(30)); }
  texteFlottant(842, Y(200), 'PLAYER 1 · START', '#f8b800', 22, { pop: 1.6 });
  cine(true);
  await $(parler([N('L\'écran de la borne s\'ouvre comme une bouche. Le sol se met à glisser vers lui. Tout glisse vers lui.')]));
  cine(false);
  ouvrirSortie();
  objectif('Entre dans la borne ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 3 : DANS LA BORNE — les dalles qui tombent --------------------------------------------
function arbitreDalles() {
  // un gardien invisible : il fait trembler les dalles qu'on piétine, puis les fait tomber, puis les remet
  for (const d of DR.ETAT.dalles) { d.etat = 0; d.t = 0; }
  const sur = new Map();
  const a = ajouterPnj({ x: -200, y: -200, cache: true, hd: null, nom: '' });
  a.maj = (p, dt) => {
    for (const d of DR.ETAT.dalles) {
      d.t += dt;
      if (d.etat === 1 && d.t > 1.5) { d.etat = 2; d.t = 0; }
      else if (d.etat === 2 && d.t > .5) { d.etat = 3; d.t = 0; }
      else if (d.etat === 3 && d.t > 2.5) { d.etat = 0; d.t = 0; onde(...DR.centreCase(d.c, d.r).map((v, i) => i ? v - 48 : v), '#f8b800', 30, .3); }
    }
    if (!hote()) return;
    for (const j of M.joueurs) {
      if (j.mort) continue;
      const pied = j.y + 48, c = DR.caseDe(j.x, pied);
      if (c) {
        if (c.dalle && c.dalle.type === 'C' && c.dalle.etat === 0) { c.dalle.etat = 1; c.dalle.t = 0; son('throw'); }
        if (!c.dalle || c.dalle.type === 'S' || c.dalle.etat === 0) sur.set(j, { x: j.x, y: j.y });
        j.chuteT = 0;
        // au bord d'un trou : on rappelle la touche, juste au-dessus de sa tête
        const f = j.face || 1;
        if (!DR.caseDe(j.x + f * 64, pied) && (!j.bordT || M.temps - j.bordT > 2.5)) { j.bordT = M.temps; texteFlottant(j.x + f * 40, j.y - 96, 'MAJ = SAUT !', '#f8b800', 16, { pop: 1.3 }); }
        continue;
      }
      if (j.dashT > 0) continue;   // le dash fait sauter le trou
      j.chuteT = (j.chuteT || 0) + dt;
      if (j.chuteT < .1) continue;
      // il tombe dans le vide : un petit cri, des dégâts, et il revient au dernier endroit sûr
      j.chuteT = 0;
      eclat(j.x, j.y, '#7a48b0', 14, 240);
      texteFlottant(j.x, j.y - 90, 'AAAH !', '#b48aea', 18);
      // peu de dégâts : on apprend, on ne se fait pas punir
      j.vie = Math.max(1, j.vie - 4);
      if (!j.astuceT || M.temps - j.astuceT > 6) { j.astuceT = M.temps; toast('Pour sauter un trou : DASH (MAJ) en avançant !', '#f8b800'); }
      const s = sur.get(j) || { x: 100, y: 420 };
      j.x = s.x; j.y = s.y; j.cible = null; j.invulT = 1.2;
      if (j.distant) j.tp = (j.tp || 0) + 1;   // le coéquipier en ligne est replacé chez lui aussi
      onde(j.x, j.y, '#f8b800', 50, .4);
    }
  };
  return a;
}
async function rue_8bit($) {
  const S = SALLES.rue_8bit;
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j);
  const arb = arbitreDalles();
  // les deux tuyaux : on entre dans l'un, on ressort de l'autre
  const tuyaux = DR.TUYAUX.map(t => { const [x, y] = DR.centreCase(t.c, t.r); return ajouterProp({ x, y: y - 48, portee: 70, h: 70, invite: 'ENTRER DANS LE TUYAU', t }); });
  tuyaux.forEach((p, i) => {
    p.action = async (pp, qui) => {
      const o = tuyaux[p.t.vers], jj = qui || M.joueur;
      son('dash'); eclat(jj.x, jj.y - 20, '#58d854', 10, 200);
      jj.x = o.x + 40; jj.y = o.y; jj.cible = null;
      onde(jj.x, jj.y, '#58d854', 60, .4);
    };
    void i;
  });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(480, 330, 1.2, .7);
  await $(parler([
    N('Plus de couleurs fines, plus d\'ombres. Tout est en gros carrés. Un ciel bleu tout plat, des collines qui ont des yeux. Et sous le chemin… rien. Du vide.'),
    D('luminae', '(elle vole, une aile ouverte) Moi, ça va. Toi, regarde où tu marches. Les BRIQUES tiennent. Les dalles BEIGES fissurées tremblent quand on marche dessus, puis tombent… et reviennent un peu après.'),
    L('heros', 'Et si une dalle tombe sous moi ?'),
    D('luminae', 'Saute. (elle mime un bond) Ton DASH, la touche MAJ : il passe au-dessus d\'un trou. Et si tu tombes, tu reviens juste au bord. Rien de grave.'),
  ]));
  cadre(null); cine(false);
  await $(impact('MAJ = SAUT !', '#f8b800'));
  lacher(lu);
  objectif('Traverse jusqu\'au drapeau ! (MAJ = DASH = saute un trou)');
  toast('Les dalles jaunes tremblent puis tombent — DASH par-dessus les trous !', '#f8b800');
  // les gêneurs : des fantômes (ils flottent) et des envahisseurs
  const gene = async () => {
    for (let k = 0; k < 2; k++) {
      await $(attendre(7000));
      await $(groupe($, { f: 1, e: 1 }, () => [300 + Math.random() * 400, S.bornes[1] + 20 + Math.random() * 200], 300));
    }
  };
  gene().catch(() => { });
  await $(quand(() => M.joueurs.some(q => !q.mort && q.x > 800)));
  // au drapeau : les derniers oubliés
  toast('Le drapeau est gardé !', '#f8b800');
  await $(groupe($, { f: 3, e: 2 }, () => [820 + Math.random() * 80, S.bornes[1] + 40 + Math.random() * 260]));
  await $(tousVaincus());
  M.flash = .6; M.flashCouleur = '#f8b800'; son('coGain');
  texteFlottant(890, Y(300), 'COURSE TERMINÉE !', '#f8b800', 20, { pop: 1.6 });
  figer(lu);
  await $(parler([D('luminae', '(elle atterrit près du drapeau) Le niveau suivant, ce n\'est pas un niveau. Regarde… tout devient gris.')]));
  lacher(lu);
  arb.maj = null;
  ouvrirSortie();
  objectif('Passe le drapeau ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 4 : LA VILLE CARTOON — le souvenir -----------------------------------------------------
// la bobine de film posée sur le pavé, qui brille doucement
function bobine(x, y) {
  const p = ajouterProp({ x, y, portee: 90, h: 70, invite: 'REGARDER LA BOBINE', brut: true, sol: false,
    dessiner(g, pp, t) {
      if (pp.fait) return;
      const yy = pp.y + 30;
      g.save();
      g.globalAlpha = .25 + .15 * Math.sin(t * 4); g.fillStyle = '#f0ede4'; g.beginPath(); g.ellipse(pp.x, yy + 8, 40, 12, 0, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1; g.translate(pp.x, yy - 18 + Math.sin(t * 3) * 3);
      g.fillStyle = '#0c0c0c'; g.beginPath(); g.arc(0, 0, 20, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#a8a8a8'; g.beginPath(); g.arc(0, 0, 17, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0c0c0c'; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + t; g.beginPath(); g.arc(Math.cos(a) * 9, Math.sin(a) * 9, 4, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#f0ede4'; g.fillRect(-2, -2, 4, 4);
      g.restore();
    } });
  return p;
}
export const C8 = { defendue: null };
async function ville_toon($) {
  const S = SALLES.ville_toon;
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(480, 260, 1.25, .7);
  await $(parler([
    N('Le monde perd ses couleurs. Les maisons respirent au tempo d\'un piano qu\'on n\'entend pas. Le soleil sourit beaucoup trop.'),
    D('luminae', '(elle regarde ses mains, grises) C\'est un vieux film. On est dans un vieux film.'),
    N('Les rideaux des fenêtres s\'écartent tous en même temps. Des petits bonshommes en caoutchouc sautent des façades, en rythme.'),
  ]));
  cadre(null); cine(false);
  lacher(lu);
  objectif('Les sbires du cartoon attaquent !');
  await $(groupe($, { s: 4, g: 2 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { s: 3, g: 3, f: 2 }, bords));
  await $(tousVaincus());
  // LA BOBINE
  const bo = bobine(700, Y(330));
  let vue = false;
  bo.action = async () => { if (vue) return; vue = true; bo.fait = true; };
  figer(lu);
  await $(parler([D('luminae', 'Là. Devant le cinéma. Une bobine. (sa voix tremble un peu) Elle brille comme dans mon rêve.')]));
  lacher(lu);
  objectif('Regarde la bobine devant le cinéma');
  await $(quand(() => vue));
  nettoyer(); figer(lu);
  cine(true);
  cadre(840, 200, 1.6, .7);
  M.flash = .7; M.flashCouleur = '#f0ede4'; son('special');
  await $(parler([
    N('La bobine se dévide toute seule. Le film monte dans l\'air et se projette sur la façade du cinéma. Il n\'y a pas de son. Juste le cliquetis.'),
    D('film', '(à l\'image) Un salon. Une borne de palets dans un coin. Une petite fille aux cheveux d\'argent qui rit. Et un homme, très grand, qui la porte sur ses épaules.'),
    D('film', '(à l\'image) L\'homme se retourne vers la caméra. Les mêmes cheveux d\'argent. Le même regard calme. Il dit quelque chose. On lit sur ses lèvres : « Lumi. »'),
    D('luminae', '(très bas) …C\'est moi. La petite fille, c\'est moi.', { fx: 'coeur' }),
    D('kael', '(à l\'image, il pose une pièce dans la petite main) « Garde-la. Un jour, je te recoudrai un monde entier. Rien que pour toi. »'),
    N('Luminae ouvre la main. La pièce est là. La même. Elle ne l\'a jamais quittée.'),
    D('luminae', 'Cheveux d\'argent. Une seule aile. La silhouette du casino. (elle se tourne vers le héros) C\'est lui. Kael Umbra. C\'est… mon père.', { fx: 'revel' }),
  ]));
  M.flash = .5; M.flashCouleur = '#3a0a4a'; son('sixpaths');
  await $(parler([
    D('mata', '(la radio grésille) …Vous m\'entendez ? J\'ai tout vu, la bobine émet sur toutes les fréquences. La fille du patron d\'Umbra. À bord. Depuis le début.', { fx: 'choc' }),
    L('neegy', '(à la radio, derrière Mata) Ce n\'est pas sa faute. …Si ?'),
    D('jingle', '(à la radio) Silence. Laissez-la parler.'),
    D('luminae', 'Je ne savais pas. Je le jure. Je ne me souvenais que des cheveux, et de la main. (elle serre la pièce) Si vous voulez que je descende du vaisseau… je comprendrai.'),
  ]));
  const r = await $(choix('Luminae attend. Tout le monde attend. Qu\'est-ce que tu lui dis ?', ['« Tu restes. Tu es de l\'équipage. Point. »', '« Tu aurais pu nous le dire avant. »'], L('heros', '')));
  C8.defendue = r === 0;
  if (r === 0) {
    await $(parler([
      L('heros', 'Tu restes. Tu es de l\'équipage. Point. Ton père, c\'est son problème. Pas le tien.'),
      D('luminae', '(elle rit, les yeux pleins d\'eau) …Tu ne demandes même pas.'),
      D('mata', '(radio) Bon. D\'accord. Je retire « depuis le début ». Je garde « à bord ». Bienvenue à bord.'),
    ]));
  } else {
    await $(parler([
      L('heros', 'Tu aurais pu nous le dire avant.'),
      D('luminae', 'Je ne savais pas. (un temps) Mais tu as raison d\'être en colère. Moi aussi, je le suis.'),
      L('heros', '…On règle ça ensemble. Avec lui. Pas sans toi.'),
      D('jingle', '(radio) Voilà. C\'est ainsi qu\'on parle à un chevalier.'),
    ]));
  }
  await $(parler([N('Les portes du cinéma s\'ouvrent toutes seules. À l\'intérieur, un rire de vieux dessin animé, trop aigu, qui ne s\'arrête pas.')]));
  cadre(null); cine(false);
  lacher(lu);
  ouvrirSortie();
  objectif('Entre dans le cinéma ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 5 : LE GRAND ÉCRAN — PAC-MICKELIX INVADER -----------------------------------------------
// la balle de palets, les blocs qui tombent, les super-pastilles : des accessoires dessinés à la main
function propBalle(B) {
  return ajouterProp({ x: 0, y: 0, brut: true, sol: false, dessiner(g, p) {
    if (!B.vivante) return;
    p.x = B.x; p.y = B.y;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(B.x, B.y + 46, 16, 5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0c0c0c'; g.fillRect(B.x - 13, B.y - 13, 26, 26);
    g.fillStyle = '#f0ede4'; g.fillRect(B.x - 10, B.y - 10, 20, 20);
    g.fillStyle = '#ffffff'; g.fillRect(B.x - 8, B.y - 8, 6, 6);
    for (let i = 1; i < 4; i++) { g.globalAlpha = .25 / i; g.fillRect(B.x - B.vx * .02 * i - 8, B.y - B.vy * .02 * i - 8, 16, 16); }
    g.globalAlpha = 1;
  } });
}
function dessinerCase(g, x, y, c, coul, haut = 16) {
  const [s, m, cl] = coul;
  g.fillStyle = '#05030a'; g.fillRect(x - 1, y - haut - 1, c + 2, c + 2);
  g.fillStyle = s; g.fillRect(x, y + c - haut, c, haut);          // la face avant
  g.fillStyle = m; g.fillRect(x, y - haut, c, c);                 // le dessus
  g.fillStyle = cl; g.fillRect(x, y - haut, c, 3); g.fillRect(x, y - haut, 3, c);
  g.fillStyle = '#ffffff'; g.fillRect(x + 6, y - haut + 6, 3, 3);
}
const COUL_T = { I: ['#00787a', '#00e8d8', '#9cfcf0'], O: ['#ac7c00', '#f8b800', '#fce0a8'], T: ['#940084', '#f878f8', '#ffffff'], L: ['#7a2c08', '#c84c0c', '#f0904c'], S: ['#00500a', '#58d854', '#b8f818'], Z: ['#881400', '#d82800', '#fc7460'], J: ['#0c1a6a', '#2038c8', '#a4c8fc'] };
const CASE = 40;
function lacherBloc($, cible) {
  const types = Object.keys(BLOCS), type = types[Math.floor(Math.random() * types.length)], rot = Math.random() < .5;
  const ox = Math.round((cible.x - CASE) / CASE) * CASE, oy = Math.max(330, Math.min(500, Math.round((cible.y + 48 - CASE) / CASE) * CASE));
  const cases = BLOCS[type].map(([a, b]) => { const [u, v] = rot ? [-b + 2, a] : [a, b]; return [ox + u * CASE, oy + v * CASE]; })
    .filter(([x]) => x >= 60 && x <= 860);
  if (!cases.length) return;
  const t0 = M.temps, DUREE = 1.05;
  const ombre = ajouterProp({ x: 0, y: 0, brut: true, sol: true, dessiner(g, p, t) {
    const k = Math.min(1, (t - t0) / DUREE);
    g.save();
    for (const [x, y] of cases) {
      g.globalAlpha = .18 + .14 * Math.sin(t * 24); g.fillStyle = COUL_T[type][1]; g.fillRect(x, y, CASE, CASE);
      g.globalAlpha = .9; g.strokeStyle = COUL_T[type][1]; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeRect(x + 1, y + 1, CASE - 2, CASE - 2);
      // le bloc qui tombe du haut de l'écran
      g.setLineDash([]); g.globalAlpha = 1;
      const yy = y - (1 - k) * 420;
      if (k > .2) dessinerCase(g, x, yy, CASE, COUL_T[type]);
    }
    g.restore();
  } });
  $(attendre(DUREE * 1000)).then(() => {
    retirer(ombre);
    M.secousse = Math.max(M.secousse, 9); son('bigbounce');
    const cx = cases.reduce((a, [x]) => a + x, 0) / cases.length + CASE / 2, cy = cases.reduce((a, [, y]) => a + y, 0) / cases.length + CASE / 2;
    onde(cx, cy - 48, COUL_T[type][1], 80, .4); eclat(cx, cy - 60, COUL_T[type][2], 14, 260);
    const libres = [];
    for (const [x, y] of cases) {
      let occupe = false;
      for (const j of M.joueurs) { const px = j.x, py = j.y + 48; if (!j.mort && px > x - 14 && px < x + CASE + 14 && py > y - 6 && py < y + CASE + 6) { blesserJoueur(15, { x: x + 20, y: y - 28 }, j); occupe = true; } }
      for (const e of M.ennemis) if (!e.mort && e.x > x - 14 && e.x < x + CASE + 14 && e.y + 48 > y - 6 && e.y + 48 < y + CASE + 6) occupe = true;
      if (!occupe) libres.push([x, y]);
    }
    if (!libres.length) return;
    // les blocs posés deviennent des murs, un moment
    const murs = libres.map(([x, y]) => [x, y, x + CASE, y + CASE]);
    M.salle.murs = [...(M.salle.murs || []), ...murs];
    const bas = Math.max(...libres.map(([, y]) => y)) + CASE;
    const pose = ajouterProp({ x: cx, y: bas - 48, brut: true, sol: false, dessiner(g) { for (const [x, y] of [...libres].sort((a, b) => a[1] - b[1])) dessinerCase(g, x, y, CASE, COUL_T[type]); } });
    $(attendre(6500)).then(() => {
      retirer(pose);
      M.salle.murs = (M.salle.murs || []).filter(m => !murs.includes(m));
      for (const [x, y] of libres) eclat(x + 20, y - 20, COUL_T[type][1], 5, 160);
    }).catch(() => { });
  }).catch(() => { });
}
function pastille(x, y) {
  return ajouterProp({ x, y, brut: true, sol: true, dessiner(g, p, t) {
    if (p.mangee) return;
    const r = 11 + Math.sin(t * 8) * 2;
    g.globalAlpha = .3; g.fillStyle = '#fce0a8'; g.beginPath(); g.ellipse(x, y + 48, r * 2.2, r * .9, 0, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1; g.fillStyle = '#0c0c0c'; g.beginPath(); g.arc(x, y + 30, r + 2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fce0a8'; g.beginPath(); g.arc(x, y + 30, r, 0, Math.PI * 2); g.fill();
  } });
}
async function ecran($) {
  const S = SALLES.ecran;
  DE.ETAT.phase = 'toon';
  S.murs = [];
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j);
  cine(true);
  const pk = ajouterEnnemi({ type: 'boss', boss: true, x: 480, y: Y(300), ...dessin('pac_mickelix'), face: -1, vie: vieBoss(1700), entree: false, rayon: 44, nom: 'PAC-MICKELIX INVADER', invuln: true, lourd: true });
  pk.ia = () => { };
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadrePerso(pk, 1.6, .8);
  await $(parler([
    N('Un cinéma immense, vide. Sur l\'écran, un bateau à vapeur tangue en noir et blanc. Devant l\'écran, sur la scène, quelqu\'un siffle. Il se dandine. Il a une tête ronde et jaune, beaucoup trop de dents, des antennes, des gants blancs.'),
    D('pac', 'Wak-wak-wak ! (il fait une révérence) Mesdames, messieurs, les tout premiers ! Les pionniers ! Ceux qu\'on a tous oubliés ! Ce soir, sur grand écran : MOI. Pac-Mickelix Invader !'),
    D('pac', 'J\'étais une souris de film, une boule qui mange, un chat qui marche, un alien qui descend. Quatre vieilles stars. L\'homme aux cheveux d\'argent nous a recousus en une seule. Il a dit : « Comme ça, au moins, on se souviendra de vous. »'),
    D('luminae', 'Il t\'a promis une suite.'),
    D('pac', 'UNE DEUXIÈME PARTIE ! (il rit trop fort) Et vous êtes venus l\'annuler. Alors on va jouer. Un vieux jeu. Puis un autre. Puis un autre. Jusqu\'au GAME OVER.'),
  ]));
  M.flash = 1; M.flashCouleur = '#f8b800'; son('sixpaths');
  await $(impact('INSERT COIN !', '#f8b800'));
  cadre(null); cine(false);
  lacher(lu);
  M.boss = pk;
  const bar = (n) => barreBoss('PAC-MICKELIX · ' + n, Math.max(0, pk.vie / pk.vieMax));

  // ---- PHASE 1 : PALETS — on renvoie la balle dans son camp ----
  DE.ETAT.phase = 'pong'; DE.ETAT.flash = 1; setTimeout(() => { DE.ETAT.flash = 0; }, 160);
  toast('PALETS : frappe la balle avec ton disque, renvoie-la-lui dans la tête !', '#f0ede4');
  objectif('Renvoie la balle sur Pac-Mickelix !');
  const b = S.bornes;
  const BL = { x: 820, y: 380, vx: -300, vy: 120, vivante: true, cd: 0 };
  const pb = propBalle(BL);
  let buts = 0;
  const relancer = () => { const q = cibleProche(pk) || M.joueur; const dx = q.x - pk.x, dy = q.y - pk.y, n = Math.hypot(dx, dy) || 1; const v = 300 + buts * 20; BL.x = pk.x - 50; BL.y = pk.y; BL.vx = dx / n * v; BL.vy = dy / n * v; BL.renvoyee = false; };
  relancer();
  pk.x = 860; pk.y = 380; pk.invuln = true;
  pk.ia = (e, dt) => {
    if (!M.controle) return;
    // la raquette : il suit la balle, pas trop vite (sinon personne ne marque)
    const dy = BL.y - e.y, v = 150 + buts * 12;
    e.dep = { x: (860 - e.x) * 4, y: Math.max(-v, Math.min(v, dy * 3)) };
    e.face = -1;
    BL.x += BL.vx * dt; BL.y += BL.vy * dt; BL.cd -= dt;
    if (BL.y < b[1] + 6) { BL.y = b[1] + 6; BL.vy = Math.abs(BL.vy); }
    if (BL.y > b[3]) { BL.y = b[3]; BL.vy = -Math.abs(BL.vy); }
    if (BL.x < b[0] + 6) { BL.x = b[0] + 6; BL.vx = Math.abs(BL.vx); BL.renvoyee = false; son('throw'); }
    // un disque (ou une lumière de Luminae) touche la balle : elle repart vers lui, plus vite
    for (const p of M.projectiles) {
      if ((p.camp === 'joueur' || p.camp === 'nova') && !p.mort && BL.cd <= 0 && Math.hypot(p.x - BL.x, p.y - (BL.y - 22)) < 40) {
        const sp = Math.min(720, Math.hypot(BL.vx, BL.vy) * 1.12 + 40);
        // elle part vers le côté où il n'est PAS (sinon la raquette la bloque toujours)
        // elle file droit sur lui (un peu de jeu en hauteur)
        const vise = e.y - 20 + (Math.random() - .5) * 40;
        const a = Math.atan2(vise - BL.y, Math.max(200, e.x - BL.x));
        BL.vx = Math.cos(a) * sp; BL.vy = Math.sin(a) * sp; BL.cd = .25; BL.renvoyee = true;
        eclat(BL.x, BL.y - 10, '#f0ede4', 10, 220); son('bigbounce');
        texteFlottant(BL.x, BL.y - 50, 'PLIP !', '#f0ede4', 14);
        if (p.camp === 'nova') p.mort = true;
      }
    }
    // la balle touche un joueur
    for (const q of M.joueurs) if (!q.mort && Math.hypot(q.x - BL.x, q.y - BL.y) < 34) { if (blesserJoueur(12, BL, q)) { BL.vx = Math.abs(BL.vx); BL.vy *= -1; } }
    // elle arrive de son côté
    if (BL.x > e.x - 46 && BL.vx > 0) {
      if (Math.abs(BL.y - e.y) < 62) {
        // renvoyée par un joueur : elle lui rentre dedans, ça fait mal
        if (BL.renvoyee) {
          buts++;
          e.vie -= e.vieMax * .085; e.touchT = .3;
          M.flash = .3; M.flashCouleur = '#f0ede4'; M.secousse = 12; son('coGain');
          eclat(BL.x, BL.y - 20, '#f8b800', 22, 360);
          texteFlottant(e.x, e.y - 130, ['BONK !', 'AÏE !', 'EN PLEINE TÊTE !', 'PAF !'][buts % 4], '#f8b800', 22, { pop: 1.6 });
        }
        BL.renvoyee = false;
        // puis il la relance, visée sur un joueur
        const q = cibleProche(e); const dx = (q ? q.x : 300) - BL.x, dyy = (q ? q.y : 380) - BL.y, n = Math.hypot(dx, dyy) || 1, sp = Math.min(640, Math.hypot(BL.vx, BL.vy) + 15);
        BL.vx = dx / n * sp; BL.vy = dyy / n * sp; BL.x = e.x - 48;
        e.throwPoseT = .25; son('throw'); texteFlottant(e.x, e.y - 120, 'PLOP !', '#f8b800', 14);
      } else if (BL.x > b[2] - 4) {
        // BUT ! (elle est passée derrière lui : ça compte aussi)
        buts++;
        e.vie -= e.vieMax * .085; e.touchT = .3;
        M.flash = .4; M.flashCouleur = '#f0ede4'; M.secousse = 14; son('coGain');
        eclat(BL.x, BL.y - 20, '#f8b800', 22, 360);
        texteFlottant(e.x, e.y - 130, 'BUT ! ' + buts, '#f8b800', 22, { pop: 1.6 });
        relancer();
      }
    }
  };
  await $(quand(() => { bar('PALETS'); return pk.vie <= pk.vieMax * .66; }));
  phaseBoss(pk, 'CHANGEMENT DE JEU !');
  BL.vivante = false; retirer(pb);
  // TRANSITION
  pk.ia = () => { }; pk.dep = { x: 0, y: 0 }; nettoyer(); figer(lu); barreBoss(null);
  cine(true);
  cadrePerso(pk, 1.6, .8);
  await $(parler([D('pac', 'GRR ! Les palets, c\'est pour les bébés ! On passe au jeu suivant. Celui où tout tombe. Et où tout RESTE.')]));
  DE.ETAT.phase = 'tetris'; M.flash = .8; M.flashCouleur = '#00e8d8'; son('sixpaths');
  await $(impact('BRIQUES !', '#00e8d8'));
  cadre(null); cine(false);
  lacher(lu);

  // ---- PHASE 2 : BRIQUES — les blocs tombent, restent en murs un moment ----
  pk.invuln = false;
  objectif('Esquive les blocs et frappe Pac-Mickelix !');
  toast('Les ombres au sol : un bloc va tomber. Il restera en mur !', '#00e8d8');
  pk.tirT = 1.2;
  pk.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    errer(e, 110, [180, 214, 780, 300]);
    e.tirT -= dt;
    if (e.tirT > 0) return;
    const rage = e.vie < e.vieMax * .45;
    e.tirT = rage ? 1.1 : 1.5;
    const vivants = M.joueurs.filter(q => !q.mort);
    if (Math.random() < .7 && vivants.length) {
      lacherBloc($, vivants[Math.floor(Math.random() * vivants.length)]);
      if (rage) lacherBloc($, { x: 120 + Math.random() * 700, y: 300 + Math.random() * 200 });
      e.throwPoseT = .3; texteFlottant(e.x, e.y - 130, 'CROC !', '#00e8d8', 14);
    } else eventail(e, rage ? 7 : 5, .2, 300, { degats: 9, r: 10, couleur: '#f0ede4', forme: 'gant' });
  };
  pk.plancher = pk.vieMax * .33;
  await $(quand(() => { bar('BRIQUES'); return pk.vie <= pk.vieMax * .33; }));
  phaseBoss(pk, 'DERNIER NIVEAU !');
  pk.ia = () => { }; pk.dep = { x: 0, y: 0 }; pk.invuln = true; nettoyer(); figer(lu); barreBoss(null);
  cine(true);
  cadrePerso(pk, 1.6, .8);
  await $(parler([D('pac', '(sa mâchoire claque toute seule) Wak. Wak. WAK. Mon jeu préféré. Celui où c\'est MOI qui mange. Les petits points, les fruits… et VOUS.')]));
  DE.ETAT.phase = 'pac'; M.flash = .8; M.flashCouleur = '#f8b800'; son('sixpaths');
  await $(impact('LABYRINTHE !', '#f8b800'));
  cadre(null); cine(false);
  lacher(lu);

  // ---- PHASE 3 : LABYRINTHE — invincible… sauf après une super-pastille ----
  objectif('Mange une super-pastille, puis frappe-le quand il est bleu !');
  toast('Il est invincible : mange une SUPER-PASTILLE (les ronds dorés) !', '#f8b800');
  const COINS = [[120, Y(330)], [840, Y(330)], [120, Y(540)], [840, Y(540)]];
  const pastilles = COINS.map(([x, y]) => pastille(x, y));
  let bleuT = 0;
  const halo = ajouterProp({ x: 0, y: 0, brut: true, sol: true, dessiner(g, p, t) {
    if (pk.mort) return;
    g.save(); g.globalAlpha = bleuT > 0 ? (bleuT < 1.5 && Math.sin(t * 30) > 0 ? .25 : .55) : .2; g.fillStyle = bleuT > 0 ? '#2038c8' : '#d82800';
    g.beginPath(); g.ellipse(pk.x, pk.y + 48, 60, 18, 0, 0, Math.PI * 2); g.fill(); g.restore();
  } });
  pk.invuln = true;
  pk.contactCd = 0;
  pk.ia = (e, dt) => {
    if (!M.controle) return;
    const q = cibleProche(e);
    e.contactCd -= dt;
    // les pastilles
    for (const p of pastilles) if (!p.mangee) for (const jj of M.joueurs) if (!jj.mort && Math.hypot(jj.x - p.x, jj.y - p.y) < 46) {
      p.mangee = true; bleuT = 6.5; e.invuln = false;
      son('coGain'); M.flash = .5; M.flashCouleur = '#2038c8';
      texteFlottant(p.x, p.y - 60, 'SUPER-PASTILLE !', '#fce0a8', 18, { pop: 1.5 });
      texteFlottant(e.x, e.y - 130, 'OH NON… BLEU !', '#5c94fc', 18);
    }
    if (pastilles.every(p => p.mangee) && bleuT <= 0) for (const p of pastilles) p.mangee = false;
    if (bleuT > 0) {
      bleuT -= dt;
      // bleu : il fuit, il tremble
      if (q) { const dx = e.x - q.x, dy = e.y - q.y, n = Math.hypot(dx, dy) || 1; e.dep = { x: dx / n * 120, y: dy / n * 120 }; e.face = q.x >= e.x ? 1 : -1; }
      if (bleuT <= 0) { e.invuln = true; texteFlottant(e.x, e.y - 130, 'WAK-WAK !', '#f8b800', 18); }
      return;
    }
    if (e.stun > 0 || !q) return;
    // il chasse : en rage, plus vite
    const v = e.vie < e.vieMax * .18 ? 205 : 165, dx = q.x - e.x, dy = q.y - e.y, n = Math.hypot(dx, dy) || 1;
    e.dep = { x: dx / n * v, y: dy / n * v }; e.face = dx >= 0 ? 1 : -1;
    e.forceFr = n < 120 ? 'dash' : null;
    if (n < 60 && e.contactCd <= 0) { e.contactCd = .8; blesserJoueur(16, e, q); texteFlottant(e.x, e.y - 120, 'CROC !', '#f8b800', 16); }
  };
  // des fantômes rôdent dans le labyrinthe
  const rodeurs = async () => { for (let k = 0; k < 3 && !pk.mort && pk.vie > pk.vieMax * .06; k++) { await $(attendre(7000)); if (pk.vie > pk.vieMax * .06) await $(groupe($, { f: 2 }, bords)); } };
  rodeurs().catch(() => { });
  pk.plancher = pk.vieMax * .05;
  await $(quand(() => { bar(bleuT > 0 ? 'BLEU !' : 'LABYRINTHE'); return pk.vie <= pk.vieMax * .05; }));
  defaiteBoss(pk, 'PAC-MICKELIX');
  // BATTU
  pk.ia = () => { }; pk.dep = { x: 0, y: 0 }; pk.invuln = true; pk.forceFr = null; nettoyer(); figer(lu); barreBoss(null); M.boss = null;
  retirer(halo); for (const p of pastilles) retirer(p);
  S.murs = []; M.salle.murs = [];
  DE.ETAT.phase = 'toon';
  cine(true);
  cadrePerso(pk, 1.7, .8);
  await $(parler([
    N('Pac-Mickelix s\'assoit au bord de la scène. Ses antennes pendent. Sa mâchoire ne claque plus.'),
    D('pac', 'GAME OVER. (un petit rire, sans dents) Tu sais ce qui est drôle ? Je ne me souviens plus de mon premier film. Je me souviens juste qu\'il y avait du monde, dans la salle.'),
    D('luminae', '(elle s\'agenouille à côté de lui) Il y a du monde, ce soir. Nous.'),
    D('pac', '…Ouais. Ça compte, ça. (il regarde Luminae, longtemps) Tu as ses cheveux. Lui, il ne revient jamais voir ses films. Il les recoud, et il s\'en va. Il cherche quelqu\'un. Il ne la trouve jamais.'),
    D('pac', 'La station. L\'Hydre. C\'est là qu\'il envoie ses équipages. Des fusions comme moi, mais… des méchantes. Des vraies. (il se défait en pixels, doucement) Fais-lui une suite, toi. Une bonne.'),
  ]));
  M.flash = 1; M.flashCouleur = '#f0ede4'; son('special');
  for (const c of ['#f8b800', '#f0ede4', '#58d854', '#b48aea']) eclat(pk.x, pk.y - 50, c, 22, 380);
  onde(pk.x, pk.y, '#f8b800', 200, .6);
  finir(pk);
  await $(impact('GAME OVER', '#f0ede4'));
  await $(parler([N('Sur l\'écran, le bateau à vapeur s\'en va. Puis le mot FIN, en lettres rondes. Les sièges vides applaudissent, très doucement.')]));
  await $(attendre(300));
}

// ---- LA FIN ------------------------------------------------------------------------------------
async function fin($, entrerVaisseau) {
  cine(true);
  for (const p of M.projectiles) p.mort = true;
  donner(M.joueur, { credits: 90 });
  cadre(480, 380, 1.5, .6);
  await $(parler([
    N('Forgotten World se calme. Les coutures ne luisent plus. Bouh flotte au-dessus de la décharge, une pastille dans les mains.'),
    D('luminae', 'Je garde la bobine. (elle la serre contre elle) Pas pour lui. Pour la petite fille.', { fx: 'coeur' }),
    L('heros', 'La station. L\'Hydre. On y va ?'),
    D('luminae', 'On y va. Et cette fois, c\'est moi qui pilote.'),
  ]));
  await $(fondu(true));
  await $(entrerVaisseau(true));
}

export const SCRIPTS = { ouverture, decharge, arcade, rue_8bit, ville_toon, ecran, fin };
export const DEBLOCAGES = {
  decharge: [['haut', 'tunique']], arcade: [['lunettes', 'rondes']], ville_toon: [['bas', 'jupe']],
};
void ralenti; void marcher; void ajouterProp; void ennemiProche; void W;
// pour le chapitre 9 : Luminae revient, et les mêmes outils de combat
export { appelerLuminae, lacher, figer, danger, eventail, errer, ennemiProche, dessin as dessinCh8 };
