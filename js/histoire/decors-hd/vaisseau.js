// ---------------------------------------------------------------------------
// LE VAISSEAU AEROWORLD — le QG volant du Swag Frisbee Club, vu en coupe.
// Trois écrans de large (2880 × 600) : la caméra le parcourt de gauche à droite.
//
//   COCKPIT   (x 0–960)     la grande baie avant sur l'espace, la planète
//                            Aeroworld, les sièges de pilotage, la table holo
//                            (CARTE DU MONDE) et la borne DÉCO ;
//   SALON     (x 960–1920)  le panneau d'affichage, la machine à caisses, la
//                            machine à sous, le mur du néon (le nom du vaisseau,
//                            écrit par le jeu), le canapé, les trophées, le coin
//                            cuisine et sa friteuse ;
//   QUARTIERS (x 1920–2880) la garde-robe, le casier, deux cabines,
//                            l'infirmerie, et au bout la salle des moteurs.
//
// VUE : coupe en trois-quarts, sans point de fuite (la caméra défile, un point
// de fuite fixe se verrait). Le mur du fond est de face, le sol monte vers lui,
// tout ce qui recule sur le sol monte à la verticale. Un meuble posé contre le
// mur montre sa face avant et son dessus ; le dessus a la même hauteur à
// l'écran que l'empreinte au sol. Le plafond (y 0–40) et le bas (y 584–600)
// sont la tranche de la coque coupée : c'est ce qui dit « coupe ».
//
// LUMIÈRE (déclarée d'abord) :
//  - cockpit : la lumière froide des étoiles et de la planète entre par la
//    baie, bleue ; la table holo jette un cyan franc tout autour d'elle ; la
//    borne DÉCO, un rose de néon ;
//  - salon : deux suspensions de laiton, ambrées, très chaudes, qui font deux
//    grandes flaques sur le parquet ; le vert de la machine à caisses, le rose
//    de la machine à sous ; la hotte au-dessus de la friteuse, orangée ;
//  - quartiers : un violet de veilleuse dans la coursive, le blanc chaud de la
//    penderie, le blanc bleuté clinique de l'infirmerie ;
//  - moteurs : le réacteur pulse magenta et cyan, et tout baigne dedans ;
//  - partout ailleurs, la pénombre bleu nuit du métal.
//
// MATIÈRES : tôles bleu nuit rivetées, lambris et parquet de bois chaud,
// laiton, verre de la baie et des hublots, velours violet du canapé, inox de la
// friteuse et du lit, émail crème du frigo, liège du panneau, caillebotis.
//
// CE QUI BOUGE : les étoiles en trois plans, la planète qui tourne, une comète
// de temps en temps ; le globe holo et son anneau ; les écrans et voyants des
// consoles ; l'écran de la borne DÉCO ; le voyant et le reflet de la machine à
// caisses ; les rouleaux et le chenillard de la machine à sous ; l'huile et la
// vapeur de la friteuse, le néon qui grésille ; l'électrocardiogramme ; les
// voyants des portes ; le cœur du réacteur, ses manomètres et sa vapeur.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, bayer, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

// ---------------------------------------------------------------------------
// Ce dont le jeu se sert (coordonnées du monde, les PIEDS des persos)
// ---------------------------------------------------------------------------
export const LARGEUR = 2880;
export const BORNES = [40, 300, 2850, 560];
// Empreintes au sol de ce qu'on ne traverse pas. Pour les meubles posés au
// milieu du sol (sièges, table, canapé, lit, tabourets), l'empreinte remonte
// jusqu'au haut du meuble : un perso ne peut pas se glisser juste derrière et
// passer, à l'écran, par-dessus.
export const OBSTACLES = [
  [36, 296, 568, 324],      // console de pilotage sous la baie
  [180, 300, 240, 378],     // siège du pilote
  [370, 300, 430, 378],     // siège du copilote
  [614, 330, 746, 424],     // table holographique (et son globe)
  [826, 296, 894, 326],     // borne DÉCO
  [934, 296, 986, 322],     // cloison cockpit / salon
  [990, 296, 1062, 324],    // râtelier à disques
  [1064, 296, 1178, 328],   // machine à caisses
  [1180, 296, 1264, 328],   // machine à sous
  [1322, 296, 1558, 340],   // canapé
  [1628, 296, 1692, 326],   // frigo
  [1692, 296, 1894, 326],   // comptoir et friteuse
  [1790, 338, 1872, 362],   // tabourets
  [1894, 296, 1946, 322],   // cloison salon / quartiers
  [1950, 296, 2090, 326],   // garde-robe
  [2092, 296, 2176, 326],   // casier
  [2400, 296, 2580, 352],   // lit médical
  [2584, 318, 2604, 338],   // pied de perfusion
  [2622, 296, 2674, 322],   // cloison des moteurs
  [2710, 296, 2854, 348]    // réacteur et son socle
];
export const STATIONS = {
  carte: [680, 456], deco: [860, 354], caisses: [1120, 358], sous: [1222, 358],
  garderobe: [2020, 356], inventaire: [2134, 356], lit: [2490, 384],
  // la cabine 2 est devenue le SANCTUAIRE DES POUVOIRS
  sanctuaire: [2322, 350],
  // le comptoir de la friteuse : la cuisine des sandwichs
  cuisine: [1890, 352]
};
export const NOM = [1440, 150];
export const DEPART = [792, 410];
export const PNJ = { leon: [305, 404], neegy: [2604, 388], fricadelle: [1744, 356], maia: [1440, 390], sora: [112, 352],
  // l'équipage qui s'agrandit : la Triade (après Targon) et la bande du Laser Game
  alberto: [2262, 404], edouard: [2760, 420], flo: [520, 470], noe: [1860, 414], mata: [1000, 440], massine: [1600, 470],
  // libéré au chapitre 7
  jingle: [2420, 430] };
// Marco s'endort ailleurs à chaque retour (narcolepsie)
export const LITS_MARCO = [[1388, 372], [2300, 480], [640, 520], [1180, 470], [2560, 470]];

const W = LARGEUR, H = 600;
const PLAF = 40;          // bas de la tranche du plafond
const SOL = 296;          // pied du mur du fond
const COUPE = 584;        // tranche du pont, en bas

const PAL = new Palette({
  k: '#06060c',
  // Métal bleu nuit
  m0: '#0b0e1c', m1: '#111630', m2: '#192042', m3: '#222b55', m4: '#2e3869', m5: '#3e4a80', m6: '#56649a', m7: '#7a88b6', m8: '#aebcdc',
  // Bois chaud
  b0: '#1a0d0a', b1: '#2c160e', b2: '#432214', b3: '#5c311a', b4: '#784320', b5: '#985a2a', b6: '#ba7636', b7: '#dc9a50',
  // Laiton
  o1: '#5a3410', o2: '#8a5618', o3: '#c08428', o4: '#eab444', o5: '#ffe08a',
  // Néon cyan
  c0: '#05222e', c1: '#0a4458', c2: '#1086a0', c3: '#2ad4e6', c4: '#9af4ff', c5: '#e8ffff',
  // Néon rose
  p0: '#30082a', p1: '#621244', p2: '#a4226a', p3: '#e6489a', p4: '#ff9ad0', p5: '#ffe2f2',
  // Violet (velours)
  v0: '#1a0e30', v1: '#2a1648', v2: '#44246e', v3: '#6a3aa0', v4: '#9a62d4',
  // Espace
  s0: '#020208', s1: '#060818', s2: '#0c1030', s3: '#181848', s4: '#2c1e62',
  // Aeroworld : océans, terres
  e0: '#071c38', e1: '#0c3866', e2: '#1a62a0', e3: '#3a9cd2',
  g0: '#0c3418', g1: '#1c6428', g2: '#44a038', g3: '#8cd25a', g4: '#5df08a', g5: '#c8ffd8',
  w0: '#c8d4e6', w1: '#ffffff',
  // Rouge, orange, jaune
  r1: '#4a0c12', r2: '#a01e28', r3: '#ff4a3a', a1: '#a85a10', a2: '#ff9a2a', a3: '#ffd23a', a4: '#fff2a0',
  // Émail crème du frigo, papier
  q1: '#8a8470', q2: '#c8c0a0', q3: '#eee6c8'
});
const C = PAL.c;
const METAL = PAL.sous(['k', 'm0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'c0', 'c1', 'p0', 'v0', 'v1', 'b1', 'b2']);
const BOIS = PAL.sous(['k', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'o3', 'o4', 'p0']);
const LAITON = PAL.sous(['k', 'b1', 'o1', 'o2', 'o3', 'o4', 'o5']);
const CYAN = PAL.sous(['k', 'm1', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5']);
const ROSE = PAL.sous(['k', 'p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'v1']);
const VIOLET = PAL.sous(['k', 'v0', 'v1', 'v2', 'v3', 'v4', 'p1', 'p2']);
const VERT = PAL.sous(['k', 'm1', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5']);
const ESPACE = PAL.sous(['s0', 's1', 's2', 's3', 's4', 'v1', 'p0', 'm1']);
const BLANC = PAL.sous(['k', 'm4', 'm5', 'm6', 'm7', 'm8', 'w0', 'w1', 'c2', 'c4']);
const CREME = PAL.sous(['k', 'b2', 'q1', 'q2', 'q3', 'w1', 'm6']);

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function zone(t, x0, y0, x1, y1, f) {
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(W - 1, x1 | 0); y1 = Math.min(H - 1, y1 | 0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = f(x, y, t.px[y * W + x]);
    if (c) t.px[y * W + x] = c;
  }
}
function forme(t, x0, y0, x1, y1, f, bord = C.k) {
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
  const l = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint32Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) m[y * l + x] = f(x0 + x, y0 + y) || 0;
  const v = (x, y) => x >= 0 && y >= 0 && x < l && y < h && m[y * l + x];
  for (let y = -1; y <= h; y++) for (let x = -1; x <= l; x++) {
    const c = v(x, y);
    if (c) t.pt(x0 + x, y0 + y, c);
    else if (bord && (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1))) t.pt(x0 + x, y0 + y, bord);
  }
}
function texte(t, s, x, y, c, e = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * e + 1, y + gy * e + 1, e, e, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * e, y + gy * e, e, e, c)) * e;
}
const largeurTexte = (s, e = 1) => glyphes3x5(s, () => {}) * e;
let HALOS = true;           // vaisseau_zord.js peint les siens
function halo(t, cx, cy, rx, ry, cible, k) {
  if (!HALOS) return;
  for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(H - 1, cy + ry); y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}
// Ombre de contact au pied d'un meuble.
function ombrePied(t, x0, x1, y, prof = 8, k = .7) {
  for (let yy = y; yy < y + prof; yy++) for (let x = x0 - 3; x <= x1 + 3; x++) {
    const bordX = Math.min(1, Math.min(x - x0 + 4, x1 + 4 - x) / 6);
    t.teinte(x, yy, PAL, C.k, k * (1 - (yy - y) / prof) * bordX);
  }
}
function ombreEllipse(t, cx, cy, rx, ry, k = .6) {
  balayerEllipse(cx, cy, rx, ry, (y, a, b) => { for (let x = a; x <= b; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); t.teinte(x, y, PAL, C.k, k * (1 - d * .7)); } });
}

// ---------------------------------------------------------------------------
// La lumière : une carte de lumière colorée pour le mur et une pour le sol,
// calculées sur une grille de 8 px et lues en bilinéaire.
// ---------------------------------------------------------------------------
const AMB = [.27, .30, .44], AMB_S = [.25, .28, .41];
const LUMS = [
  // x, y, rx, ry : sur le mur ; fy, frx, fry, kf : la flaque au sol
  { x: 300, y: 140, rx: 330, ry: 230, c: [.5, .66, 1.05], k: .7, fy: 350, frx: 300, fry: 70, kf: .45 },     // baie
  { x: 680, y: 290, rx: 150, ry: 120, c: [.25, .95, 1.05], k: .75, fy: 400, frx: 170, fry: 70, kf: .75 },   // table holo
  { x: 860, y: 210, rx: 80, ry: 110, c: [1.05, .4, .75], k: .6, fy: 345, frx: 80, fry: 34, kf: .5 },        // borne DÉCO
  { x: 760, y: 40, rx: 220, ry: 170, c: [.6, .72, .95], k: .35, fy: 480, frx: 220, fry: 100, kf: .3 },      // plafonnier
  { x: 1300, y: 100, rx: 190, ry: 210, c: [1.1, .76, .44], k: .95, fy: 420, frx: 170, fry: 80, kf: .75 },   // suspension 1
  { x: 1580, y: 100, rx: 190, ry: 210, c: [1.1, .76, .44], k: .95, fy: 420, frx: 170, fry: 80, kf: .75 },   // suspension 2
  { x: 1030, y: 110, rx: 90, ry: 140, c: [1.0, .8, .55], k: .45, fy: 380, frx: 90, fry: 60, kf: .3 },       // spot du panneau
  { x: 1120, y: 220, rx: 90, ry: 120, c: [.35, 1.05, .55], k: .55, fy: 350, frx: 80, fry: 34, kf: .5 },     // machine à caisses
  { x: 1220, y: 210, rx: 80, ry: 120, c: [1.05, .35, .65], k: .55, fy: 350, frx: 70, fry: 34, kf: .5 },     // machine à sous
  { x: 1750, y: 200, rx: 160, ry: 130, c: [1.1, .74, .4], k: .75, fy: 360, frx: 140, fry: 50, kf: .55 },    // hotte
  { x: 2020, y: 210, rx: 110, ry: 150, c: [1.1, .95, .7], k: .8, fy: 352, frx: 110, fry: 40, kf: .55 },     // penderie
  { x: 2250, y: 50, rx: 220, ry: 230, c: [.7, .5, 1.05], k: .5, fy: 430, frx: 200, fry: 90, kf: .4 },       // veilleuse
  { x: 2490, y: 140, rx: 170, ry: 190, c: [.75, 1.0, 1.1], k: .85, fy: 390, frx: 170, fry: 70, kf: .6 },    // infirmerie
  { x: 2782, y: 180, rx: 180, ry: 230, c: [1.0, .42, 1.1], k: 1.05, fy: 410, frx: 210, fry: 110, kf: .85 }, // réacteur
  { x: 2782, y: 180, rx: 60, ry: 160, c: [.3, 1.0, 1.1], k: .5, fy: 350, frx: 80, fry: 40, kf: .4 }
];
const LX = 8, NX = Math.ceil(W / LX) + 2, NY = Math.ceil(H / LX) + 2;
let LMUR = null, LSOL = null;
function construireLumiere(AMB_M = AMB, AMB_P = AMB_S, SOURCES = LUMS) {
  LMUR = new Float32Array(NX * NY * 3); LSOL = new Float32Array(NX * NY * 3);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const x = i * LX, y = j * LX, o = (j * NX + i) * 3;
    let r = AMB_M[0], g = AMB_M[1], b = AMB_M[2], rs = AMB_P[0], gs = AMB_P[1], bs = AMB_P[2];
    for (const L of SOURCES) {
      const d = ((x - L.x) / L.rx) ** 2 + ((y - L.y) / L.ry) ** 2;
      if (d < 7) { const e = L.k * Math.exp(-d); r += L.c[0] * e; g += L.c[1] * e; b += L.c[2] * e; }
      const d2 = ((x - L.x) / L.frx) ** 2 + ((y - L.fy) / L.fry) ** 2;
      if (d2 < 7) { const e = L.kf * Math.exp(-d2); rs += L.c[0] * e; gs += L.c[1] * e; bs += L.c[2] * e; }
    }
    LMUR[o] = r; LMUR[o + 1] = g; LMUR[o + 2] = b;
    LSOL[o] = rs; LSOL[o + 1] = gs; LSOL[o + 2] = bs;
  }
}
let LR = 0, LG = 0, LB = 0;
function lum(M, x, y) {
  const fx = Math.max(0, x) / LX, fy = Math.max(0, y) / LX, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j;
  const o = (j * NX + i) * 3, o1 = o + 3, o2 = o + NX * 3, o3 = o2 + 3;
  const a = (1 - u) * (1 - v), b = u * (1 - v), c = (1 - u) * v, d = u * v;
  LR = M[o] * a + M[o1] * b + M[o2] * c + M[o3] * d;
  LG = M[o + 1] * a + M[o1 + 1] * b + M[o2 + 1] * c + M[o3 + 1] * d;
  LB = M[o + 2] * a + M[o1 + 2] * b + M[o2 + 2] * c + M[o3 + 2] * d;
}
// Une matière (r, g, b) sous la lumière du lieu, ramenée à une sous-palette.
function ecl(P, r, g, b, x, y, dur = 2, M = LMUR) { lum(M, x, y); return P.tramer(r * LR, g * LG, b * LB, x, y, dur); }
const metal = (v, x, y, dur = 2) => ecl(METAL, v * .55, v * .64, v * 1.02, x, y, dur);

// Une boîte posée contre le mur, en trois-quarts : face avant [x0..x1] ×
// [yb-hf, yb[, dessus [x0..x1] × [yb-hf-prof, yb-hf[. face(x, y, u, v) et
// dessus(x, y, u, v) avec u, v de 0 à 1.
function boite(t, x0, x1, yb, hf, prof, face, dessus) {
  const yf = yb - hf, yd = yf - prof;
  forme(t, x0, yd, x1, yb - 1, (x, y) => {
    const u = (x - x0) / (x1 - x0);
    if (y >= yf) return face(x, y, u, (y - yf) / Math.max(1, hf - 1));
    return dessus(x, y, u, (y - yd) / Math.max(1, prof - 1));
  });
  t.hl(x0, x1, yf, C.k);
  ombrePied(t, x0, x1, yb + 1);
}

// ---------------------------------------------------------------------------
// Le plafond : la tranche de la coque, puis les tuyaux qui courent dessous
// ---------------------------------------------------------------------------
function quartier(x) { return x < 960 ? 0 : x < 1920 ? 1 : x < 2648 ? 2 : 3; }
const TUYAU_B = [[.62, .7, 1.0, CYAN], [1.25, .85, .45, LAITON], [.8, .55, 1.15, VIOLET], [1.3, .45, .4, ROSE]];
function peindrePlafond(t) {
  for (let y = 0; y < PLAF; y++) for (let x = 0; x < W; x++) {
    const q = quartier(x);
    let c;
    if (y === 0) c = C.m6;
    else if (y < 4) c = y === 1 ? C.m5 : C.m4;
    else if (y < 10) {
      // l'épaisseur de la coque, hachurée comme sur un plan
      const nerv = x % 160 < 6;
      c = nerv ? (x % 160 === 0 ? C.m5 : C.m3) : ((x + y) % 6 < 2 ? C.m3 : C.m1);
    } else if (y === 10) c = C.k;
    else {
      let v = 30 + (y - 10) * .6;
      let P = METAL, tr = [.55, .64, 1.02];
      // tuyau A, acier
      if (y >= 13 && y <= 21) { const u = (y - 17) / 4.5; v = 70 + (1 - u * u) * 90 - u * 40; if (y === 13 || y === 21) v = 12; }
      // tuyau B, de la couleur du quartier
      else if (y >= 24 && y <= 30) {
        const u = (y - 27) / 3.5; v = 60 + (1 - u * u) * 100 - u * 40;
        if (y === 24 || y === 30) v = 12; else { const T = TUYAU_B[q]; tr = T; P = T[3]; }
        if (q === 0 && (x >> 2) % 6 === 0) v *= .6;      // le faisceau de câbles, ligaturé
      }
      // colliers et équerres
      const cx = x % 96;
      if (cx < 5 && y >= 11 && y <= 33) { v = cx === 0 ? 120 : cx === 4 ? 20 : 64; P = METAL; tr = [.55, .64, 1.02]; }
      // goulotte du bas
      if (y >= 33) { v = y === 33 ? 110 : y === 39 ? 14 : 50; P = METAL; tr = [.55, .64, 1.02]; }
      lum(LMUR, x, y + 30);
      c = P.tramer(v * tr[0] * LR, v * tr[1] * LG, v * tr[2] * LB, x, y, 2);
    }
    t.px[y * W + x] = c;
  }
  // vannes à volant sur le tuyau A
  for (const vx of [520, 1240, 2330, 2720]) {
    forme(t, vx - 7, 10, vx + 7, 24, (x, y) => {
      const d = Math.hypot(x - vx, (y - 17) * 1.1);
      if (d > 7) return 0;
      if (d > 5) return y < 17 ? C.r3 : C.r2;
      if (Math.abs(x - vx) < 1 || Math.abs(y - 17) < 1) return C.r2;
      return d < 2 ? C.m7 : 0;
    });
  }
  // plafonniers (bandeaux de lumière) : cockpit, coursive, infirmerie
  for (const [a, b, c1, c2] of [[600, 900, C.c4, C.c5], [2140, 2360, C.v4, C.p5], [2410, 2570, C.c4, C.w1]]) {
    t.rect(a, 34, b - a, 5, C.k); t.hl(a + 1, b - 2, 35, c1); t.hl(a + 1, b - 2, 36, c2); t.hl(a + 1, b - 2, 37, c1);
  }
}

// ---------------------------------------------------------------------------
// Le mur du fond
// ---------------------------------------------------------------------------
const INFIRMERIE = [2372, 2622];
const RAIL = [[C.c2, C.c3, C.c5], [C.o3, C.o4, C.a4], [C.v3, C.v4, C.p5], [C.r2, C.r3, C.a2]];
function peindreMur(t) {
  for (let y = PLAF; y < SOL; y++) for (let x = 0; x < W; x++) {
    const q = quartier(x), infi = x >= INFIRMERIE[0] && x < INFIRMERIE[1];
    let c;
    if (y < 52) {
      // corniche : chemin de câbles
      const v = y === PLAF ? 16 : y === PLAF + 1 ? 120 : y === 51 ? 14 : 66 - (y - 42) * 2 + ((x >> 3) & 1) * 6;
      c = metal(v, x, y);
    } else if (y >= 204 && y < 212) {
      // la baguette de lumière qui fait le tour du vaisseau
      const R = RAIL[q];
      c = y === 204 || y === 211 ? C.k : y === 205 || y === 210 ? metal(70, x, y) : y === 207 ? R[2] : R[1];
      if (infi && (y === 206 || y === 208 || y === 209)) c = C.c3;
      if (infi && y === 207) c = C.c5;
    } else if (y >= 284) {
      // plinthe : fentes d'aération (bandes de danger chez les moteurs)
      let v = y === 284 ? 100 : y === SOL - 1 ? 10 : 44;
      if (q === 3 && y > 285 && y < SOL - 1) { c = ((x + y) >> 3) & 1 ? C.a3 : C.k; t.px[y * W + x] = c; continue; }
      if (x % 10 < 6 && y >= 287 && y <= 292) v = y === 287 ? 14 : 24;
      c = metal(v, x, y);
    } else if (y >= 212 && q === 1) {
      // lambris de bois chaud dans le salon
      const pl = Math.floor(x / 22), jx = x % 22;
      let v = 112 + (hacher(pl, 0, 21) - .5) * 26 + (fbm(x * .3, y * .025, 3, 22) - .5) * 40;
      if (y < 216) v = y === 212 ? 60 : y === 213 ? 190 : 140;           // main courante
      else if (jx === 0) v = 30; else if (jx === 1) v += 26; else if (jx === 21) v -= 30;
      if (y === 283) v = 40;
      const P = y < 216 ? LAITON : BOIS;
      c = ecl(P, v * 1.05, v * .64, v * .36, x, y, 2.2);
    } else {
      // tôles rivetées
      const pw = q === 1 ? 80 : 64, ph = y < 204 ? 76 : 72;
      const y0 = y < 204 ? 52 : 212;
      const row = Math.floor((y - y0) / ph), jy = (y - y0) % ph, col = Math.floor(x / pw), jx = x % pw;
      let v = 90 + (hacher(col, row + (y0 > 52 ? 7 : 0), 3 + q) - .5) * 22 + (bruit(x * .09, y * .09, 5) - .5) * 12;
      if (!infi) v -= Math.max(0, fbm(x * .015, y * .04, 2, 6) - .58) * 70;
      if (jx === pw - 1 || jy === ph - 1) v = 22;
      else if (jx < 2 || jy < 2) v += 24;
      else if (jx >= pw - 3 || jy >= ph - 3) v -= 26;
      if ((jx === 5 || jx === pw - 7) && (jy === 5 || jy === ph - 7)) v += 60;
      else if ((jx === 6 || jx === pw - 6) && (jy === 6 || jy === ph - 6)) v -= 34;
      // grilles d'aération en bas des tôles basses (sauf salon)
      if (y0 === 212 && hacher(col, 1, 9) < .35 && jy > 40 && jy < 62 && jx > 14 && jx < pw - 14 && (jy % 4) < 2) v = 26;
      v *= 1 - lisse(SOL - 40, SOL, y) * .25;
      let r = v * .55, g = v * .64, b = v * 1.02;
      if (q === 1) { r = v * .42; g = v * .6; b = v * .86; }
      else if (q === 2 && !infi) { r = v * .6; g = v * .58; b = v * 1.04; }
      else if (q === 3) { r = v * .44; g = v * .46; b = v * .7; }
      if (infi) { v = 128 + (v - 90) * .5; r = v * .78; g = v * .9; b = v; c = ecl(BLANC, r, g, b, x, y, 3); }
      else c = ecl(METAL, r, g, b, x, y);
    }
    t.px[y * W + x] = c;
  }
}

// ---------------------------------------------------------------------------
// La baie avant : le nez du vaisseau, arrondi, ouvert sur l'espace
// ---------------------------------------------------------------------------
const BAIE = { x0: 24, x1: 576, y0: 44, y1: 238, vy0: 55, vy1: 226, vx1: 566 };
const nez = y => 30 + 74 * ((y - 140) / 96) ** 2;
const meneau = (X, y) => X + 14 * ((y - 140) / 96) ** 2 * (1 - X / 640);
const MENEAUX = [198, 440];
function estVerre(x, y) {
  if (y < BAIE.vy0 || y >= BAIE.vy1 || x >= BAIE.vx1 || x < nez(y) + 9) return false;
  for (const X of MENEAUX) if (Math.abs(x - meneau(X, y)) < 4.5) return false;
  return true;
}
const MW = BAIE.x1 - BAIE.x0, MH = BAIE.y1 - BAIE.y0;
const MASQUE = new Uint8Array(MW * MH);         // 1 verre, 2 verre sous un reflet
const masque = (x, y) => (x < BAIE.x0 || x >= BAIE.x1 || y < BAIE.y0 || y >= BAIE.y1) ? 0 : MASQUE[(y - BAIE.y0) * MW + x - BAIE.x0];
function peindreBaie(t) {
  // le nez de la coque, à gauche, du plafond jusqu'au plancher
  for (let y = PLAF; y < SOL; y++) {
    const xn = y >= BAIE.y0 && y < BAIE.y1 ? nez(y) : 24;
    for (let x = 0; x < xn; x++) {
      const s = x / xn;
      let v = 34 + s * 56;
      if ((Math.round((y - 140) * (1.6 - s * .6)) % 26 + 26) % 26 < 2) v *= .55;        // couples de la coque
      if (x === Math.floor(xn) - 1) v = 14;
      t.px[y * W + x] = metal(v, x, y);
    }
  }
  for (let y = BAIE.y0; y < BAIE.y1; y++) for (let x = Math.floor(nez(y)); x < BAIE.x1; x++) {
    if (estVerre(x, y)) {
      // l'espace : un fond bleu-noir, une nébuleuse rose et violette, de la poussière d'étoiles
      const n = fbm(x * .011, y * .024, 4, 70), m = fbm(x * .03 + 5, y * .05, 3, 71), n2 = fbm(x * .02 + 9, y * .03, 3, 73);
      let r = 5 + (y - 55) * .03, g = 7 + (y - 55) * .02, b = 20 + (y - 55) * .07;
      const k = lisse(.47, .74, n), k2 = lisse(.58, .78, n2);
      r += k * 60 * (.5 + m); g += k * 14 + k2 * 24; b += k * 66 + k2 * 30;
      let c = ESPACE.tramer(r, g, b, x, y, 1.3);
      if (hacher(x, y, 72) < .003) c = hacher(x, y, 73) < .5 ? C.s4 : C.m5;
      t.px[y * W + x] = c;
      const refl = ((x + y * .7) % 290 + 290) % 290;
      MASQUE[(y - BAIE.y0) * MW + x - BAIE.x0] = (refl < 16 && y < 150 && ((x + y) & 1)) ? 2 : 1;
      continue;
    }
    // l'encadrement : profilé bleu nuit, arête claire côté verre
    let d = 99;
    for (let k = 1; k <= 6 && d === 99; k++) if (estVerre(x - k, y) || estVerre(x + k, y) || estVerre(x, y - k) || estVerre(x, y + k)) d = k;
    const bordExt = x <= nez(y) + 1 || y === BAIE.y0 || y === BAIE.y1 - 1 || x === BAIE.x1 - 1;
    let v = d === 1 ? 20 : d === 2 ? 150 : d === 3 ? 110 : d < 7 ? 80 - d * 4 : 60;
    if (y < BAIE.vy0 - 4 && y > BAIE.y0 + 1) v = 70 + ((x % 24) < 2 ? 40 : 0);
    if (bordExt) v = 12;
    t.px[y * W + x] = metal(v, x, y);
  }
  // rivets du cadre
  for (let x = 120; x < BAIE.x1 - 6; x += 22) { t.pt(x, BAIE.y0 + 5, C.m8); t.pt(x, BAIE.y1 - 5, C.m7); }
  // reflets sur la vitre
  for (let y = BAIE.y0; y < BAIE.y1; y++) for (let x = BAIE.x0; x < BAIE.x1; x++) if (masque(x, y) === 2) t.teinte(x, y, PAL, C.c4, .12);
  // la lueur froide qui entre : le cadre et le mur au-dessous s'éclaircissent
  halo(t, 300, 150, 300, 130, C.c3, .1);
}

// ---------------------------------------------------------------------------
// Aeroworld : une planète bleue-verte qui tourne lentement
// ---------------------------------------------------------------------------
const PLA = { x: 318, y: 140, r: 54 };
const TW = 192, TH = 96;
const TEX = new Uint8Array(TW * TH);
function texturePlanete() {
  for (let j = 0; j < TH; j++) {
    const lat = (j + .5) / TH * Math.PI - Math.PI / 2;
    for (let i = 0; i < TW; i++) {
      const th = i / TW * Math.PI * 2, co = Math.cos(th), si = Math.sin(th);
      const n = (fbm(4 + 1.4 * co, 6 + lat * 1.5, 4, 81) + fbm(11 + 1.4 * si, 2 + lat * 1.5, 4, 82)) / 2;
      const nu = (fbm(20 + 2 * co, 30 + lat * 3.4, 3, 83) + fbm(25 + 2 * si, 33 + lat * 3.4, 3, 84)) / 2;
      let cl = n > .55 ? 3 : n > .515 ? 2 : n > .49 ? 1 : 0;
      if (nu > .56) cl = 4;
      if (Math.abs(lat) > 1.22 + (n - .5) * .8) cl = 5;
      TEX[j * TW + i] = cl;
    }
  }
}
const RAMPES = [['s1', 'e0', 'e1', 'e2'], ['s1', 'e0', 'e2', 'e3'], ['s1', 'g0', 'g1', 'g2'], ['s1', 'g0', 'g2', 'g3'], ['m2', 'm6', 'w0', 'w1'], ['m2', 'm7', 'w0', 'w1']].map(r => r.map(n => C[n]));
// Un disque texturé précalculé : pour chaque pixel, sa colonne et sa rangée de
// texture et son éclairage ; à chaque image, on décale la colonne.
function disque(cx, cy, r, garder) {
  const L = [-.62, -.5, .6], n = Math.hypot(...L);
  const idx = [], col = [], row = [], sh = [], bord = [];
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    const u = (x - cx) / r, v = (y - cy) / r, d2 = u * u + v * v;
    if (d2 > 1 || !garder(x, y)) continue;
    const z = Math.sqrt(1 - d2);
    idx.push(y * W + x);
    col.push((Math.atan2(u, z) / (Math.PI * 2) + .5) * TW);
    row.push(Math.min(TH - 1, Math.floor((Math.asin(v) / Math.PI + .5) * TH)));
    sh.push((u * L[0] + v * L[1] + z * L[2]) / n);
    bord.push(d2 > .86 ? 1 : 0);
  }
  return { idx: Int32Array.from(idx), col: Float32Array.from(col), row: Int16Array.from(row), sh: Float32Array.from(sh), bord: Uint8Array.from(bord), n: idx.length };
}
let PLANETE = null, GLOBE = null;
function planete(t, temps) {
  const D = PLANETE, rot = temps * 2.4, px = t.px;
  for (let i = 0; i < D.n; i++) {
    const p = D.idx[i], x = p % W, y = (p / W) | 0;
    const ci = (((D.col[i] + rot) % TW) + TW) % TW | 0, cl = TEX[D.row[i] * TW + ci], s = D.sh[i];
    let c;
    if (s <= .04) c = (cl === 2 || cl === 3) && hacher(ci, D.row[i], 9) < .07 ? C.a3 : RAMPES[cl][0];
    else c = RAMPES[cl][Math.min(3, 1 + ((s * 2.6 + bayer(x, y) * .9 - .2) | 0))];
    if (D.bord[i]) c = s > .1 ? (s > .5 ? C.c4 : C.e3) : C.e1;
    px[p] = masque(x, y) === 2 ? PAL.teinter(c, C.c4, .12, x, y) : c;
  }
}

// ---------------------------------------------------------------------------
// Le tableau de bord sous la baie
// ---------------------------------------------------------------------------
const VOYANTS = [];      // [x, y, l, h, allumé, éteint, graine]
const CONSOLE = { x0: 56, x1: 566, yb: 322, hf: 50, prof: 26 };
function peindreConsole(t) {
  const K = CONSOLE;
  boite(t, K.x0, K.x1, K.yb, K.hf, K.prof, (x, y, u, v) => {
    // face avant : panneaux, grille, bandeau cyan
    const jx = (x - K.x0) % 64;
    let val = 64 - v * 20;
    if (jx === 0) val = 20; else if (jx === 1) val = 96;
    if (y === K.yb - K.hf + 6 || y === K.yb - K.hf + 7) return y % 2 ? C.c3 : C.c4;
    if (y > K.yb - 12) val = 36;
    if (jx > 14 && jx < 50 && y > K.yb - K.hf + 14 && y < K.yb - 16 && (y % 4) < 2) val = 30;
    return metal(val, x, y);
  }, (x, y, u, v) => {
    // dessus : pupitre incliné
    let val = 70 + v * 30;
    if (v < .08) val = 120;
    if (v > .9) val = 150;
    return metal(val, x, y);
  });
  // extrémité gauche arrondie contre le nez
  const ytop = K.yb - K.hf - K.prof;
  // écrans encastrés dans le pupitre
  for (const [a, b] of [[86, 156], [236, 336], [446, 526]]) { t.rect(a - 1, ytop + 3, b - a + 2, 18, C.k); t.rect(a, ytop + 4, b - a, 16, C.c0); }
  // rangées de boutons
  for (const [a, b] of [[166, 226], [346, 436]]) for (let x = a; x < b; x += 8) for (let r = 0; r < 2; r++) {
    const y = ytop + 6 + r * 7;
    t.rect(x - 1, y - 1, 6, 4, C.k);
    const h = hacher(x, r, 40);
    VOYANTS.push([x, y, 4, 2, h < .4 ? C.c3 : h < .7 ? C.a3 : C.g4, h < .4 ? C.c1 : h < .7 ? C.a1 : C.g0, h]);
  }
  for (let x = 540; x < 560; x += 6) { t.rect(x, ytop + 6, 3, 3, C.r2); VOYANTS.push([x, ytop + 6, 3, 3, C.r3, C.r1, hacher(x, 5, 41)]); }
  // les deux manettes des gaz
  for (const x of [300, 312]) {
    t.rect(x - 1, ytop - 10, 4, 14, C.k); t.vl(x, ytop - 9, ytop + 3, C.m7); t.vl(x + 1, ytop - 9, ytop + 3, C.m5);
    t.rect(x - 2, ytop - 14, 6, 5, C.k); t.rect(x - 1, ytop - 13, 4, 3, x === 300 ? C.r3 : C.a3);
  }
}
function consoles(t, temps) {
  const ytop = CONSOLE.yb - CONSOLE.hf - CONSOLE.prof;
  // écran 1 : onde
  for (let x = 88; x < 154; x++) {
    const y = Math.round(ytop + 12 + Math.sin(x * .25 - temps * 5) * 4 * Math.sin(x * .04 + temps * .7));
    t.pt(x, y, C.c4); t.pt(x, y + 1, C.c2);
  }
  // écran 2 : radar
  const rx = 286, ry = ytop + 12;
  for (let x = 238; x < 334; x++) if (x % 12 === 0) for (let y = ytop + 5; y < ytop + 19; y++) t.pt(x, y, C.c1);
  const a = temps * 2.2;
  for (let k = 0; k < 40; k++) { const x = Math.round(rx + Math.cos(a) * k * 1.2), y = Math.round(ry + Math.sin(a) * k * .17); if (x > 237 && x < 335) t.pt(x, y, k < 30 ? C.c3 : C.c2); }
  for (let i = 0; i < 4; i++) {
    const bx = 246 + Math.round(hacher(i, 0, 42) * 80), by = ytop + 6 + Math.round(hacher(i, 1, 42) * 12);
    const ang = Math.atan2((by - ry) / .17, bx - rx), dif = ((a - ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    if (dif < 2.2) { t.pt(bx, by, dif < .7 ? C.c5 : C.c3); t.pt(bx + 1, by, C.c2); }
  }
  // écran 3 : barres
  for (let k = 0; k < 8; k++) {
    const hh = 2 + Math.round(11 * Math.abs(Math.sin(temps * 2 + k * 1.1)));
    t.rect(450 + k * 9, ytop + 19 - hh, 6, hh, hh > 10 ? C.p3 : C.c3);
  }
  voyantsClignotent(t, temps);
}
function voyantsClignotent(t, temps) {
  const f = Math.floor(temps * 5);
  for (let i = 0; i < VOYANTS.length; i++) {
    const [x, y, l, h, on, off, g] = VOYANTS[i];
    const allume = hacher(i, Math.floor(f * (.25 + g * .6)), 60) < .6;
    t.rect(x, y, l, h, allume ? on : off);
  }
}

// ---------------------------------------------------------------------------
// Les sièges de pilotage, vus de dos (ils regardent la baie)
// ---------------------------------------------------------------------------
function siege(t, cx, n) {
  const yb = 376;
  ombreEllipse(t, cx, yb, 26, 5, .6);
  // pied
  forme(t, cx - 16, yb - 6, cx + 16, yb, (x, y) => { const u = (x - cx) / 16; return Math.abs(u) <= 1 - (yb - y) * .06 ? metal(y === yb - 6 ? 140 : 70 - u * 30, x, y) : 0; });
  forme(t, cx - 4, yb - 26, cx + 4, yb - 6, (x, y) => metal(x < cx ? 120 : x > cx + 1 ? 50 : 90, x, y));
  // accoudoirs
  for (const s of [-1, 1]) forme(t, cx + s * 31 - 5, yb - 50, cx + s * 31 + 5, yb - 38, (x, y) => metal(y < yb - 46 ? 130 : 70, x, y));
  // dossier : coque bleu nuit, liseré rose, numéro
  forme(t, cx - 26, yb - 80, cx + 26, yb - 26, (x, y) => {
    const u = (x - cx) / 26, v = (y - (yb - 80)) / 54;
    const coin = Math.max(0, Math.abs(u) - .62) / .38, haut = Math.max(0, .2 - v) / .2;
    if (coin * coin + haut * haut > 1) return 0;
    const bordure = coin * coin + haut * haut > .62 || Math.abs(u) > .9 || v > .94;
    if (bordure) return Math.abs(u) > .93 || v > .97 ? C.p2 : C.p3;
    const val = 96 + (1 - u * u) * 50 - u * 30 - v * 20;
    return metal(val, x, y);
  });
  // appui-tête
  forme(t, cx - 15, yb - 96, cx + 15, yb - 80, (x, y) => {
    const u = (x - cx) / 15, v = (y - (yb - 96)) / 16;
    if ((u * u) * .9 + ((v - .5) / .62) ** 2 > 1) return 0;
    return ecl(VIOLET, 90 - u * 40 + (v < .3 ? 40 : 0), 50, 140, x, y);
  });
  texte(t, String(n), cx - 3, yb - 64, C.c4, 2, C.c1);
  t.hl(cx - 12, cx + 12, yb - 48, C.c2);
}

// ---------------------------------------------------------------------------
// La table holographique (CARTE DU MONDE)
// ---------------------------------------------------------------------------
const TABLE = { x: 680, y: 380, rx: 62, ry: 14, h: 26 };
function peindreTable(t) {
  const T = TABLE;
  ombreEllipse(t, T.x, T.y + T.h + 4, T.rx + 8, T.ry * .6, .7);
  // fût
  forme(t, T.x - T.rx, T.y - T.ry, T.x + T.rx, T.y + T.ry + T.h, (x, y) => {
    const u = (x - T.x) / T.rx;
    if (Math.abs(u) > 1) return 0;
    const yfront = T.y + T.ry * Math.sqrt(1 - u * u);
    if (y < T.y - T.ry * Math.sqrt(1 - u * u)) return 0;
    if (y > yfront + T.h) return 0;
    if (y <= yfront) {
      // plateau de verre sombre, grille cyan
      const v = (y - T.y) / T.ry, q = Math.hypot(u, v);
      if (q > .94) return C.m6;
      if (q > .86) return C.c2;
      if (q < .16) return q < .1 ? C.c5 : C.c4;
      const gx = Math.abs(((u * 6) % 1 + 1) % 1 - .5) < .07, gy = Math.abs(((v * 3) % 1 + 1) % 1 - .5) < .12;
      return gx || gy ? C.c1 : C.c0;
    }
    const k = y - yfront;
    if (k < 2) return C.c3;
    if (k < 3) return C.k;
    return metal(70 + (1 - u * u) * 70 - u * 30 - (k > T.h - 5 ? 30 : 0), x, y);
  });
}
function holo(t, temps) {
  const T = TABLE, gx = T.x, gy = 302, r = 22;
  // le cône de lumière, du projecteur au globe
  for (let y = gy + 4; y < T.y; y++) {
    const q = (T.y - y) / (T.y - gy), w = 8 + q * 22;
    for (let x = Math.round(gx - w); x <= gx + w; x++) if (((x + y) & 1) === 0) t.teinte(x, y, PAL, C.c3, .2 * (1 - Math.abs(x - gx) / w) + .05);
  }
  // le globe : terres pleines, mers en grille, lignes de balayage
  const D = GLOBE, rot = temps * 9, ligne = Math.floor(temps * 24);
  const vac = .85 + .15 * Math.sin(temps * 7);
  for (let i = 0; i < D.n; i++) {
    const p = D.idx[i], x = p % W, y = (p / W) | 0;
    const ci = (((D.col[i] + rot) % TW) + TW) % TW | 0, cl = TEX[D.row[i] * TW + ci];
    const terre = cl === 2 || cl === 3 || cl === 5, scan = ((y + ligne) & 3) === 0;
    if (D.bord[i]) { t.pt(x, y, C.c3); continue; }
    if (terre) t.pt(x, y, scan ? C.c5 : D.sh[i] > .2 ? C.c4 : C.c3);
    else if (scan || ci % 16 === 0 || D.row[i] % 12 === 0) t.pt(x, y, C.c2);
    else t.teinte(x, y, PAL, C.c3, .35 * vac);
  }
  // l'anneau d'orbite et le petit vaisseau qui en fait le tour
  for (let a = 0; a < Math.PI * 2; a += .05) {
    const x = Math.round(gx + Math.cos(a) * 36), y = Math.round(gy + Math.sin(a) * 8 + Math.cos(a) * 3);
    if (Math.sin(a) < 0 && Math.hypot(x - gx, y - gy) < r) continue;
    t.pt(x, y, C.c2);
  }
  const av = temps * 1.4, sx = Math.round(gx + Math.cos(av) * 36), sy = Math.round(gy + Math.sin(av) * 8 + Math.cos(av) * 3);
  if (!(Math.sin(av) < 0 && Math.hypot(sx - gx, sy - gy) < r)) { t.rect(sx - 1, sy - 1, 3, 3, C.p4); t.pt(sx, sy, C.w1); }
  // bribes de données qui montent
  for (let k = 0; k < 6; k++) {
    const q = ((temps * .5 + hacher(k, 0, 43)) % 1), x = gx - 40 + Math.round(hacher(k, 1, 43) * 80), y = Math.round(T.y - 6 - q * 100);
    if (q < .85) { t.pt(x, y, C.c4); t.pt(x + 1, y, C.c3); }
  }
  texte(t, 'AEROWORLD', gx - largeurTexte('AEROWORLD') / 2, gy - 38, (Math.floor(temps * 3) % 7) ? C.c4 : C.c3);
}

// ---------------------------------------------------------------------------
// Le mur du cockpit, à droite de la baie
// ---------------------------------------------------------------------------
function peindreMurCockpit(t) {
  // moniteur d'état, orbite de la planète
  forme(t, 600, 90, 704, 160, (x, y) => {
    const b = Math.min(x - 600, 704 - x, y - 90, 160 - y);
    if (b < 3) return metal(b === 1 ? 140 : 70, x, y);
    return (y % 3 === 0) ? C.c1 : C.c0;
  });
  for (let a = 0; a < Math.PI * 2; a += .03) t.pt(Math.round(652 + Math.cos(a) * 34), Math.round(130 + Math.sin(a) * 12), C.c2);
  balayerEllipse(652, 130, 9, 9, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < 650 ? C.g2 : x < 655 ? C.e2 : C.e1); });
  texte(t, 'AEROWORLD', 652 - largeurTexte('AEROWORLD') / 2, 96, C.c3);
  // fanion du club
  for (const x of [720, 820]) t.ligne(x, 52, x + (x < 800 ? 6 : -6), 66, C.m6);
  forme(t, 722, 64, 832, 98, (x, y) => {
    const u = x - 722, v = y - 64;
    if (u > 96 && Math.abs(v - 17) < (u - 96) * 1.2) return 0;          // queue d'aronde
    const pli = Math.sin(u * .22) * .5 + .5;
    if (v < 2 || v > 31) return C.c3;
    return ecl(ROSE, 150 + pli * 60, 40, 110, x, y, 2);
  });
  // le logo : un disque ailé
  forme(t, 728, 72, 756, 90, (x, y) => {
    const d = Math.hypot((x - 742) / 10, (y - 81) / 6);
    if (d <= 1) return d > .7 ? C.c4 : y < 80 ? C.w1 : C.c3;
    if (y >= 76 && y <= 84 && Math.abs(x - 742) <= 14 && (x + y) % 3 !== 0) return C.p5;
    return 0;
  });
  const s = 'SWAG FRISBEE', s2 = 'CLUB';
  texte(t, s, 760, 72, C.w1, 1, C.p1);
  texte(t, s2, 760 + (largeurTexte(s) - largeurTexte(s2)) / 2, 82, C.c4, 1, C.p1);
  // hublot sur les étoiles
  hublot(t, 766, 158, 26);
  // un casque de sortie, pendu à sa patère
  t.rect(796, 226, 8, 3, C.m7); t.pt(799, 229, C.m5);
  forme(t, 784, 230, 816, 264, (x, y) => {
    const d = Math.hypot((x - 800) / 16, (y - 248) / 17);
    if (d > 1) return 0;
    const vis = Math.hypot((x - 803) / 10, (y - 250) / 8);
    if (vis < 1) return vis < .45 && x < 802 && y < 249 ? C.c5 : x + y < 803 + 250 ? C.c3 : C.c1;
    if (y > 259) return C.m4;
    return d > .85 ? C.m6 : x < 794 ? C.w1 : C.w0;
  });
  t.hl(788, 812, 260, C.p3);
}
// Un hublot rond sur l'espace (étoiles fixes ; les étoiles qui scintillent sont posées à chaque image).
const HUBLOTS = [];
function hublot(t, cx, cy, r) {
  for (let y = cy - r - 5; y <= cy + r + 5; y++) for (let x = cx - r - 5; x <= cx + r + 5; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d > r + 5) continue;
    if (d > r) {
      // bague de laiton
      const v = d > r + 4 ? 20 : 120 + ((x - cx) * -1 + (y - cy) * -1) / r * 60;
      t.pt(x, y, d > r + 4.2 ? C.k : ecl(LAITON, v * 1.2, v * .82, v * .34, x, y));
      continue;
    }
    const n = fbm(x * .05, y * .05, 3, 74 + cx);
    let c = ESPACE.tramer(6 + n * 40, 8 + n * 10, 24 + n * 50, x, y, 1.3);
    if (hacher(x, y, 75) < .012) c = C.m6;
    if (d > r - 1.5) c = C.k;
    t.pt(x, y, c);
  }
  // reflet
  for (let k = -r + 6; k < r - 10; k++) t.teinte(cx + k, cy - k - 6, PAL, C.c4, .25);
  for (let i = 0; i < 6; i++) HUBLOTS.push([cx + Math.round((hacher(i, cx, 76) - .5) * r * 1.3), cy + Math.round((hacher(i, cy, 77) - .5) * r * 1.3), hacher(i, 1, 78)]);
  for (let a = 0; a < 8; a++) t.pt(Math.round(cx + Math.cos(a * Math.PI / 4) * (r + 2.5)), Math.round(cy + Math.sin(a * Math.PI / 4) * (r + 2.5)), C.o5);
}
function scintille(t, temps) {
  for (let i = 0; i < HUBLOTS.length; i++) {
    const [x, y, h] = HUBLOTS[i];
    const k = Math.sin(temps * (1.5 + h * 3) + i);
    if (k > .3) { t.pt(x, y, k > .8 ? C.w1 : C.m8); if (k > .8) { t.pt(x + 1, y, C.m6); t.pt(x - 1, y, C.m6); t.pt(x, y - 1, C.m6); t.pt(x, y + 1, C.m6); } }
  }
}

// ---------------------------------------------------------------------------
// La borne DÉCO
// ---------------------------------------------------------------------------
const DECO = { x0: 830, x1: 890, yb: 322 };
function peindreDeco(t) {
  const D = DECO;
  boite(t, D.x0, D.x1, D.yb, 146, 18, (x, y, u, v) => {
    const val = 90 + (1 - (2 * u - 1) ** 2) * 50 - u * 30;
    if (y > D.yb - 10) return metal(40, x, y);
    return ecl(VIOLET, val * .9, val * .45, val * 1.2, x, y);
  }, (x, y, u, v) => ecl(VIOLET, 140, 80, 180, x, y));
  // écran
  t.rect(D.x0 + 6, 186, 48, 52, C.k); t.rect(D.x0 + 8, 188, 44, 48, C.s1);
  // pots de peinture (boutons)
  const pots = [C.c3, C.p3, C.g4, C.a3];
  for (let i = 0; i < 4; i++) { const x = D.x0 + 9 + i * 12; t.rect(x - 1, 245, 9, 9, C.k); t.rect(x, 246, 7, 7, pots[i]); t.hl(x, x + 6, 246, C.w1); }
  // le pinceau néon sur la façade
  for (let k = 0; k < 26; k++) {
    const x = Math.round(D.x0 + 18 + k * .8), y = 300 - k;
    t.pt(x, y, C.p5); t.pt(x + 1, y, C.p4); t.pt(x - 1, y, C.p3);
  }
  forme(t, D.x0 + 34, 262, D.x0 + 46, 276, (x, y) => {
    const u = x - (D.x0 + 34), v = y - 262;
    if (v < 4 && u > 2 && u < 10) return C.m7;
    if (v >= 4 && Math.abs(u - 6) < 6 - (v - 4) * .3) return v > 10 ? C.p5 : C.p4;
    return 0;
  }, C.p2);
  halo(t, D.x0 + 34, 284, 40, 30, C.p3, .3);
  const s = 'DECO';
  texte(t, s, 860 - largeurTexte(s, 2) / 2, 140, C.p4, 2, C.p1);
}
function decoAnime(t, temps) {
  const D = DECO, x0 = D.x0 + 8, y0 = 188;
  const cs = [C.c3, C.p3, C.g4, C.a3, C.v4];
  const k = Math.floor(temps * 1.2);
  for (let i = 0; i < 4; i++) t.rect(x0 + 3 + (i % 2) * 20, y0 + 4 + (i >> 1) * 14, 18, 12, cs[(i + k) % 5]);
  // le coup de pinceau qui se trace sous les nuanciers
  const q = (temps * .6) % 1, n = Math.floor(q * 38);
  for (let i = 0; i < n; i++) { const y = y0 + 37 + Math.round(Math.sin(i * .35) * 3); t.pt(x0 + 3 + i, y, cs[(k + 1) % 5]); t.pt(x0 + 3 + i, y + 1, cs[(k + 1) % 5]); }
  t.rect(x0 + 3 + n, y0 + 32 + Math.round(Math.sin(n * .35) * 3), 2, 4, C.w1);
}

// ---------------------------------------------------------------------------
// Les cloisons entre les quartiers : un couple de coque, avec la porte
// coulissante rentrée dans son logement, et un panneau de direction.
// ---------------------------------------------------------------------------
const CLOISONS = [{ x0: 936, x1: 984, g: 'COCKPIT', d: 'SALON' }, { x0: 1896, x1: 1944, g: 'SALON', d: 'CABINES' }, { x0: 2624, x1: 2672, g: 'CABINES', d: 'MOTEURS' }];
function peindreCloison(t, K) {
  const { x0, x1 } = K, cx = (x0 + x1) >> 1;
  // la tranche dans le plafond, hachurée
  for (let y = 0; y < PLAF; y++) for (let x = x0 - 6; x <= x1 + 6; x++) {
    const bord = x === x0 - 6 || x === x1 + 6 || y === PLAF - 1;
    t.pt(x, y, bord ? C.k : ((x + y) % 5 < 2 ? C.m4 : C.m2));
  }
  // goussets : l'arche
  for (const s of [-1, 1]) for (let k = 0; k < 26; k++) for (let j = 0; j < 26 - k; j++) {
    const x = s < 0 ? x0 - 1 - j : x1 + 1 + j, y = PLAF + k;
    const e = j === 25 - k;
    t.pt(x, y, e ? C.k : metal(e ? 20 : 80 + (j === 24 - k ? 60 : 0), x, y));
  }
  // le montant : face avant, pleine hauteur
  forme(t, x0, PLAF, x1, 321, (x, y) => {
    const u = (x - x0) / (x1 - x0);
    if (y > 298) return ((x + y) >> 3) & 1 ? C.a3 : C.k;                  // bandes de danger au pied
    // logement de la porte : fente sombre, chant de la porte rentrée
    if (Math.abs(x - cx) < 3 && y > 120 && y < 296) return x === cx ? ((y % 24) < 3 ? C.a3 : C.m6) : C.k;
    let v = 80 + (1 - (2 * u - 1) ** 2) * 50 - u * 30;
    if (x === x0 + 2 || x === x1 - 2) v = 40;
    if ((y - PLAF) % 60 === 0) v = 30;
    if ((y - PLAF) % 60 === 1) v += 40;
    return metal(v, x, y);
  });
  // bandeau lumineux vertical
  for (let y = 130; y < 290; y++) { t.pt(x0 + 5, y, C.c4); t.pt(x0 + 6, y, C.c3); t.pt(x1 - 6, y, C.c4); t.pt(x1 - 5, y, C.c3); }
  ombrePied(t, x0, x1, 322);
  // panneau de direction
  const py = 72, pw = x1 - x0 - 4;
  t.rect(x0 + 2, py, pw, 28, C.k); t.rect(x0 + 3, py + 1, pw - 2, 26, C.m2);
  const fl = (x, y, s) => { for (let k = 0; k < 3; k++) t.vl(x + (s < 0 ? k : 2 - k), y + 2 - k, y + 2 + k, C.a3); };
  const lg = largeurTexte(K.g), ld = largeurTexte(K.d);
  fl(x0 + 5, py + 4, -1); texte(t, K.g, x0 + 10, py + 5, C.c4);
  texte(t, K.d, x1 - 10 - ld, py + 17, C.c4); fl(x1 - 8, py + 16, 1);
  void lg;
}

// ---------------------------------------------------------------------------
// LE SALON
// ---------------------------------------------------------------------------
function peindreSuspension(t, cx) {
  for (let y = 40; y < 86; y++) t.pt(cx, y, (y & 3) ? C.k : C.o2);
  forme(t, cx - 15, 84, cx + 15, 100, (x, y) => {
    const u = (x - cx) / 15, v = (y - 84) / 16;
    if (u * u + (1 - v) ** 2 * 1.1 > 1.05 && v < .9) return 0;
    if (Math.abs(u) > 1) return 0;
    if (v > .9) return C.o5;
    const val = 200 - u * 90 - (1 - v) * 30;
    return LAITON.tramer(val * 1.1, val * .78, val * .3, x, y, 2.2);
  });
  t.hl(cx - 3, cx + 3, 102, C.a4); t.hl(cx - 2, cx + 2, 103, C.w1);
  halo(t, cx, 104, 70, 56, C.a4, .45);
}
// Panneau d'affichage en liège
function peindrePanneau(t) {
  const x0 = 992, x1 = 1060, y0 = 92, y1 = 192;
  forme(t, x0, y0, x1, y1, (x, y) => {
    const b = Math.min(x - x0, x1 - x, y - y0, y1 - y);
    if (b < 4) return ecl(BOIS, b === 0 ? 150 : 90, 60, 30, x, y);
    const n = fbm(x * .3, y * .3, 2, 46), sp = hacher(x, y, 47);
    const v = 150 + (n - .5) * 50 + (sp < .1 ? -40 : sp > .92 ? 30 : 0);
    return ecl(BOIS, v * 1.05, v * .66, v * .36, x, y, 1.6);
  });
  // notes punaisées
  const notes = [[998, 98, 22, 20, C.a4, C.a3], [1026, 100, 28, 24, C.q3, C.q2], [1000, 126, 24, 26, C.p4, C.p3], [1030, 132, 24, 30, C.c4, C.c3], [998, 160, 30, 26, C.q3, C.q2]];
  for (const [x, y, l, h, c1, c2] of notes) {
    t.rect(x + 1, y + 1, l, h, C.b0);
    zone(t, x, y, x + l - 1, y + h - 1, (xx, yy) => (yy === y ? c2 : xx > x + l - 3 && yy > y + h - 3 ? c2 : c1));
    for (let k = y + 5; k < y + h - 3; k += 3) t.hl(x + 3, x + 3 + Math.floor(hacher(x, k, 48) * (l - 7)) + 2, k, C.m4);
    t.rect(x + (l >> 1) - 1, y - 1, 3, 3, C.r3); t.pt(x + (l >> 1) - 1, y - 1, C.p5);
  }
  // le programme du match
  zone(t, 1026, 100, 1053, 123, (x, y) => (y === 100 ? C.q2 : C.q3));
  texte(t, 'MATCH', 1028, 103, C.r2);
  for (let k = 111; k < 122; k += 3) { t.hl(1029, 1038, k, C.m4); t.hl(1042, 1050, k, C.m4); }
  // la photo de la bande
  zone(t, 999, 161, 1027, 185, (x, y) => {
    if (x < 1001 || x > 1025 || y < 163 || y > 183) return C.w1;
    if (y > 176) return C.b4;
    return y < 170 ? C.e3 : C.c3;
  });
  for (const [x, c] of [[1005, C.p3], [1011, C.a2], [1017, C.g3], [1022, C.c2]]) { t.rect(x - 1, 170, 3, 3, C.b6); t.rect(x - 2, 173, 5, 7, c); }
}
// Râtelier à disques
function peindreRatelier(t) {
  const x0 = 994, x1 = 1058, yb = 322;
  const coul = [[C.c2, C.c4], [C.p2, C.p4], [C.a2, C.a4], [C.g1, C.g3], [C.v3, C.v4], [C.r2, C.r3]];
  // les disques, debout dans leurs fentes
  for (let i = 0; i < 6; i++) {
    const cx = x0 + 8 + i * 10, cy = 270 + (i % 2) * 3;
    const [c1, c2] = coul[i];
    forme(t, cx - 5, cy - 16, cx + 5, cy + 16, (x, y) => {
      const d = Math.hypot((x - cx) / 5, (y - cy) / 16);
      if (d > 1) return 0;
      return d > .8 ? c2 : x < cx ? c2 : c1;
    });
  }
  boite(t, x0, x1, yb, 34, 10, (x, y, u, v) => {
    const val = 100 + (fbm(x * .3, y * .1, 2, 49) - .5) * 40 - v * 30;
    return ecl(BOIS, val * 1.05, val * .64, val * .36, x, y);
  }, (x, y) => ecl(BOIS, 150, 96, 52, x, y));
}
// Machine à caisses : une forge-distributeur, la caisse derrière la vitre
const CAISSES = { x0: 1068, x1: 1172, yb: 324 };
function peindreCaisses(t) {
  const M = CAISSES, cx = (M.x0 + M.x1) >> 1;
  boite(t, M.x0, M.x1, M.yb, 160, 24, (x, y, u, v) => {
    let val = 80 + (1 - (2 * u - 1) ** 2) * 60 - u * 30;
    if ((y - 164) % 40 === 0) val = 40;
    if ((y - 164) % 40 === 1) val += 40;
    if (x === M.x0 + 4 || x === M.x1 - 4) return LAITON.tramer(220, 150, 60, x, y);
    if (y > M.yb - 8) return metal(40, x, y);
    return ecl(VERT, val * .45, val * 1.0, val * .6, x, y);
  }, (x, y, u, v) => ecl(VERT, 60 + v * 60, 130, 90, x, y));
  // bandeau : CAISSES
  t.rect(M.x0 + 8, 170, M.x1 - M.x0 - 16, 22, C.k); t.rect(M.x0 + 9, 171, M.x1 - M.x0 - 18, 20, C.g0);
  const s = 'CAISSES', ls = largeurTexte(s, 2);
  texte(t, s, cx - ls / 2, 176, C.g5, 2, C.g1);
  // la vitrine et la caisse
  const vx0 = M.x0 + 14, vx1 = M.x1 - 14, vy0 = 200, vy1 = 262;
  zone(t, vx0 - 3, vy0 - 3, vx1 + 3, vy1 + 3, (x, y) => {
    const b = Math.min(x - (vx0 - 3), vx1 + 3 - x, y - (vy0 - 3), vy1 + 3 - y);
    if (b === 0) return C.k;
    if (b < 3) return LAITON.tramer(b === 1 ? 240 : 160, b === 1 ? 170 : 110, 50, x, y);
    const v = 30 + (y - vy0) * .6;
    return VERT.tramer(v * .3, v * .9, v * .6, x, y, 1.5);
  });
  // plateau tournant
  balayerEllipse(cx, 252, 30, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y < 252 ? C.m6 : C.m4); });
  // la caisse : bois, cerclage d'or, un point d'interrogation
  forme(t, cx - 20, 214, cx + 20, 250, (x, y) => {
    const u = x - (cx - 20), v = y - 214;
    if (v < 8) { const w = 20 - (8 - v) * .25; if (Math.abs(x - cx) > w) return 0; return v === 0 ? C.b7 : C.b6; }
    let c = (Math.floor((x - cx + 20) / 8) % 2) ? C.b4 : C.b5;
    if (u < 3) c = C.b6; if (u > 37) c = C.b3;
    if (v > 18 && v < 23) c = v === 19 ? C.o5 : C.o4;
    return c;
  });
  forme(t, cx - 5, 226, cx + 5, 246, (x, y) => {
    const u = x - (cx - 5), v = y - 226;
    const motif = ['.####.', '##..##', '....##', '...##.', '..##..', '..##..', '......', '..##..'];
    const ly = Math.floor(v / 2.5), lx = Math.floor(u / 1.7);
    return motif[ly] && motif[ly][lx] === '#' ? C.a4 : 0;
  }, 0);
  // panneau de commande : fente à pièces, gros bouton
  t.rect(M.x0 + 14, 268, M.x1 - M.x0 - 28, 22, C.k); t.rect(M.x0 + 15, 269, M.x1 - M.x0 - 30, 20, C.m2);
  t.rect(M.x0 + 22, 274, 4, 10, C.k); t.vl(M.x0 + 23, 275, 283, C.o4);
  forme(t, cx - 8, 272, cx + 8, 286, (x, y) => { const d = Math.hypot(x - cx, y - 279); return d > 7 ? 0 : d < 3 && y < 278 ? C.g5 : C.g4; });
  for (let i = 0; i < 4; i++) { t.rect(M.x1 - 36 + i * 6, 276, 4, 3, C.g0); VOYANTS.push([M.x1 - 36 + i * 6, 276, 4, 3, C.g4, C.g0, hacher(i, 2, 50)]); }
  // goulotte de sortie
  t.rect(cx - 22, 296, 44, 18, C.k); t.rect(cx - 21, 297, 42, 16, C.m0); t.hl(cx - 21, cx + 20, 297, C.o3);
  // socle du voyant vert, sur le dessus
  t.rect(cx - 7, 146, 15, 6, C.k); t.rect(cx - 6, 147, 13, 4, C.m6);
}
function caissesAnime(t, temps) {
  const M = CAISSES, cx = (M.x0 + M.x1) >> 1;
  // le voyant vert qui respire
  const k = .55 + .45 * Math.sin(temps * 3);
  forme(t, cx - 6, 136, cx + 6, 147, (x, y) => { const d = Math.hypot(x - cx, (y - 146) * 1.1); return d > 6.5 || y > 146 ? 0 : d < 2.5 && x < cx ? C.g5 : k > .5 ? C.g4 : C.g2; });
  halo(t, cx, 142, 26, 18, C.g4, .35 * k);
  // un reflet qui balaie la vitre
  const q = (temps % 3.5) / 1.2;
  if (q < 1) {
    const vx0 = M.x0 + 14, vx1 = M.x1 - 14, xr = vx0 - 30 + q * (vx1 - vx0 + 60);
    for (let y = 200; y <= 262; y++) for (let d = 0; d < 6; d++) { const x = Math.round(xr + (y - 200) * .45 + d); if (x >= vx0 && x <= vx1) t.teinte(x, y, PAL, C.w1, d < 2 ? .5 : .25); }
  }
  // éclats sur la caisse
  for (let i = 0; i < 3; i++) {
    const p = (temps * .8 + i / 3) % 1;
    if (p > .35) continue;
    const x = cx - 18 + Math.round(hacher(i, Math.floor(temps * .8 + i / 3), 51) * 36), y = 216 + Math.round(hacher(i, Math.floor(temps * .8 + i / 3), 52) * 30);
    const r = p < .15 ? 2 : 1;
    for (let d = -r; d <= r; d++) { t.pt(x + d, y, C.a4); t.pt(x, y + d, C.a4); }
    t.pt(x, y, C.w1);
  }
}
// Machine à sous : borne d'arcade rose, trois rouleaux
const SOUS = { x0: 1184, x1: 1250, yb: 324 };
const BULBES = [];
function peindreSous(t) {
  const M = SOUS, cx = (M.x0 + M.x1) >> 1;
  boite(t, M.x0, M.x1, M.yb, 154, 18, (x, y, u, v) => {
    let val = 120 + (1 - (2 * u - 1) ** 2) * 60 - u * 40;
    if (x === M.x0 + 3 || x === M.x1 - 3) return C.o4;
    if (y > M.yb - 8) return metal(40, x, y);
    if (y > 266 && y < 270) val *= .5;
    return ecl(ROSE, val * 1.05, val * .32, val * .68, x, y);
  }, (x, y, u, v) => ecl(ROSE, 180, 70, 130, x, y));
  // fronton : JACKPOT, ampoules
  t.rect(M.x0 + 5, 174, M.x1 - M.x0 - 10, 22, C.k); t.rect(M.x0 + 6, 175, M.x1 - M.x0 - 12, 20, C.p0);
  const s = 'JACKPOT';
  texte(t, s, cx - largeurTexte(s) / 2, 182, C.a3, 1, C.r1);
  for (let x = M.x0 + 9; x < M.x1 - 6; x += 6) { BULBES.push([x, 177]); BULBES.push([x, 191]); }
  // fenêtre des rouleaux
  t.rect(M.x0 + 6, 204, M.x1 - M.x0 - 12, 36, C.k);
  t.rect(M.x0 + 7, 205, M.x1 - M.x0 - 14, 34, C.o3); t.rect(M.x0 + 8, 206, M.x1 - M.x0 - 16, 32, C.k);
  // tableau des boutons
  t.rect(M.x0 + 6, 248, M.x1 - M.x0 - 12, 14, C.k); t.rect(M.x0 + 7, 249, M.x1 - M.x0 - 14, 12, C.p1);
  for (let i = 0; i < 3; i++) { const x = M.x0 + 13 + i * 15; t.rect(x - 1, 252, 10, 6, C.k); t.rect(x, 253, 8, 4, [C.a3, C.c3, C.r3][i]); t.hl(x, x + 7, 253, C.w1); }
  // bac à pièces
  t.rect(M.x0 + 12, 292, M.x1 - M.x0 - 24, 16, C.k); t.rect(M.x0 + 13, 293, M.x1 - M.x0 - 26, 14, C.o2);
  t.hl(M.x0 + 13, M.x1 - 14, 300, C.o4); for (let k = 0; k < 4; k++) t.rect(M.x0 + 16 + k * 9, 302, 5, 3, C.o5);
  // le bras
  t.rect(M.x1, 238, 6, 14, C.k); t.rect(M.x1 + 1, 239, 4, 12, C.m6);
  for (let y = 200; y < 240; y++) { t.pt(M.x1 + 6, y, C.k); t.pt(M.x1 + 7, y, C.m8); t.pt(M.x1 + 8, y, C.m6); t.pt(M.x1 + 9, y, C.k); }
  forme(t, M.x1 + 2, 188, M.x1 + 14, 200, (x, y) => { const d = Math.hypot(x - M.x1 - 8, y - 194); return d > 6 ? 0 : d < 3 && x < M.x1 + 8 && y < 194 ? C.p5 : C.r3; });
}
// Les symboles des rouleaux, 10×9 : cerise, étoile, disque, 7, couronne.
const SYMB = [
  { l: ['....gg....', '...g......', '..g..g....', '.g....g...', 'rr....rr..', 'rrr..rrr..', 'rrr..rrr..', '.r....r...', '..........'], c: { g: 'g3', r: 'r3' } },
  { l: ['....y.....', '....y.....', '...yyy....', 'yyyyyyyyy.', '.yyyyyyy..', '..yyyyy...', '..yy.yy...', '.yy...yy..', '.........'], c: { y: 'a3' } },
  { l: ['..........', '..cccccc..', '.cwwwwwwc.', 'ccccccccccc', '.cccccccc.', '..cccccc..', '..........', '..........', '..........'], c: { c: 'c3', w: 'c5' } },
  { l: ['pppppppp..', 'pppppppp..', '.....pp...', '....pp....', '...pp.....', '...pp.....', '..pp......', '..pp......', '..........'], c: { p: 'p3' } },
  { l: ['y..y..y...', 'yy.yy.yy..', 'yyyyyyyy..', 'yrryyrry..', 'yyyyyyyy..', 'oooooooo..', '..........', '..........', '..........'], c: { y: 'a3', r: 'r3', o: 'o3' } }
];
function sousAnime(t, temps) {
  const M = SOUS, x0 = M.x0 + 8, y0 = 206;
  const cyc = temps % 4, tire = Math.floor(temps / 4);
  for (let i = 0; i < 3; i++) {
    const rx = x0 + 1 + i * 16, arret = 1.6 + i * .45;
    let off;
    if (cyc < arret) off = (temps * (70 + i * 15)) % 50;
    else off = Math.floor(hacher(tire, i, 53) * 5) * 10 + 4;
    // le rouleau, blanc cassé, ombré en haut et en bas
    for (let y = 0; y < 32; y++) {
      const ombre = Math.abs(y - 16) / 16;
      for (let x = 0; x < 14; x++) t.pt(rx + x, y0 + y, ombre > .8 ? C.m6 : ombre > .55 ? C.w0 : C.w1);
      const sy = ((y + off) % 50 + 50) % 50, si = Math.floor(sy / 10), ly = Math.floor(sy % 10);
      const S = SYMB[si];
      if (ly < 9) for (let x = 0; x < 10; x++) {
        const ch = S.l[ly][x];
        if (ch && ch !== '.') t.pt(rx + 2 + x, y0 + y, ombre > .7 ? C.m5 : C[S.c[ch]]);
      }
    }
  }
  t.hl(x0, M.x1 - 9, y0 + 16, C.r3);
  // chenillard
  const n = BULBES.length, tete = Math.floor(temps * 10);
  for (let i = 0; i < n; i++) {
    const [x, y] = BULBES[i];
    const on = ((i >> 1) + tete) % 4 < 2;
    t.rect(x - 1, y - 1, 3, 3, on ? C.a4 : C.o2); if (on) t.pt(x, y, C.w1);
  }
}
// Le mur du néon : propre, nu, prêt à recevoir le nom.
function peindreMurNom(t) {
  const x0 = 1262, x1 = 1618, y0 = 124, y1 = 176;
  t.rect(x0 - 1, y0 - 1, x1 - x0 + 3, y1 - y0 + 3, C.k);
  t.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, C.m1);
  t.hl(x0, x1, y0, C.m3);
  for (const [x, y] of [[x0 + 4, y0 + 4], [x1 - 4, y0 + 4], [x0 + 4, y1 - 4], [x1 - 4, y1 - 4]]) { t.pt(x, y, C.m6); t.pt(x + 1, y + 1, C.k); }
}
function peindreTrophees(t) {
  // étagère
  t.rect(1296, 214, 290, 4, C.b6); t.hl(1296, 1585, 214, C.b7); t.rect(1296, 218, 290, 4, C.b3); t.hl(1296, 1585, 222, C.k);
  for (const x of [1310, 1570]) { t.rect(x, 222, 4, 10, C.k); t.rect(x + 1, 222, 2, 9, C.o3); }
  ombrePied(t, 1296, 1585, 223, 6, .5);
  // coupe d'or surmontée d'un disque
  const coupe = (cx, h, or) => {
    const [c1, c2, c3] = or ? [C.o5, C.o4, C.o2] : [C.w1, C.m8, C.m6];
    forme(t, cx - 11, 214 - h, cx + 11, 213, (x, y) => {
      const v = y - (214 - h), u = x - cx;
      if (v >= h - 3) return Math.abs(u) <= 7 ? (v === h - 3 ? c1 : c3) : 0;
      if (v >= h - 8) return Math.abs(u) <= 2 ? (u < 0 ? c1 : c2) : 0;
      if (v >= 6) { const w = 9 - (v - 6) * 6 / Math.max(1, h - 14); if (Math.abs(u) > w) return 0; return u < -w * .4 ? c1 : u > w * .5 ? c3 : c2; }
      const d = Math.hypot(u / 10, (v - 3) / 3);
      return d > 1 ? 0 : v < 3 ? C.p4 : C.p2;
    });
  };
  coupe(1330, 28, true); coupe(1376, 22, false);
  // le grand disque d'or, debout sur son pied
  forme(t, 1418, 182, 1462, 213, (x, y) => {
    if (y > 208) return Math.abs(x - 1440) < 12 ? (y === 209 ? C.b6 : C.b3) : 0;
    const d = Math.hypot((x - 1440) / 20, (y - 194) / 13);
    if (d > 1) return 0;
    return d > .82 ? C.o2 : d < .3 ? C.o5 : x < 1436 && y < 192 ? C.o5 : C.o4;
  });
  coupe(1500, 24, true);
  // plaque
  forme(t, 1530, 192, 1566, 213, (x, y) => { const b = Math.min(x - 1530, 1566 - x, y - 192, 213 - y); return b < 2 ? C.b3 : C.b5; });
  t.rect(1536, 198, 25, 9, C.o4); t.hl(1538, 1558, 201, C.o2); t.hl(1538, 1552, 204, C.o2);
}
function peindreCanape(t) {
  const x0 = 1330, x1 = 1550;
  ombreEllipse(t, (x0 + x1) >> 1, 337, (x1 - x0) / 2 + 8, 5, .7);
  const velours = (val, x, y) => ecl(VIOLET, val * .78, val * .42, val * 1.15, x, y, 2);
  // dossier : dessus puis face avant capitonnée
  forme(t, x0 + 14, 236, x1 - 14, 281, (x, y) => {
    if (y < 246) return velours(150 - (y - 236) * 3, x, y);
    const v = (y - 246) / 35, pli = Math.abs(((x - x0) % 24) - 12) / 12;
    let val = 120 - v * 40 + pli * 14;
    if ((x - x0 - 14) % 72 === 0) val = 40;
    if ((x - x0 + 12) % 24 === 0 && (y === 258 || y === 270)) return C.v4;
    return velours(val, x, y);
  });
  // assise : trois coussins
  forme(t, x0 + 14, 282, x1 - 14, 333, (x, y) => {
    const j = (x - x0 - 14) % 64;
    if (y < 314) {
      let val = 140 - (y - 282) * .8 + (j < 3 ? 30 : 0);
      if (j === 63) val = 40;
      return velours(val, x, y);
    }
    if (y > 330) return y === 333 ? C.k : C.b3;
    let val = 100 - (y - 314) * 3;
    if (j === 63) val = 40;
    return velours(val, x, y);
  });
  // accoudoirs
  for (const [a, b] of [[x0, x0 + 20], [x1 - 20, x1]]) forme(t, a, 256, b, 333, (x, y) => {
    if (y < 298) return velours(160 - (y - 256) * 1.2 + (x === a + 1 ? 30 : 0), x, y);
    if (y > 330) return C.b3;
    return velours(96 - (y - 298) * 1.4, x, y);
  });
  // pieds de laiton
  for (const x of [x0 + 4, x1 - 6]) { t.rect(x, 334, 3, 4, C.o3); }
  // coussins jetés : cyan, ambre ; un disque oublié
  const coussin = (cx, cy, c1, c2, c3) => forme(t, cx - 15, cy - 13, cx + 15, cy + 13, (x, y) => {
    const u = (x - cx) / 15, v = (y - cy) / 13;
    if (Math.abs(u) ** 2.4 + Math.abs(v) ** 2.4 > 1) return 0;
    return (u + v < -.5) ? c1 : (u + v > .6 ? c3 : c2);
  });
  coussin(1368, 282, C.c4, C.c3, C.c2);
  coussin(1512, 282, C.a4, C.a3, C.a2);
  forme(t, 1430, 300, 1458, 309, (x, y) => { const d = Math.hypot((x - 1444) / 14, (y - 304.5) / 4.5); return d > 1 ? 0 : d > .75 ? C.p2 : y < 304 ? C.p4 : C.p3; });
}
// Le coin cuisine : frigo, comptoir, friteuse, hotte, étagère, néon
const FRIT = { x0: 1712, x1: 1772, yb: 266 };
function peindreCuisine(t) {
  // frigo crème arrondi
  boite(t, 1632, 1688, 324, 162, 24, (x, y, u, v) => {
    let val = 170 + (1 - (2 * u - 1) ** 2) * 40 - u * 50;
    if (y === 206 || y === 207) val = 60;
    if (y > 316) return metal(40, x, y);
    return ecl(CREME, val * 1.02, val * .96, val * .82, x, y);
  }, (x, y) => ecl(CREME, 200, 190, 160, x, y));
  for (const [a, b] of [[178, 200], [214, 270]]) { t.vl(1680, a, b, C.k); t.vl(1681, a, b, C.m8); t.vl(1682, a, b, C.m6); }
  // aimants et dessin d'enfant
  for (const [x, y, c] of [[1640, 182, C.p3], [1652, 190, C.c3], [1664, 180, C.a3]]) t.rect(x, y, 4, 4, c);
  zone(t, 1640, 220, 1666, 244, (x, y) => (x === 1640 || x === 1666 || y === 220 || y === 244 ? C.q2 : C.w1));
  t.ligne(1644, 240, 1653, 228, C.c2); t.ligne(1653, 228, 1662, 240, C.c2);
  balayerEllipse(1653, 232, 4, 2, (y, a, b) => t.hl(a, b, y, C.p3));
  // hotte de cuivre et son conduit
  for (let y = PLAF; y < 140; y++) for (let x = 1730; x < 1756; x++) t.pt(x, y, x === 1730 || x === 1755 ? C.k : ecl(LAITON, 150 - (x - 1730) * 4, 100, 50, x, y));
  for (let y = PLAF; y < 140; y += 22) t.hl(1730, 1755, y, C.o2);
  forme(t, 1700, 140, 1786, 192, (x, y) => {
    const v = (y - 140) / 52, w = 13 + v * 30;
    if (Math.abs(x - 1743) > w) return 0;
    const u = (x - 1743) / w;
    if (y > 186) return y === 191 ? C.k : C.o2;
    const val = 170 - u * 70 + (Math.abs(u + .55) < .06 ? 60 : 0);
    return ecl(LAITON, val * 1.2, val * .7, val * .4, x, y);
  });
  t.hl(1702, 1784, 192, C.a4); t.hl(1704, 1782, 193, C.a3);
  halo(t, 1743, 200, 70, 40, C.a3, .35);
  // étagère à bocaux
  t.rect(1796, 196, 92, 4, C.b6); t.hl(1796, 1887, 196, C.b7); t.hl(1796, 1887, 200, C.k);
  for (let i = 0; i < 6; i++) {
    const x = 1800 + i * 15, h = 14 + (i % 3) * 4, c = [C.g2, C.a2, C.r2, C.g3, C.q2, C.a3][i];
    forme(t, x, 196 - h, x + 10, 195, (xx, yy) => (yy < 196 - h + 3 ? C.m7 : xx === x + 2 ? C.w1 : c));
  }
  // néon de la fricadelle
  for (const x of [1806, 1878]) t.ligne(x, 52, x, 110, C.m5);
  forme(t, 1802, 112, 1882, 136, (x, y) => (Math.min(x - 1802, 1882 - x, y - 112, 136 - y) < 2 ? C.m4 : C.m0));
  FRIC_NEON.length = 0;
  for (let x = 1814; x <= 1870; x++) for (let y = 117; y <= 131; y++) {
    const u = (x - 1842) / 28, v = (y - 124) / 7;
    const d = Math.abs(u) > .78 ? Math.hypot((Math.abs(u) - .78) / .22, v) : Math.abs(v);
    if (Math.abs(d - .78) < .17) FRIC_NEON.push([x, y]);
  }
  for (const [x, y] of FRIC_NEON) t.pt(x, y, C.a2);
  texte(t, 'FRICADELLE', 1842 - largeurTexte('FRICADELLE') / 2, 142, C.p4, 1, C.p0);
  // le comptoir
  boite(t, 1694, 1890, 324, 52, 26, (x, y, u, v) => {
    if (y < 276) return ecl(LAITON, y === 273 ? 240 : 170, 120, 50, x, y);
    if (y > 316) return metal(36, x, y);
    const j = (x - 1694) % 49;
    let val = 90 + (fbm(x * .2, y * .04, 2, 55) - .5) * 30;
    if (j === 0) val = 30; else if (j === 1) val += 30;
    if (y === 284 && j > 16 && j < 32) return C.o4;
    return ecl(BOIS, val * 1.02, val * .62, val * .36, x, y);
  }, (x, y, u, v) => {
    const val = 170 + (fbm(x * .1, y * .5, 2, 56) - .5) * 40 - v * 20;
    return ecl(BOIS, val * 1.05, val * .7, val * .42, x, y, 2.2);
  });
  // la friteuse : inox, cuve d'huile dorée vue d'en haut, panier
  const F = FRIT;
  boite(t, F.x0, F.x1, F.yb, 24, 14, (x, y, u, v) => {
    const val = 150 + (1 - (2 * u - 1) ** 2) * 50 - u * 60;
    return ecl(BLANC, val * .9, val * .95, val, x, y);
  }, (x, y, u, v) => {
    if (u < .06 || u > .94 || v < .12 || v > .86) return C.m7;
    return v < .5 ? C.o4 : C.o3;
  });
  t.rect(F.x0 + 8, F.yb - 16, 6, 6, C.k); t.rect(F.x0 + 9, F.yb - 15, 4, 4, C.m5);
  t.rect(F.x1 - 14, F.yb - 14, 4, 3, C.r3);
  // manche du panier
  for (let k = 0; k < 18; k++) { const x = F.x1 - 8 + Math.round(k * .9), y = F.yb - 32 - Math.round(k * .7); t.pt(x, y, C.k); t.pt(x, y + 1, C.m7); }
  t.rect(F.x1 + 6, F.yb - 50, 8, 4, C.k); t.rect(F.x1 + 7, F.yb - 49, 6, 2, C.r2);
  // l'assiette de fricadelles, les sauces, un cornet de frites
  balayerEllipse(1800, 262, 14, 3, (y, a, b) => t.hl(a, b, y, C.w1));
  t.hl(1787, 1813, 264, C.m6);
  for (let i = 0; i < 3; i++) forme(t, 1790 + i * 5, 254 + (i & 1), 1806 + i * 4, 260 + (i & 1), (x, y) => (y === 254 + (i & 1) ? C.b6 : C.b4));
  for (const [x, c1, c2] of [[1830, C.q3, C.a3], [1842, C.r3, C.r2]]) forme(t, x, 240, x + 7, 262, (xx, yy) => (yy < 244 ? (Math.abs(xx - x - 3.5) < 1.6 ? C.w1 : 0) : xx === x + 1 ? c1 : c2));
  forme(t, 1858, 232, 1876, 262, (x, y) => {
    if (y < 244) { const k = (x - 1858) % 4; return k === 3 ? 0 : (y + x) % 5 === 0 ? C.a2 : C.a3; }
    const w = 9 - (y - 244) * .45;
    return Math.abs(x - 1867) <= w ? ((x + y) % 6 < 3 ? C.q3 : C.r3) : 0;
  });
  // tabourets de bar
  for (const cx of [1806, 1856]) {
    ombreEllipse(t, cx, 358, 16, 4, .6);
    forme(t, cx - 12, 352, cx + 12, 358, (x, y) => { const d = Math.hypot((x - cx) / 12, (y - 355) / 3); return d > 1 ? 0 : y < 355 ? C.m7 : C.m5; });
    for (let y = 322; y < 354; y++) { t.pt(cx - 1, y, C.k); t.pt(cx, y, C.m8); t.pt(cx + 1, y, C.m5); t.pt(cx + 2, y, C.k); }
    balayerEllipse(cx, 340, 9, 2, (y, a, b) => { t.pt(a, y, C.m6); t.pt(b, y, C.m6); });
    forme(t, cx - 14, 312, cx + 14, 324, (x, y) => {
      const d = Math.hypot((x - cx) / 14, (y - 316) / 4);
      if (y <= 318) return d > 1 ? 0 : d < .5 && x < cx ? C.p4 : C.p3;
      return Math.abs(x - cx) <= 14 - (y - 318) ? (y < 322 ? C.p2 : C.p1) : 0;
    });
  }
}
const FRIC_NEON = [];
function cuisineAnime(t, temps) {
  const F = FRIT, vy0 = F.yb - 24 - 14;
  // l'huile qui frémit
  for (let i = 0; i < 16; i++) {
    const q = (temps * 2 + hacher(i, 0, 57)) % 1;
    const x = F.x0 + 6 + Math.round(hacher(i, Math.floor(temps * 2 + hacher(i, 0, 57)), 58) * (F.x1 - F.x0 - 12)), y = vy0 + 3 + Math.round(hacher(i, 1, 58) * 8);
    t.pt(x, y, q < .5 ? C.o5 : C.a4);
    if (q < .25) t.pt(x + 1, y, C.o5);
  }
  // la vapeur qui monte vers la hotte
  for (let i = 0; i < 10; i++) {
    const q = (temps * .45 + i / 10) % 1;
    const x = F.x0 + 14 + Math.round(hacher(i, 3, 59) * 34 + Math.sin(temps * 2 + i) * 4 * q), y = Math.round(vy0 - q * 42);
    const r = 1 + Math.round(q * 3), k = .45 * (1 - q);
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r && ((x + dx + y + dy) & 1)) t.teinte(x + dx, y + dy, PAL, C.w1, k);
  }
  // le néon qui grésille de temps en temps
  const cyc = temps % 5.3, off = cyc > 4.6 && (Math.floor(temps * 22) & 1);
  const c = off ? C.r2 : C.a4, c2 = off ? C.r1 : C.a2;
  for (let i = 0; i < FRIC_NEON.length; i++) { const [x, y] = FRIC_NEON[i]; t.pt(x, y, (x + y) & 1 ? c : c2); }
  if (!off) halo(t, 1842, 124, 46, 20, C.a2, .3);
}

// ---------------------------------------------------------------------------
// LES QUARTIERS
// ---------------------------------------------------------------------------
const GARDE = { x0: 1956, x1: 2084, yb: 324 };
function peindreGardeRobe(t) {
  const G = GARDE;
  boite(t, G.x0, G.x1, G.yb, 174, 24, (x, y, u, v) => {
    const ix0 = G.x0 + 10, ix1 = G.x1 - 10;
    if (x >= ix0 && x <= ix1 && y >= 160 && y < 312) {
      // l'intérieur, éclairé d'en haut
      const k = (y - 160) / 152;
      const val = 210 - k * 120 - Math.abs(x - (G.x0 + G.x1) / 2) * .4;
      return BOIS.tramer(val * 1.05, val * .78, val * .5, x, y, 1.6);
    }
    if (x === ix0 - 1 || x === ix1 + 1 || y === 159 || y === 312) return C.k;
    if (x === G.x0 + 3 || x === G.x1 - 3 || y === 155) return C.a3;              // liseré néon
    const val = 80 + (fbm(x * .3, y * .05, 2, 61) - .5) * 30 + (x < G.x0 + 3 ? 40 : 0);
    return ecl(BOIS, val * 1.02, val * .62, val * .36, x, y);
  }, (x, y, u, v) => ecl(BOIS, 120, 76, 42, x, y));
  // rideaux de velours ramassés sur les côtés
  for (const [a, b] of [[G.x0 + 10, G.x0 + 17], [G.x1 - 17, G.x1 - 10]]) for (let y = 160; y < 312; y++) for (let x = a; x <= b; x++) {
    const pli = Math.sin((x - a) * 1.3) * .5 + .5;
    t.pt(x, y, ROSE.tramer(80 + pli * 90, 20, 60 + pli * 30, x, y, 2));
  }
  // barre LED et tringle
  t.hl(G.x0 + 18, G.x1 - 18, 160, C.a4); t.hl(G.x0 + 18, G.x1 - 18, 161, C.w1);
  t.hl(G.x0 + 18, G.x1 - 18, 172, C.m8); t.hl(G.x0 + 18, G.x1 - 18, 173, C.m5);
  // cinq vestes de la bande
  const V = [[C.p2, C.p3, C.p4], [C.c1, C.c2, C.c3], [C.a1, C.a2, C.a3], [C.g0, C.g1, C.g2], [C.v2, C.v3, C.v4]];
  for (let i = 0; i < 5; i++) {
    const cx = G.x0 + 30 + i * 17, [c1, c2, c3] = V[i];
    t.pt(cx, 170, C.m7); t.pt(cx, 171, C.m7); t.ligne(cx - 7, 177, cx, 172, C.m7); t.ligne(cx + 7, 177, cx, 172, C.m7);
    forme(t, cx - 9, 176, cx + 9, 238 + (i % 2) * 6, (x, y) => {
      const u = x - cx, v = y - 176, lg = 62 + (i % 2) * 6;
      if (v < 4 && Math.abs(u) > 4 + v * 1.5) return 0;
      if (Math.abs(u) <= 1 && v < 30) return v < 6 ? C.w1 : C.k;          // col, fermeture
      if (v === 30 && Math.abs(u) < 6) return C.k;
      const bord = Math.abs(u) > 6;
      if (bord && v > lg - 18) return 0;
      return u < -4 ? c3 : u > 4 ? c1 : c2;
    });
    // un numéro sur le maillot du milieu
    if (i === 2) texte(t, '7', cx - 1, 198, C.w1);
  }
  // étagère à baskets
  t.rect(G.x0 + 18, 298, G.x1 - G.x0 - 36, 4, C.b6); t.hl(G.x0 + 18, G.x1 - 19, 302, C.k);
  for (let i = 0; i < 4; i++) {
    const x = G.x0 + 22 + i * 22, c = [C.w1, C.p3, C.c3, C.a3][i];
    forme(t, x, 290, x + 14, 297, (xx, yy) => (yy > 295 ? C.w0 : (xx - x) < 6 && yy < 293 ? 0 : c));
  }
  // dessus : boîtes à chapeaux
  forme(t, G.x0 + 14, 112, G.x0 + 44, 136, (x, y) => { const d = Math.hypot((x - G.x0 - 29) / 15, (y - 116) / 4); if (y < 120) return d <= 1 ? C.p4 : 0; return (y - 120) < 14 ? (x < G.x0 + 20 ? C.p4 : C.p3) : C.p2; });
  forme(t, G.x1 - 50, 120, G.x1 - 20, 138, (x, y) => (y < 124 ? C.c4 : x < G.x1 - 44 ? C.c3 : C.c2));
  const s = 'GARDE-ROBE';
  texte(t, s, (G.x0 + G.x1) / 2 - largeurTexte(s) / 2 + 10, 96, C.a3, 1, C.o1);
}
const CASIER = { x0: 2096, x1: 2172, yb: 324 };
function peindreCasier(t) {
  const K = CASIER;
  boite(t, K.x0, K.x1, K.yb, 158, 18, (x, y, u, v) => {
    const cx = (x - K.x0 - 4) % 35, ry = (y - 172) % 46;
    if (y > K.yb - 8) return metal(36, x, y);
    if (y < 172 || x < K.x0 + 4 || x > K.x1 - 4) return metal(90, x, y);
    if (cx === 0 || ry === 0) return C.k;
    let val = 110 - (cx > 31 ? 40 : 0) + (cx < 3 || ry < 2 ? 30 : 0);
    if (ry > 8 && ry < 20 && cx > 8 && cx < 26 && (ry % 3) === 0) val = 30;      // ouïes
    return ecl(METAL, val * .5, val * .72, val * 1.0, x, y);
  }, (x, y) => metal(110, x, y));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const x = K.x0 + 5 + c * 35, y = 173 + r * 46;
    t.rect(x + 10, y + 26, 13, 9, C.k); t.rect(x + 11, y + 27, 11, 7, C.q3);
    texte(t, String(r * 2 + c + 1), x + 15, y + 28, C.k);
    t.rect(x + 28, y + 18, 3, 10, C.m8);
  }
  t.hl(K.x0 + 4, K.x1 - 4, 166, C.c3);
  const s = 'INVENTAIRE';
  texte(t, s, (K.x0 + K.x1) / 2 - largeurTexte(s) / 2, 132, C.c4, 1, C.c1);
}
const PORTES = [{ x0: 2192, x1: 2264, n: 1 }, { x0: 2286, x1: 2358, n: 2 }];
function peindrePorte(t, P) {
  const cx = (P.x0 + P.x1) >> 1;
  forme(t, P.x0, 132, P.x1, SOL - 1, (x, y) => {
    const b = Math.min(x - P.x0, P.x1 - x, y - 132);
    if (b < 6) return metal(b === 1 ? 150 : b === 5 ? 30 : 90, x, y);
    const val = 80 + ((x + y * .6) % 34 < 12 ? 20 : 0) - (x > P.x1 - 10 ? 30 : 0);
    if (y > SOL - 14) return ((x + y) >> 2) & 1 ? C.a3 : C.k;
    return ecl(VIOLET, val * .7, val * .55, val * 1.1, x, y);
  });
  // hublot : la cabine, lumière tamisée, une couchette (au sanctuaire : le cosmos)
  const sanct = P.n === 2;
  for (let y = 162; y <= 202; y++) for (let x = cx - 20; x <= cx + 20; x++) {
    const d = Math.hypot(x - cx, y - 182);
    if (d > 15.5) continue;
    let c;
    if (d > 12) c = d > 15 ? C.k : (x + y < cx + 182 ? (sanct ? C.v4 : C.o5) : (sanct ? C.v2 : C.o3));
    else if (sanct) {
      const v = 30 + Math.max(0, 40 - d * 3);
      c = VIOLET.tramer(v * .7, v * .4, v * 1.3, x, y, 1.5);
    }
    else {
      const v = 120 - (y - 170) * 2;
      c = BOIS.tramer(v, v * .6, v * .4, x, y, 1.5);
      if (y > 186 && y < 191) c = y === 187 ? C.c4 : C.c3;          // la couette
      if (y >= 191) c = C.b2;
      if (x - cx + (y - 182) < -10) c = PAL.teinter(c, C.w1, .3, x, y);
    }
    t.pt(x, y, c);
  }
  // clavier et voyant
  t.rect(P.x1 + 4, 206, 9, 16, C.k); t.rect(P.x1 + 5, 207, 7, 14, C.m4);
  for (let k = 0; k < 3; k++) t.hl(P.x1 + 6, P.x1 + 10, 214 + k * 2, C.m7);
  const s = sanct ? 'SANCTUAIRE' : 'CABINE ' + P.n;
  t.rect(cx - largeurTexte(s) / 2 - 3, 116, largeurTexte(s) + 6, 11, C.k);
  t.rect(cx - largeurTexte(s) / 2 - 2, 117, largeurTexte(s) + 4, 9, C.m2);
  texte(t, s, cx - largeurTexte(s) / 2, 119, C.v4);
}
function portesAnime(t, temps) {
  for (const P of PORTES) {
    const sanct = P.n === 2;
    const on = Math.sin(temps * 2.4 + P.n) > 0;
    t.rect(P.x1 + 6, 208, 5, 4, sanct ? (Math.sin(temps * 3) > 0 ? C.v4 : C.p5) : on ? C.g4 : C.g0);
    if (!sanct) continue;
    // le sanctuaire : des étoiles qui tournent dans le hublot, un liseré qui respire
    const cx = (P.x0 + P.x1) >> 1;
    for (let k = 0; k < 7; k++) {
      const a = temps * (.6 + k * .13) + k * 2.1, r = 3 + (k * 5) % 10;
      const x = Math.round(cx + Math.cos(a) * r), y = Math.round(182 + Math.sin(a) * r * .8);
      t.pt(x, y, k % 3 ? C.w1 : C.p5);
    }
    if (Math.sin(temps * 2) > .2) { t.hl(P.x0 + 2, P.x1 - 2, 133, C.v4); t.hl(P.x0 + 2, P.x1 - 2, SOL - 2, C.v3); }
    t.pt(cx, 182, Math.sin(temps * 5) > 0 ? C.w1 : C.p5);
  }
  // le casier : témoin de synchronisation qui court sur la bande cyan
  const x = CASIER.x0 + 4 + Math.floor((temps * 30) % (CASIER.x1 - CASIER.x0 - 8));
  t.hl(x, x + 6, 166, C.c5);
}
// L'infirmerie
const LIT = { x0: 2404, x1: 2576, yb: 350 };
function peindreInfirmerie(t) {
  // l'enseigne : un cercle et une croix cyan (pas l'emblème de la Croix-Rouge)
  forme(t, 2386, 84, 2410, 108, (x, y) => {
    const d = Math.hypot(x - 2398, y - 96);
    if (d > 12) return 0;
    if ((Math.abs(x - 2398) < 3 && Math.abs(y - 96) < 8) || (Math.abs(y - 96) < 3 && Math.abs(x - 2398) < 8)) return C.c5;
    return d > 10 ? C.c3 : C.c1;
  });
  texte(t, 'INFIRMERIE', 2416, 94, C.c1, 1, C.m8);
  // l'armoire à pharmacie
  forme(t, 2508, 140, 2566, 200, (x, y) => {
    const b = Math.min(x - 2508, 2566 - x, y - 140, 200 - y);
    if (b < 3) return BLANC.tramer(200, 210, 220, x, y);
    if (x === 2537) return C.m6;
    return y % 14 === 0 ? C.m7 : BLANC.tramer(150, 190, 210, x, y, 1.5);
  });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) {
    const x = 2512 + i * 13 + (i > 1 ? 2 : 0), y = 146 + r * 14;
    t.rect(x, y + 4, 4, 8, [C.a3, C.p3, C.g3, C.c3][(r + i) % 4]); t.hl(x, x + 3, y + 3, C.w1);
  }
  // l'écran de surveillance
  forme(t, 2420, 174, 2476, 212, (x, y) => (Math.min(x - 2420, 2476 - x, y - 174, 212 - y) < 3 ? C.m5 : (y % 4 === 0 ? C.g0 : C.k)));
  t.ligne(2448, 212, 2448, 230, C.m6);
  // la potence de perfusion
  ombreEllipse(t, 2594, 336, 10, 2, .5);
  for (let y = 210; y < 334; y++) { t.pt(2594, y, C.m8); t.pt(2595, y, C.m6); }
  t.hl(2586, 2603, 334, C.m6); t.hl(2584, 2605, 335, C.k);
  t.hl(2586, 2603, 210, C.m7);
  forme(t, 2589, 212, 2601, 230, (x, y) => (y > 226 ? C.m7 : (x === 2590 ? C.c5 : y > 220 ? C.c3 : C.c4)));
  for (let k = 0; k < 40; k++) { const x = Math.round(2595 - k * 1.1), y = Math.round(231 + k * .8 + Math.sin(k / 6) * 2); t.pt(x, y, C.c4); }
  // le lit médical
  const L = LIT;
  ombreEllipse(t, (L.x0 + L.x1) >> 1, L.yb + 1, (L.x1 - L.x0) / 2 + 6, 5, .65);
  for (const x of [L.x0 + 12, L.x1 - 14]) { t.rect(x, L.yb - 8, 3, 6, C.m6); forme(t, x - 2, L.yb - 3, x + 4, L.yb, () => C.k, 0); }
  forme(t, L.x0 + 4, 262, L.x1 - 4, L.yb - 6, (x, y) => {
    const u = (x - L.x0) / (L.x1 - L.x0);
    if (y >= 330) return BLANC.tramer(180 - (y - 330) * 6, 190 - (y - 330) * 6, 210, x, y);         // cadre
    if (y >= 314) return BLANC.tramer(200 - (y - 314) * 3, 215, 230, x, y);                        // flanc du matelas
    // dessus : drap, couverture repliée
    if (u < .4) return BLANC.tramer(206 - (y - 262) * .5, 218 - (y - 262) * .4, 236, x, y, 3);
    if (u < .43) return u < .415 ? C.w1 : C.m7;
    const pli = Math.sin((y - 262) * .35 + u * 6) * .5 + .5;
    return CYAN.tramer(30 + pli * 50, 130 + pli * 60, 150 + pli * 50, x, y, 1.8);
  });
  // l'oreiller
  forme(t, L.x0 + 12, 272, L.x0 + 50, 300, (x, y) => {
    const pu = (x - L.x0 - 31) / 19, pv = (y - 286) / 14;
    const q = Math.abs(pu) ** 4 + Math.abs(pv) ** 4;
    if (q > 1) return 0;
    if (Math.abs(pu) < .5 && Math.abs(pv) < .3) return C.w0;
    return pv < -.2 || pu < -.6 ? C.w1 : pv > .5 ? C.m8 : C.w0;
  }, C.m6);
  // tête et pied de lit
  forme(t, L.x0, 236, L.x0 + 9, L.yb - 4, (x, y) => (y < 240 ? C.m8 : x < L.x0 + 3 ? C.m8 : C.m6));
  forme(t, L.x1 - 9, 282, L.x1, L.yb - 4, (x, y) => (y < 286 ? C.m8 : x < L.x1 - 6 ? C.m8 : C.m6));
  // hublot de l'infirmerie
  hublot(t, 2602, 128, 18);
}
function ecg(t, temps) {
  const x0 = 2424, x1 = 2472, y0 = 194;
  const tete = (temps * 40) % (x1 - x0);
  for (let i = 0; i < x1 - x0; i++) {
    const ph = (i - tete + 400) % 24;
    let dy = 0;
    if (ph > 6 && ph < 8) dy = -3; else if (ph >= 8 && ph < 9) dy = -11; else if (ph >= 9 && ph < 10) dy = 6; else if (ph >= 13 && ph < 16) dy = -2;
    const ag = (tete - i + 400) % (x1 - x0);
    if (ag < 3) continue;
    t.pt(x0 + i, y0 + dy, ag < 14 ? C.g5 : C.g4);
  }
  t.pt(x0 + 2, 178, Math.floor(temps * 1.6) % 2 ? C.r3 : C.r1);
  texte(t, '72', x1 - 10, 178, C.g4);
}

// ---------------------------------------------------------------------------
// LA SALLE DES MOTEURS
// ---------------------------------------------------------------------------
const REAC = { x: 2782, r: 36, y0: 76, y1: 292 };
let COEUR = null;
function peindreMoteurs(t) {
  const R = REAC;
  // gros tuyaux verticaux contre le mur
  for (const [x, w] of [[2684, 16], [2842, 12]]) for (let y = PLAF; y < SOL; y++) for (let k = 0; k < w; k++) {
    const u = (k - w / 2) / (w / 2);
    let v = k === 0 || k === w - 1 ? 14 : 70 + (1 - u * u) * 90 - u * 40;
    if ((y - PLAF) % 64 < 4) v *= (y - PLAF) % 64 === 0 ? .5 : 1.3;
    t.pt(x + k, y, ecl(LAITON, v * 1.1, v * .7, v * .4, x + k, y));
  }
  // volant de vanne sur le gros tuyau
  forme(t, 2680, 186, 2704, 210, (x, y) => {
    const d = Math.hypot(x - 2692, y - 198);
    if (d > 12) return 0;
    if (d > 9) return x + y < 2692 + 198 ? C.r3 : C.r2;
    if (Math.abs(x - 2692) < 2 || Math.abs(y - 198) < 2) return C.r2;
    return d < 3 ? C.m7 : 0;
  });
  // manomètres
  for (const [x, y] of [[2722, 130], [2722, 168]]) {
    forme(t, x - 10, y - 10, x + 10, y + 10, (xx, yy) => {
      const d = Math.hypot(xx - x, yy - y);
      if (d > 10) return 0;
      if (d > 8) return C.o3;
      if (d > 7 && Math.atan2(yy - y, xx - x) > .3 && Math.atan2(yy - y, xx - x) < 1.2) return C.r3;
      return C.q3;
    });
    t.hl(x - 12, x - 11, y, C.o3);
  }
  // panneau DANGER
  forme(t, 2700, 232, 2738, 250, (x, y) => (Math.min(x - 2700, 2738 - x, y - 232, 250 - y) < 2 ? C.k : C.a3));
  texte(t, 'DANGER', 2719 - largeurTexte('DANGER') / 2, 239, C.k);
  // fond de la coque, tout au bout : couples arrondis
  for (let y = PLAF; y < SOL; y++) for (let x = 2860; x < W; x++) {
    const s = (x - 2860) / 20;
    let v = 70 - s * 40;
    if ((Math.round((y - 160) * (1 + s * .5)) % 26 + 26) % 26 < 2) v *= .5;
    t.pt(x, y, x === 2860 ? C.k : metal(v, x, y));
  }
  // conduit du réacteur vers le plafond
  for (let y = 0; y < 56; y++) for (let x = R.x - 14; x <= R.x + 14; x++) {
    const u = (x - R.x) / 14;
    let v = 60 + (1 - u * u) * 100 - u * 40;
    if (Math.abs(u) > .93) v = 14;
    if (y % 18 < 3) v *= 1.3;
    t.pt(x, y, ecl(LAITON, v * 1.1, v * .72, v * .4, x, y));
  }
  // socle : marches rondes, bandes de danger
  forme(t, R.x - 70, 312, R.x + 70, 348, (x, y) => {
    const u = (x - R.x) / 70;
    if (Math.abs(u) > 1) return 0;
    const ytop = 322 - 10 * Math.sqrt(1 - u * u), yfront = 322 + 10 * Math.sqrt(1 - u * u);
    if (y < ytop || y > yfront + 16) return 0;
    if (y <= yfront) {
      const d = Math.hypot(u, (y - 322) / 10);
      return d > .86 ? (((x >> 2) + (y >> 1)) & 1 ? C.a3 : C.k) : metal(110 - d * 40, x, y);
    }
    return metal(70 + (1 - u * u) * 50 - u * 30 - (y - yfront) * 2, x, y);
  });
  // la cuve : capots haut et bas, verre, bagues
  forme(t, R.x - R.r - 8, 52, R.x + R.r + 8, 76, (x, y) => {
    const u = (x - R.x) / (R.r + 8);
    if (Math.abs(u) > 1) return 0;
    if (y < 58) return Math.abs(u) < Math.sqrt(1 - ((y - 58) / 6) ** 2) ? metal(160, x, y) : 0;
    return metal((y === 74 || y === 75 ? 40 : 80) + (1 - u * u) * 80 - u * 40, x, y);
  });
  forme(t, R.x - R.r - 8, R.y1, R.x + R.r + 8, 318, (x, y) => {
    const u = (x - R.x) / (R.r + 8);
    if (Math.abs(u) > 1) return 0;
    return metal((y === R.y1 ? 150 : 76) + (1 - u * u) * 80 - u * 40, x, y);
  });
  const coeur = [];
  for (let y = R.y0; y < R.y1; y++) for (let x = R.x - R.r; x <= R.x + R.r; x++) {
    const u = (x - R.x) / R.r;
    const bague = [126, 184, 242].some(b => Math.abs(y - b) < 4);
    if (bague) {
      const v = (Math.abs(y - [126, 184, 242].find(b => Math.abs(y - b) < 4)) > 2 ? 40 : 160) + (1 - u * u) * 60 - u * 50;
      t.pt(x, y, ecl(LAITON, v * 1.2, v * .8, v * .35, x, y));
      continue;
    }
    if (Math.abs(u) > .95) { t.pt(x, y, C.k); continue; }
    coeur.push(y * W + x, x - R.x, y);
  }
  COEUR = Int32Array.from(coeur);
  coeurReacteur(t, 0);
  // reflets fixes du verre
  for (let y = R.y0 + 4; y < R.y1 - 4; y++) if (![126, 184, 242].some(b => Math.abs(y - b) < 5)) { t.pt(R.x - 26, y, C.w1); t.pt(R.x - 25, y, C.c4); t.pt(R.x + 28, y, C.p4); }
  // tuyaux de la cuve vers le mur
  for (const [y, xa, xb] of [[104, 2700, R.x - R.r], [270, R.x + R.r, 2842]]) for (let x = xa; x < xb; x++) for (let k = -4; k <= 4; k++) {
    const v = Math.abs(k) === 4 ? 14 : 70 + (1 - (k / 4) ** 2) * 90 + k * 8;
    t.pt(x, y + k, ecl(LAITON, v * 1.1, v * .7, v * .4, x, y + k));
  }
  halo(t, R.x, 184, 160, 180, C.p3, .22);
  halo(t, R.x, 330, 140, 40, C.c3, .2);
}
const RAMPE_COEUR = ['s2', 'v1', 'v2', 'v3', 'p2', 'p3', 'p4', 'c4', 'c5', 'w1'].map(n => C[n]);
function coeurReacteur(t, temps) {
  const R = REAC, L = COEUR, px = t.px, pouls = .78 + .22 * Math.sin(temps * 3.2) + .08 * Math.sin(temps * 11);
  for (let i = 0; i < L.length; i += 3) {
    const p = L[i], dx = L[i + 1], y = L[i + 2], x = R.x + dx;
    const u = dx / R.r;
    const tor = Math.sin(y * .11 - temps * 5 + u * 3) * .5 + .5;
    let k = Math.exp(-(u * u) * 6) * pouls + tor * .22 * (1 - Math.abs(u)) + .12;
    if (Math.abs(dx) < 3 + Math.sin(y * .07 + temps * 3) * 2) k += .35;
    k = Math.min(.999, k);
    const f = k * (RAMPE_COEUR.length - 1), i0 = f | 0;
    px[p] = RAMPE_COEUR[bayer(x, y) < f - i0 ? Math.min(RAMPE_COEUR.length - 1, i0 + 1) : i0];
  }
}
function moteursAnime(t, temps) {
  coeurReacteur(t, temps);
  // aiguilles des manomètres
  for (const [x, y, ph] of [[2722, 130, 0], [2722, 168, 2]]) {
    const a = -2.4 + 1.6 + Math.sin(temps * 2.1 + ph) * .5 + Math.sin(temps * 13 + ph) * .08;
    for (let k = 1; k < 7; k++) t.pt(Math.round(x + Math.cos(a) * k), Math.round(y + Math.sin(a) * k), C.k);
    t.pt(x, y, C.r2);
  }
  // jets de vapeur aux joints
  for (const [sx, sy, dir, ph] of [[2700, 96, 1, 0], [2840, 236, -1, 1.7], [2794, 50, 1, .9]]) {
    for (let i = 0; i < 9; i++) {
      const q = ((temps * .7 + ph + i / 9) % 1.6) / 1.6;
      const x = Math.round(sx + dir * q * 34 + Math.sin(temps * 3 + i) * q * 3), y = Math.round(sy - q * 26 - q * q * 10);
      const r = 1 + Math.round(q * 4), k = .5 * (1 - q);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r && ((x + dx + y + dy) & 1)) t.teinte(x + dx, y + dy, PAL, C.w0, k);
    }
  }
  // éclair dans la cuve, de temps en temps
  const cyc = Math.floor(temps / 2.3), u = temps - cyc * 2.3;
  if (u < .12) {
    let x = REAC.x, y = REAC.y0 + 6;
    while (y < REAC.y1 - 6) { x = Math.max(REAC.x - 30, Math.min(REAC.x + 30, x + Math.round((hacher(cyc, y, 79) - .5) * 8))); if (![126, 184, 242].some(b => Math.abs(y - b) < 4)) t.pt(x, y, C.w1); y++; }
  }
}

// ---------------------------------------------------------------------------
// Le sol : tôles dans le cockpit et les quartiers, parquet chaud dans le
// salon, caillebotis chez les moteurs. Les rangées s'élargissent vers nous.
// ---------------------------------------------------------------------------
const RANG = new Int16Array(H), RANGJ = new Int16Array(H), RANGH = new Int16Array(H);
(function () { let y = SOL, k = 0; while (y < H) { const h = Math.round(10 + 8 * (y - SOL) / (H - SOL)); for (let j = 0; j < h && y + j < H; j++) { RANG[y + j] = k; RANGJ[y + j] = j; RANGH[y + j] = h; } y += h; k++; } })();
const SEUILS = [[936, 984], [1896, 1944], [2624, 2672]];
function peindreSol(t) {
  for (let y = SOL; y < COUPE; y++) {
    const k = RANG[y], jy = RANGJ[y], rh = RANGH[y];
    const prof = (y - SOL) / (COUPE - SOL);
    for (let x = 0; x < W; x++) {
      let c;
      const seuil = SEUILS.find(([a, b]) => x >= a - 2 && x <= b + 2);
      lum(LSOL, x, y);
      let lr = LR, lg = LG, lb = LB;
      const assombri = (y - SOL < 14 ? .55 + .45 * (y - SOL) / 14 : 1) * (1 - lisse(.75, 1, prof) * .25);
      if (seuil) {
        // seuil : plaque d'acier striée bordée de laiton, un filet de lumière au milieu
        const [a, b] = seuil, m = (a + b) >> 1;
        let v;
        if (x === a - 2 || x === b + 2) v = 14;
        else if (x === a - 1 || x === b + 1 || x === a || x === b) { c = ecl(LAITON, 220 * assombri, 150 * assombri, 60 * assombri, x, y, 2, LSOL); t.px[y * W + x] = c; continue; }
        else if (Math.abs(x - m) < 1.5) { t.px[y * W + x] = y & 1 ? C.c3 : C.c2; continue; }
        else v = 84 + (((x + (y >> 1)) % 6) < 2 ? 22 : 0) - (jy === rh - 1 ? 30 : 0);
        v *= assombri;
        t.px[y * W + x] = METAL.tramer(v * .55 * lr, v * .64 * lg, v * 1.02 * lb, x, y, 2);
        continue;
      }
      if (x >= 984 && x < 1896) {
        // parquet : lames de longueur variable, fil du bois, vernis
        const L = 90 + Math.floor(hacher(k, 0, 80) * 70), off = Math.floor(hacher(k, 1, 80) * L);
        const id = Math.floor((x + off) / L), jx = (x + off) % L;
        let v = 112 + (hacher(id, k, 81) - .5) * 34 + (bruit(x * .05 + id * 7.3, y * .55, 82) - .5) * 34 + (bruit(x * .5, y * 2, 83) - .5) * 10;
        if (jy === rh - 1 || jx === 0) v = 24;
        else if (jy === 0 || jx === 1) v += 22;
        v *= assombri;
        c = BOIS.tramer(v * 1.0 * lr, v * .6 * lg, v * .34 * lb, x, y, 2.2);
      } else if (x >= 2674) {
        // caillebotis : barreaux d'acier sur un vide sombre où monte la lueur du réacteur
        const gx = (x - 2674) % 11;
        if (gx < 2 || jy < 2 || jy === rh - 1) {
          let v = (gx === 0 || jy === 0 ? 118 : jy === rh - 1 ? 40 : 82) * assombri;
          c = METAL.tramer(v * .55 * lr, v * .64 * lg, v * 1.02 * lb, x, y, 2);
        } else {
          const g = Math.exp(-(((x - REAC.x) / 120) ** 2) - (((y - 350) / 110) ** 2));
          c = PAL.teinter(jy === 2 ? C.k : C.m0, C.p2, g * .9, x, y);
          if (g > .5 && jy === 2) c = PAL.teinter(c, C.p3, .5, x, y);
        }
      } else {
        // tôles : un pavage de grandes plaques, joints fins, rivets aux coins
        // dalles carrées alignées (trois rangées de profondeur), en damier très doux
        const quart = x >= 1944;
        const pk = Math.floor(k / 3), kk = k % 3, pw = 96, id = Math.floor(x / pw), jx = x % pw;
        const jpy = jy + (kk > 0 ? RANGH[Math.max(SOL, y - jy - 1)] : 0) + (kk > 1 ? RANGH[Math.max(SOL, y - jy - 1 - RANGH[Math.max(SOL, y - jy - 1)])] : 0);
        const damier = (id + pk) & 1;
        let v = 76 + damier * 12 + (hacher(id, pk, 85) - .5) * 8 + (bruit(x * .03, y * .1, 86) - .5) * 10;
        const haut = kk === 0 && jy === 0, bas = kk === 2 && jy === rh - 1;
        if (jx === 0 || bas) v *= .42;
        else if (jx === 1 || haut) v += 18;
        else if (jx === pw - 1 || (kk === 2 && jy === rh - 2)) v -= 12;
        if ((jx === 5 || jx === pw - 6) && (jpy === 3 || (kk === 2 && jy === rh - 5))) v += 46;
        if (quart && damier && !(jx < 4 || jx > pw - 4 || haut || bas)) {
          // larmes de tôle : petits traits en chevrons
          const lx = Math.floor(x / 7), ly = Math.floor(jpy / 4);
          if ((x % 7) < 3 && (jpy % 4) === 1 && ((lx + ly) & 1)) v += 16;
        }
        if (!quart && !damier && hacher(id, pk, 88) < .3 && jx > 30 && jx < 66 && kk === 1 && jy > 1 && jy < rh - 2 && (x % 4) < 2) v *= .6;   // grille de soufflage
        v *= assombri;
        c = METAL.tramer(v * .55 * lr, v * .64 * lg, v * 1.02 * lb, x, y, 2);
      }
      t.px[y * W + x] = c;
    }
  }
  // le logo du club peint sur le parquet
  logoSol(t, 1440, 466);
  // trappe de maintenance dans le cockpit
  forme(t, 470, 488, 560, 518, (x, y) => {
    const b = Math.min(x - 470, 560 - x, y - 488, 518 - y);
    if (b < 3) return ((x + y) >> 2) & 1 ? C.a3 : C.k;
    if (b === 3) return C.k;
    if (y === 503 && x > 500 && x < 530) return C.m7;
    return 0;
  }, 0);
  // balisage lumineux au sol du cockpit et des quartiers
  for (const [a, b] of [[60, 930], [1950, 2620]]) for (let x = a; x < b; x += 24) { t.rect(x, 552, 6, 2, C.c3); t.hl(x + 1, x + 4, 552, C.c5); for (let dx = -6; dx < 12; dx++) t.teinte(x + dx, 554, PAL, C.c3, .25); }
  // tranche du pont, en bas
  for (let y = COUPE; y < H; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y === COUPE) c = C.m6; else if (y === COUPE + 1) c = C.k;
    else if (y === COUPE + 7 || y === COUPE + 8) c = y === COUPE + 7 ? C.c3 : C.c2;
    else c = (x + y) % 6 < 2 ? C.m3 : C.m1;
    if (x % 160 < 6 && y > COUPE + 1 && (y < COUPE + 7 || y > COUPE + 8)) c = x % 160 === 0 ? C.m5 : C.m3;
    t.px[y * W + x] = c;
  }
}
function logoSol(t, cx, cy) {
  const rx = 112, ry = 34;
  for (let y = cy - ry - 2; y <= cy + ry + 2; y++) for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
    if (d > 1) continue;
    const use = fbm(x * .08, y * .2, 3, 87);
    const disc = Math.hypot((x - cx - 20) / 36, (y - cy + 2) / 11) <= 1.12;
    if (use < (disc ? .2 : .33)) continue;          // la peinture est usée par les semelles
    let cible = 0, k = 0;
    if (d > .9) { cible = C.p3; k = .6; }
    else if (d > .76 && d <= .82) { cible = C.c3; k = .5; }
    else if (d <= .76) {
      // un disque en vol, vu de biais, et ses traits de vitesse
      const dd = Math.hypot((x - cx - 20) / 36, (y - cy + 2) / 11);
      if (dd <= 1) { cible = dd > .78 ? C.c4 : dd < .4 ? C.p5 : C.p4; k = .75; }
      else if (dd <= 1.12 && y > cy + 2) { cible = C.k; k = .4; }
      else if (x < cx - 20 && x > cx - 80 && [cy - 7, cy - 1, cy + 5].some((l, i) => Math.abs(y - l) < 1.1 && x > cx - 80 + i * 10) && (x + y) % 11 > 1) { cible = C.c4; k = .6; }
    }
    if (k) t.teinte(x, y, PAL, cible, k);
  }
}

// ---------------------------------------------------------------------------
// Le vernis : le sol nu reflète ce qui est au-dessus de lui (mur, machines),
// un peu, et de moins en moins loin du mur.
// ---------------------------------------------------------------------------
function reflets(t, solNu) {
  for (let y = SOL + 1; y < SOL + 90; y++) {
    const ys = SOL - (y - SOL) - 1, k0 = Math.exp(-(y - SOL) / 34);
    if (ys < PLAF) break;
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (t.px[i] !== solNu[i]) continue;
      const bois = x >= 984 && x < 1896, grille = x >= 2674;
      if (grille) continue;
      const k = k0 * (bois ? .2 : .26);
      const c = t.px[ys * W + x];
      t.teinte(x, y, PAL, c, k);
    }
  }
}

// ---------------------------------------------------------------------------
// L'espace derrière la baie : trois plans d'étoiles, une comète
// ---------------------------------------------------------------------------
const ETOILES = [];
for (let i = 0; i < 150; i++) ETOILES.push([i % 3, hacher(i, 0, 90), BAIE.vy0 + Math.floor(hacher(i, 1, 90) * (BAIE.vy1 - BAIE.vy0)), hacher(i, 2, 90)]);
function etoiles(t, temps) {
  const x0 = 30, span = BAIE.vx1 - x0, vit = [4, 10, 24];
  for (const [l, bx, y, h] of ETOILES) {
    const x = x0 + Math.floor((bx * span + temps * vit[l]) % span);
    const m = masque(x, y);
    if (!m || Math.hypot(x - PLA.x, y - PLA.y) <= PLA.r + 1) continue;
    const c = l === 0 ? (h < .5 ? C.s4 : C.m5) : l === 1 ? (h < .5 ? C.m7 : C.m6) : C.w1;
    t.pt(x, y, m === 2 ? PAL.teinter(c, C.c4, .15, x, y) : c);
    if (l === 2) { const xa = x - 1; if (masque(xa, y)) t.pt(xa, y, C.m7); if (masque(x - 2, y)) t.pt(x - 2, y, C.m4); }
    if (l === 1 && h > .85 && masque(x, y - 1)) { t.pt(x, y - 1, C.m5); t.pt(x, y + 1, C.m5); t.pt(x - 1, y, C.m5); t.pt(x + 1, y, C.m5); }
  }
}
function comete(t, temps) {
  const P = 13, q = (temps % P) / 2.4;
  if (q >= 1) return;
  const cyc = Math.floor(temps / P);
  const ya = 62 + Math.floor(hacher(cyc, 0, 91) * 40);
  const hx = 560 - q * 500, hy = ya + q * 120, dx = 500, dy = 120, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
  for (let k = 0; k < 72; k++) {
    const x = Math.round(hx + ux * k), y = Math.round(hy + uy * k);
    if (Math.hypot(x - PLA.x, y - PLA.y) <= PLA.r + 1) continue;
    const c = k < 3 ? C.w1 : k < 12 ? C.c5 : k < 30 ? (bayer(x, y) < .7 ? C.c4 : C.c3) : (bayer(x, y) < (72 - k) / 45 ? C.c2 : 0);
    if (c && masque(x, y)) t.pt(x, y, c);
    if (k < 24 && masque(x, y - 1)) t.pt(x, y - 1, k < 8 ? C.c4 : bayer(x, y - 1) < (24 - k) / 24 ? C.c3 : C.c2);
    if (k < 10 && masque(x, y + 1)) t.teinte(x, y + 1, PAL, C.c4, .5 - k * .04);
  }
  for (let dy = -6; dy <= 6; dy++) for (let dx = -8; dx <= 8; dx++) {
    const x = Math.round(hx) + dx, y = Math.round(hy) + dy, d = Math.hypot(dx / 8, dy / 6);
    if (d < 1 && masque(x, y) && Math.hypot(x - PLA.x, y - PLA.y) > PLA.r + 1) t.teinte(x, y, PAL, C.c4, .5 * (1 - d) * (1 - d));
  }
}

// ---------------------------------------------------------------------------
// Assemblage
// ---------------------------------------------------------------------------
let FOND = null;
function peindreFond() {
  viderListes();
  construireLumiere();
  texturePlanete();
  const t = new Toile(W, H);
  peindrePlafond(t);
  peindreMur(t);
  peindreBaie(t);
  PLANETE = disque(PLA.x, PLA.y, PLA.r, (x, y) => masque(x, y) > 0);
  GLOBE = disque(680, 302, 22, () => true);
  // halo d'atmosphère autour d'Aeroworld
  for (let y = PLA.y - PLA.r - 8; y <= PLA.y + PLA.r + 8; y++) for (let x = PLA.x - PLA.r - 8; x <= PLA.x + PLA.r + 8; x++) {
    const d = Math.hypot(x - PLA.x, y - PLA.y) - PLA.r;
    if (d > 0 && d < 8 && masque(x, y)) t.teinte(x, y, PAL, C.e3, .45 * (1 - d / 8) * (.6 + .4 * ((PLA.x - x) + (PLA.y - y)) / (PLA.r * 1.4)));
  }
  planete(t, 0);
  // sol, puis tout ce qui se pose dessus
  peindreSol(t);
  const solNu = new Uint32Array(t.px);
  for (const K of CLOISONS) peindreCloison(t, K);
  peindreMurCockpit(t);
  peindreConsole(t);
  peindreDeco(t);
  peindrePanneau(t);
  peindreRatelier(t);
  peindreCaisses(t);
  peindreSous(t);
  peindreMurNom(t);
  peindreTrophees(t);
  for (const x of [1300, 1580]) peindreSuspension(t, x);
  peindreCuisine(t);
  peindreGardeRobe(t);
  peindreCasier(t);
  for (const P of PORTES) peindrePorte(t, P);
  peindreInfirmerie(t);
  peindreMoteurs(t);
  reflets(t, solNu);
  // meubles au milieu du sol (après les reflets : ils ne se reflètent pas eux-mêmes)
  for (const [x, n] of [[210, 1], [400, 2]]) siege(t, x, n);
  peindreTable(t);
  peindreCanape(t);
  // bords de l'image : un peu de pénombre en haut, en bas et aux deux bouts
  for (let y = 0; y < H; y++) {
    const ky = lisse(.75, 1.05, Math.abs(y - 300) / 300) * .35;
    for (let x = 0; x < W; x++) {
      const kx = lisse(.9, 1, Math.abs(x - W / 2) / (W / 2)) * .4;
      const k = Math.max(ky, kx);
      if (k > .05) t.teinte(x, y, PAL, C.m0, k);
    }
  }
  FOND = t;
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    etoiles(t, temps);
    planete(t, temps);
    comete(t, temps);
    scintille(t, temps);
    consoles(t, temps);
    holo(t, temps);
    decoAnime(t, temps);
    caissesAnime(t, temps);
    sousAnime(t, temps);
    cuisineAnime(t, temps);
    portesAnime(t, temps);
    ecg(t, temps);
    moteursAnime(t, temps);
    return t;
  }
  return { image };
}

// ---------------------------------------------------------------------------
// Pour vaisseau_zord.js (le vaisseau d'après le chapitre 10) : les mêmes
// meubles, à la même place, posés dans une autre coque. Rien ici ne change le
// rendu de ce vaisseau-ci. Les listes d'animation (voyants, ampoules, hublots)
// se vident avant chaque peinture : les deux vaisseaux les remplissent pareil.
// ---------------------------------------------------------------------------
function viderListes() {
  VOYANTS.length = HUBLOTS.length = BULBES.length = 0;
  // les palettes gardent la première teinte demandée : on repart à neuf, pour ne rien devoir à l'autre vaisseau
  for (const P of [PAL, METAL, BOIS, LAITON, CYAN, ROSE, VIOLET, VERT, ESPACE, BLANC, CREME]) { P.memo.clear(); P.memoTeinte.clear(); P.caches.clear(); P._cible = -1; }
}
export const ATELIER = {
  PAL, C, PORTES, TEX, TW, TH, LUMS, SEUILS,
  halos(v) { HALOS = v; },
  viderListes, construireLumiere, texturePlanete, disque,
  preparerGlobe() { GLOBE = disque(680, 302, 22, () => true); },
  peindreMurCockpit, peindreConsole, peindreDeco, peindrePanneau, peindreRatelier, peindreCaisses, peindreSous, peindreMurNom,
  peindreTrophees, peindreSuspension, peindreCuisine, peindreGardeRobe, peindreCasier, peindrePorte, peindreInfirmerie, peindreMoteurs,
  siege, peindreTable, peindreCanape, logoSol, ombrePied, ombreEllipse, texte, largeurTexte,
  // ce qui bouge, dans l'ordre où image() le pose
  animer(t, temps) {
    scintille(t, temps); consoles(t, temps); holo(t, temps); decoAnime(t, temps); caissesAnime(t, temps); sousAnime(t, temps);
    cuisineAnime(t, temps); portesAnime(t, temps); ecg(t, temps); moteursAnime(t, temps);
  }
};
