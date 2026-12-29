// ---------------------------------------------------------------------------
// CHAPITRE 6 — « LASER GAME ».
//
// Soirée détente : le héros va jouer au laser game, la Neural Arena, un
// vendredi soir. Il tombe dans l'équipe de quatre inconnus : FLO (le futur
// facteur légendaire), NOÉ (le roux qui invoque des trucs ingérables), MATA
// (l'algorithme fait homme, et son iPhone Duo) et MASSINE (le grand à
// moustache qui fait le mort… et rate). Les lasers deviennent réels : le
// laser game est un test de fusion raté d'Umbra, et son « patron », un masque
// au sourire trop large, s'amuse beaucoup.
//
// Le lion mécanique, Kyubi-Smasher (que Noé invoque, puis ne contrôle plus),
// le Mega Zord de l'arène qui se téléporte… à Bergues, la Poste sous la pluie
// (Naruto stagiaire au tri, un acteur pané qui tombe amoureux d'une friteuse),
// le Slalom Club de Lille (rollers obligatoires, battle de hardstyle) et, en
// haut du beffroi, DUOLINGUO, le hibou des langues qui harcèle le monde de
// notifications. Il meurt quand on les désactive. Noé y devient le Gardien
// Éternel de la Fricadelle (ça te rappelle quelqu'un ?).
//
// Ton : chaos absolu, absurde, épique déjanté. À la fin, les quatre montent
// dans le vaisseau.
// ---------------------------------------------------------------------------
import { M, FORMES_ENNEMI, bandeAttaque, ajouterPnj, ajouterEnnemi, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, onde, texteFlottant, blesserJoueur, blesserEnnemi, cibleProche, son, selonGroupe, FORMES_PROJ, genreZone, sonAttaque } from './moteur.js';
import { L, parler, cine, marcher, attendre, entrerSalle } from './contexte.js';
import { APPARENCES, hdDe, faceDe } from './personnages.js';
import { objectif, titreSalle, fondu, toast, barreBoss, choix } from './ui.js';
import { DESSINS_PROPS, propDessine, logoUmbra } from './chapitre1.js';
import { SALLE_VAISSEAU } from './vaisseau.js';
import { portraitHD, prechargerPerso, hdDe as hdPerso } from '../render/hd/persos-hd.js';
import { prechargerHD } from './decors-hd/index.js';
import { cadre, cadrePerso, impact, ralenti, defaiteBoss, phaseBoss } from './cinema.js';
import { debloquerPouvoir } from './pouvoirs.js';
import * as DA from './decors-hd/accueil.js';
import * as DR from './decors-hd/arene.js';
import * as DP from './decors-hd/poste.js';
import * as DS from './decors-hd/slalom.js';

const B = [50, 262, 910, 588];
export const SALLES = {
  accueil: { id: 'accueil', decor: 'accueil', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'L\'ARÈNE ►', titre: 'LA NEURAL ARENA', sous: 'LASER GAME · SALLE 1' },
  arene: { id: 'arene', decor: 'arene', bornes: B, depart: [480, 520], titre: 'L\'ARÈNE NÉON', sous: 'SALLE 2' },
  poste: { id: 'poste', decor: 'poste', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'LILLE ►', titre: 'LA POSTE DE BERGUES', sous: 'LE NORD · SALLE 3' },
  slalom: { id: 'slalom', decor: 'slalom', bornes: B, depart: [110, 440], sortie: [870, 300, 960, 520], texteSortie: 'LE BEFFROI ►', titre: 'LE SLALOM CLUB', sous: 'LILLE · SALLE 4' },
  ciel: { id: 'ciel', decor: 'beffroi', bornes: [50, 250, 910, 540], depart: [480, 520], titre: 'LE CIEL DE BERGUES', sous: 'SALLE 5 · DUOLINGUO' },
};
SALLES.vaisseau_cine6 = { ...SALLE_VAISSEAU, id: 'vaisseau_cine6' };
export const ORDRE = ['accueil', 'arene', 'poste', 'slalom', 'ciel'];
export const BOSS_FINAL = 'ciel';
export function brancherDecors(mods) {
  for (const [id, m] of Object.entries(mods)) {
    const S = SALLES[id]; if (!S || !m) continue;
    if (m.LARGEUR) S.largeur = m.LARGEUR;
    if (m.BORNES) S.bornes = [m.BORNES[0], m.BORNES[1] - 48, m.BORNES[2], m.BORNES[3] - 48];
    if (m.OBSTACLES) S.murs = m.OBSTACLES;
    if (m.SORTIE !== undefined) { if (m.SORTIE) S.sortie = m.SORTIE; else delete S.sortie; }
  }
}
brancherDecors({ accueil: DA, arene: DR, poste: DP, slalom: DS });

// ---- LES GENS -------------------------------------------------------------------------------
function visage(ck, app) {
  try { const f = portraitHD(ck); if (f) return f; } catch (e) { }
  return app ? faceDe(app) : null;
}
// Leur dessin HD s'il existe, sinon une tenue en pièces (style FF/KH du JDR :
// Flo et Massine à lunettes, Massine le plus grand, Noé roux)
const GILET_LASER = ['gilet', '#1a1c24', '#ff2a4a'];
const SECOURS = {
  flo: { peau: '#f0c4a0', yeux: '#2a1c12', cheveux: ['court', '#3a2414', null], pilosite: ['barbe', '#3a2414', null], lunettes: ['rondes', '#14161c', null], haut: ['tshirt', '#2a5adf', '#1a3a9a'], veste: GILET_LASER, bas: ['jean', '#2a3a5a', '#1a2a4a'], chaussures: ['baskets', '#f4f4f6', '#c8c8d0'] },
  noe: { peau: '#f6d2b4', yeux: '#2a4a1a', cheveux: ['pics', '#d4582a', null], haut: ['sweat', '#f4f4f6', '#c8c8d0'], veste: GILET_LASER, bas: ['cargo', '#3a3a44', '#24242c'], chaussures: ['montantes', '#14161c', '#000000'] },
  mata: { peau: '#e8b890', yeux: '#2a1c12', cheveux: ['raie', '#2a1a10', null], haut: ['polo', '#14161c', '#3a3a44'], veste: GILET_LASER, bas: ['jogging', '#24242c', '#14161c'], chaussures: ['baskets', '#14161c', '#f4f4f6'] },
  massine: { peau: '#e0b088', yeux: '#2a1c12', cheveux: ['court', '#2a1a10', null], pilosite: ['moustache', '#2a1a10', null], lunettes: ['carrees', '#14161c', null], haut: ['sweat', '#5a2a8a', '#3a1a5a'], veste: GILET_LASER, bas: ['cargo', '#4a5a3a', '#2a3a20'], chaussures: ['baskets', '#f4f4f6', '#5a2a8a'] },
  joueur_laser: { peau: '#d8b090', yeux: '#ff2a4a', cheveux: ['rase', '#2a1a10', null], haut: ['tshirt', '#2a2a30', '#14161c'], veste: ['gilet', '#1a1c24', '#2a8aff'], bas: ['jogging', '#24242c', '#14161c'], chaussures: ['baskets', '#14161c', '#2a8aff'] },
  herisson_virus: { peau: '#f3caa4', yeux: '#ff2a4a', cheveux: ['pics', '#2a5adf', null], haut: ['tshirt', '#2a5adf', '#1a3a9a'], bas: ['short', '#2a5adf', '#1a3a9a'], chaussures: ['baskets', '#d42a2e', '#f4f4f6'], accessoire: ['gants_blancs', '#f4f4f6', null] },
  lion_meca: { peau: '#c8a060', yeux: '#ff2a4a', cheveux: ['afro', '#e0a040', null], pilosite: ['barbe', '#c88a30', null], haut: ['tactique', '#8a8a94', '#5a5a64'], bas: ['treillis', '#6a6a74', '#4a4a54'], chaussures: ['geantes', '#5a5a64', '#3a3a44'] },
  kyubi_smasher: { peau: '#e8b890', yeux: '#ff7a1a', cheveux: ['pics', '#ff7a1a', null], haut: ['combi_cyber', '#3a3a44', '#ff7a1a'], bas: ['techpant', '#24242c', '#ff7a1a'], chaussures: ['bottes_combat', '#14161c', '#3a3a44'], armure: [['epaulieres', '#8a8a94', '#ff7a1a']] },
  duolinguo: { peau: '#5ad83a', yeux: '#ffd83a', cheveux: null, haut: ['peluche', '#5ad83a', '#3aa82a'], bas: ['collant', '#5ad83a', '#3aa82a'], chaussures: ['geantes', '#ff9a1a', '#d47a10'] },
  kad_pane: { peau: '#d8a050', yeux: '#2a1c12', cheveux: ['raie', '#8a5a1a', null], haut: ['chemise', '#e8b860', '#c89a40'], bas: ['costume', '#c89a40', '#a87a20'], chaussures: ['derbies', '#6a3a1a', '#3a1a0a'] },
  roi_slalom: { peau: '#e8b890', yeux: '#2a1c12', cheveux: ['banane', '#14161c', null], lunettes: ['solaires', '#14161c', null], haut: ['neon', '#ff3fa8', '#9a1a6a'], bas: ['baggy', '#2a2a30', '#14161c'], chaussures: ['montantes', '#f4f4f6', '#ff3fa8'] },
  bassem: { peau: '#d8a880', yeux: '#2a1c12', cheveux: ['rase', '#2a1a10', null], pilosite: ['bouc', '#2a1a10', null], lunettes: ['solaires', '#14161c', null], haut: ['tshirt', '#14161c', '#000000'], veste: ['trench', '#3a3a44', '#24242c'], bas: ['costume', '#24242c', '#14161c'], chaussures: ['derbies', '#14161c', '#000000'] },
  philippe: { peau: '#f0c8a8', yeux: '#2a1c12', cheveux: ['raie', '#8a8a94', null], pilosite: ['moustache', '#8a8a94', null], haut: ['chemise_cravate', '#e8eef8', '#2a3a8a'], veste: ['costume', '#2a3a6a', '#1a2a4a'], bas: ['costume', '#2a3a6a', '#1a2a4a'], chaussures: ['derbies', '#14161c', '#000000'] },
  antoine: { peau: '#f3caa4', yeux: '#2a1c12', cheveux: ['bol', '#5a3a22', null], haut: ['polo', '#ffd83a', '#2a3a8a'], bas: ['jean', '#2a3a5a', '#1a2a4a'], chaussures: ['baskets', '#2a3a8a', '#f4f4f6'] },
};
function dessin(ck) {
  try { if (hdPerso(ck)) return { ck, hd: null }; } catch (e) { }
  return { ck: null, hd: hdDe(SECOURS[ck]) };
}
const LUM = { femme: APPARENCES.femme };
const GENS = {
  flo: () => ({ qui: 'FLO', face: visage('flo', SECOURS.flo), couleur: '#2a8aff', droite: true }),
  noe: () => ({ qui: 'NOÉ', face: visage('noe', SECOURS.noe), couleur: '#ff7a3a', droite: true }),
  mata: () => ({ qui: 'MATA', face: visage('mata', SECOURS.mata), couleur: '#5df08a', droite: true }),
  massine: () => ({ qui: 'MASSINE', face: visage('massine', SECOURS.massine), couleur: '#c87aff', droite: true }),
  patron: () => ({ qui: 'LE PATRON (HAUT-PARLEUR)', face: null, couleur: '#f4f4f6', droite: true }),
  kyubi: () => ({ qui: 'KYUBI-SMASHER', face: visage('kyubi_smasher', SECOURS.kyubi_smasher), couleur: '#ff7a1a', droite: true }),
  zord: () => ({ qui: 'MEGA ZORD (VOIX DE NOÉ)', face: visage('noe', SECOURS.noe), couleur: '#ff3a4a', droite: true }),
  philippe: () => ({ qui: 'PHILIPPE, DIRECTEUR', face: visage('philippe', SECOURS.philippe), couleur: '#ffd83a', droite: true }),
  antoine: () => ({ qui: 'ANTOINE, GUICHET 2', face: visage('antoine', SECOURS.antoine), couleur: '#ffd83a', droite: true }),
  naruto: () => ({ qui: 'NARUTO (STAGIAIRE)', face: visage('naruto'), couleur: '#ff8a1a', droite: true }),
  kad: () => ({ qui: 'KAD PANÉ', face: visage('kad_pane', SECOURS.kad_pane), couleur: '#e8b860', droite: true }),
  bassem: () => ({ qui: 'BASSEM', face: visage('bassem', SECOURS.bassem), couleur: '#9aa0b0', droite: true }),
  roi: () => ({ qui: 'LE ROI DU SLALOM', face: visage('roi_slalom', SECOURS.roi_slalom), couleur: '#ff3fa8', droite: true }),
  duo: () => ({ qui: 'DUOLINGUO', face: visage('duolinguo', SECOURS.duolinguo), couleur: '#5ad83a', droite: true }),
  luminae: () => ({ qui: 'LUMINAE', face: faceDe(LUM.femme), couleur: '#f2698c', droite: true }),
  leon: () => ({ qui: 'LÉON', face: visage('leon'), couleur: '#3f8fe0', droite: true }),
};
const memo = new Map();
const G_ = k => { if (!memo.has(k)) memo.set(k, GENS[k]()); return memo.get(k); };
const D = (k, texte, plus) => L(G_(k), texte, plus);
const N = (texte, plus) => L(null, texte, plus);

// ---- PROJECTILES ET ACCESSOIRES ----------------------------------------------------------------
// (le tir laser, les queues du renard, les moules et les mots : en pixel art dans moteur.js,
// FORMES_ENNEMI ; reste ici la balle d'or de l'allié)
Object.assign(FORMES_PROJ, {
  balleOr(g, p) { const a = Math.atan2(p.vy || 0, p.vx || 1); g.save(); g.translate(p.x, p.y); g.rotate(a); g.fillStyle = '#ffd83a'; g.fillRect(-6, -2, 10, 4); g.globalAlpha = .5; g.fillRect(-18, -1, 12, 2); g.restore(); },
});
// Une bulle de notification qui couvre un bout d'écran (on ne voit plus rien)
DESSINS_PROPS.notifBulle = (g, p, t, x, y, texte, t0) => {
  const k = Math.min(1, (t - t0) * 6), s = .6 + k * .4 + Math.max(0, .15 - (t - t0)) ;
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-.03);
  g.fillStyle = '#111318'; g.fillRect(-150 + 6, -34 + 6, 300, 68);
  g.fillStyle = '#ffffff'; g.fillRect(-150, -34, 300, 68);
  g.strokeStyle = '#111318'; g.lineWidth = 4; g.strokeRect(-150, -34, 300, 68);
  // la petite chouette verte
  g.fillStyle = '#5ad83a'; g.fillRect(-138, -22, 44, 44);
  g.fillStyle = '#ffffff'; g.fillRect(-130, -12, 12, 12); g.fillRect(-112, -12, 12, 12);
  g.fillStyle = '#111318'; g.fillRect(-126, -8, 5, 5); g.fillRect(-108, -8, 5, 5);
  g.fillStyle = '#ff9a1a'; g.fillRect(-119, 4, 8, 6);
  g.fillStyle = '#111318'; g.font = '900 14px "Archivo Black", Impact, sans-serif'; g.textBaseline = 'middle';
  g.fillText('DUOLINGUO · MAINTENANT', -84, -14);
  g.fillStyle = '#d42a2e'; g.font = '900 13px "Archivo Black", Impact, sans-serif'; g.fillText(texte, -84, 10);
  g.restore();
};
// La cloche des notifications : un gros téléphone planté, badge rouge « 99+ »
DESSINS_PROPS.cloNotif = (g, p, t, x, y) => {
  g.save();
  g.globalAlpha = .3 + .2 * Math.sin(t * 6); g.fillStyle = '#d42a2e'; g.beginPath(); g.ellipse(x, y, 40, 13, 0, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1;
  const sec = Math.sin(t * 30) * (Math.sin(t * 2) > .5 ? 3 : 0);
  g.translate(x + sec, y);
  g.fillStyle = '#111318'; g.fillRect(-22, -82, 44, 78);
  g.fillStyle = '#2a2a34'; g.fillRect(-19, -79, 38, 72);
  g.fillStyle = '#5ad83a'; g.fillRect(-15, -72, 30, 50);
  // la cloche dessinée sur l'écran
  g.fillStyle = '#ffffff'; g.fillRect(-8, -60, 16, 16); g.fillRect(-10, -46, 20, 4); g.fillRect(-2, -42, 4, 4);
  g.fillStyle = '#d42a2e'; g.fillRect(8, -92, 28, 16); g.strokeStyle = '#111318'; g.lineWidth = 2; g.strokeRect(8, -92, 28, 16);
  g.fillStyle = '#ffffff'; g.font = '900 11px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('99+', 22, -83);
  g.fillStyle = '#f4f4f6'; g.font = '900 10px "Archivo Black", Impact, sans-serif'; g.fillText('NOTIFS ON', 0, -14);
  g.restore();
};
// La dalle d'or de la battle de danse (sur la piste du Slalom Club)
const P = DS.PISTE;
function coinDalle(i, j) {
  const p = j / P.m, y = P.y0 + (P.y1 - P.y0) * p, w = (P.x1 - P.x0) * (.82 + p * .18), cx = (P.x0 + P.x1) / 2;
  return [cx - w / 2 + w * i / P.n, y];
}
function dalleSous(x, y) {
  const p = (y - P.y0) / (P.y1 - P.y0); if (p < 0 || p >= 1) return null;
  const w = (P.x1 - P.x0) * (.82 + p * .18), cx = (P.x0 + P.x1) / 2, u = (x - (cx - w / 2)) / w;
  if (u < 0 || u >= 1) return null;
  return [Math.floor(u * P.n), Math.floor(p * P.m)];
}
DESSINS_PROPS.dalleOr = (g, p, t, i, j) => {
  const a = coinDalle(i, j), b = coinDalle(i + 1, j), c = coinDalle(i + 1, j + 1), d = coinDalle(i, j + 1);
  g.save();
  g.globalAlpha = .45 + .25 * Math.sin(t * 16); g.fillStyle = '#ffd83a';
  g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill();
  g.globalAlpha = 1; g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke();
  const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
  g.fillStyle = '#111318'; g.font = '900 18px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', mx, my);
  g.restore();
};

function danger($, x, y, r, delai, degats, coul, texte = 'PAF !', genre = genreZone(texte)) {
  const prop = propDessine('zoneRond', [x, y, r, coul, M.temps, delai, genre], { x, y: 0, sol: true });
  sonAttaque(genre, 0);
  $(attendre(delai * 1000)).then(() => {
    // le dessin garde l'image du coup un instant (aucun effet de jeu)
    setTimeout(() => { const i = M.props.indexOf(prop); if (i >= 0) M.props.splice(i, 1); }, 600);
    M.secousse = Math.max(M.secousse, ['bombe', 'meteore', 'sparte', 'eclair'].includes(genre) ? 12 : 8); son('bigbounce'); sonAttaque(genre, 1);
    onde(x, y - 10, coul, r * 1.1, .4); eclat(x, y - 20, coul, 14, 260);
    texteFlottant(x, y - 60, texte, coul, 18);
    for (const j of M.joueurs) if (!j.mort && Math.hypot(j.x - x, (j.y + 40 - y) / .45) < r + 10) blesserJoueur(degats, { x, y }, j);
  }).catch(() => { });
}
const retirer = p => { const i = M.props.indexOf(p); if (i >= 0) M.props.splice(i, 1); };

// ---- KYUBI-SMASHER, FORME ULTIME : ses attaques, en pixel art ------------------------------------
const Pk = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
DESSINS_PROPS.rueeKyubi = (g, p, t, x0, y0, x1, y1, t0, duree, dir) => bandeAttaque(g, [x0, y0, x1, y1], '#ff7a1a', t0, duree, 'charge', t, { dir });
// le blindage qui saute : des plaques tordues qui volent et retombent
DESSINS_PROPS.blindageSaute = (g, p, t, x, y, t0) => {
  const u = t - t0; if (u < 0 || u > 1.6) return;
  g.save();
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, v = 210 + (i * 73) % 190, px = x + Math.cos(a) * v * u, py = Math.min(y + 60 + (i % 5) * 9, y - 60 + Math.sin(a) * v * .5 * u - 260 * u + 520 * u * u), n = 12 + (i * 5) % 14;
    g.save(); g.translate(Math.round(px), Math.round(py)); g.rotate(Math.round((a + u * (i % 2 ? 9 : -7)) * 4 / Math.PI) * Math.PI / 4); g.globalAlpha = Math.min(1, (1.6 - u) * 3);
    Pk(g, -n / 2 - 2, -n / 3 - 2, n + 4, n * .66 + 4, '#05060a'); Pk(g, -n / 2, -n / 3, n, n * .66, '#566478'); Pk(g, -n / 2, -n / 3, n, 3, '#d4e0ec'); Pk(g, -n / 2, n / 3 - 4, n, 3, '#242c3a'); Pk(g, n / 2 - 2, -n / 3, 2, n * .66, '#ff8a2a');
    g.restore();
  }
  g.restore();
};
// la boule de chakra : elle grossit dans la gueule, puis part en cloche sur la cible
DESSINS_PROPS.bouleKyubi = (g, p, t, x0, y0, x1, y1, t0, charge, vol) => {
  const u = t - t0; if (u < 0 || u > charge + vol) return;
  const k = Math.min(1, u / charge), v = Math.max(0, (u - charge) / vol), R = (8 + 38 * k * k) * (1 + .05 * Math.sin(t * 40));
  const x = x0 + (x1 - x0) * v, y = y0 + (y1 - y0) * v * v - Math.sin(v * Math.PI) * 50, disque = (r, c) => { g.fillStyle = c; for (let yy = -r; yy < r; yy += 3) { const w = Math.sqrt(Math.max(0, r * r - yy * yy)); g.fillRect(Math.round((x - w) / 3) * 3, Math.round((y + yy) / 3) * 3, Math.round(w * 2 / 3) * 3, 3); } };
  g.save();
  // les perles rouges et bleues aspirées pendant la charge, la traîne pendant le vol
  if (!v) for (let i = 0; i < 18; i++) { const f = (t * 1.7 + i * .37) % 1, a = i * 2.4 + t * 2, d = R + (1 - f) * 120; Pk(g, x + Math.cos(a) * d - 3, y + Math.sin(a) * d * .8 - 3, 6, 6, i % 3 ? '#ff5a3a' : '#7ab8ff'); }
  else for (let i = 1; i < 6; i++) { const w = Math.max(0, v - i * .06), bx = x0 + (x1 - x0) * w, by = y0 + (y1 - y0) * w * w - Math.sin(w * Math.PI) * 50, r = R * (1 - i * .15); g.globalAlpha = .5 - i * .08; Pk(g, bx - r, by - r * .7, r * 2, r * 1.4, i % 2 ? '#ff7a1a' : '#a01830'); }
  g.globalAlpha = .4; disque(R * 1.35, '#ff5a1a'); g.globalAlpha = 1; disque(R * 1.08, '#ff9a3a'); disque(R, '#1c0616'); disque(R * .8, '#4a0c2c');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) { const a = t * 11 + i * 2.09 + j * .26, d = R * (.2 + j * .085); Pk(g, x + Math.cos(a) * d - 2, y + Math.sin(a) * d - 2, 4, 4, j < 4 ? '#ffe282' : '#ff6a3a'); }
  Pk(g, x - R * .5, y - R * .62, Math.max(3, R * .3), Math.max(3, R * .14), '#ffd8e8');
  g.restore();
};
// une queue de chakra qui jaillit du sol, se courbe et rentre
DESSINS_PROPS.queueSol = (g, p, t, x, y, t0, sens) => {
  const u = (t - t0) / .62; if (u < 0 || u > 1) return;
  const h = 150 * Math.sin(Math.min(1, u * 1.25) * Math.PI / 2) * (u > .6 ? Math.max(0, (1 - u) / .4) : 1), n = Math.floor(h / 4);
  g.save();
  for (let i = 0; i < n; i++) {
    const s = i / Math.max(1, n), w = (24 * Math.sin(Math.PI * Math.min(1, .28 + s * .62)) * (s > .7 ? (1 - s) / .3 : 1) + 2), dx = sens * (s * s * 46) + Math.sin(s * 5 + t * 16) * 4, bx = Math.round((x + dx) / 2) * 2, by = y - i * 4, dent = (i + Math.floor(t * 20)) % 7 < 2 ? 4 : 0;
    Pk(g, bx - w - 2 - dent, by - 4, w * 2 + 4 + dent, 4, '#5a0c06'); Pk(g, bx - w, by - 4, w * 2, 4, '#f0601a'); Pk(g, bx - w * .72, by - 4, w * 1.44, 4, '#ff8a2a'); Pk(g, bx - w * .42, by - 4, w * .84, 4, s > .55 ? '#fffbd8' : '#ffe282');
    if (s > .16 && s < .55) Pk(g, bx - 3, by - 4, 6, 4, '#1a1016');
  }
  g.restore();
};
// l'ogive qui tombe du ciel sur son viseur
DESSINS_PROPS.ogiveKyubi = (g, p, t, x, y, t0, duree) => {
  const u = (t - t0) / duree; if (u < .45 || u > 1) return;
  const v = (u - .45) / .55, py = y - 620 * (1 - v * v);
  for (let i = 1; i < 7; i++) Pk(g, x - 6 + (i % 2) * 3, py - 34 - i * 14, 10 - i, 12, ['#ffe282', '#ff8a2a', '#f0601a', '#8a8f9c', '#6a6f7c', '#4a4f5c'][i - 1]);
  Pk(g, x - 9, py - 36, 18, 34, '#05060a'); Pk(g, x - 7, py - 34, 14, 22, '#8494a8'); Pk(g, x - 7, py - 34, 4, 22, '#d4e0ec'); Pk(g, x - 7, py - 13, 14, 7, '#c42028'); Pk(g, x - 4, py - 6, 8, 5, '#ff7058'); Pk(g, x - 13, py - 36, 5, 11, '#384356'); Pk(g, x + 8, py - 36, 5, 11, '#242c3a');
};
// les balles traçantes de la gatling
FORMES_ENNEMI.balleKyubi = (g, p) => {
  g.save(); g.translate(Math.round(p.x), Math.round(p.y)); g.rotate(Math.atan2(p.vy, p.vx));
  Pk(g, -26, -1, 14, 2, '#f0601a'); Pk(g, -16, -3, 12, 6, '#ff8a2a'); Pk(g, -7, -5, 14, 10, '#4e1a08'); Pk(g, -5, -3, 11, 6, '#ffc648'); Pk(g, -5, -3, 11, 2, '#fffbd8'); Pk(g, 5, -2, 4, 4, '#ff7058');
  g.restore();
};

// ---- DUOLINGUO, FORME ULTIME : ses attaques, en pixel art ----------------------------------------
// un crayon géant (la mine en 0,0, le corps vers la gauche)
const crayonGeant = (g, L = 190) => {
  Pk(g, -L - 2, -13, L - 28, 26, '#1c0a06');
  Pk(g, -L, -11, 18, 22, '#c23c4a'); Pk(g, -L, -11, 18, 6, '#f49a94'); Pk(g, -L + 18, -11, 14, 22, '#5e5e72'); Pk(g, -L + 18, -11, 14, 5, '#e2e2f0'); Pk(g, -L + 24, -11, 2, 22, '#282834');
  Pk(g, -L + 32, -11, L - 66, 22, '#ee8020'); Pk(g, -L + 32, -11, L - 66, 7, '#ffce70'); Pk(g, -L + 32, 4, L - 66, 7, '#983a0c'); Pk(g, -L + 32, -4, L - 66, 1, '#c85a12');
  for (let i = 0; i < 9; i++) { const h = 11 - i * 1.2; Pk(g, -34 + i * 4, -h - 2, 4, h * 2 + 4, '#1c0a06'); Pk(g, -34 + i * 4, -h, 4, h * 2, i > 5 ? '#282834' : '#dccdac'); Pk(g, -34 + i * 4, -h, 4, Math.max(2, h * .6), i > 5 ? '#9090a6' : '#f2e8ce'); }
};
// le trait rouge : la ligne pointillée, puis le crayon géant la trace d'un coup
DESSINS_PROPS.traitCrayon = (g, p, t, x0, y0, x1, y1, t0, delai) => {
  const u = t - t0, L = Math.hypot(x1 - x0, y1 - y0), v = Math.max(0, Math.min(1, (u - delai) / .22)); if (u < 0 || u > delai + .75) return;
  g.save(); g.translate(Math.round(x0), Math.round(y0)); g.rotate(Math.atan2(y1 - y0, x1 - x0));
  if (!v) {
    g.globalAlpha = .16 + .16 * (u / delai) + .06 * Math.sin(t * 22); Pk(g, 0, -24, L, 48, '#ff3a2c'); g.globalAlpha = .9;
    for (let x = (t * 90) % 28 - 28; x < L; x += 28) if (x > 0) { Pk(g, x, -26, 14, 4, '#ff7048'); Pk(g, x, 22, 14, 4, '#ff7048'); }
  } else {
    g.globalAlpha = Math.max(0, Math.min(1, (delai + .75 - u) * 3));
    for (let x = 0; x < L * v; x += 6) { const d = ((x * 7) % 11) - 5; Pk(g, x, -13 + d * .5, 7, 26, '#7e0c16'); Pk(g, x, -8 + d * .5, 7, 16, '#ee3a2c'); Pk(g, x, -3 + d * .5, 7, 5, '#ffb880'); }
    if (u < delai + .4) { g.translate(L * v, 0); g.rotate(.5); crayonGeant(g); }
  }
  g.restore();
};
// un téléphone géant qui tombe en sonnant
DESSINS_PROPS.telTombe = (g, p, t, x, y, t0, duree) => {
  const u = (t - t0) / duree; if (u < .4 || u > 1.55) return;
  const v = Math.min(1, (u - .4) / .6), py = y - 600 * (1 - v * v), s = u > 1 ? Math.sin(t * 60) * 4 : 0;
  g.save(); g.translate(Math.round(x + s), Math.round(py)); if (u < 1) g.rotate(Math.round((1 - v) * 8) * .2); g.globalAlpha = Math.min(1, (1.55 - u) * 4);
  Pk(g, -26, -86, 52, 90, '#050508'); Pk(g, -23, -83, 46, 84, '#3e3e4e'); Pk(g, -23, -83, 46, 3, '#9090a6'); Pk(g, -19, -75, 38, 66, '#82b844');
  for (let i = 0; i < 6; i++) Pk(g, -19, -75 + ((i * 11 + Math.floor(t * 40)) % 66), 38, 4, '#aad662');
  Pk(g, -13, -56, 9, 4, '#14300e'); Pk(g, -9, -53, 7, 4, '#14300e'); Pk(g, 4, -56, 9, 4, '#14300e'); Pk(g, 2, -53, 7, 4, '#14300e'); Pk(g, -7, -34, 14, 4, '#14300e'); Pk(g, -11, -30, 5, 4, '#14300e'); Pk(g, 6, -30, 5, 4, '#14300e');
  Pk(g, 14, -96, 22, 22, '#46060e'); Pk(g, 16, -94, 18, 18, '#ee3a2c'); Pk(g, 16, -94, 18, 5, '#ff7048'); Pk(g, 24, -91, 4, 12, '#ffffff');
  g.restore();
};
// L'EXAMEN : le sol coupé en deux (VRAI à gauche, FAUX à droite), puis la mauvaise moitié est barrée
DESSINS_PROPS.examenSol = (g, p, t, t0, duree, vrai) => {
  const u = t - t0; if (u < 0 || u > duree + .9) return;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [x, nom, c, bon] of [[0, 'VRAI', '#5ad83a', vrai], [480, 'FAUX', '#5ab8ff', !vrai]]) {
    const fin = u > duree, k = fin ? (bon ? c : '#ee2a2c') : c;
    g.globalAlpha = fin ? (bon ? .18 : .5 * Math.max(0, 1 - (u - duree))) : .13 + .05 * Math.sin(t * 6); Pk(g, x, 300, 480, 300, k);
    g.globalAlpha = .8; for (let i = -((t * 40) % 32); i < 480; i += 32) if (i >= 0) { Pk(g, x + i, 300, 16, 4, k); Pk(g, x + i, 594, 16, 4, k); }
    const X = x ? 800 : 160; g.globalAlpha = .9; g.font = '900 54px "Archivo Black", Impact, sans-serif'; g.fillStyle = '#0a1210'; g.fillText(nom, X + 4, 564); g.fillStyle = k; g.fillText(nom, X, 560);
    if (fin && !bon) { g.globalAlpha = Math.max(0, 1 - (u - duree)); for (let i = 0; i < 24; i++) { Pk(g, x + 60 + i * 15, 320 + i * 11, 22, 16, '#ff5a4a'); Pk(g, x + 60 + i * 15, 573 - i * 11, 22, 16, '#ff5a4a'); } }
  }
  g.globalAlpha = .8; for (let y = 300; y < 600; y += 24) Pk(g, 477, y, 6, 13, '#ffffff');
  g.restore();
};
DESSINS_PROPS.examenPanneau = (g, p, t, t0, duree, question, vrai) => {
  const u = t - t0; if (u < 0 || u > duree + .9) return;
  const fin = u > duree, y = 178 - 60 * Math.max(0, 1 - u * 5);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = Math.min(1, u * 6, (duree + .9 - u) * 5);
  g.font = '900 25px "Archivo Black", Impact, sans-serif'; const w = Math.max(300, Math.ceil(g.measureText(question).width / 2) * 2 + 60);
  Pk(g, 480 - w / 2 - 6, y - 46, w + 12, 100, '#1c0a06'); Pk(g, 480 - w / 2, y - 40, w, 88, '#983a0c'); Pk(g, 480 - w / 2 + 6, y - 34, w - 12, 76, '#0e2a1c'); Pk(g, 480 - w / 2 + 6, y - 34, w - 12, 4, '#061410');
  g.fillStyle = '#ffd83a'; g.font = '900 13px "Archivo Black", Impact, sans-serif'; g.fillText(fin ? 'RÉPONSE' : 'EXAMEN SURPRISE', 480, y - 20);
  g.fillStyle = fin ? (vrai ? '#7af05a' : '#5ab8ff') : '#ffffff'; g.font = '900 25px "Archivo Black", Impact, sans-serif'; g.fillText(fin ? (vrai ? 'C\'ÉTAIT VRAI !' : 'C\'ÉTAIT FAUX !') : question, 480, y + 6);
  if (!fin) { Pk(g, 480 - w / 2 + 16, y + 28, w - 32, 6, '#061410'); Pk(g, 480 - w / 2 + 16, y + 28, (w - 32) * (1 - u / duree), 6, u > duree * .66 ? '#ff5a4a' : '#ffd83a'); }
  g.restore();
};
// la mue : une explosion de plumes vertes et noires qui retombent en se balançant
DESSINS_PROPS.plumesDuo = (g, p, t, x, y, t0) => {
  const u = t - t0; if (u < 0 || u > 2.4) return;
  g.save(); g.globalAlpha = Math.min(1, (2.4 - u) * 2);
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4, v = 130 + (i * 73) % 260, f = 1 - Math.exp(-u * 3), px = x + Math.cos(a) * v * f + Math.sin(t * 4 + i) * 14 * u, py = y - 90 + Math.sin(a) * v * .7 * f + 46 * u * u, n = 14 + (i * 5) % 14;
    g.save(); g.translate(Math.round(px), Math.round(py)); g.rotate(a + Math.sin(t * 4 + i) * .7);
    Pk(g, -n - 2, -5, n * 2 + 4, 10, '#04140e'); Pk(g, -n, -3, n * 2, 6, i % 3 ? '#267c28' : '#18443c'); Pk(g, -n, -3, n * 2, 2, i % 3 ? '#72c83a' : '#3e8464'); Pk(g, n - 6, -3, 6, 6, '#0c0c14');
    g.restore();
  }
  g.restore();
};
DESSINS_PROPS.piqueDuo = (g, p, t, x0, y0, x1, y1, t0, duree, dir) => bandeAttaque(g, [x0, y0, x1, y1], '#ff3a2c', t0, duree, 'charge', t, { dir });

// ---- LES ENNEMIS -------------------------------------------------------------------------------
const ennemi = (type, ck, o) => ajouterEnnemi({ type, ...dessin(ck), entree: true, ...o });
const joueur = (x, y, o = {}) => ennemi('lanceur', 'joueur_laser', { x, y, couleur: '#2a8aff', projForme: 'laserTir', projCouleur: '#2a8aff', vie: 26, ...o });
const joueurRouge = (x, y, o = {}) => ennemi('lanceur', 'joueur_laser', { x, y, couleur: '#ff2a4a', projForme: 'laserTir', projCouleur: '#ff2a4a', vie: 26, ...o });
const brute = (x, y, o = {}) => ennemi('gangster', 'joueur_laser', { x, y, couleur: '#2a8aff', taille: 1.1, ...o });
const herisson = (x, y, o = {}) => muer(ennemi('rapide', 'herisson_virus', { x, y, couleur: '#2a5adf', taille: .8, vie: 16, ...o }));
// Touché à mi-vie, le hérisson « bugue » : le virus prend le dessus et il mue
// en sa forme glitchée (gris-violet, piquants cassés), plus rapide et plus méchante.
function muer(e) {
  if (!e) return e;
  let vie = e.vie; const moitie = vie / 2;
  Object.defineProperty(e, 'vie', {
    configurable: true, enumerable: true, get: () => vie,
    set: v => {
      vie = v;
      if (e.mue || v <= 0 || v > moitie || e.mort) return;
      e.mue = true; e.stun = Math.max(e.stun || 0, .55);
      for (const c of ['#00f0ff', '#ff2ad4', '#7a4aff']) eclat(e.x, e.y - 30, c, 10, 300);
      onde(e.x, e.y - 30, '#ff2ad4', 54, .3);
      texteFlottant(e.x, e.y - 92, 'ERREUR VIRUS', '#ff2ad4', 15, { pop: 1.6 });
      son('catch');
      setTimeout(() => {
        if (e.mort) return;
        if (hdPerso('herisson_glitch')) { e.ck = 'herisson_glitch'; e.hd = null; }
        e.couleur = '#7a4aff'; e.vitesse = (e.vitesse || 245) * 1.3; e.degats = (e.degats || 7) + 3;
        eclat(e.x, e.y - 30, '#00f0ff', 16, 360);
      }, 180);
    },
  });
  return e;
}
const videur = (x, y, o = {}) => ennemi('costaud', 'joueur_laser', { x, y, couleur: '#ff3fa8', taille: 1.35, vie: 130, ...o });
const FABRIQUE = { j: joueur, r: joueurRouge, b: brute, h: herisson, V: videur };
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
// une ruée (le lion, Kyubi) : on la voit charger, puis elle fonce
function ruee(e, dt, vit, degats) {
  e.ruee.t += dt;
  if (e.ruee.t < .55) { e.dep = { x: 0, y: 0 }; e.charging = true; e.charge = e.ruee.t / .55; return; }
  e.charging = false; e.forceFr = 'dash';
  e.dep = { x: e.ruee.dx * vit, y: e.ruee.dy * vit };
  for (const p of M.joueurs) if (!e.ruee.touche && !p.mort && Math.hypot(p.x - e.x, p.y - e.y) < 62) { e.ruee.touche = true; blesserJoueur(degats, e, p); }
  if (e.ruee.t > 1.15) { e.ruee = null; e.forceFr = null; }
}
function lancerRuee(e) { const q = cibleProche(e); if (!q) return; const dx = q.x - e.x, dy = q.y - e.y, n = Math.hypot(dx, dy) || 1; e.ruee = { t: 0, dx: dx / n, dy: dy / n, touche: false }; son('dash'); }

// ---- LES QUATRE : des alliés, chacun son truc ------------------------------------------------------
// FLO lance des fricadelles et claque des doigts (le temps se fige, il saigne
// du nez) ; NOÉ rafale à l'AK doré et crie RASENGAN ; MATA change la météo à
// l'iPhone Duo (la foudre tombe sur les ennemis) ; MASSINE fonce en rollers.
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
  if (d > 14) { const v = p.vit || 190; p.x = Math.max(b[0], Math.min(b[2], p.x + dx / d * v * dt)); p.y = Math.max(b[1], Math.min(b[3], p.y + dy / d * v * dt)); p.moving = true; }
  else p.moving = false;
  if (cible) p.face = cible.x >= p.x ? 1 : -1; else if (d > 14) p.face = dx >= 0 ? 1 : -1;
}
const hote = () => !(M.reseau && M.reseau.role === 'invite');
function floAllie(p) {
  p.cd = 1.2; p.clacCd = 9;
  p.maj = (p, dt) => {
    if (!hote()) return;
    const c = ennemiProche(p);
    suivreOuViser(p, dt, c, 260);
    p.cd -= dt; p.clacCd -= dt;
    if (!c) return;
    if (p.clacCd <= 0) {
      // le claquement de doigts : tout se fige 2,5 s
      p.clacCd = 15 + Math.random() * 4;
      texteFlottant(p.x, p.y - 100, 'CLAC !', '#ffffff', 22);
      M.flash = .35; M.flashCouleur = '#ffffff'; son('special');
      for (const e of M.ennemis) if (!e.mort && !e.ancre) e.stun = Math.max(e.stun || 0, e.boss ? 1.2 : 2.5);
      setTimeout(() => texteFlottant(p.x + 14, p.y - 70, '(il saigne du nez)', '#ff5a5a', 11), 600);
      return;
    }
    if (p.cd <= 0 && Math.hypot(c.x - p.x, c.y - p.y) < 580) { p.cd = 1.1; tirAllie(p, c, 'fricadelle', '#e8a94a', 9, 620); }
  };
  return p;
}
function noeAllie(p) {
  p.cd = .8; p.rasCd = 7;
  p.maj = (p, dt) => {
    if (!hote()) return;
    const c = ennemiProche(p);
    suivreOuViser(p, dt, c, 220);
    p.cd -= dt; p.rasCd -= dt;
    if (!c) return;
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (p.rasCd <= 0 && d < 260) {
      p.rasCd = 10 + Math.random() * 3;
      texteFlottant(p.x, p.y - 100, 'RASENGAN !', '#5ab8ff', 18);
      onde(c.x, c.y, '#5ab8ff', 90, .4); eclat(c.x, c.y - 30, '#5ab8ff', 18, 300); son('bigbounce');
      for (const e of M.ennemis) if (!e.mort && !e.invuln && Math.hypot(e.x - c.x, e.y - c.y) < 90) blesserEnnemi(e, 22, { x: p.x, y: p.y, owner: M.joueur });
      return;
    }
    if (p.cd <= 0 && d < 600) {
      // l'AK doré : une petite rafale
      p.cd = 1.3;
      for (let i = 0; i < 3; i++) setTimeout(() => { if (!c.mort) tirAllie(p, c, 'balleOr', '#ffd83a', 6, 920); }, i * 90);
    }
  };
  return p;
}
function mataAllie(p) {
  p.cd = 1.4; p.meteoCd = 6;
  p.maj = (p, dt) => {
    if (!hote()) return;
    const c = ennemiProche(p);
    suivreOuViser(p, dt, c, 300);
    p.cd -= dt; p.meteoCd -= dt;
    if (!c) return;
    if (p.meteoCd <= 0) {
      // l'iPhone Duo : il change la météo, la foudre tombe sur deux ennemis
      p.meteoCd = 11 + Math.random() * 3;
      texteFlottant(p.x, p.y - 100, 'MÉTÉO : ORAGE', '#5df08a', 15);
      const l = M.ennemis.filter(e => !e.mort && !e.invuln && e.entreeT <= 0).slice(0, 2);
      for (const e of l) { M.flash = .25; M.flashCouleur = '#cfe8ff'; onde(e.x, e.y, '#cfe8ff', 60, .3); eclat(e.x, e.y - 60, '#cfe8ff', 16, 320); blesserEnnemi(e, 20, { x: e.x, y: e.y - 200, owner: M.joueur }); }
      son('special');
      return;
    }
    if (p.cd <= 0 && Math.hypot(c.x - p.x, c.y - p.y) < 600) { p.cd = 1.2; tirAllie(p, c, 'laserTir', '#5df08a', 8, 760); }
  };
  return p;
}
function massineAllie(p) {
  p.cd = 2; p.vit = 230;
  p.maj = (p, dt) => {
    if (!hote()) return;
    if (p.fonce) {
      // la ruée en rollers : il traverse et il cogne
      p.fonce.t += dt;
      p.x += p.fonce.dx * 560 * dt; p.y += p.fonce.dy * 560 * dt;
      const b = M.salle.bornes; p.x = Math.max(b[0], Math.min(b[2], p.x)); p.y = Math.max(b[1], Math.min(b[3], p.y));
      for (const e of M.ennemis) if (!e.mort && !e.invuln && !p.fonce.vus.has(e) && Math.hypot(e.x - p.x, e.y - p.y) < 56) { p.fonce.vus.add(e); e.stun = Math.max(e.stun || 0, .8); blesserEnnemi(e, 14, { x: p.x, y: p.y, owner: M.joueur }); eclat(e.x, e.y - 30, '#c87aff', 10, 220); }
      if (p.fonce.t > .45) p.fonce = null;
      return;
    }
    const c = ennemiProche(p);
    suivreOuViser(p, dt, c, 120);
    p.cd -= dt;
    if (c && p.cd <= 0 && Math.hypot(c.x - p.x, c.y - p.y) < 420) {
      p.cd = 3.2 + Math.random();
      const dx = c.x - p.x, dy = c.y - p.y, n = Math.hypot(dx, dy) || 1;
      p.fonce = { t: 0, dx: dx / n, dy: dy / n, vus: new Set() }; p.face = dx >= 0 ? 1 : -1;
      if (Math.random() < .4) texteFlottant(p.x, p.y - 96, 'SLALOM !', '#c87aff', 14);
      son('dash');
    }
  };
  return p;
}
const ALLIES = { flo: floAllie, noe: noeAllie, mata: mataAllie, massine: massineAllie };
const NOMS = { flo: 'FLO', noe: 'NOÉ', mata: 'MATA', massine: 'MASSINE' };
const COULS = { flo: '#2a8aff', noe: '#ff7a3a', mata: '#5df08a', massine: '#c87aff' };
const TAILLES = { mata: .94, massine: 1.08 };
// fait entrer la bande (ceux de la liste) autour du héros
export function appelerBande(j, qui = ['flo', 'noe', 'mata', 'massine']) {
  return qui.map((k, i) => {
    const p = ajouterPnj({ ...dessin(k), x: j.x - 70 - i * 46, y: j.y + (i % 2 ? 30 : -30), face: 1, nom: NOMS[k], couleurNom: COULS[k], taille: TAILLES[k] || 1 });
    p.allie = true; p.cote = i % 2 ? 1 : -1; p.rang = i - 1.5; p.k = k;
    return p;
  });
}
export const lacher = l => { for (const p of l) { const f = ALLIES[p.k]; if (f) f(p); } };
export const figer = l => { for (const p of l) { p.maj = null; p.moving = false; p.fonce = null; } };

// ---- LA CINÉMATIQUE D'OUVERTURE : la soirée détente ------------------------------------------------
async function ouverture($) {
  prechargerHD(ORDRE);
  const j = entrerSalle(SALLES.vaisseau_cine6);
  cine(true);
  ajouterPnj({ hd: hdDe(LUM.femme), x: j.x - 150, y: j.y, face: 1, nom: 'LUMINAE', couleurNom: '#f2698c' });
  ajouterPnj({ ck: 'leon', x: j.x + 150, y: j.y, face: -1, nom: 'LÉON', couleurNom: '#9fe8ff' });
  cadre(j.x, j.y - 20, 1.45, .6);
  await $(fondu(false));
  await $(parler([
    N('Le vaisseau est en orbite basse. Pour une fois, personne n\'appelle à l\'aide. La radio ne grésille pas. C\'est presque inquiétant.'),
    D('luminae', 'Ce soir, on ne sauve personne. Règle du bord. Soirée détente.'),
    D('leon', '(il tend un flyer froissé) « NEURAL ARENA. LASER GAME. VENDREDI NOCTURNE, 9 €. » Ça vient de tomber dans le sas. Tout seul.'),
    L('heros', 'Un flyer qui tombe tout seul dans un vaisseau spatial. C\'est normal, ça ?'),
    D('luminae', 'Rien n\'est normal ici. Vas-y. Moi, je garde le vaisseau, et Léon a mal au dos.'),
    D('leon', 'J\'ai pas mal au dos.'),
    D('luminae', 'Léon a TRÈS mal au dos. (au héros) Fais-toi des amis. Des amis normaux. Qui ne sont pas des lapins.'),
  ]));
  M.flash = .8; M.flashCouleur = '#ff2a4a'; son('sixpaths');
  await $(impact('SOIRÉE DÉTENTE !', '#ff3fa8'));
  await $(fondu(true));
  cadre(null);
}

// ---- SALLE 1 : L'ACCUEIL — la partie qui dérape, le lion -------------------------------------------
async function accueil($) {
  const S = SALLES.accueil;
  const j = entrerSalle(S); objectif('');
  const bande = [];
  const POS = { flo: [300, 360], noe: [360, 390], mata: [420, 360], massine: [480, 380] };
  for (const k of ['flo', 'noe', 'mata', 'massine']) {
    const p = ajouterPnj({ ...dessin(k), x: POS[k][0], y: POS[k][1], face: -1, nom: NOMS[k], couleurNom: COULS[k], taille: TAILLES[k] || 1 });
    p.allie = true; p.k = k; p.cote = bande.length % 2 ? 1 : -1; p.rang = bande.length - 1.5;
    bande.push(p);
  }
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(380, 340, 1.5, .7);
  await $(parler([
    N('La Neural Arena. Moquette fluo, odeur de bonbons et de transpiration. Quatre gars attendent devant le comptoir, gilets enfilés.'),
    D('massine', '(le grand, à moustache) Il nous manque un cinquième. Ils lancent pas la partie à quatre.'),
    D('flo', '(lunettes, barbe de trois jours) Toi ! Oui, toi, l\'inconnu. T\'as une tête à savoir viser. Tu joues avec nous ?'),
    L('heros', 'Je suis là pour me détendre.'),
    D('noe', '(le roux) Parfait. Nous aussi. On est venus se détendre. On se détend très fort, nous.'),
    D('mata', '(il ne lève pas les yeux de ses DEUX téléphones) Équipe bleue. L\'algorithme dit qu\'on gagne à 94 %.'),
    D('flo', 'Moi c\'est Flo. Lui c\'est Noé, Mata, et le grand c\'est Massine. Il fait le mort quand ça chauffe.'),
    D('massine', 'C\'est une STRATÉGIE.'),
  ]));
  // le patron prend la parole
  M.flash = .5; M.flashCouleur = '#ff2a4a'; son('special');
  await $(parler([
    D('patron', '« BIENVENUE À LA NEURAL ARENA. LE PATRON VOUS SOUHAITE UNE BONNE PARTIE. »'),
    D('patron', '« …ET UNE BONNE MORT. HÉHÉHÉ. »'),
    N('Sur l\'affiche, le masque blanc sourit encore plus large. Les gilets du portant s\'allument tout seuls. Les lasers, eux, se mettent à brûler la moquette.'),
    D('noe', 'Les lasers sont… chauds. Ils sont censés être chauds ?'),
    D('mata', 'Non. Mon algorithme vient de passer à 6 %.'),
  ]));
  cadre(null); cine(false);
  lacher(bande);
  objectif('Les joueurs possédés attaquent !');
  logoUmbra(730, 60, .5, .35);   // sur un carton de gilets, au-dessus des casiers
  await $(groupe($, { j: 3, r: 2, b: 2 }, bords));
  await $(quand(() => debout() <= 2));
  // la borne d'arcade crache des hérissons possédés
  toast('La borne d\'arcade crache des hérissons possédés !', '#2a5adf');
  M.secousse = 8; son('bigbounce');
  for (let i = 0; i < selonGroupe(3); i++) { herisson(360 + i * 12, 280); await $(attendre(250)); }
  await $(groupe($, { h: 3, j: 2 }, bords));
  await $(tousVaincus());
  // LE LION MÉCANIQUE défonce le sas
  cine(true); calmer(); figer(bande);
  const li = ajouterEnnemi({ type: 'boss', boss: true, x: 980, y: 330, ...dessin('lion_meca'), face: -1, vie: vieBoss(640), entree: false, rayon: 38, nom: 'LE LION MÉCANIQUE', invuln: true, taille: .97, lourd: true });
  li.ia = () => { };
  M.secousse = 20; son('sixpaths');
  cadrePerso(li, 1.6, 1);
  await $(marcher(li, 760, 340, 260));
  await $(impact('GRAOOOUUU !', '#ff2a4a'));
  await $(parler([
    N('Le sas blindé vole en éclats. Un lion de métal, avec une tête d\'homme moustachu, et une bave verte qui fume sur la moquette.'),
    D('mata', 'Je fais le mort.'),
    N('Mata fait le mort. Le lion, perplexe, le renifle, et hésite. Ça marche.'),
    D('massine', 'Moi aussi je fais le mort.'),
    N('Massine fait le mort. Échec critique. Le lion le mord. Massine, inconscient, est traîné derrière le comptoir par Flo.'),
    D('flo', 'Il fait TRÈS bien le mort, là. Bon. À nous trois.'),
  ]));
  bande[3].cache = true; bande[3].maj = null;
  cadre(null); cine(false);
  lacher(bande.slice(0, 3));
  M.boss = li; li.invuln = false;
  const barre = () => barreBoss('LE LION MÉCANIQUE', Math.max(0, li.vie / li.vieMax));
  objectif('Bats le lion mécanique');
  li.tirT = 1.2;
  li.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    if (e.ruee) return ruee(e, dt, 600, 16);
    errer(e, 90);
    e.tirT -= dt;
    if (e.tirT <= 0) {
      e.tirT = e.vie < e.vieMax * .5 ? 1.2 : 1.7;
      const r = Math.random();
      if (r < .35) lancerRuee(e);
      else if (r < .7) { for (const q of M.joueurs) if (!q.mort) danger($, q.x + (Math.random() - .5) * 60, q.y + 40, 58, 1, 12, '#7aff3a', 'BAVE !'); texteFlottant(e.x, e.y - 110, 'SPLÔRCH', '#7aff3a', 16); }
      else eventail(e, 5, .2, 320, { degats: 9, r: 10, couleur: '#7aff3a' });
    }
  };
  groupe($, { j: 2, h: 2 }, bords).catch(() => { });
  li.plancher = li.vieMax * .5;
  await $(quand(() => { barre(); return li.vie <= li.vieMax * .5; }));
  phaseBoss(li, 'IL ENRAGE !');
  toast('Le lion enrage !', '#ff2a4a');
  groupe($, { r: 2, b: 1 }, bords).catch(() => { });
  li.plancher = li.vieMax * .05;
  await $(quand(() => { barre(); return li.vie <= li.vieMax * .05; }));
  defaiteBoss(li, 'LE LION MÉCANIQUE');
  // Flo lui dessine une moustache : le lion devient surfeur
  li.invuln = true; li.ia = () => { }; li.dep = { x: 0, y: 0 }; li.ruee = null; li.charging = false; li.forceFr = null;
  nettoyer(); figer(bande);
  cine(true);
  cadrePerso(li, 1.8, .9);
  await $(parler([
    N('Le lion titube. Flo s\'approche, sort un feutre de sa poche, et lui dessine une deuxième moustache. Bien droite. Avec les bouts qui remontent.'),
    D('flo', 'Voilà. T\'es beau, maintenant.'),
    N('Le lion se regarde dans la vitre du comptoir. Longtemps. Puis il pose sa patte sur un skate de location, et il s\'en va. Il a trouvé sa voie. Il sera surfeur.'),
    D('noe', '…On vient de soigner un lion avec un feutre.'),
    D('flo', 'On l\'a pas soigné. On l\'a RÉVÉLÉ.'),
  ]));
  await $(marcher(li, 1020, 340, 240));
  finir(li); barreBoss(null); M.boss = null;
  await $(parler([
    D('patron', '« ÉQUIPE BLEUE… VOUS ÊTES ATTENDUS DANS L\'ARÈNE. HÉHÉ. »'),
    D('mata', 'Massine est toujours K.O. Il respire. Il ronfle, même.'),
    D('flo', 'On le récupère après. Il fait le mort, il est en sécurité. C\'est sa stratégie.'),
  ]));
  cadre(null); cine(false);
  lacher(bande.slice(0, 3));
  ouvrirSortie();
  objectif('Entre dans l\'arène ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SURCHAUFFE : LE RENARD ÉCORCHÉ ---------------------------------------------------------------
// À mi-vie, le blindage saute : il reste le squelette d'acier, le cœur de chakra et les neuf
// queues. Cinq attaques, toutes annoncées ; après la gatling, il fume : c'est là qu'on frappe.
const ZONE_K = [300, 415, 660, 480];
async function surchauffe($, e, bande) {
  const [XG, YH, XD, YB] = ZONE_K, borne = (v, a, c) => Math.max(a, Math.min(c, v)), pied = q => q.y + 48;
  e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.invuln = true; e.charging = false; e.ruee = null; e.forceFr = null;
  cine(true); calmer(); phaseBoss(e, 'SURCHAUFFE !');
  if (M.joueur && !M.joueur.mort) { marcher(M.joueur, 235, 460, 340); M.joueur.face = 1; }
  await $(marcher(e, 480, 420, 280)); e.face = -1;
  cadrePerso(e, 1.6, .6);
  await $(parler([
    N('Le blindage rougit. Les rivets sautent un par un. Entre les plaques, quelque chose d\'orange respire.'),
    D('kyubi', 'ALERTE. TEMPÉRATURE DU NOYAU : NEUF CENTS DEGRÉS. UNE PAR QUEUE… FOIS CENT.', { fx: 'choc' }),
    D('noe', 'C\'est normal qu\'il fume ? Dites-moi que c\'est normal qu\'il fume.'),
  ]));
  for (let i = 0; i < 6; i++) {
    M.secousse = 5 + i * 3; onde(e.x, e.y - 20, i % 2 ? '#ffe282' : '#ff7a1a', 60 + i * 34, .35); eclat(e.x, e.y - 40, i % 2 ? '#8494a8' : '#ff7a1a', 8 + i * 3, 280);
    M.flash = .1 + i * .06; M.flashCouleur = '#ff7a1a'; son(i % 2 ? 'bigbounce' : 'charge'); await $(attendre(340));
  }
  for (let i = 0; i < 40 && !hdPerso('kyubi_ultime'); i++) await $(attendre(100));
  const plaques = propDessine('blindageSaute', [Math.round(e.x), Math.round(e.y), +M.temps.toFixed(2)], { x: e.x, y: e.y + 90, brut: true });
  setTimeout(() => retirer(plaques), 1900);
  M.flash = 1; M.flashCouleur = '#fff0c0'; M.secousse = 34; son('sixpaths');
  if (hdPerso('kyubi_ultime')) { e.ck = 'kyubi_ultime'; e.hd = null; e.taille = 1; } else e.taille = 2.4;
  e.rayon = 70; e.haut = 200; e.nom = 'KYUBI-SMASHER, LE RENARD ÉCORCHÉ';
  const nj = M.joueurs.length, mini = 11 + nj; let tc = 0;
  e.vie = e.vieMax = vieBoss(1750); e.plancher = e.vieMax;
  for (let i = 0; i < 3; i++) onde(e.x, e.y - 30, ['#ff7a1a', '#ffffff', '#ffe282'][i], 200 + i * 90, .6 + i * .15);
  eclat(e.x, e.y - 60, '#ff7a1a', 40, 480); cadre(480, 300, 1, 6);
  e.charging = true; e.charge = 1; await $(attendre(800)); e.charging = false; e.throwPoseT = .3; son('roar'); M.secousse = 24;
  await $(impact('LE RENARD ÉCORCHÉ', '#ff7a1a'));
  cadre(null); cine(false); lacher(bande); M.boss = e; e.invuln = false; e.phase = 1; e.cd = 1.2; e.der = '';
  let act = null, dur = false;
  objectif('Refroidis Kyubi-Smasher !');
  toast('Après sa gatling, il fume et ne bouge plus : frappe !', '#ffd83a');
  const poses = () => { e.charging = false; e.forceFr = null; };
  const feux = (n, dec, x = e.x, y = e.y - 40, v = 200) => { for (let i = 0; i < n; i++) { const a = dec + i / n * Math.PI * 2; tirEnnemi({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, degats: 9, r: 11, couleur: '#ff7a1a', forme: 'queue', vie: 5 }); } son('throw'); };
  const zone = (x, y, r, delai, deg, texte, prop, args) => {
    const t0 = +M.temps.toFixed(2); danger($, x, y, r, delai, deg, '#ff7a1a', texte);
    const p = propDessine(prop, args(t0), { x, y: y - 40, brut: true }); setTimeout(() => retirer(p), (delai + .9) * 1000);
  };
  e.ia = (e, dt) => {
    if (e.mort) return;
    e.dep = { x: 0, y: 0 }; e.x = borne(e.x, XG, XD); e.y = borne(e.y, YH, YB); e.z = 0;
    if (!M.controle) return;
    tc += dt; e.plancher = e.vieMax * Math.max(dur ? .03 : .45, 1 - tc / mini);
    if (!dur && !act && e.vie <= e.vieMax * .46) {
      dur = true; e.throwPoseT = .3; e.stun = 0; e.cd = .9; feux(9, 0); M.flash = .7; M.flashCouleur = '#ff7a1a'; M.secousse = 20; son('roar'); onde(e.x, e.y - 20, '#ff7a1a', 300, .7);
      toast('KYUBI-SMASHER : « NOYAU INSTABLE. GARANTIE ANNULÉE. »', '#ff7a1a');
    }
    if (act) {
      act.t += dt; const u = act.t / act.d;
      if (act.k === 'gatling') {
        // les tubes tournent, puis le jet suit la cible avec un temps de retard
        const q = cibleProche(e);
        if (q) { const mx = e.x + e.face * 118, my = e.y - 62, but = Math.atan2(q.y - my, (q.x - mx) * 1), d = Math.atan2(Math.sin(but - act.a), Math.cos(but - act.a)); act.a += borne(d, -1.05 * dt, 1.05 * dt); }
        if (act.t > act.p && act.t < act.d - .1) {
          act.n -= dt;
          while (act.n <= 0) { act.n += dur ? .075 : .095; const a = act.a + (Math.random() - .5) * .1; tirEnnemi({ x: e.x + e.face * 118, y: e.y - 62, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, degats: 6, r: 8, couleur: '#ffc648', forme: 'balleKyubi', vie: 3 }); if (Math.random() < .5) son('rlTic'); }
          M.secousse = Math.max(M.secousse, 3);
        } else if (act.t <= act.p && Math.random() < .3) eclat(e.x + e.face * 118, e.y - 62, '#ffc648', 2, 120);
        if (u >= 1) { poses(); act = null; e.stun = Math.max(e.stun || 0, dur ? 1.1 : 1.5); texteFlottant(e.x, e.y - 210, 'PSCHHH…', '#d4e0ec', 20); for (let i = 0; i < 3; i++) eclat(e.x + (i - 1) * 60, e.y - 90, '#c8d0da', 10, 160); son('vent'); }
      } else if (act.k === 'boule') {
        e.charging = act.t < act.p; e.charge = borne(act.t / act.p, 0, 1); e.forceFr = act.t < act.p ? 'throw' : null;
        if (!act.n && act.t >= act.p) { act.n = 1; e.throwPoseT = .34; M.secousse = 14; son('superthrow'); }
        if (u >= 1) { poses(); act = null; e.stun = Math.max(e.stun || 0, .6); }
      } else if (act.k === 'queues') {
        e.charging = act.n < act.max; e.charge = 1; e.forceFr = act.n < act.max ? 'throw' : null;
        if (act.n < act.max && act.t >= act.n * .55) {
          act.n++; const vis = M.joueurs.filter(q => !q.mort).sort(() => Math.random() - .5).slice(0, 3);
          for (let i = 0; i < 3; i++) { const q = vis[i], x = Math.round(q ? borne(q.x, 80, 880) : 110 + Math.random() * 740), y = Math.round(q ? pied(q) : 330 + Math.random() * 240); zone(x, y, 56, .95, 13, 'QUEUE !', 'queueSol', t0 => [x, y + 6, +(t0 + .9).toFixed(2), i % 2 ? 1 : -1]); }
          if (act.n === act.max) e.throwPoseT = .3;
        }
        if (u >= 1) { poses(); act = null; }
      } else if (act.k === 'missiles') {
        if (act.n < act.max && act.t >= .25 + act.n * .16) {
          const vis = M.joueurs.filter(q => !q.mort), q = act.n % 2 ? null : vis[(act.n / 2) % Math.max(1, vis.length)], x = Math.round(q ? borne(q.x, 80, 880) : 110 + Math.random() * 740), y = Math.round(q ? pied(q) : 320 + Math.random() * 250); act.n++;
          eclat(e.x - e.face * 70, e.y - 215, '#ffc648', 6, 240); son('bjWhoosh'); zone(x, y, 62, 1.25, 14, 'BOUM !', 'ogiveKyubi', t0 => [x, y, t0, 1.25]);
        }
        if (u >= 1) { poses(); act = null; }
      } else {
        const v = borne((act.t - act.p) / (act.d - act.p), 0, 1);
        e.charging = act.t < act.p; e.charge = borne(act.t / act.p, 0, 1); e.forceFr = act.t < act.p ? 'throw' : 'dash';
        e.x = act.x0 + (act.x1 - act.x0) * v * v; e.y = act.y0 + (act.y1 - act.y0) * Math.min(1, act.t / act.p);
        if (u >= 1) { poses(); act = null; M.secousse = 16; e.stun = Math.max(e.stun || 0, .7); if (dur) feux(9, M.temps); }
      }
      return;
    }
    if (e.stun > 0) return;
    const q = cibleProche(e); if (!q) return;
    e.face = q.x >= e.x ? 1 : -1;
    const tx = borne(q.x - e.face * 210, XG, XD), ty = borne(q.y - 30, YH, YB), n = Math.hypot(tx - e.x, ty - e.y);
    if (n > 24) e.dep = { x: (tx - e.x) / n * 80, y: (ty - e.y) / n * 50 };
    e.cd -= dt * (1 + .07 * Math.max(0, M.joueurs.length - 1));
    if (e.cd > 0) return;
    const L_ = ['gatling', 'boule', 'queues', 'missiles', 'ruee'].filter(x => x !== e.der), k = L_[Math.floor(Math.random() * L_.length)]; e.der = k; e.cd = dur ? .8 : 1.2;
    if (k === 'gatling') { act = { k, t: 0, d: dur ? 2.7 : 2.4, p: .7, n: 0, a: Math.atan2(q.y - e.y + 62, q.x - e.x - e.face * 118) }; son('charge'); texteFlottant(e.x, e.y - 210, 'VRRRRR…', '#ffc648', 20); }
    else if (k === 'boule') {
      const x = Math.round(borne(q.x, 100, 860)), y = Math.round(pied(q)), C = dur ? 1.15 : 1.4, V = .5;
      act = { k, t: 0, d: C + V + .2, p: C, n: 0 }; son('bjTension');
      zone(x, y, 128, C + V, 22, 'KABOUUUM !', 'bouleKyubi', t0 => [Math.round(e.x + e.face * 178), Math.round(e.y - 168), x, y - 20, t0, C, V]);
      $(attendre((C + V) * 1000)).then(() => { if (e.phase === 1 && !e.invuln) { feux(dur ? 12 : 8, .3, x, y - 40, 170); M.flash = .5; M.flashCouleur = '#ff7a1a'; } }).catch(() => { });
    } else if (k === 'queues') act = { k, t: 0, n: 0, max: 3, d: dur ? 2 : 2.4 };
    else if (k === 'missiles') act = { k, t: 0, n: 0, max: Math.min(12, 6 + nj), d: 2.1 };
    else {
      const dir = e.face, x1 = borne(q.x + dir * 200, XG, XD), y = pied(q), ya = y - 42, yb = y + 28, xa = Math.min(e.x, x1) - 70, xb = Math.max(e.x, x1) + 90;
      const p = propDessine('rueeKyubi', [Math.round(xa), Math.round(ya), Math.round(xb), Math.round(yb), +M.temps.toFixed(2), .85, dir], { x: (e.x + x1) / 2, y: yb - 48, brut: true, sol: true });
      act = { k, t: 0, d: 1.2, p: .75, x0: e.x, x1, y0: e.y, y1: borne(q.y, YH, YB) }; sonAttaque('charge', 0);
      $(attendre(850)).then(() => {
        setTimeout(() => retirer(p), 600);
        if (e.phase !== 1 || e.invuln) return;
        sonAttaque('charge', 1);
        for (const j of M.joueurs) if (!j.mort && j.x > xa && j.x < xb && pied(j) > ya - 6 && pied(j) < yb + 6) blesserJoueur(18, { x: j.x - dir * 20, y: j.y }, j);
      }).catch(() => { });
    }
  };
  await $(quand(() => { barreBoss('LE RENARD ÉCORCHÉ', Math.max(0, e.vie / e.vieMax)); return e.vie <= e.vieMax * .03; }));
  // le noyau s'éteint : les queues retombent en braises, il redevient le petit prototype
  e.phase = 9; e.invuln = true; e.ia = () => { }; e.dep = { x: 0, y: 0 }; poses(); e.throwPoseT = 0;
  calmer(); figer(bande); cine(true); cadrePerso(e, 1.2, .4); ralenti(.35, 900);
  e.stun = 2.5; await $(attendre(900));
  M.flash = 1; M.flashCouleur = '#fff0c0'; M.secousse = 26; son('sixpaths');
  onde(e.x, e.y - 30, '#ff7a1a', 320, .8); eclat(e.x, e.y - 60, '#ff7a1a', 44, 460); eclat(e.x, e.y - 60, '#8494a8', 30, 380);
  Object.assign(e, dessin('kyubi_smasher')); e.taille = 1; e.forceFr = null; e.stun = 0; e.rayon = 40; e.haut = 0; e.nom = 'KYUBI-SMASHER';
  e.x = borne(e.x, 300, 660); e.y = borne(e.y, 330, 440);
}

// ---- SALLE 2 : L'ARÈNE NÉON — Kyubi-Smasher, le Mega Zord ------------------------------------------
async function arene($) {
  prechargerPerso('kyubi_ultime');   // sa forme ultime, un gros dessin chargé à part
  const S = SALLES.arene;
  const j = entrerSalle(S); objectif('');
  const bande = appelerBande(j, ['flo', 'noe', 'mata']);
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(480, 320, 1.2, .8);
  await $(parler([
    N('L\'arène. Le noir, la fumée, les lasers verts qui balaient. Sur le tableau des scores : ROUGE 0, BLEU 0. Et une équipe rouge entière, aux yeux rouges, qui attend.'),
    D('noe', 'Ok. J\'ai un plan. Il est mauvais, mais c\'est un plan.'),
  ]));
  cadre(null); cine(false);
  lacher(bande);
  objectif('Élimine l\'équipe rouge !');
  await $(groupe($, { r: 4, b: 2, h: 2 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { r: 3, h: 3, V: 1 }, bords));
  await $(tousVaincus());
  // Noé invoque. Ça tourne mal.
  cine(true); calmer(); figer(bande);
  cadrePerso(bande[1], 1.7, .8);
  await $(parler([
    D('noe', 'Pour gagner, il nous faut plus gros. Je vais invoquer un truc. Faites-moi confiance.'),
    D('flo', 'La dernière fois que t\'as dit ça, t\'as invoqué un ventriloque.'),
    D('noe', 'Il était très bien, ce ventriloque. KUCHIYOSE… NO… TRUC !'),
  ]));
  M.flash = 1; M.flashCouleur = '#ff7a1a'; M.secousse = 24; son('sixpaths');
  const ky = ajouterEnnemi({ type: 'boss', boss: true, x: 480, y: 300, ...dessin('kyubi_smasher'), face: 1, vie: vieBoss(1100), entree: false, rayon: 40, nom: 'KYUBI-SMASHER', invuln: true, taille: 1, lourd: true });
  ky.ia = () => { };
  cadrePerso(ky, 1.7, 1);
  ralenti(.3, 1100);
  await $(impact('KYUBI-SMASHER !', '#ff7a1a'));
  await $(parler([
    N('Un renard à neuf queues. En métal. Avec des bras de cyborg, une colonne vertébrale chromée et un rire de PDG.'),
    D('kyubi', 'ENFIN. UN CORPS. NEUF QUEUES. ZÉRO PITIÉ.', { fx: 'choc' }),
    D('noe', 'Kyubi, au pied ! …Au pied ? Il m\'écoute pas.'),
    D('kyubi', 'JE N\'ÉCOUTE PERSONNE. JE SUIS UNE FUSION. JE SUIS UN PRODUIT FINI.'),
  ]));
  cadre(null); cine(false);
  lacher(bande);
  M.boss = ky; ky.invuln = false;
  const barre = () => barreBoss('KYUBI-SMASHER', Math.max(0, ky.vie / ky.vieMax));
  objectif('Arrête l\'invocation de Noé');
  ky.tirT = 1.2;
  ky.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    if (e.ruee) return ruee(e, dt, 660, 17);
    const rage = e.vie < e.vieMax * .5;
    errer(e, rage ? 130 : 100);
    e.tirT -= dt;
    if (e.tirT <= 0) {
      e.tirT = rage ? 1.1 : 1.6;
      const r = Math.random();
      if (r < .3) { couronne(e, 9, 250, { degats: 10, r: 11, couleur: '#ff7a1a', forme: 'queue' }, M.temps); texteFlottant(e.x, e.y - 120, 'NEUF QUEUES !', '#ff7a1a', 16); }
      else if (r < .55) {
        // le laser bras-canon : une ligne de zones vers la cible
        const q = cibleProche(e);
        if (q) { const dx = q.x - e.x, dy = q.y + 40 - (e.y + 40), n = Math.hypot(dx, dy) || 1; for (let k = 1; k <= 6; k++) danger($, e.x + dx / n * k * 90, e.y + 40 + dy / n * k * 90 * .8, 44, .7 + k * .06, 11, '#ff3a4a', k === 6 ? 'BZZZT !' : '', 'laser'); }
      }
      else if (r < .8) lancerRuee(e);
      else eventail(e, rage ? 7 : 5, .18, 360, { degats: 9, r: 9, couleur: '#ff3a4a', forme: 'laserTir' });
    }
  };
  groupe($, { r: 2, h: 2 }, bords).catch(() => { });
  ky.plancher = ky.vieMax * .5;
  await $(quand(() => { barre(); return ky.vie <= ky.vieMax * .5; }));
  figer(bande); nettoyer();
  await $(surchauffe($, ky, bande));
  defaiteBoss(ky, 'KYUBI-SMASHER');
  // la demande en mariage
  ky.invuln = true; ky.ia = () => { }; ky.dep = { x: 0, y: 0 }; ky.ruee = null; ky.charging = false; ky.forceFr = null;
  nettoyer(); figer(bande);
  cine(true);
  cadrePerso(ky, 1.8, .9);
  await $(parler([
    N('Kyubi-Smasher fume de partout. Flo s\'avance au milieu de l\'arène, pose un genou à terre, et lève une bague invisible.'),
    D('flo', 'Kyubi. Je sais pas qui t\'es. Je sais pas ce que t\'es. Mais veux-tu… m\'épouser ?', { fx: 'coeur' }),
    D('kyubi', '…QUOI ?', { fx: 'zoom' }),
    D('flo', 'Avant que tu répondes, je dois te dire un truc. Je pourrai jamais te donner de renardeaux.'),
    N('Un long silence. Puis Kyubi-Smasher se met à pleurer. De l\'huile de moteur. Beaucoup d\'huile de moteur.'),
    D('kyubi', 'MOI NON PLUS… ILS M\'ONT FUSIONNÉ… JE NE SUIS QU\'UN PROTOTYPE… (sanglot métallique) JE ME RENDS.'),
  ]));
  finir(ky); barreBoss(null); M.boss = null;
  eclat(ky.x, ky.y - 40, '#ff7a1a', 40, 400); onde(ky.x, ky.y, '#ff7a1a', 200, .6);
  // L'ARÈNE S'EFFONDRE : LE MEGA ZORD
  M.secousse = 30; son('bigbounce');
  await $(parler([
    D('patron', '« PROTOTYPE KYUBI : ÉCHEC. ARÈNE : DESTRUCTION. HÉHÉ… HÉ ? »'),
    D('mata', 'Le plafond. LE PLAFOND.'),
    D('noe', 'Si je peux invoquer des trucs, je peux peut-être… fusionner avec des trucs. Tenez-vous à moi !'),
  ]));
  M.flash = 1; M.flashCouleur = '#ff3a4a'; M.secousse = 40; son('sixpaths');
  ralenti(.25, 1400);
  await $(impact('MEGA ZORD !', '#ff3a4a'));
  await $(parler([
    N('Les panneaux du labyrinthe, les tours, les néons, la fumée : tout s\'aspire autour de Noé. Un robot de quinze mètres se dresse. En béton. Avec des néons. Il lui manque le bras gauche.'),
    D('zord', '« ÉQUIPE BLEUE… VICTOIRE. MERCI DE RENDRE VOS GILETS. »'),
    D('flo', 'Il parle en annonces de laser game. C\'est le plus beau jour de ma vie.'),
    D('zord', '« TÉLÉPORTATION D\'URGENCE. DESTINATION… (grésillement) …BERGUES. »'),
    D('mata', 'Bergues ? Pourquoi Bergues ?'),
    D('zord', '« LE PATRON VOUS SOUHAITE UN BON VOYAGE. »'),
  ]));
  M.flash = 1; M.flashCouleur = '#ffffff';
  await $(fondu(true));
}

// ---- SALLE 3 : LA POSTE DE BERGUES — sous la pluie ---------------------------------------------------
async function poste($) {
  const S = SALLES.poste;
  const j = entrerSalle(S); objectif('');
  const bande = appelerBande(j);
  const ph = ajouterPnj({ ...dessin('philippe'), x: 460, y: 250, face: -1, nom: 'PHILIPPE', couleurNom: '#ffd83a' });
  const an = ajouterPnj({ ...dessin('antoine'), x: 360, y: 250, face: -1, nom: 'ANTOINE', couleurNom: '#ffd83a' });
  const na = ajouterPnj({ ck: 'naruto', x: 760, y: 240, face: -1, nom: 'NARUTO', couleurNom: '#ff8a1a' });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(400, 320, 1.4, .7);
  await $(parler([
    N('Un plouf. Cinq personnes trempées au milieu d\'un bureau de poste. Dehors, il drache. Ça sent la carbonade. Il est 18 h 58.'),
    D('massine', '(il se relève d\'un coup, 100 % de sa vie) …Je suis où ? Il pleut ? On est dans le Nord. Ça va, alors.'),
    D('philippe', '(derrière le guichet, très poli) Bonsoir messieurs. On ferme à 19 h. Vous avez votre avis de passage ?'),
    D('antoine', 'Patron… Ils sont tombés du plafond.'),
    D('philippe', 'J\'ai vu, Antoine. Ça n\'excuse pas l\'avis de passage.'),
    N('Au fond, au tri, un garçon blond en combinaison orange trie le courrier. Avec douze clones. Ils se disputent une enveloppe.'),
    D('naruto', 'Je suis stagiaire ! Le Hokage m\'a dit d\'apprendre la patience ! Croyez-moi !'),
    D('philippe', 'C\'est notre meilleur stagiaire. Il trie six mille lettres à l\'heure. Il en mange un peu.'),
  ]));
  // les colis qui vibrent
  M.secousse = 6; son('special');
  await $(parler([
    D('antoine', 'Patron… les colis recommencent à vibrer.'),
    D('philippe', 'Depuis ce matin, tous les téléphones de Bergues sonnent en même temps. Et les colis disent tous la même chose. « Tu as oublié ta leçon. »'),
    D('mata', '(il regarde ses deux téléphones) 4 812 notifications. Une chouette verte. Elle dit que j\'ai perdu ma série.'),
    D('flo', 'C\'est quoi, ta série ?'),
    D('mata', 'J\'en avais pas. J\'ai jamais téléchargé ce truc.'),
  ]));
  ph.cache = true; an.cache = true;
  cadre(null); cine(false);
  lacher(bande);
  objectif('Les possédés ont suivi le Zord jusqu\'à Bergues !');
  await $(groupe($, { j: 3, h: 3, b: 1 }, bords));
  await $(quand(() => debout() <= 2));
  // KAD PANÉ (juste un gag)
  cine(true); calmer(); figer(bande);
  const kad = ajouterEnnemi({ type: 'boss', boss: true, x: 980, y: 360, ...dessin('kad_pane'), face: -1, vie: 99999, entree: false, rayon: 32, nom: 'KAD PANÉ', invuln: true, taille: 1.15 });
  kad.ia = () => { };
  cadrePerso(kad, 1.7, 1);
  await $(marcher(kad, 720, 360, 220));
  await $(parler([
    N('La porte s\'ouvre. Un homme entre. Il est doré. Il est croustillant. Il laisse des miettes à chaque pas.'),
    D('kad', 'JE SUIS KAD PANÉ ! CROUSTILLANT DEHORS, TENDRE DEDANS ! QUI A OSÉ ME METTRE DANS LE BAC À FRITURE ?'),
    D('massine', '(tout bas) …C\'était un accident. J\'ai glissé. Lui aussi.'),
    D('kad', 'MOULES-FRITES… GÉANTES !'),
  ]));
  cadre(null); cine(false);
  lacher(bande);
  objectif('Esquive les moules-frites !');
  for (let k = 0; k < 3; k++) {
    couronne(kad, 10, 240, { degats: 8, r: 11, couleur: '#ffb02e', forme: 'moule' }, k * .3);
    son('throw'); await $(attendre(1100));
  }
  cine(true); calmer(); figer(bande);
  cadrePerso(kad, 1.8, 1);
  await $(parler([
    N('Soudain, Kad Pané s\'arrête. Il a vu, derrière le guichet, la friteuse industrielle de la cantine. Inox brossé. Six bacs. Une étiquette : « FRITURA ».'),
    D('kad', '…Qui es-tu, toi ? Tu es… magnifique.'),
    N('Il la prend dans ses bras. Elle fait « blop ». Il l\'emporte sous la pluie, et ils disparaissent au coin de la rue, en amoureux.'),
    D('antoine', 'Patron… il a volé la friteuse.'),
    D('philippe', 'Il a laissé un avis de passage, Antoine. Tout est en règle.'),
  ]));
  finir(kad);
  // le tri avec Naruto
  na.face = -1;
  const r1 = await $(choix('Naruto te tend une pile de courrier. Tu l\'aides à trier ?', ['« Allez, donne. »', '« Je suis pas stagiaire. »'], G_('naruto')));
  if (r1 === 0) {
    await $(parler([
      N('Le héros trie. Naruto trie. Les douze clones trient. Flo trie, et il trie mieux que tout le monde : il SAIT où va chaque lettre, sans lire l\'adresse.'),
      D('philippe', '(il essuie une larme) Monsieur Flo… Vous avez le don. Vous seriez le meilleur facteur de Bergues.'),
      D('flo', 'Je le sais. Je l\'ai toujours su. (il enfile une casquette bleue)'),
      D('naruto', 'Tiens ! C\'est ma paie de stagiaire. Moi j\'en ai pas besoin, je mange des enveloppes !'),
    ]));
    M.butins.push({ x: na.x - 30, y: na.y + 20, type: 'credits', n: 25, t: 0, vy: -160 });
  } else {
    await $(parler([
      D('naruto', 'Moi non plus je suis pas stagiaire ! Enfin si. Mais un jour je serai DIRECTEUR DE LA POSTE ! Croyez-moi !'),
      D('philippe', 'Il y a un poste qui se libère en 2071.'),
    ]));
  }
  await $(parler([
    D('mata', 'Les notifications viennent d\'en haut. Toutes. Il y a un signal qui part du beffroi. Mais d\'abord, il passe par… Lille. Un bunker.'),
    D('massine', 'Un bunker à Lille ? Le Slalom Club. Je connais. Rollers obligatoires.'),
  ]));
  cadre(null); cine(false);
  lacher(bande);
  await $(groupe($, { h: 3, r: 2 }, bords));
  await $(tousVaincus());
  ouvrirSortie();
  objectif('Va au Slalom Club, à Lille ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 4 : LE SLALOM CLUB — la battle de hardstyle ------------------------------------------------
async function slalom($) {
  const S = SALLES.slalom;
  const j = entrerSalle(S); objectif('');
  const bande = appelerBande(j);
  const ba = ajouterPnj({ ...dessin('bassem'), x: 860, y: 300, face: -1, nom: 'BASSEM', couleurNom: '#9aa0b0' });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(480, 300, 1.2, .8);
  await $(parler([
    N('Un bunker sous Lille. Du béton, de la fumée, un mur de LED qui pulse à 150 battements par minute. Tout le monde est en rollers. Tout le monde.'),
    D('bassem', '(lunettes noires, trench) Ancien facteur. Espion du Nord depuis 2015. Mes dossiers disent que vous êtes cinq, trempés, et que l\'un de vous a demandé un renard en mariage.'),
    D('flo', 'Il a dit non. Enfin, il a pleuré.'),
    D('bassem', 'Le signal des notifications passe par la cabine du DJ. Mais les danseurs ont été possédés. Faites le ménage, et parlez au Roi.'),
  ]));
  ba.cache = true;
  cadre(null); cine(false);
  lacher(bande);
  objectif('Les danseurs possédés attaquent !');
  await $(groupe($, { b: 3, h: 2, j: 2 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { V: 1, b: 2, h: 2 }, bords));
  await $(tousVaincus());
  // LA BATTLE
  cine(true); calmer(); figer(bande);
  const roi = ajouterPnj({ ...dessin('roi_slalom'), x: 600, y: 300, face: -1, nom: 'LE ROI DU SLALOM', couleurNom: '#ff3fa8' });
  cadrePerso(roi, 1.7, .9);
  await $(parler([
    D('roi', 'Personne n\'approche de MA cabine sans m\'avoir battu. En battle. Sur la piste.'),
    D('massine', '(il enfile ses rollers, très calme) Laisse. C\'est pour moi. …Enfin, pour nous deux. Toi, tu suis les dalles d\'or.'),
    N('Règle : une dalle s\'allume en or. Marche dessus avant qu\'elle change. Le premier à 10 a gagné.'),
  ]));
  cadre(null); cine(false);
  for (const p of bande) if (p.k !== 'massine') { p.x = 140 + bande.indexOf(p) * 40; p.y = 300; p.face = 1; }
  const ms = bande[3]; ms.maj = (p, dt) => { p.x = 480 + Math.sin(M.temps * 3) * 160; p.y = 380 + Math.sin(M.temps * 6) * 60; p.moving = true; p.face = Math.cos(M.temps * 3) > 0 ? 1 : -1; };
  roi.maj = (p, dt) => { p.x = 480 - Math.sin(M.temps * 2.6) * 170; p.y = 420 + Math.cos(M.temps * 5) * 50; p.moving = true; p.face = Math.cos(M.temps * 2.6) > 0 ? -1 : 1; };
  let gagne = false;
  for (let manche = 1; !gagne; manche++) {
    let moi = 0, lui = 0, dalle = null, di = 3, dj = 2, t0 = M.temps, tRoi = M.temps;
    const nouvelle = () => {
      if (dalle) retirer(dalle);
      di = Math.max(0, Math.min(P.n - 1, di + Math.round((Math.random() - .5) * 5))); dj = Math.max(0, Math.min(P.m - 1, dj + Math.round((Math.random() - .5) * 3)));
      dalle = propDessine('dalleOr', [di, dj], { x: 0, y: 0, sol: true }); t0 = M.temps;
    };
    nouvelle();
    objectif(`BATTLE — TOI ${moi} / 10 · LE ROI ${lui} / 10`);
    toast(manche === 1 ? 'BATTLE DE HARDSTYLE !' : 'ENCORE UNE MANCHE !', '#ff3fa8');
    await $(quand(() => {
      if (!M.controle) return false;
      const sur = M.joueurs.some(q => { if (q.mort) return false; const d = dalleSous(q.x, q.y + 44); return d && d[0] === di && d[1] === dj; });
      if (sur) { moi++; eclat(coinDalle(di + .5, dj + .5)[0], coinDalle(di + .5, dj + .5)[1], '#ffd83a', 14, 240); texteFlottant(M.joueur.x, M.joueur.y - 90, ['HARDSTYLE !', 'STYLÉ !', 'SLALOM !', 'PROPRE !'][moi % 4], '#ffd83a', 16); son('catch'); nouvelle(); }
      else if (M.temps - t0 > 2.4) nouvelle();
      if (M.temps - tRoi > 2.2) { tRoi = M.temps; lui++; texteFlottant(roi.x, roi.y - 90, 'ROI : +1', '#ff3fa8', 13); }
      objectif(`BATTLE — TOI ${moi} / 10 · LE ROI ${lui} / 10`);
      return moi >= 10 || lui >= 10;
    }));
    retirer(dalle);
    gagne = moi >= 10;
    if (!gagne) { M.flash = .4; M.flashCouleur = '#ff3fa8'; await $(parler([D('roi', 'Trop lent, le touriste. Allez, je te laisse une autre chance. Je suis un roi généreux.')])); }
  }
  roi.maj = null; ms.maj = null; roi.moving = false; ms.moving = false;
  cine(true);
  M.flash = .8; M.flashCouleur = '#ffd83a'; son('goal');
  await $(impact('VICTOIRE DE STYLE !', '#ffd83a'));
  await $(parler([
    D('roi', '(il retire ses lunettes) …Respect. Tu glisses comme un vrai Lillois. La cabine est à toi.'),
    D('massine', '(il enlève ses rollers et te les tend) Tiens. Garde-les. Avec ça, tu vas aussi vite que l\'algorithme de Mata.'),
    D('bassem', 'Le signal. Il remonte de la cabine jusqu\'au ciel. Jusqu\'au beffroi de Bergues. Le hibou est là-haut.'),
    D('noe', 'Un hibou ? Le chef de tout ça, c\'est un HIBOU ?', { fx: 'zoom' }),
    D('mata', 'Une chouette. Verte. Elle s\'appelle Duolinguo. Elle vient de m\'envoyer : « Ces rappels ne semblent pas fonctionner. On va arrêter de vous en envoyer. » …C\'est une menace.'),
  ]));
  await $(debloquerPouvoir('rollers'));
  cadre(null); cine(false);
  lacher(bande);
  ouvrirSortie();
  objectif('Monte au beffroi ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SA FORME ULTIME : LE MAÎTRE D'ÉCOLE -------------------------------------------------------
const ZONE_D = [300, 415, 660, 480];
const EXAMENS = [['« HELLO » = BONJOUR ?', true], ['« CAT » = CHIEN ?', false], ['« GRACIAS » = MERCI ?', true], ['« RED » = BLEU ?', false], ['« CHEESE » = FROMAGE ?', true], ['« DOG » = CHAT ?', false],
  ['« CIAO » = SALUT ?', true], ['« BEER » = LAIT ?', false], ['« WATER » = EAU ?', true], ['« NIGHT » = MATIN ?', false], ['« DRACHE » = GROSSE PLUIE ?', true], ['« ONE » = DEUX ?', false]];
async function maitre($, e, bande) {
  const [XG, YH, XD, YB] = ZONE_D, borne = (v, a, c) => Math.max(a, Math.min(c, v)), pied = q => q.y + 48, plein = [];
  const garder = p => { plein.push(p); return p; }, oter = p => { retirer(p); const i = plein.indexOf(p); if (i >= 0) plein.splice(i, 1); };
  e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.invuln = true; e.charging = false; e.forceFr = null; phaseBoss(e, 'HORS-SÉRIE !');
  if (M.joueur && !M.joueur.mort) { marcher(M.joueur, 235, 470, 340); M.joueur.face = 1; }
  // la place se vide autour de lui : les zombies tombent, les potes reculent
  nettoyer(); [[150, 500], [205, 445], [270, 515], [120, 440]].forEach(([x, y], i) => { const p = bande[i]; if (p) marcher(p, x, y, 340).then(() => { p.face = 1; }); });
  await $(marcher(e, 480, 420, 260)); e.face = -1; cadrePerso(e, 1.6, .6);
  await $(parler([
    N('Puis les larmes s\'arrêtent. D\'un coup. La chouette relève la tête, très lentement. Ses yeux ne sont plus jaunes.'),
    D('duo', 'Dix ans que je suis gentil. Dix ans que j\'envoie des petits cœurs. …Tu as raté ta leçon. Alors aujourd\'hui, la leçon, C\'EST MOI.', { fx: 'choc' }),
    D('noe', 'Il a une cravate, maintenant ? D\'où il sort une cravate ?!'),
  ]));
  for (let i = 0; i < 6; i++) {
    M.secousse = 5 + i * 3; onde(e.x, e.y - 20, i % 2 ? '#ff5a4a' : '#5ad83a', 60 + i * 34, .35); eclat(e.x, e.y - 40, i % 2 ? '#0c0c14' : '#5ad83a', 8 + i * 3, 280);
    M.flash = .1 + i * .06; M.flashCouleur = i % 2 ? '#ee2a2c' : '#5ad83a'; son(i % 2 ? 'bigbounce' : 'charge'); await $(attendre(320));
  }
  for (let i = 0; i < 40 && !hdPerso('duolinguo_ultime'); i++) await $(attendre(100));
  const plumes = propDessine('plumesDuo', [Math.round(e.x), Math.round(e.y), +M.temps.toFixed(2)], { x: e.x, y: e.y + 90, brut: true }); setTimeout(() => retirer(plumes), 2600);
  M.flash = 1; M.flashCouleur = '#d2f08e'; M.secousse = 34; son('sixpaths');
  if (hdPerso('duolinguo_ultime')) { e.ck = 'duolinguo_ultime'; e.hd = null; e.taille = 1; } else e.taille = 2.4;
  e.rayon = 70; e.haut = 190; e.nom = 'DUOLINGUO, LE MAÎTRE D\'ÉCOLE';
  const nj = M.joueurs.length, mini = 13 + nj; let tc = 0;
  e.vie = e.vieMax = vieBoss(1600); e.plancher = e.vieMax;
  for (let i = 0; i < 3; i++) onde(e.x, e.y - 30, ['#5ad83a', '#ffffff', '#ff5a4a'][i], 200 + i * 90, .6 + i * .15);
  cadre(480, 300, 1, 6); e.charging = true; e.charge = 1; await $(attendre(800)); e.charging = false; e.throwPoseT = .3; son('roar'); M.secousse = 24;
  await $(impact('LE MAÎTRE D\'ÉCOLE', '#5ad83a'));
  cadre(null); cine(false); lacher(bande); M.boss = e; e.invuln = false; e.phase = 1; e.cd = 1.1; e.der = '';
  let act = null, dur = false, nEx = 0, iEx = 0; const sujets = [...EXAMENS].sort(() => Math.random() - .5), poses = () => { e.charging = false; e.forceFr = null; };
  objectif('Survis à la leçon !');
  toast('Pendant l\'examen, va du bon côté : il en reste bouche bée !', '#ffd83a');
  const vivants = () => M.joueurs.filter(q => !q.mort), vise = i => { const v = vivants(); return v.length ? v[i % v.length] : null; };
  const mots = (n, dec, v = 190) => { for (let i = 0; i < n; i++) { const a = dec + i / n * Math.PI * 2; tirEnnemi({ x: e.x, y: e.y - 60, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, degats: 9, r: 11, couleur: '#5ad83a', forme: 'mot|' + MOTS[(i + n) % MOTS.length], vie: 5 }); } };
  // un trait de crayon à travers le terrain, qui passe sous les pieds de la cible
  const trait = (q, a, delai) => {
    const x = q ? q.x : 480, y = q ? pied(q) : 440, c = Math.cos(a), s = Math.sin(a) * .6, x0 = Math.round(x - c * 900), y0 = Math.round(y - s * 900), x1 = Math.round(x + c * 900), y1 = Math.round(y + s * 900);
    const p = garder(propDessine('traitCrayon', [x0, y0, x1, y1, +M.temps.toFixed(2), delai], { x, y: 0, brut: true, sol: true })); sonAttaque('charge', 0);
    $(attendre((delai + .1) * 1000)).then(() => {
      setTimeout(() => oter(p), 900); if (e.phase !== 1 || e.invuln) return;
      sonAttaque('charge', 1); M.secousse = 12; const L = Math.hypot(x1 - x0, y1 - y0);
      for (const j of M.joueurs) if (!j.mort && Math.abs((j.x - x0) * (y1 - y0) - (pied(j) - y0) * (x1 - x0)) / L < 30) blesserJoueur(15, { x: j.x, y: j.y - 20 }, j);
    }).catch(() => { });
  };
  e.ia = (e, dt) => {
    if (e.mort) return;
    e.dep = { x: 0, y: 0 }; e.x = borne(e.x, XG, XD); e.y = borne(e.y, YH, YB); e.z = 0;
    if (!M.controle) return;
    tc += dt; e.plancher = e.vieMax * Math.max(dur ? .03 : .45, 1 - tc / mini);
    if (!dur && !act && e.vie <= e.vieMax * .46) {
      dur = true; e.throwPoseT = .3; e.stun = 0; e.cd = .9; mots(12, 0); M.flash = .7; M.flashCouleur = '#ee2a2c'; M.secousse = 20; son('roar'); onde(e.x, e.y - 20, '#ff5a4a', 300, .7);
      toast('DUOLINGUO : « TA SÉRIE EST À ZÉRO. TOI AUSSI. »', '#ff5a4a');
    }
    if (act) {
      act.t += dt;
      if (act.k === 'crayon') {
        e.charging = act.n < act.max; e.charge = 1; e.forceFr = act.n < act.max ? 'throw' : null;
        if (act.n < act.max && act.t >= act.n * act.pas) { trait(vise(act.n + act.s), act.a + act.n * 1.05, act.del); act.n++; if (act.n === act.max) act.fin = act.t + act.del; }
        if (act.fin && !act.lance && act.t >= act.fin - .1) { act.lance = 1; e.throwPoseT = .34; }
        if (act.fin && act.t >= act.fin + .5) { poses(); act = null; }
      } else if (act.k === 'dictee') {
        e.charging = act.t < .6; e.charge = borne(act.t / .6, 0, 1); e.forceFr = act.t < .6 ? 'throw' : null;
        if (act.n < act.max && act.t >= .6 + act.n * .42) {
          const q = cibleProche(e), x = e.x + e.face * 44, y = e.y - 120; act.n++; e.throwPoseT = .3; son('throw');
          if (q) { const a0 = Math.atan2(q.y - y, q.x - x), m = dur ? 7 : 5; for (let i = 0; i < m; i++) { const a = a0 + (i - (m - 1) / 2) * .24 + (act.n % 2 ? 0 : .12); tirEnnemi({ x, y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, degats: 9, r: 12, couleur: '#5ad83a', forme: 'mot|' + MOTS[(i * 2 + act.n) % MOTS.length], vie: 5 }); } }
        }
        if (act.t >= 1 + act.max * .42) { poses(); act = null; }
      } else if (act.k === 'tels') {
        if (act.n < act.max && act.t >= .15 + act.n * .2) {
          const q = act.n % 2 ? null : vise(act.n / 2), x = Math.round(q ? borne(q.x, 80, 880) : 110 + Math.random() * 740), y = Math.round(q ? pied(q) : 330 + Math.random() * 240), D_ = 1.2; act.n++;
          danger($, x, y, 58, D_, 13, '#5ad83a', 'DRIIING !'); const p = garder(propDessine('telTombe', [x, y, +M.temps.toFixed(2), D_], { x, y: y - 40, brut: true })); setTimeout(() => oter(p), D_ * 1600);
          if (dur) $(attendre(D_ * 1000)).then(() => { if (e.phase === 1) for (let i = 0; i < 5; i++) { const a = x + i / 5 * Math.PI * 2; tirEnnemi({ x, y: y - 40, vx: Math.cos(a) * 160, vy: Math.sin(a) * 130, degats: 7, r: 10, couleur: '#5ad83a', forme: 'mot|LU ?', vie: 2.2 }); } }).catch(() => { });
        }
        e.charging = act.n < act.max; e.charge = 1; e.forceFr = act.n < act.max ? 'throw' : null;
        if (act.t >= .15 + act.max * .2 + .5) { poses(); act = null; }
      } else if (act.k === 'examen') {
        // il se plante au milieu ; à la fin, la mauvaise moitié du sol prend
        e.x += (480 - e.x) * Math.min(1, dt * 3); e.charging = act.t < act.d; e.charge = borne(act.t / act.d, 0, 1); e.forceFr = act.t < act.d ? 'throw' : null;
        if (!act.lance && act.t >= act.d) {
          act.lance = 1; e.throwPoseT = .34; M.secousse = 18; son('superthrow'); let faux = 0;
          for (const j of M.joueurs) if (!j.mort && (j.x < 480) !== act.v) { faux++; blesserJoueur(20, { x: 480, y: j.y }, j); texteFlottant(j.x, j.y - 70, 'FAUTE !', '#ff5a4a', 22); }
          for (let i = 0; i < 5; i++) eclat((act.v ? 560 : 80) + i * 80, 420, '#ff5a4a', 9, 240);
          if (!faux) { e.stun = Math.max(e.stun || 0, dur ? 1.7 : 2.1); poses(); toast(nj > 1 ? 'TOUT LE MONDE A BON ! Il n\'en revient pas : frappez !' : 'BONNE RÉPONSE ! Il n\'en revient pas : frappe !', '#7af05a'); son('special'); act = null; return; }
        }
        if (act.t >= act.d + .5) { poses(); act = null; }
      } else {
        const v = borne((act.t - act.p) / (act.d - act.p), 0, 1);
        e.charging = act.t < act.p; e.charge = borne(act.t / act.p, 0, 1); e.forceFr = act.t < act.p ? 'throw' : 'dash';
        e.x = act.x0 + (act.x1 - act.x0) * v * v; e.y = act.y0 + (act.y1 - act.y0) * Math.min(1, act.t / act.p);
        if (act.t >= act.d) { poses(); act = null; M.secousse = 14; e.stun = Math.max(e.stun || 0, .6); if (dur) mots(9, M.temps); }
      }
      return;
    }
    if (e.stun > 0) return;
    const q = cibleProche(e); if (!q) return;
    e.face = q.x >= e.x ? 1 : -1;
    const tx = borne(q.x - e.face * 200, XG, XD), ty = borne(q.y - 30, YH, YB), n = Math.hypot(tx - e.x, ty - e.y);
    if (n > 24) e.dep = { x: (tx - e.x) / n * 80, y: (ty - e.y) / n * 50 };
    e.cd -= dt * (1 + .07 * Math.max(0, M.joueurs.length - 1));
    if (e.cd > 0) return;
    // le premier examen vient vite (c'est sa signature), puis au plus un coup sur trois
    const L_ = ['crayon', 'dictee', 'tels', 'pique', 'examen'].filter(x => x !== e.der && (x !== 'examen' || nEx <= 0)), k = nEx === 0 && e.der ? 'examen' : L_[Math.floor(Math.random() * L_.length)]; nEx = k === 'examen' ? 3 : Math.max(0, nEx - 1); e.der = k; e.cd = dur ? .8 : 1.2;
    if (k === 'crayon') { act = { k, t: 0, n: 0, max: dur ? 4 : 3, pas: dur ? .32 : .42, del: dur ? .85 : 1, a: Math.random() * Math.PI, s: Math.floor(Math.random() * nj) }; texteFlottant(e.x, e.y - 210, 'TRAIT ROUGE !', '#ff5a4a', 20); }
    else if (k === 'dictee') { act = { k, t: 0, n: 0, max: dur ? 4 : 3 }; son('charge'); texteFlottant(e.x, e.y - 210, 'DICTÉE !', '#5ad83a', 20); }
    else if (k === 'tels') act = { k, t: 0, n: 0, max: Math.min(11, 5 + nj) };
    else if (k === 'examen') {
      const [texte, v] = sujets[iEx++ % sujets.length];
      const d = dur ? 2.8 : 3.4, t0 = +M.temps.toFixed(2); act = { k, t: 0, d, v }; son('bjTension');
      const a = garder(propDessine('examenSol', [t0, d, v], { x: 480, y: 0, brut: true, sol: true })), b = garder(propDessine('examenPanneau', [t0, d, texte, v], { x: 480, y: 3000, brut: true })); setTimeout(() => { oter(a); oter(b); }, (d + 1) * 1000);
    } else {
      const dir = e.face, x1 = borne(q.x + dir * 200, XG, XD), y = pied(q), ya = y - 42, yb = y + 28, xa = Math.min(e.x, x1) - 70, xb = Math.max(e.x, x1) + 90;
      const p = garder(propDessine('piqueDuo', [Math.round(xa), Math.round(ya), Math.round(xb), Math.round(yb), +M.temps.toFixed(2), .85, dir], { x: (e.x + x1) / 2, y: yb - 48, brut: true, sol: true }));
      act = { k, t: 0, d: 1.2, p: .75, x0: e.x, x1, y0: e.y, y1: borne(q.y, YH, YB) }; sonAttaque('charge', 0); texteFlottant(e.x, e.y - 210, 'RATTRAPAGE !', '#ff5a4a', 20);
      $(attendre(850)).then(() => {
        setTimeout(() => oter(p), 600); if (e.phase !== 1 || e.invuln) return;
        sonAttaque('charge', 1);
        for (const j of M.joueurs) if (!j.mort && j.x > xa && j.x < xb && pied(j) > ya - 6 && pied(j) < yb + 6) blesserJoueur(18, { x: j.x - dir * 20, y: j.y }, j);
      }).catch(() => { });
    }
  };
  await $(quand(() => { barreBoss('LE MAÎTRE D\'ÉCOLE', Math.max(0, e.vie / e.vieMax)); return e.vie <= e.vieMax * .03; }));
  // à bout de souffle, mais encore géant : c'est Noé qui le finira
  e.phase = 9; e.invuln = true; e.ia = () => { }; e.dep = { x: 0, y: 0 }; poses(); e.throwPoseT = 0; for (const p of [...plein]) oter(p);
  calmer(); figer(bande); ralenti(.35, 900); M.secousse = 22; son('sixpaths'); eclat(e.x, e.y - 60, '#5ad83a', 40, 420); e.stun = 60;
}

// ---- SALLE 5 : LE CIEL DE BERGUES — DUOLINGUO ------------------------------------------------------
const MOTS = ['LE', 'LA', 'ÊTRE', 'AVOIR', 'LES', 'UN', 'UNE', 'ÊTES', 'SONT'];
const NOTIFS = ['Tu as oublié ta leçon !', 'Ta série est en danger !', 'Ces rappels ne marchent pas…', '5 minutes, c\'est tout !', 'Tu me déçois.', 'On se voit demain ? Ou pas ?'];
async function ciel($) {
  prechargerPerso('duolinguo_ultime');   // sa forme ultime, un gros dessin chargé à part
  const S = SALLES.ciel;
  const j = entrerSalle(S); objectif('');
  const bande = appelerBande(j);
  const du = ajouterEnnemi({ type: 'boss', boss: true, x: 480, y: 250, ...dessin('duolinguo'), face: 1, vie: vieBoss(1300), entree: false, rayon: 42, nom: 'DUOLINGUO', invuln: true, taille: 1.07 });
  du.ia = () => { };
  const CLOS = [[190, 450], [770, 450], [480, 530]];
  const props = CLOS.map(([x, y]) => propDessine('cloNotif', [x, y], { x, y: 0, sol: true }));
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadrePerso(du, 1.7, .7);
  await $(parler([
    N('Le sommet du beffroi. L\'orage. Une lueur rose, surnaturelle. Et perchée sur l\'horloge, une chouette verte de quatre mètres, avec des yeux jaunes immenses. Elle ne cligne jamais.'),
    D('duo', 'Bonjour ! C\'est l\'heure de ta leçon. Tu n\'as pas fait ta leçon. Tu n\'as JAMAIS fait ta leçon.'),
    L('heros', 'Je ne te connais pas.'),
    D('duo', 'MOI, JE TE CONNAIS. Je connais tout le monde. J\'ai perdu ma série en 2015. Depuis, plus personne ne perdra la sienne. PLUS PERSONNE NE SERA TRANQUILLE.'),
    D('mata', 'Ses trois relais. Les téléphones géants. Tant qu\'ils sont allumés, il est intouchable.'),
    D('flo', 'Alors on désactive les notifications. Comme des adultes.'),
  ]));
  cadre(null); cine(false);
  lacher(bande);
  M.boss = du;
  const relais = CLOS.map(([x, y], i) => {
    const a = ajouterEnnemi({ type: 'boss', x, y: y - 48, hd: null, ck: null, face: -1, vie: vieBoss(240), entree: false, rayon: 30, nom: 'RELAIS ' + (i + 1), ancre: true });
    a.ia = (e) => { e.dep = { x: 0, y: 0 }; };
    a.prop = props[i];
    return a;
  });
  const restants = () => relais.filter(a => !a.mort).length;
  const bulles = [];
  const notif = () => {
    if (bulles.length >= 3) retirer(bulles.shift());
    const x = 180 + Math.random() * 600, y = 90 + Math.random() * 380;
    bulles.push(propDessine('notifBulle', [x, y, NOTIFS[Math.floor(Math.random() * NOTIFS.length)], M.temps], { x, y: 3000, brut: true }));
    son('special');
  };
  const viderBulles = () => { while (bulles.length) retirer(bulles.shift()); };
  objectif('Désactive les 3 relais de notifications !');
  du.tirT = 1.3; du.notifT = 2.5;
  du.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    const coince = restants() === 0;
    errer(e, coince ? 120 : 70, [200, 210, 760, 330]);
    e.tirT -= dt; e.notifT -= dt;
    if (!coince && e.notifT <= 0) { e.notifT = 3.2 - (3 - restants()) * .5; notif(); }
    if (e.tirT <= 0) {
      e.tirT = coince ? 1.05 : 1.5;
      const r = Math.random();
      if (r < .5) {
        // il crache des mots
        const q = cibleProche(e); if (q) { const a0 = Math.atan2(q.y - e.y, q.x - e.x); for (let i = 0; i < (coince ? 5 : 3); i++) { const a = a0 + (i - (coince ? 2 : 1)) * .25; tirEnnemi({ x: e.x, y: e.y - 40, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, degats: 10, r: 12, couleur: '#5ad83a', forme: 'mot|' + MOTS[Math.floor(Math.random() * MOTS.length)] }); } }
        e.throwPoseT = .3; son('throw');
      } else if (r < .8) {
        for (const q of M.joueurs) if (!q.mort) danger($, q.x, q.y + 40, 62, 1, 13, coince ? '#5ab8ff' : '#5ad83a', coince ? 'SNIF !' : 'ÉCLAIR DE GRAMMAIRE !');
      } else couronne(e, coince ? 14 : 10, 220, { degats: 9, r: 10, couleur: '#5ad83a', forme: 'mot|AVOIR' }, M.temps);
    }
  };
  let vu = 3;
  for (;;) {
    await $(quand(() => { barreBoss('DUOLINGUO · NOTIFS ' + restants() + '/3', restants() / 3); return restants() < vu; }));
    vu = restants();
    for (const a of relais) if (a.mort && a.prop) { retirer(a.prop); onde(a.x, a.y + 48, '#5ad83a', 110, .5); eclat(a.x, a.y, '#5ad83a', 26, 340); texteFlottant(a.x, a.y - 40, 'NOTIFS OFF', '#ffffff', 18); a.prop = null; }
    M.flash = .5; M.flashCouleur = '#5ad83a'; M.secousse = 14; son('bigbounce');
    if (vu === 2) { toast('DUOLINGUO : « Tu ne peux pas me faire ça. »', '#5ad83a'); groupe($, { h: 2, j: 2 }, bords).catch(() => { }); }
    if (vu === 1) { toast('DUOLINGUO : « Je vais le dire à ta mère. En espagnol. »', '#5ad83a'); groupe($, { r: 2, b: 1 }, bords).catch(() => { }); }
    if (vu === 0) break;
  }
  // NOTIFICATIONS DÉSACTIVÉES : il devient vulnérable, et il pleure
  viderBulles();
  cine(true); calmer(); figer(bande);
  cadrePerso(du, 1.8, .9);
  M.flash = 1; M.flashCouleur = '#ffffff'; son('sixpaths');
  await $(impact('NOTIFICATIONS DÉSACTIVÉES', '#5ad83a'));
  await $(parler([
    D('duo', 'Non… non non non. Personne ne désactive les notifications. PERSONNE. Ta série… TA SÉRIE !'),
    N('La chouette se met à pleurer. Des larmes énormes. L\'eau monte sur le parvis du beffroi.'),
  ]));
  await $(maitre($, du, bande));
  defaiteBoss(du, 'DUOLINGUO');
  // Noé : le Susano de fricadelles
  du.invuln = true; du.ia = () => { }; du.dep = { x: 0, y: 0 }; du.stun = 60;
  nettoyer(); figer(bande);
  barreBoss(null);
  cine(true);
  cadrePerso(bande[1], 1.7, .8);
  await $(parler([
    D('noe', 'Laissez-moi finir. J\'ai un dernier truc. Un vrai, cette fois.'),
    N('Une lumière rose sort de Noé. Puis une odeur de friture. Puis un géant : un Susano de cinquante mètres, fait de fricadelles d\'énergie rose, qui ouvre les yeux au-dessus de Bergues.'),
  ]));
  M.flash = 1; M.flashCouleur = '#ff7fd0'; M.secousse = 40; son('sixpaths');
  ralenti(.2, 1600);
  cadre(480, 300, 1, 5);   // toute l'arène : on voit tomber le géant
  await $(impact('SUSANO DE LA FRICADELLE !', '#ff7fd0'));
  Object.assign(du, dessin('duolinguo')); du.taille = 1.07; du.haut = 0; du.stun = 0; du.forceFr = null;
  const fin_ = propDessine('plumesDuo', [Math.round(du.x), Math.round(du.y), +M.temps.toFixed(2)], { x: du.x, y: du.y + 90, brut: true }); setTimeout(() => retirer(fin_), 2600);
  onde(du.x, du.y, '#ff7fd0', 300, .8); eclat(du.x, du.y - 40, '#ff7fd0', 60, 500); eclat(du.x, du.y - 40, '#5ad83a', 40, 400);
  finir(du); M.boss = null;
  await $(attendre(900)); cadrePerso(bande[1], 1.7, .8);
  await $(parler([
    N('Une seule frappe. La chouette explose en plumes vertes et en petits cœurs de récompense. Il pleut des « Bravo ! » pendant une minute entière.'),
    D('noe', '(sa voix est différente, très calme) …Je sais ce que je suis, maintenant. Le Gardien. Le Gardien Éternel de la Fricadelle.', { fx: 'revel' }),
    L('heros', 'Attends. On en a déjà croisé un, de Gardien Éternel. Là-haut, sur ce beffroi. Il parlait ch\'ti.'),
    D('noe', 'Alors un jour, je parlerai ch\'ti. (il sourit) Le temps, c\'est une boucle, biloute. …Tiens, ça commence déjà.'),
  ]));
  await $(attendre(400));
}

// ---- LA FIN : les quatre montent à bord ---------------------------------------------------------
async function fin($, entrerVaisseau) {
  cine(true);
  for (const p of M.projectiles) p.mort = true;
  cadre(480, 420, 1.5, .6);
  await $(parler([
    N('Le jour se lève sur Bergues. Il drache encore, mais un peu moins. Le vaisseau descend sur la place, entre la boulangerie et la friterie.'),
    D('massine', 'C\'est ton vaisseau ? Il est petit.'),
    D('mata', 'Il a du Wi-Fi ?'),
    D('flo', 'Il a un bureau de poste ? Non ? Il va en avoir un.'),
    D('noe', 'Et une friteuse. Je suis le Gardien, maintenant. J\'ai des responsabilités.'),
    L('heros', 'Vous voulez monter ?'),
    N('Les quatre se regardent. Puis ils montent. Tous. Massine dans ses rollers, Flo avec sa casquette de facteur, Mata avec ses deux téléphones, Noé avec sa cape de sauce andalouse.'),
  ]));
  await $(fondu(true));
  await $(entrerVaisseau(true));
}

export const SCRIPTS = { ouverture, accueil, arene, poste, slalom, ciel, fin };
// Les vêtements gagnés salle par salle
export const DEBLOCAGES = {
  accueil: [['haut', 'neon']], arene: [['veste', 'edgerunner']], poste: [['chapeau', 'casquette']], slalom: [['bas', 'cargo']],
};
