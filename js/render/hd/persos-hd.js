// ---------------------------------------------------------------------------
// LES PERSOS HD (64×80), ANIMÉS, DANS LE JEU.
//
// Plan décidé le 29/09/2026 : « le HD n'entre dans le jeu que quand TOUT le
// roster est fait ». C'est fait le 15/12/2026 : les treize persos ont leur
// dessin validé (mockups/etudes/hd_valides/) et leurs animations
// (mockups/etudes/hd_anim_<perso>.py, moteur hd_anim.py), exportées dans
// js/render/hd/donnees/<id>.js. Rien de ce dossier ne se retouche à la main.
//
// Deux façons de poser un perso, essayées côte à côte dans le faux match :
//   B — IMAGES DESSINÉES (celle qu'il a choisie) : les poses clés figées en
//       images, nettoyées au pixel, jouées image par image ;
//   A — PIÈCES ARTICULÉES : le dessin découpé en pièces qui tournent autour
//       de leurs pivots, reposées à chaque image. Elle sert au héros du mode
//       histoire, composé à la volée (ses images ne peuvent pas être faites
//       d'avance).
//
// Ce module ne dépend que de constants.js : render.js et l'interface
// l'appellent, jamais l'inverse.
// ---------------------------------------------------------------------------
import { DASH_TIME, DASH_GAP, DIVE_TIME, DIVE_WHIFF_DOWN } from '../../core/constants.js';
import { NARUTO_HD } from './donnees/naruto.js';
import { JINGLE_HD } from './donnees/jingle.js';
import { LEON_OMBRES_C_HD as LEON_HD } from './donnees/leon.js';
import { GARDIEN_HD } from './donnees/fricadelle.js';
import { MAMIE_HD } from './donnees/mamie.js';
import { YUKI_HD } from './donnees/yuki.js';
import { ISAAC_HD } from './donnees/isaac.js';
import { CYBERLEEK_HD } from './donnees/cyberleek.js';
import { CHOPPER_HD } from './donnees/chopper.js';
import { YOSHI_HD } from './donnees/yoshi.js';
import { HOLLIS_HD } from './donnees/hollis.js';
import { FLOWSER_HD } from './donnees/flowser.js';
import { SORA_HD } from './donnees/sora.js';
import { LAPIN_OMBRES_B_HD as LAPIN_HD } from './donnees/lapin.js';
import { LAPINROI_HD } from './donnees/lapinroi.js';
// le bestiaire du mode histoire (mockups/etudes/hd_bestiaire.py)
import { MORDICUS_HD } from './donnees/mordicus.js';
import { DUCOEBUE_HD } from './donnees/ducoebue.js';
import { WINSTON_HD } from './donnees/winston.js';
import { BULLDOZER_HD } from './donnees/bulldozer.js';
import { POULET_HD } from './donnees/poulet.js';
// les persos faits main du chapitre 4 (mockups/etudes/hd_anim_<clé>.py)
import { MARCO_HD } from './donnees/marco.js';
import { ALBERTO_HD } from './donnees/alberto.js';
import { EDOUARD_HD } from './donnees/edouard.js';
import { EDOUARD_POULET_HD } from './donnees/edouard_poulet.js';
import { JINX_HD } from './donnees/jinx.js';
import { RAKKOR_HD } from './donnees/rakkor.js';
import { CHEFFE_RAKKOR_HD } from './donnees/cheffe_rakkor.js';
import { TAUREAU76_HD } from './donnees/taureau76.js';
import { MRFEAST_HD } from './donnees/mrfeast.js';
import { BATISSEUR_HD } from './donnees/batisseur.js';
import { HURLEUR_HD } from './donnees/hurleur.js';
import { POMPEUR_HD } from './donnees/pompeur.js';
// les tenues de la Triade acte par acte (mockups/etudes/hd_marco.py, hd_alberto.py, hd_edouard.py : TENUE)
import { MARCO_TARGON_HD } from './donnees/marco_targon.js';
import { MARCO_SOUDE_HD } from './donnees/marco_soude.js';
import { MARCO_FINAL_HD } from './donnees/marco_final.js';
import { imageRage, MARGE as MARGE_RAGE, HAUT as HAUT_RAGE } from './rage-hd.js';
import { ALBERTO_TARGON_HD } from './donnees/alberto_targon.js';
import { ALBERTO_BEAU_HD } from './donnees/alberto_beau.js';
import { EDOUARD_BAVE_HD } from './donnees/edouard_bave.js';
import { EDOUARD_OS_HD } from './donnees/edouard_os.js';
// le Pôle Nord du chapitre 5 (mockups/etudes/hd_anim_<clé>.py : dessin et fiche dans le même fichier)
import { BONHOMME_HD } from './donnees/bonhomme.js';
import { LUTIN_HD } from './donnees/lutin.js';
import { SOLDAT_PLOMB_HD } from './donnees/soldat_plomb.js';
import { CASSE_NOISETTE_HD } from './donnees/casse_noisette.js';
import { PERE_NOEL_HD } from './donnees/pere_noel.js';
// chapitre 6 « Laser Game » : les alliés, les ennemis, les boss
import { FLO_HD } from './donnees/flo.js';
import { NOE_HD } from './donnees/noe.js';
import { MATA_HD } from './donnees/mata.js';
import { MASSINE_HD } from './donnees/massine.js';
import { KYUBI_SMASHER_HD } from './donnees/kyubi_smasher.js';
import { DUOLINGUO_HD } from './donnees/duolinguo.js';
import { HERISSON_VIRUS_HD } from './donnees/herisson_virus.js';
import { HERISSON_GLITCH_HD } from './donnees/herisson_glitch.js';
import { JOUEUR_LASER_HD } from './donnees/joueur_laser.js';
import { LION_MECA_HD } from './donnees/lion_meca.js';
import { KAD_PANE_HD } from './donnees/kad_pane.js';
// chapitre 7 : le casino du gratte-ciel
import { MIKRATOS_HD } from './donnees/mikratos.js';
import { MIKRATOS_SKIN_HD } from './donnees/mikratos_skin.js';
import { VIGILE_CASINO_HD } from './donnees/vigile_casino.js';
import { CROUPIER_GARDE_HD } from './donnees/croupier_garde.js';
import { PARIEUR_HD } from './donnees/parieur.js';
import { CANARD_COURSE_HD } from './donnees/canard_course.js';
// chapitre 8 : Forgotten World
import { LUMINAE_HD } from './donnees/luminae.js';
import { PAC_MICKELIX_HD } from './donnees/pac_mickelix.js';
import { TOON_SBIRE_HD } from './donnees/toon_sbire.js';
import { ENVAHISSEUR_HD } from './donnees/envahisseur.js';
import { FANTOME_ROND_HD } from './donnees/fantome_rond.js';
// chapitre 8 : les variantes des mobs (B et C)
import { TOON_SBIRE_B_HD } from './donnees/toon_sbire_b.js';
import { TOON_SBIRE_C_HD } from './donnees/toon_sbire_c.js';
import { ENVAHISSEUR_B_HD } from './donnees/envahisseur_b.js';
import { ENVAHISSEUR_C_HD } from './donnees/envahisseur_c.js';
import { FANTOME_ROND_B_HD } from './donnees/fantome_rond_b.js';
// chapitre 9 : l'Hydre d'Umbra
import { MAJIN_REMINGO_B_HD } from './donnees/majin_remingo.js';
import { DR_MARIEGGBOULER_C_HD } from './donnees/dr_marieggbouler.js';
import { TORBJARIO_FELISTEVE_HD } from './donnees/torbjario_felisteve.js';
import { NAVIRAZE_HD } from './donnees/naviraze.js';
import { BOMB_USOPRAT_B_HD } from './donnees/bomb_usoprat.js';
import { DARK_GANONDARA_H_OMBRES_C_HD as DARK_GANONDARA_H_HD } from './donnees/dark_ganondara.js';
import { RYLO_ZORGETA_D_HD } from './donnees/rylo_zorgeta.js';
import { KAIBAGRID_ROCKETMONSTER_D_HD } from './donnees/kaibagrid_rocketmonster.js';
import { MATELOT_SABRE_HD } from './donnees/matelot_sabre.js';
import { MATELOT_CANON_HD } from './donnees/matelot_canon.js';
import { MATELOT_COSTAUD_HD } from './donnees/matelot_costaud.js';
import { PIKURIFFLEUR_HD } from './donnees/pikuriffleur.js';
import { MONSTRE_LUCARIO_HD } from './donnees/monstre_lucario.js';
import { MONSTRE_MEWTWO_HD } from './donnees/monstre_mewtwo.js';
import { MONSTRE_RAYQUAZA_HD } from './donnees/monstre_rayquaza.js';
import { FANTOME_ROND_C_HD } from './donnees/fantome_rond_c.js';

// Les trois autres Gardiens du Ch'Nord : le dessin HD de la Fricadelle,
// repeint. Armure (W S T U V et q r s t u), plaques (c d e f g A) et lueur des
// yeux et du fantôme (z y 0 1) prennent les couleurs de leur trésor.
function gardienRepeint(armure, plaques, lueur, fantome) {
  const [W, S, T, U, V] = armure, [c, d, e, f, g, A] = plaques, [z, y, o0, o1] = lueur;
  return { ...GARDIEN_HD, fantome: { ...GARDIEN_HD.fantome, couleur: fantome },
    pal: { ...GARDIEN_HD.pal, W, S, T, U, V, q: W, r: S, s: T, t: U, u: V, c, d, e, f, g, A, z, y, 0: o0, 1: o1 } };
}
const BIERE_HD = gardienRepeint(['#ffe6a0', '#f6c45a', '#dc9a2e', '#b0701a', '#6e400c'],
  ['#ffffff', '#f6eedc', '#ddd0b0', '#b0a07a', '#5e5236', '#e8dcc0'], ['#ffb02e', '#ffe08a', '#a8661a', '#4a2a06'], '#ffb02e');
const VAFC_HD = gardienRepeint(['#ff8a94', '#ee3446', '#c81e30', '#941424', '#560a14'],
  ['#ffffff', '#eef0f4', '#c8ccd6', '#8a90a0', '#3e4250', '#dfe2ea'], ['#ff3a4a', '#ffb0b8', '#a01828', '#40060c'], '#ff3a4a');
const MAROILLES_HD = gardienRepeint(['#ffc488', '#f0a050', '#d47c2a', '#a6561a', '#5e2c0a'],
  ['#fffbe8', '#fff0c0', '#e8d08a', '#b89a52', '#5e4a1e', '#f4e0a0'], ['#8ad040', '#d0f8a0', '#4a8a18', '#1e3a06'], '#9ae04a');

export const DONNEES = {
  biere: BIERE_HD, vafc: VAFC_HD, maroilles: MAROILLES_HD,
  naruto: NARUTO_HD, jingle: JINGLE_HD, leon: LEON_HD, fricadelle: GARDIEN_HD, mamie: MAMIE_HD, yuki: YUKI_HD,
  isaac: ISAAC_HD, cyberleek: CYBERLEEK_HD, chopper: CHOPPER_HD, yoshi: YOSHI_HD, hollis: HOLLIS_HD,
  flowser: FLOWSER_HD, sora: SORA_HD, lapin: LAPIN_HD, lapinroi: LAPINROI_HD,
  mordicus: MORDICUS_HD, ducoebue: DUCOEBUE_HD, winston: WINSTON_HD, bulldozer: BULLDOZER_HD, poulet: POULET_HD,
  marco: MARCO_HD, alberto: ALBERTO_HD, edouard: EDOUARD_HD, edouard_poulet: EDOUARD_POULET_HD, jinx: JINX_HD,
  rakkor: RAKKOR_HD, cheffe_rakkor: CHEFFE_RAKKOR_HD, taureau76: TAUREAU76_HD,
  mrfeast: MRFEAST_HD, batisseur: BATISSEUR_HD, hurleur: HURLEUR_HD, pompeur: POMPEUR_HD,
  marco_targon: MARCO_TARGON_HD, marco_soude: MARCO_SOUDE_HD, marco_final: MARCO_FINAL_HD, alberto_targon: ALBERTO_TARGON_HD, alberto_beau: ALBERTO_BEAU_HD, edouard_bave: EDOUARD_BAVE_HD, edouard_os: EDOUARD_OS_HD,
  bonhomme: BONHOMME_HD, lutin: LUTIN_HD, soldat_plomb: SOLDAT_PLOMB_HD, casse_noisette: CASSE_NOISETTE_HD, pere_noel: PERE_NOEL_HD,
  flo: FLO_HD, noe: NOE_HD, mata: MATA_HD, massine: MASSINE_HD, kyubi_smasher: KYUBI_SMASHER_HD, duolinguo: DUOLINGUO_HD, herisson_virus: HERISSON_VIRUS_HD, herisson_glitch: HERISSON_GLITCH_HD, joueur_laser: JOUEUR_LASER_HD, lion_meca: LION_MECA_HD, kad_pane: KAD_PANE_HD,
  mikratos: MIKRATOS_HD, mikratos_skin: MIKRATOS_SKIN_HD, vigile_casino: VIGILE_CASINO_HD, croupier_garde: CROUPIER_GARDE_HD, parieur: PARIEUR_HD, canard_course: CANARD_COURSE_HD,
  luminae: LUMINAE_HD, pac_mickelix: PAC_MICKELIX_HD, toon_sbire: TOON_SBIRE_HD, envahisseur: ENVAHISSEUR_HD, fantome_rond: FANTOME_ROND_HD,
  toon_sbire_b: TOON_SBIRE_B_HD, toon_sbire_c: TOON_SBIRE_C_HD, envahisseur_b: ENVAHISSEUR_B_HD, envahisseur_c: ENVAHISSEUR_C_HD, fantome_rond_b: FANTOME_ROND_B_HD, fantome_rond_c: FANTOME_ROND_C_HD,
  majin_remingo: MAJIN_REMINGO_B_HD, dr_marieggbouler: DR_MARIEGGBOULER_C_HD, torbjario_felisteve: TORBJARIO_FELISTEVE_HD, naviraze: NAVIRAZE_HD, bomb_usoprat: BOMB_USOPRAT_B_HD, dark_ganondara: DARK_GANONDARA_H_HD,
  rylo_zorgeta: RYLO_ZORGETA_D_HD,
  kaibagrid_rocketmonster: KAIBAGRID_ROCKETMONSTER_D_HD,
  matelot_sabre: MATELOT_SABRE_HD, matelot_canon: MATELOT_CANON_HD, matelot_costaud: MATELOT_COSTAUD_HD, pikuriffleur: PIKURIFFLEUR_HD, monstre_lucario: MONSTRE_LUCARIO_HD, monstre_mewtwo: MONSTRE_MEWTWO_HD, monstre_rayquaza: MONSTRE_RAYQUAZA_HD,
};

const SCALE = 1.6;                 // celui de render.js
// Les persos HD sont dessinés 25 % plus grands que les 16×20 (demandé le
// 29/09) : le DESSIN seulement, la zone d'attrapé et tout le jeu restent les
// mêmes. Tout grandit depuis les pieds.
export const TAILLE = 1.25;
const K = 48 * SCALE / 64 * TAILLE; // un pixel du 64×80 en unités du terrain : 1,5
const LANCER_T = .28;              // p.throwPoseT au lâcher (actions.js)
const FOULEES = { usoprat_ultime: 7.6 };   // il roule : un cycle = un tour de pneu, pas deux pas
const FOULEE = 100;                // unités parcourues par cycle de course (deux pas)
const FONDU = .09;                 // A : le passage d'une animation à l'autre, en secondes
const RAD = Math.PI / 180;

// ---- Outils communs -------------------------------------------------------
function scale2x(g, w, h) {
  const o = new Uint8Array(4 * w * h), W2 = 2 * w;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const P = g[y * w + x];
    const A = y > 0 ? g[(y - 1) * w + x] : P, B = x < w - 1 ? g[y * w + x + 1] : P;
    const C = x > 0 ? g[y * w + x - 1] : P, Dd = y < h - 1 ? g[(y + 1) * w + x] : P;
    let e1 = P, e2 = P, e3 = P, e4 = P;
    if (C === A && C !== Dd && A !== B) e1 = A;
    if (A === B && A !== C && B !== Dd) e2 = B;
    if (Dd === C && Dd !== B && C !== A) e3 = C;
    if (B === Dd && B !== A && Dd !== C) e4 = Dd;
    o[2 * y * W2 + 2 * x] = e1; o[2 * y * W2 + 2 * x + 1] = e2;
    o[(2 * y + 1) * W2 + 2 * x] = e3; o[(2 * y + 1) * W2 + 2 * x + 1] = e4;
  }
  return o;
}
function mul(m, n) {
  return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
}
function autour(px, py, a, sx = 1, sy = 1) {
  const co = Math.cos(a), si = Math.sin(a);
  return mul(mul([1, 0, 0, 1, px, py], [co * sx, si * sx, -si * sy, co * sy, 0, 0]), [1, 0, 0, 1, -px, -py]);
}
const adoucir = k => k * k * (3 - 2 * k);
export function melanger(a, b, k) {
  const o = { angles: {}, decal: {} };
  for (const [ch, def] of [['x', 0], ['y', 0], ['rot', 0], ['sx', 1], ['sy', 1]]) {
    const va = a[ch] ?? def, vb = b[ch] ?? def; o[ch] = va + (vb - va) * k;
  }
  const aa = a.angles || {}, ba = b.angles || {};
  for (const n of new Set([...Object.keys(aa), ...Object.keys(ba)])) o.angles[n] = (aa[n] || 0) + ((ba[n] || 0) - (aa[n] || 0)) * k;
  const ad = a.decal || {}, bd = b.decal || {};
  for (const n of new Set([...Object.keys(ad), ...Object.keys(bd)])) {
    const [ax, ay] = ad[n] || [0, 0], [bx, by] = bd[n] || [0, 0];
    o.decal[n] = [ax + (bx - ax) * k, ay + (by - ay) * k];
  }
  o.miroir = ((k >= .5 ? b : a).miroir || []).slice();
  return o;
}
const enBoucle = a => a.type === 'boucle' || a.type === 'foulee';
export function poseA(anim, t) {
  let cles = anim.cles;
  if (enBoucle(anim)) { t = ((t % 1) + 1) % 1; cles = [...cles, [1, cles[0][1]]]; }
  else t = Math.min(1, Math.max(0, t));
  for (let i = 0; i < cles.length - 1; i++) {
    const [t0, a] = cles[i], [t1, b] = cles[i + 1];
    if (t >= t0 && t <= t1) {
      const k = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
      return melanger(a, b, anim.type === 'foulee' ? k : adoucir(k));
    }
  }
  return melanger(cles[cles.length - 1][1], cles[cles.length - 1][1], 0);
}
function teteA(anim, t) {
  let v = 'normale';
  const tt = enBoucle(anim) ? ((t % 1) + 1) % 1 : t;
  for (const [t0, nom] of anim.tete || []) if (tt >= t0) v = nom;
  return v;
}
function imageB(anim, t) {
  const im = anim.images;
  if (enBoucle(anim)) return Math.floor((((t % 1) + 1) % 1) * im.length) % im.length;
  let i = 0;
  for (let j = 0; j < im.length; j++) if (t >= im[j]) i = j;
  return i;
}
function toile(l, h) {
  const c = document.createElement('canvas'); c.width = l; c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(l, h);
  return { c, g, img, px: new Uint32Array(img.data.buffer) };
}
const rgbDe = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ---- Un perso : son squelette, ses poses, ses images ------------------------
// `pal` : une palette de remplacement (un chroma), sinon la sienne.
export function creerPerso(D, pal = D.pal) {
  const { l: BL, h: BH, ox: OX, oy: OY } = D.boite;
  const LETTRES = Object.keys(D.pal), IDX = {};
  const RGBA = new Uint32Array(LETTRES.length + 1);
  LETTRES.forEach((ch, i) => {
    IDX[ch] = i + 1;
    const [r, g, b] = rgbDe(pal[ch] || D.pal[ch]);
    RGBA[i + 1] = (255 << 24 | b << 16 | g << 8 | r) >>> 0;   // petit-boutiste, comme tous les navigateurs courants
  });
  const peindre = (t, grille) => { for (let i = 0; i < grille.length; i++) t.px[i] = RGBA[grille[i]]; t.g.putImageData(t.img, 0, 0); };

  function preparer(boite, lignes) {
    const [x0, y0, w, h] = boite;
    const g = new Uint8Array(w * h);
    lignes.forEach((r, y) => { for (let x = 0; x < w; x++) g[y * w + x] = r[x] === '.' ? 0 : IDX[r[x]]; });
    let g4 = null;
    // l'agrandissement (pour la technique A) n'est fait qu'au premier besoin
    const quatre = () => {
      if (g4) return g4;
      g4 = scale2x(scale2x(g, w, h), 2 * w, 2 * h);
      // le cœur de chaque pixel garde sa couleur : sans rotation, on retombe sur le dessin
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
        for (let dy = 1; dy <= 2; dy++) for (let dx = 1; dx <= 2; dx++) g4[(4 * y + dy) * 4 * w + 4 * x + dx] = g[y * w + x];
      return g4;
    };
    return { x0, y0, w, h, g, lignes, quatre };
  }
  const PIECES = D.pieces.map(p => ({ nom: p.nom, parent: p.parent, pivot: p.pivot, ...preparer(p.boite, p.g) }));
  const VARIANTES = {};
  for (const [v, t] of Object.entries(D.tetes)) VARIANTES[v] = preparer(t.boite, t.g);
  const REDRESSER = {};
  for (const [n, deg] of Object.entries(D.redresser || {})) REDRESSER[n] = deg * RAD;

  // La pièce qui flotte (la cloche de Jingle), dessinée à part, droite.
  let FLOTTE = null;
  if (D.flottant) {
    const p = PIECES.find(q => q.nom === D.flottant);
    const t = toile(p.w, p.h);
    const grille = new Uint8Array(p.w * p.h);
    p.lignes.forEach((r, y) => { for (let x = 0; x < p.w; x++) if (r[x] !== '.') grille[y * p.w + x] = IDX[r[x]]; });
    peindre(t, grille);
    FLOTTE = { c: t.c, px: p.pivot[0] - p.x0, py: p.pivot[1] - p.y0, w: p.w, h: p.h, pivot: p.pivot };
  }

  function matrices(pose) {
    const M = {};
    const [rx, ry] = D.racine.pivot;
    M[D.racine.nom] = mul([1, 0, 0, 1, OX + (pose.x || 0), OY + (pose.y || 0)],
      autour(rx, ry, (pose.rot || 0) * RAD, pose.sx ?? 1, pose.sy ?? 1));
    const ang = pose.angles || {}, decal = pose.decal || {}, miroir = pose.miroir || [];
    const de = p => {
      if (M[p.nom]) return M[p.nom];
      const par = M[p.parent] || de(PIECES.find(q => q.nom === p.parent));
      const [dx, dy] = decal[p.nom] || [0, 0];
      const sx = miroir.includes(p.nom) ? -1 : 1;
      let a = (ang[p.nom] || 0) * RAD;
      // la tête reste droite tant qu'elle ne penche que de quelques degrés
      if (REDRESSER[p.nom] !== undefined) {
        const haut = Math.atan2(par[1], par[0]);
        if (Math.abs(haut + a) < REDRESSER[p.nom]) a = -haut;
      }
      return (M[p.nom] = mul(mul(par, [1, 0, 0, 1, dx, dy]), autour(p.pivot[0], p.pivot[1], a, sx)));
    };
    for (const p of PIECES) de(p);
    // recalage au pixel entier : un pivot ne bouge que de pixels entiers
    for (const p of PIECES) {
      const m = M[p.nom], [px, py] = p.pivot;
      const dX = m[0] * px + m[2] * py + m[4] - (px + OX), dY = m[1] * px + m[3] * py + m[5] - (py + OY);
      m[4] += Math.floor(dX + .5) - dX; m[5] += Math.floor(dY + .5) - dY;
    }
    return M;
  }

  // Pose -> grille d'indices BL x BH (sans la pièce qui flotte) ; renvoie les matrices
  function poser(pose, variante, out) {
    out.fill(0);
    const M = matrices(pose);
    for (const p of PIECES) {
      if (p.nom === D.flottant) continue;
      const src = (p.nom === D.variante && VARIANTES[variante]) || p;
      const [a, b, c, d, e, f] = M[p.nom];
      const det = a * d - b * c;
      const ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
      const { x0, y0, w, h } = src, g4 = src.quatre(), W4 = 4 * w, H4 = 4 * h;
      const cx = [x0, x0 + w, x0, x0 + w], cy = [y0, y0, y0 + h, y0 + h];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < 4; i++) {
        const X = a * cx[i] + c * cy[i] + e, Y = b * cx[i] + d * cy[i] + f;
        u0 = Math.min(u0, X); u1 = Math.max(u1, X); v0 = Math.min(v0, Y); v1 = Math.max(v1, Y);
      }
      u0 = Math.max(0, Math.floor(u0)); u1 = Math.min(BL - 1, Math.ceil(u1));
      v0 = Math.max(0, Math.floor(v0)); v1 = Math.min(BH - 1, Math.ceil(v1));
      for (let v = v0; v <= v1; v++) {
        for (let u = u0; u <= u1; u++) {
          const X = u + .5 - e, Y = v + .5 - f;
          const gx = Math.floor((ia * X + ic * Y - x0) * 4), gy = Math.floor((ib * X + id * Y - y0) * 4);
          if (gx < 0 || gy < 0 || gx >= W4 || gy >= H4) continue;
          const k = g4[gy * W4 + gx];
          if (k) out[v * BL + u] = k;
        }
      }
    }
    return M;
  }
  const point = (M, piece, [x, y]) => { const m = M[piece]; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
  // Où dessiner le disque tenu (même règle que disque_dans() de sa fiche)
  function disqueDe(M, nom) {
    const [piece, pt, dx] = nom.startsWith('dash') ? D.disque.dash : D.disque.defaut;
    const [x, y] = point(M, piece, pt);
    return [x + dx, y];
  }

  // Les images dessinées : peintes au premier besoin, une seule fois.
  const IMAGES = {};
  function image(nom, i) {
    const liste = IMAGES[nom] || (IMAGES[nom] = []);
    if (liste[i]) return liste[i];
    const { x, y, l, main, flotte } = D.images[nom][i];
    const grille = new Uint8Array(BL * BH);
    l.forEach((r, j) => { for (let k = 0; k < r.length; k++) if (r[k] !== '.') grille[(y + j) * BL + x + k] = IDX[r[k]]; });
    const t = toile(BL, BH); peindre(t, grille);
    t.c.main = main; t.c.flotte = flotte;
    return (liste[i] = t.c);
  }

  // K propre au perso : sa fiche peut le grandir un peu (Mamie, Isaac), depuis les pieds.
  // Un grand (Kyubi, le lion, le hibou) est DESSINÉ plus grand (base 96×120
  // au lieu de 64×80) : plus de pixels, chacun de la taille de ceux des autres.
  const BW = (D.base && D.base.l) || 64, BHd = (D.base && D.base.h) || 80;
  const KP = K * (D.echelle || 1);   // même taille de pixel pour tous : le grand fait 1,5× l’écran
  // MX, MY : le point entre ses pieds (bas du milieu de son dessin), dans la boîte
  return { D, BL, BH, OX, OY, BW, BHd, MX: OX + BW / 2, MY: OY + BHd, K: KP, PIECES, FLOTTE, image, poser, peindre, disqueDe, point, toile: () => toile(BL, BH) };
}

// ---- Les chromas : une tenue qui ne change que les couleurs -----------------
// Un chroma du 16×20 (le Yoshi rouge, le Flowser abysse…) garde les mêmes
// pixels et change des couleurs : en comparant son sprite à celui d'origine,
// on lit quelles couleurs deviennent quoi. Chaque couleur du 64×80 proche
// d'une couleur changée suit le même décalage (teinte, saturation, clarté) :
// le Yoshi rouge HD est rouge des pieds à la tête, ombres comprises.
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function rgbDeHsl([h, s, l]) {
  h = ((h % 360) + 360) % 360 / 360;
  const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  if (s === 0) return [l, l, l].map(v => Math.round(v * 255));
  const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  return [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255));
}
const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
function correspondances(avant, apres) {
  // couleurs du sprite d'origine -> couleurs du chroma, pixel par pixel
  const paires = new Map();
  for (const fr of Object.keys(avant)) {
    const a = avant[fr], b = apres[fr];
    if (!a || !b || !a.getContext) continue;
    const da = a.getContext('2d').getImageData(0, 0, a.width, a.height).data;
    const db = b.getContext('2d').getImageData(0, 0, b.width, b.height).data;
    for (let i = 0; i < da.length; i += 4) {
      if (!da[i + 3] || !db[i + 3]) continue;
      const ka = (da[i] << 16) | (da[i + 1] << 8) | da[i + 2], kb = (db[i] << 16) | (db[i + 1] << 8) | db[i + 2];
      if (ka !== kb && !paires.has(ka)) paires.set(ka, [[da[i], da[i + 1], da[i + 2]], [db[i], db[i + 1], db[i + 2]]]);
    }
  }
  return [...paires.values()];
}
function paletteChroma(D, avant, apres) {
  const paires = correspondances(avant, apres).map(([a, b]) => ({ a, b, ha: hsl(a), hb: hsl(b) }));
  if (!paires.length) return null;
  const pal = {};
  for (const [ch, h] of Object.entries(D.pal)) {
    const c = rgbDe(h), hc = hsl(c);
    // la couleur d'origine la plus proche (en couleur, pas seulement en clarté)
    let mieux = null, dm = 1e9;
    for (const p of paires) {
      const d = (c[0] - p.a[0]) ** 2 * .3 + (c[1] - p.a[1]) ** 2 * .59 + (c[2] - p.a[2]) ** 2 * .11;
      const dh = Math.min(Math.abs(hc[0] - p.ha[0]), 360 - Math.abs(hc[0] - p.ha[0]));
      const score = d + (hc[1] > .12 && p.ha[1] > .12 ? dh * dh * 2 : 0);
      if (score < dm) { dm = score; mieux = p; }
    }
    // trop loin de tout ce qui change : la couleur reste (les yeux, la peau…)
    if (!mieux || dm > 2600) continue;
    const [h0, s0, l0] = mieux.ha, [h1, s1, l1] = mieux.hb;
    const n = rgbDeHsl([hc[0] + (h1 - h0), Math.min(1, s0 > .02 ? hc[1] * s1 / s0 : s1), Math.max(0, Math.min(1, hc[2] + (l1 - l0)))]);
    pal[ch] = hex(n);
  }
  return pal;
}

// ---- Les persos, créés au premier besoin -------------------------------------
const PERSOS = new Map();
// Le chroma porté, pour un perso et une tenue : les tenues qui redessinent le
// perso n'existent pas encore en 64×80 (elles viendront toutes ensemble, dans
// un seul gros atelier, après le roster) : elles gardent son dessin d'origine.
let lireChroma = () => null;
let lireNature = () => 'defaut';
// fn(ck, tenue) -> { avant, apres } (les sprites 16×20 d'origine et du chroma)
// ou null ; nature(ck, tenue) -> 'defaut' | 'chroma' | 'tenue'.
export function brancherChromas(fn, nature) { lireChroma = fn; if (nature) lireNature = nature; }
// Le dessin HD montre-t-il fidèlement cette tenue ? (oui pour la tenue
// d'origine et les chromas ; une tenue redessinée n'a pas encore son 64×80)
export const tenueEnHD = (ck, tenue) => !tenue || lireNature(ck, tenue) !== 'tenue';

// Les très gros dessins (la forme ultime du capitaine : 3,8 Mo) ne se chargent
// qu'au moment où on en a besoin : le premier appel lance le chargement et
// répond null, le dessin arrive une fraction de seconde après.
const PARESSEUX = {
  dark_ganondara_ultime: () => import('./donnees/dark_ganondara_ultime.js').then(m => m.DARK_GANONDARA_ULTIME_HD),
  monstre_exodia: () => import('./donnees/monstre_exodia.js').then(m => m.MONSTRE_EXODIA_HD),   // la fusion divine, 2,5 Mo
  // ch. 10 : Kael Umbra, le méchant final (96×120 + son grand sabre), 1,2 Mo chacune
  kael: () => import('./donnees/kael.js').then(m => m.KAEL_HD),
  kael_torse: () => import('./donnees/kael_torse.js').then(m => m.KAEL_TORSE_HD),   // torse nu, avant la transformation
  // ch. 10 : Giga-Flowser, la forme évoluée de Flowser (192×240 + aura, carapace, cornes), 4,9 Mo
  giga_flowser: () => import('./donnees/giga_flowser.js').then(m => m.GIGA_FLOWSER_HD),
  flowser_boss: () => import('./donnees/flowser_boss.js').then(m => m.FLOWSER_BOSS_HD),   // le même en boss de la forge, 1,2 Mo
  jingle_ultime: () => import('./donnees/jingle_ultime.js').then(m => m.JINGLE_ULTIME_HD),   // ch. 5 : l'archange du carillon, six ailes
  pac_ultime: () => import('./donnees/pac_ultime.js').then(m => m.PAC_ULTIME_HD),   // ch. 8 : La Grande Gueule
  torb_ultime: () => import('./donnees/torb_ultime.js').then(m => m.TORB_ULTIME_HD),   // ch. 9 : Torbjario, le chef-d'œuvre
  usoprat_ultime: () => import('./donnees/usoprat_ultime.js').then(m => m.USOPRAT_ULTIME_HD),   // ch. 9 : le Pneu-omb de Bomb-Usoprat
  doc_ultime: () => import('./donnees/doc_ultime.js').then(m => m.DOC_ULTIME_HD),   // ch. 9 : le robot-renne du docteur
  rylo_ultime: () => import('./donnees/rylo_ultime.js').then(m => m.RYLO_ULTIME_HD),   // ch. 9 : l'asura de l'éclipse
  duolinguo_ultime: () => import('./donnees/duolinguo_ultime.js').then(m => m.DUOLINGUO_ULTIME_HD),   // ch. 6 : le maître d'école
  kyubi_ultime: () => import('./donnees/kyubi_ultime.js').then(m => m.KYUBI_ULTIME_HD),   // ch. 6 : le renard écorché, neuf queues de chakra
  mega_lapin: () => import('./donnees/mega_lapin.js').then(m => m.MEGA_LAPIN_HD),   // ch. 3 : le Lapin-Roi a avalé sa couronne, 3 Mo
  majorette: () => import('./donnees/majorette.js').then(m => m.MAJORETTE_HD),   // les robots de la parade
};
const enCharge = new Set();
export function prechargerPerso(ck) {
  if (DONNEES[ck] || !PARESSEUX[ck] || enCharge.has(ck)) return;
  enCharge.add(ck);
  PARESSEUX[ck]().then(D => { enregistrerHD(ck, D); peindreDAvance(ck, D); }).catch(() => enCharge.delete(ck));
}
// Ces dessins-là sont lourds : une pose peinte au milieu du combat, c'est un
// à-coup. On les peint donc d'avance, une à la fois, entre deux images du jeu.
function peindreDAvance(ck, D) {
  const H = hdDe(ck), liste = Object.keys(D.images).flatMap(nom => D.images[nom].map((_, i) => [nom, i]));
  const suivante = () => {
    const q = liste.shift();
    if (!q || DONNEES[ck] !== D) return;
    H.image(q[0], q[1]);
    setTimeout(suivante, 40);
  };
  setTimeout(suivante, 200);
}
export function hdDe(ck, skin) {
  const D = DONNEES[ck];
  if (!D) { prechargerPerso(ck); return null; }
  const ch = skin ? lireChroma(ck, skin) : null;
  const cle = ck + '|' + (ch ? skin : '');
  let H = PERSOS.get(cle);
  if (H === undefined) {
    let pal = D.pal;
    if (ch) { const p = paletteChroma(D, ch.avant, ch.apres); if (p) pal = { ...D.pal, ...p }; }
    H = creerPerso(D, pal);
    PERSOS.set(cle, H);
  }
  return H;
}
export const PERSOS_HD = Object.keys(DONNEES);
// Un perso HD de plus, fabriqué au lancement (le héros du mode histoire, Neegy,
// Don Vargas) : ses anciennes images en cache s'en vont.
export function enregistrerHD(ck, D) {
  DONNEES[ck] = D;
  if (!PERSOS_HD.includes(ck)) PERSOS_HD.push(ck);
  for (const cle of [...PERSOS.keys()]) if (cle.startsWith(ck + '|')) PERSOS.delete(cle);
  for (const cle of [...PORTRAITS.keys()]) if (cle.startsWith(ck + '|')) PORTRAITS.delete(cle);
}

// ---- Ce que fait le perso, lu dans l'état du jeu ----
function choisir(p, fr, G, st, D) {
  const now = G.now;
  if (p.stun > 0) return ['etourdi', now / D.anims.etourdi.duree];
  if (fr === 'dive') return p.diveT > 0 ? ['plongeon', 1 - p.diveT / DIVE_TIME] : ['a_terre', 1 - p.diveDown / DIVE_WHIFF_DOWN];
  if (fr === 'dash') {
    const av = (p.dashDir ? p.dashDir.x : 1) * p.face;
    return [av < -.3 ? 'dash_arriere' : 'dash', p.dashT > 0 ? 1 - p.dashT / DASH_TIME : 1];
  }
  if (fr === 'throw') return p.charging ? ['charge', Math.min(1, Math.max(0, p.charge))] : ['lancer', 1 - (p.throwPoseT || 0) / LANCER_T];
  const tenir = p.holding ? '_tenir' : '';
  if (fr === 'run1' || fr === 'run2') return ['course' + tenir, st.phase];
  // l'attente suit l'horloge de l'affichage (G.now repart de zéro à chaque engagement)
  return ['attente' + tenir, performance.now() / 1000 / D.anims.attente.duree + (p.side || 0) * .37];
}

// La pose que le jeu choisirait (même logique que drawPlayer dans render.js) :
// le disque se dessine parfois AVANT son porteur, il faut connaître sa main
// sans attendre que le jeu le dessine.
export function frDe(p) {
  if (p.forceFr) return p.forceFr;
  if (p.viseT > 0) return 'throw';
  if (p.diveT > 0 || p.diveDown > 0) return 'dive';
  if (p.dashT > 0 || p.dashGap > DASH_GAP - .28) return 'dash';
  if (p.holding && (p.charging || p.throwPoseT > 0)) return 'throw';
  if (p.moving) return (Math.floor(p.walk) % 2) ? 'run1' : 'run2';
  return 'idle';
}

// ---- L'état de chaque joueur ----
const ETATS = new WeakMap();
function etat(p, H) {
  let st = ETATS.get(p);
  if (!st || st.H !== H) {
    st = { H, phase: 0, derT: null, nom: null, pose: null, depart: null, fondu: 0, grille: null,
      toile: null, dernier: null, cle: null, main: null, flotte: null, lag: { x: 0, y: 0 }, K: H.K };
    ETATS.set(p, st);
  }
  return st;
}

// Technique de chaque perso : B (images dessinées) par défaut ; un perso
// composé à la volée (le héros du mode histoire) porte p.hd = son perso et
// passe en A.
export const REGLAGES = { technique: 'B' };

export function persoDe(p) {
  if (p.hd) return p.hd;
  return hdDe(p.ck, p.skinId);
}

// L'image du joueur pour cette frame (un canvas BL x BH), calculée une seule
// fois par instant du jeu : la main du disque et le dessin la partagent.
function imageDe(p, fr, G, H) {
  const st = etat(p, H);
  const cle = G.now + '|' + fr;
  if (st.cle === cle && st.dernier) return st.dernier;
  st.cle = cle;
  st.dernier = calculer(p, fr, G, st, H);
  return st.dernier;
}

function calculer(p, fr, G, st, H) {
  const now = G.now;
  let dt = st.derT === null || now < st.derT ? 0 : Math.min(.1, now - st.derT);
  st.derT = now;
  // la foulée : la phase avance avec la distance VRAIMENT parcourue
  const v = Math.hypot(p.mvx || 0, p.mvy || 0);
  const recule = (p.mvx || 0) * p.face < -.35 * v;
  // un grand perso fait de plus grands pas (sinon il patine), un petit de plus petits
  st.phase += (recule ? -1 : 1) * v * dt / (FOULEE * (FOULEES[p.ck] || 1) * (p.taille || 1));
  // la cloche (ou toute pièce qui flotte) prend du retard sur les mouvements
  const vx = (p.vx || 0) + (p.dashV ? p.dashV.x : 0), vy = (p.vy || 0) + (p.dashV ? p.dashV.y : 0);
  st.lag.x += (-vx * .012 - st.lag.x) * .18;
  st.lag.y += (-vy * .010 - st.lag.y) * .18;
  const [nom, t] = choisir(p, fr, G, st, H.D);
  const anim = H.D.anims[nom];
  if (!p.hd && REGLAGES.technique === 'B' && H.D.images[nom]) {
    st.nom = nom; st.pose = null;
    const img = H.image(nom, imageB(anim, t));
    st.main = img.main; st.flotte = img.flotte;
    return img;
  }
  // A : la pose interpolée, et un fondu entre deux animations
  if (!st.grille) { st.grille = new Uint8Array(H.BL * H.BH); st.toile = H.toile(); }
  let pose = poseA(anim, t);
  if (st.nom !== nom) {
    if (st.pose && st.nom) { st.depart = st.pose; st.fondu = FONDU; }
    st.nom = nom;
  }
  if (st.fondu > 0 && st.depart) {
    st.fondu = Math.max(0, st.fondu - dt);
    pose = melanger(st.depart, pose, adoucir(1 - st.fondu / FONDU));
  }
  st.pose = pose;
  const M = H.poser(pose, teteA(anim, t), st.grille);
  st.main = H.disqueDe(M, nom);
  st.flotte = H.FLOTTE ? H.point(M, H.D.flottant, H.FLOTTE.pivot) : null;
  H.peindre(st.toile, st.grille);
  st.toile.c.cle = (st.toile.c.cle || 0) + 1;       // l'image a changé : sa teinte est à refaire
  return st.toile.c;
}

const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * .8;

// Le pixel HD tombe sur un nombre ENTIER de pixels de l'écran : sinon une
// colonne fait tantôt 1, tantôt 2 pixels et le dessin « grouille ». On arrondit
// donc la taille d'un pixel HD à l'écran (le perso grandit ou rétrécit d'un
// poil selon la fenêtre), et l'ancrage tombe lui aussi sur un pixel entier.
// Dessiné dans une toile à part (une aura), il doit garder la taille qu'il a à l'écran :
// on impose alors l'échelle de l'écran (0 : celle de la toile).
let ECHELLE = 0;
export const echelleEcran = e => { ECHELLE = e; };
function kNet(g, H) {
  const m = g.getTransform(), e = ECHELLE || Math.hypot(m.a, m.b) || 1;
  const k = Math.max(1, Math.round(H.K * e)) / e;
  // un boss haut comme l'écran (Jingle ultime) : l'arrondi peut le grandir de 80 % dans une
  // petite fenêtre et lui couper la tête. Hors de la bonne taille, on la lui donne telle quelle, lissée.
  return H.BHd >= 300 && (k > 1.4 || k < 1.15) ? 1.35 : k;
}
const lisse = (H, k) => H.BHd >= 300 && k === 1.35;
function cale(g, v, axe) {
  const m = g.getTransform(), k = Math.abs(axe === 'x' ? m.a : m.d) || 1;
  return Math.round(v * k) / k;
}

// La pièce qui flotte, par-dessus le corps : droite, décalée d'un nombre
// entier de pixels HD.
function dessinerFlotte(g, p, G, H, st, Kd, sansRetard) {
  if (!H.FLOTTE || !st.flotte) return;
  if (G.bell && G.bell.owner === p) return;        // son ultime : la cloche est partie
  const F = H.FLOTTE;
  let dx = 0, dy = 0;
  if (!sansRetard) {
    const flot = Math.sin(G.now * 2.4 + (p.side || 0)) * 2.4;
    dx = Math.round(st.lag.x * SCALE * p.face / Kd);  // le repère est retourné quand il regarde à gauche
    dy = Math.round((st.lag.y * SCALE + flot) / Kd);
  }
  const [fx, fy] = st.flotte;
  const x = Math.round(fx) + dx - F.px, y = Math.round(fy) + dy - F.py;
  g.drawImage(F.c, (x - H.MX) * Kd, (y - H.MY) * Kd, F.w * Kd, F.h * Kd);
}

// La silhouette recolorée (traînée, Six Paths) : la couleur posée sur l'image
// (source-atop : seulement là où il y a des pixels). Gardée tant que l'image
// ne change pas.
const TEINTES = new WeakMap();
function teinter(img, T) {
  let par = TEINTES.get(img);
  if (!par) { par = {}; TEINTES.set(img, par); }
  const cle = T.couleur + T.force;
  let t = par[cle];
  if (t && t.cle === img.cle) return t.c;
  const c = t ? t.c : document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = T.force;
  g.fillStyle = T.couleur;
  g.fillRect(0, 0, c.width, c.height);
  par[cle] = { c, cle: img.cle };
  return c;
}
// Naruto en Six Paths : son dessin HD, doré, au lieu de repasser en 16×20.
const SIX_PATHS = { couleur: '#ffcf3a', force: .38 };

// Dessine le joueur ; renvoie false si ce n'est pas un perso HD (le jeu
// dessine alors son sprite 16×20).
export function dessinerHD(g, p, fr, G) {
  const H = persoDe(p);
  if (!H) return false;
  let img = imageDe(p, fr, G, H);
  const st = etat(p, H);
  if (p.sixT > 0) img = teinter(img, SIX_PATHS);
  g.save();
  // l'origine aux pieds : le sol du dessin (sa ligne 80) tombe sur p.y + 30*SCALE
  g.translate(cale(g, p.x, 'x'), cale(g, p.y + 30 * SCALE, 'y'));
  if (p.face < 0) g.scale(-1, 1);
  if (p.charging && p.charge > 0 && !G.replay) g.translate(gauss() * p.charge * 2.4, gauss() * p.charge * 2.4);
  const Kd = st.K = kNet(g, H);
  g.imageSmoothingEnabled = lisse(H, Kd);
  if (p.alphaHD !== undefined) g.globalAlpha *= p.alphaHD;
  if (p.rageT > 0 && p.hd && !p.mort) {        // la forme de rage du héros (ch. 10) : une toile plus grande
    const r = imageRage(img, p, H, G.now);
    g.drawImage(r, (-H.MX - MARGE_RAGE) * Kd, (-H.MY - HAUT_RAGE) * Kd, r.width * Kd, r.height * Kd);
  } else g.drawImage(img, -H.MX * Kd, -H.MY * Kd, H.BL * Kd, H.BH * Kd);
  dessinerFlotte(g, p, G, H, st, Kd, false);
  g.restore();
  return true;
}

// Où dessiner le disque qu'il tient, en coordonnées du terrain. null si ce
// n'est pas un perso HD.
export function mainHD(p, G) {
  const H = persoDe(p);
  if (!H) return null;
  imageDe(p, frDe(p), G, H);
  const st = etat(p, H);
  if (!st.main) return null;
  const [bx, by] = st.main;
  return { x: p.x + p.face * (bx - H.MX) * st.K, y: p.y + 30 * SCALE + (by - H.MY) * st.K };
}

// Les fantômes du dash reprennent l'image du moment, teintée si le perso a
// une traînée à lui (le Gardien : le rose de ses pouvoirs ; Flowser : le
// violet psychique…), sinon la silhouette telle quelle.
export function fantomeHD(g, p, gh, G) {
  const H = persoDe(p);
  if (!H) return false;
  const st = etat(p, H);
  if (!st.dernier) return false;
  const k = Math.min(1, Math.max(0, gh.life / .55));
  const T = H.D.fantome;
  const img = T ? teinter(st.dernier, T) : st.dernier;
  g.save();
  g.globalAlpha = k * k * k * (T ? T.opacite : .22);
  g.translate(cale(g, gh.x, 'x'), cale(g, gh.y + 30 * SCALE, 'y'));
  if (gh.face < 0) g.scale(-1, 1);
  const Kd = kNet(g, H);
  g.imageSmoothingEnabled = lisse(H, Kd);
  g.drawImage(img, -H.MX * Kd, -H.MY * Kd, H.BL * Kd, H.BH * Kd);
  dessinerFlotte(g, p, G, H, st, Kd, true);
  g.restore();
  return true;
}

// ---- Pour l'interface : portraits et petites animations ----------------------
// Une image d'une de ses animations : { c (canvas BL×BH), ox, oy } où (ox, oy)
// est, dans le canvas, le point entre ses pieds (bas du dessin 64×80).
export function imageHD(ck, nom = 'attente', t = 0, skin = null) {
  const H = hdDe(ck, skin);
  if (!H) return null;
  const anim = H.D.anims[nom];
  if (!anim || !H.D.images[nom]) return null;
  const c = H.image(nom, imageB(anim, t));
  // la cloche de Jingle (pièce qui flotte) se recolle dans l'image
  if (H.FLOTTE && c.flotte && !c.avecFlotte) {
    const d = document.createElement('canvas'); d.width = c.width; d.height = c.height;
    const g = d.getContext('2d');
    g.drawImage(c, 0, 0);
    g.drawImage(H.FLOTTE.c, Math.round(c.flotte[0]) - H.FLOTTE.px, Math.round(c.flotte[1]) - H.FLOTTE.py - 2);
    d.main = c.main; d.avecFlotte = true;
    return { c: d, ox: H.MX, oy: H.MY, K: H.K, H };
  }
  return { c, ox: H.MX, oy: H.MY, K: H.K, H };
}
// Le nombre d'images d'une animation (pour les jouer en boucle dans un menu).
export function nbImages(ck, nom) {
  const D = DONNEES[ck];
  return D && D.images[nom] ? D.images[nom].length : 0;
}

// Son portrait : la première image de son attente, rognée au cadre 64×80 de
// son dessin (le même rapport 4/5 que le 16×20 : il prend sa place partout).
const PORTRAITS = new Map();
// Les très grands (sabre dressé, ailes, carapace) : le portrait vise la tête, pas toute la toile
const CADRES_PORTRAIT = { kael: [76, 90, 80, 100], kael_torse: [76, 90, 80, 100], dark_ganondara_ultime: [76, 22, 86, 86], giga_flowser: [150, 6, 130, 130], flowser_boss: [52, 10, 66, 66], mega_lapin: [138, 62, 100, 100], jingle_ultime: [164, 76, 100, 100], kyubi_ultime: [300, 80, 150, 150], duolinguo_ultime: [300, 80, 150, 150], pac_ultime: [300, 90, 150, 150], rylo_ultime: [236, 120, 110, 110], doc_ultime: [240, 130, 170, 170], usoprat_ultime: [200, 200, 160, 160], torb_ultime: [190, 20, 160, 160], monstre_exodia: [28, 0, 120, 120] };
export function portraitHD(ck, skin = null) {
  const cle = ck + '|' + (skin || '');
  if (PORTRAITS.has(cle)) return PORTRAITS.get(cle);
  const im = imageHD(ck, 'attente', 0, skin);
  let c = null;
  if (im) {
    const w = im.H.BW, h = im.H.BHd;          // 64×80, ou 96×120 pour un grand
    const [X, Y, l, e] = CADRES_PORTRAIT[ck] || [0, 0, w, h];
    c = document.createElement('canvas'); c.width = l; c.height = e;
    c.getContext('2d').drawImage(im.c, im.ox - w / 2 + X, im.oy - h + Y, l, e, 0, 0, l, e);
  }
  if (c) PORTRAITS.set(cle, c);            // pas encore chargé : on redemandera
  return c;
}

// Dessine une image d'animation dans un canvas d'interface : pieds en (x, y),
// un pixel HD = k pixels du canvas (entier : net).
export function poserImageHD(g, im, x, y, k, face = 1) {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  if (face < 0) g.scale(-1, 1);
  g.imageSmoothingEnabled = false;
  g.drawImage(im.c, -im.ox * k, -im.oy * k, im.c.width * k, im.c.height * k);
  g.restore();
}
