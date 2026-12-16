// ---------------------------------------------------------------------------
// LE BEFFROI ÉTERNEL — chapitre 2, salle 6 : le combat final, au sommet.
//
// LUMIÈRE (déclarée d'abord) :
//  - la nuit d'orage : un ciel noir-violet, des nuages lourds qui ne laissent
//    passer que les éclairs (un éclair = tout le décor blanchit d'un coup) ;
//  - derrière la grande cloche, le Susano de la Fricadelle : une lueur ROSE
//    surnaturelle qui monte du fond et vient de derrière l'arche. Elle éclaire
//    le dessous des nuages, le bord droit de chaque pierre, la cloche, et
//    rosit les flaques de la terrasse ;
//  - tout en bas, la ville des corons : de minuscules lumières chaudes dans la
//    brume, les terrils en silhouette sur l'horizon rosé ;
//  - une seule lumière chaude sur la terrasse : la friterie (absurde).
//
// MATIÈRES : grès gris-beige du beffroi en assises taillées, bronze de la
// cloche (vert-de-gris aux épaules), chêne noirci du joug, ardoise, dalles
// de la terrasse luisantes de pluie, tôle et néon de la friterie.
//
// Plan : ciel et ville 0-255, arche de la cloche au centre (x 300-660),
// balustrade de pierre à jours 250-292 de part et d'autre, terrasse où l'on
// se bat 292-600. Pas de sortie.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
const YB = 292;            // bord arrière de la terrasse
const YH = -260;
const HORIZON = 178;

const PAL = new Palette({
  // Ciel d'orage, brume
  v0: '#0c0a12', v1: '#151220', v2: '#1f1a2e', v3: '#2b243c', v4: '#3a314e', v5: '#4c4062', v6: '#625478', v7: '#7e6e94', v8: '#a090b4', v9: '#cbbfdc',
  // Rose du Susano
  r0: '#3a1430', r1: '#5e1d4a', r2: '#8e2a6c', r3: '#c43c92', r4: '#ff5fb8', r5: '#ff9ad4', r6: '#ffd6ee',
  // Pierre du beffroi
  p0: '#15121a', p1: '#221d26', p2: '#312a34', p3: '#433a44', p4: '#574d55', p5: '#6e6269', p6: '#887a80', p7: '#a49498',
  // Bronze, vert-de-gris
  z0: '#1e1208', z1: '#3a2410', z2: '#5e3c1a', z3: '#8a5a28', z4: '#b87e3a', z5: '#e0aa5a', z6: '#ffd890',
  n1: '#1e4a44', n2: '#2e6e62', n3: '#4a9a86',
  // Bois du joug, fer
  b0: '#140c08', b1: '#24160e', b2: '#3a2416', b3: '#563622',
  // Lumières chaudes de la ville et de la friterie
  l0: '#4a2c10', l1: '#8a4e18', l2: '#c97d26', l3: '#f0aa3c', l4: '#ffd677', l5: '#fff1c2',
  // Ardoise, sol
  s0: '#0d0c13', s1: '#16141d', s2: '#1f1c28', s3: '#2a2634', s4: '#373242', s5: '#463f52', s6: '#585064', s7: '#6e6478',
  // Friterie : tôle rouge, néon, enseigne
  x1: '#6a1418', x2: '#a8222a', x3: '#d8443c', c1: '#c9c1a8', c2: '#efe8d4',
  w: '#f6f2ff', k: '#060509'
});
const C = PAL.c;
const CIEL = PAL.sous(['v0', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'r0', 'r1', 'r2', 'r3']);
const PIERRE = PAL.sous(['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7']);
const BRONZE = PAL.sous(['z0', 'z1', 'z2', 'z3', 'z4', 'z5', 'z6', 'n1', 'n2', 'n3']);
const SOL = PAL.sous(['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7']);
const CHAUD = PAL.sous(['l0', 'l1', 'l2', 'l3', 'l4', 'l5']);
const ROSE = PAL.sous(['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6']);

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const r8 = c => c & 255, v8 = c => (c >>> 8) & 255, b8 = c => (c >>> 16) & 255;

function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c)) * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
function solXZ(x, y) { const D = y - YH; return [(x - 480) * 852 / D, 51000 / D]; }
function halo(t, cx, cy, r, cible, k, ey = 1.1) {
  for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(H, cy + r); y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}

// La lueur rose : maximale derrière la cloche, elle décroît avec la distance.
const SUS = { x: 480, y: 170 };
function rose(x, y) {
  const d = Math.hypot((x - SUS.x) / 1.5, (y - SUS.y) * 1.1);
  return Math.exp(-d / 210);
}

// La pierre de taille : assises régulières, joints, chaque bloc sa teinte,
// coulures noires, et le liseré rose sur l'arête droite (le Susano est
// derrière, un peu à droite de chaque pierre vue d'ici).
function pierre(x, y, lum, bw = 22, bh = 11, graine = 1, rosee = 1) {
  const ry = Math.floor(y / bh), off = (ry & 1) ? (bw >> 1) : 0;
  const rx = Math.floor((x + off) / bw);
  const jx = (x + off) - rx * bw, jy = y - ry * bh;
  const h = hacher(rx, ry, graine);
  const crasse = fbm(x * .05, y * .015, 3, graine + 9);
  let l = (92 + (h - .5) * 26) * lum * (1.15 - crasse * .6);
  if (jy === bh - 1 || jx === bw - 1) l *= .45;
  else if (jy === 0) l *= 1.15;
  else if (jx === 0) l *= 1.1;
  if (fbm(x * .4, y * .4, 1, graine + 3) > .78) l *= .8;            // grain, éclats
  const kr = rose(x, y) * rosee * (jx >= bw - 4 && jx < bw - 1 ? 1 : .35);
  return [l + kr * 90, l * .9 + kr * 20, l * 1.02 + kr * 60];
}

let FOND = null, FLASH = null;
const LUMIERES = [];
let FLAQUE = null;

// ---------------------------------------------------------------------------
// Le ciel d'orage : de lourds rouleaux de nuages, sombres en haut, éclairés
// de rose par en dessous ; les terrils et la ville tout en bas.
// ---------------------------------------------------------------------------
function peindreCiel(t) {
  for (let y = 0; y < 262; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x * .005 + y * .006, y * .022, 5, 11);
    const m = fbm(x * .018 - y * .01, y * .05, 3, 12);
    let l = 16 + (n - .4) * 70 + (m - .5) * 20 + lisse(40, HORIZON, y) * 22;
    // ventres des nuages : bords bas éclairés par la lueur rose
    const ventre = Math.max(0, fbm(x * .005 + (y + 6) * .006, (y + 6) * .022, 5, 11) - n);
    const kr = rose(x, y) * (1.1 + ventre * 12);
    let r = l * .9 + kr * 120, g = l * .8 + kr * 18, b = l * 1.3 + kr * 80;
    t.px[y * W + x] = CIEL.tramer(r, g, b, x, y, 1.5);
  }
}
function peindreLointain(t) {
  // Terrils en silhouette sur l'horizon, liseré rose au sommet
  const TER = [[90, 150, 46], [250, 100, 30], [700, 130, 40], [880, 160, 52], [520, 90, 22]];
  for (const [cx, demi, haut] of TER) {
    for (let x = cx - demi; x <= cx + demi; x++) {
      const u = Math.abs(x - cx) / demi, top = Math.round(HORIZON - haut * Math.pow(1 - u, 1.3) + fbm(x * .1, 2, 2, cx) * 3);
      for (let y = top; y <= HORIZON + 2; y++) t.pt(x, y, y === top ? (rose(x, y) > .25 ? C.r1 : C.v4) : y < top + 3 ? C.v2 : C.v1);
    }
  }
  // Chevalements minuscules
  for (const cx of [170, 760]) {
    for (let k = 0; k < 16; k++) { t.pt(cx - 3 + (k >> 2), HORIZON - k, C.v0); t.pt(cx + 3 - (k >> 2), HORIZON - k, C.v0); }
    balayerDisque(cx, HORIZON - 17, 2, (y, a, b) => { t.pt(a, y, C.v0); t.pt(b, y, C.v0); });
  }
  // La ville en contrebas : nappe sombre, rangées de toits, lumières chaudes
  for (let y = HORIZON + 1; y < 262; y++) for (let x = 0; x < W; x++) {
    const p = (y - HORIZON) / (262 - HORIZON);
    const n = fbm(x * .02, y * .1, 2, 41);
    let l = 14 + p * 10 + n * 8;
    const kr = rose(x, y) * .8;
    t.px[y * W + x] = CIEL.tramer(l * .9 + kr * 60, l * .8 + kr * 10, l * 1.3 + kr * 40, x, y, 2);
  }
  // rangées de corons : toits en dents de scie et fenêtres
  for (let rang = 0; rang < 9; rang++) {
    const y0 = HORIZON + 4 + Math.round(Math.pow(rang / 9, 1.3) * 76), ech = .4 + rang * .12;
    const pas = Math.round(10 * ech) + 2;
    for (let x = (rang * 37) % pas; x < W; x += pas) {
      if (hacher(x, rang, 42) < .12) continue;
      const h = Math.max(2, Math.round(4 * ech));
      for (let k = 0; k < h; k++) t.hl(x + k, x + pas - 2 - k, y0 - k, k ? C.v1 : C.v2);
      if (hacher(x, rang, 43) < .5) {
        const c = hacher(x, rang, 44) < .75 ? C.l3 : C.l4;
        t.pt(x + (pas >> 1), y0 + 1, c);
        if (ech > .9) t.pt(x + (pas >> 1) + 1, y0 + 1, C.l2);
        LUMIERES.push(null);
      }
    }
  }
  // Rues éclairées : chapelets de réverbères qui filent vers l'horizon
  for (const [xa, xb] of [[120, 330], [880, 610], [480, 470]]) {
    for (let k = 0; k < 26; k++) {
      const u = k / 26, x = Math.round(xa + (xb - xa) * u), y = Math.round(258 - (258 - HORIZON - 4) * Math.pow(u, .7));
      t.pt(x, y, C.l4); if (u < .4) t.pt(x + 1, y, C.l3);
    }
  }
  // Brume sur la ville
  for (let y = HORIZON - 30; y < 262; y++) for (let x = 0; x < W; x++) {
    const k = (1 - Math.abs(y - HORIZON - 10) / 60) * .45 * fbm(x * .008, y * .04, 3, 45);
    if (k > .06) t.teinte(x, y, PAL, rose(x, y) > .3 ? C.r1 : C.v5, k);
  }
}

// Le Susano de la Fricadelle, immense, dans les nuages derrière l'arche :
// juste une silhouette de lueur rose — heaume à pointes, épaules, deux yeux.
function peindreSusano(t) {
  const cx = 480, cy = 96, R = 190;
  for (let y = 0; y < 262; y++) for (let x = 0; x < W; x++) {
    const u = (x - cx) / R, v = (y - cy) / R;
    // heaume, épaules larges, couronne de pointes
    let d = Math.hypot(u, v * 1.1);
    const epaules = Math.hypot(u / 2.5, (v - .95) / .42);
    d = Math.min(d, epaules);
    for (let k = -3; k <= 3; k++) {
      const an = (-90 + k * 22) * Math.PI / 180, s = u * Math.cos(an) + v * Math.sin(an), q = Math.abs(-u * Math.sin(an) + v * Math.cos(an));
      if (s > .85 && s < (k ? 1.4 : 1.65)) d = Math.min(d, .9 + q * 3);
    }
    if (d > 1.12) continue;
    const k = d > .95 ? (d < 1.02 ? .42 : .12) : .03 + (1 - d) * .1;
    if (k > .06) t.teinte(x, y, PAL, C.r3, k);
  }
  // les yeux, deux fentes incandescentes de part et d'autre de la cloche
  for (const s of [-1, 1]) for (let k = -22; k <= 22; k++) {
    const x = cx + s * 78 + k, ep = Math.round(3.4 * (1 - (k * s + 22) / 60) * (1 - Math.abs(k) / 26) + 1);
    const y = cy + 6 + Math.round(k * s * .16);
    for (let j = -ep; j <= ep; j++) t.pt(x, y + j, Math.abs(j) < ep - 1 ? C.r6 : Math.abs(j) < ep ? C.r5 : C.r4);
  }
  for (const s of [-1, 1]) halo(t, cx + s * 78, cy + 6, 34, C.r4, .45, 2.2);
  // arcades sourcilières et mâchoire du heaume, à peine dessinées
  for (const s of [-1, 1]) for (let k = 0; k < 60; k++) {
    const x = cx + s * (40 + k), y = cy - 16 - Math.round(Math.sin(k / 60 * Math.PI) * 10) + Math.round(k * .12);
    t.teinte(x, y, PAL, C.r4, .5); t.teinte(x, y + 1, PAL, C.r3, .35);
  }
  for (let k = -150; k <= 150; k++) {
    const x = cx + k, y = cy + 150 - Math.round(Math.cos(k / 150 * Math.PI / 2) * 40);
    t.teinte(x, y, PAL, C.r4, .4); t.teinte(x, y - 1, PAL, C.r3, .25);
  }
}
// ---------------------------------------------------------------------------
// L'arche du carillon : deux piles de pierre, un arc brisé, des pinacles,
// le joug de chêne de la grande cloche, une rangée de petites cloches.
// ---------------------------------------------------------------------------
const ARC = { x0: 300, x1: 660, i0: 356, i1: 604, apex: 34, imposte: 150 };
function dansArc(x, y) {
  if (x < ARC.i0 || x >= ARC.i1 || y >= YB) return false;
  if (y >= ARC.imposte) return true;
  // arc brisé : deux arcs de cercle centrés aux deux tiers
  const r = (ARC.i1 - ARC.i0) * .78;
  const ca = ARC.i1 - r, cb = ARC.i0 + r;
  const dy = ARC.imposte - y;
  return Math.hypot(x - ca, dy) < r && Math.hypot(x - cb, dy) < r && y > ARC.apex;
}
function peindreArche(t) {
  for (let y = 0; y < YB; y++) for (let x = ARC.x0; x < ARC.x1; x++) {
    if (dansArc(x, y)) continue;
    // voussoirs : bande de claveaux autour de l'arc
    let vous = false;
    for (const m of [10]) if (!dansArc(x, y) && (dansArc(x - m, y + m) || dansArc(x + m, y + m) || dansArc(x, y + m))) vous = true;
    let rgb;
    if (vous && y < ARC.imposte + 2) {
      // claveaux en rayons
      const ang = Math.atan2(x - 480, ARC.imposte + 40 - y);
      const id = Math.floor(ang * 14);
      const joint = Math.abs(ang * 14 - Math.round(ang * 14)) < .06;
      const l = (joint ? 40 : 104 + (hacher(id, 0, 51) - .5) * 20) * (1.1 - fbm(x * .05, y * .02, 2, 52) * .5);
      const kr = rose(x, y) * .9;
      rgb = [l + kr * 90, l * .9 + kr * 20, l * 1.02 + kr * 60];
    } else {
      const lum = .72 + (x < 480 ? -.06 : 0) - lisse(220, YB, y) * .1;
      rgb = pierre(x, y, lum, 22, 11, 3);
    }
    // l'intérieur de l'embrasure, côté gauche dans l'ombre, côté droit rose
    t.px[y * W + x] = PIERRE.tramer(rgb[0], rgb[1], rgb[2], x, y, 2);
  }
  // Ombre et liseré dans l'embrasure
  for (let y = ARC.apex; y < YB; y++) for (let x = ARC.i0 - 1; x <= ARC.i1; x++) {
    if (!dansArc(x, y)) continue;
    if (!dansArc(x - 1, y) || !dansArc(x - 2, y)) { t.pt(x, y, C.p1); }
    if (!dansArc(x + 1, y)) { t.pt(x, y, C.r3); t.pt(x - 1, y, C.r2); }
    if (!dansArc(x, y - 1)) t.pt(x, y, C.p2);
  }
  // Impostes moulurées
  for (const [a, b] of [[ARC.x0 - 4, ARC.i0 + 4], [ARC.i1 - 4, ARC.x1 + 4]]) {
    for (let x = a; x < b; x++) { t.pt(x, ARC.imposte - 2, C.p7); t.pt(x, ARC.imposte - 1, C.p5); t.pt(x, ARC.imposte, C.p3); t.pt(x, ARC.imposte + 1, C.p1); }
  }
  // Niches avec statues de géants du Nord (Gayant et sa femme) sur les piles
  for (const [nx, femme] of [[328, false], [632, true]]) {
    for (let y = 172; y < 252; y++) for (let x = nx - 14; x <= nx + 14; x++) {
      const dans = y > 184 || Math.hypot(x - nx, y - 186) < 14;
      if (!dans) continue;
      t.pt(x, y, x < nx - 10 ? C.p1 : x > nx + 11 ? C.p4 : C.p2);
    }
    // le géant : grande silhouette en robe, petite tête, coiffe
    const P = (x, y, c) => t.pt(x, y, c);
    for (let y = 206; y < 250; y++) {
      const d = femme ? 4 + Math.round((y - 206) * .22) : 4 + Math.round((y - 206) * .12);
      for (let x = nx - d; x <= nx + d; x++) P(x, y, x > nx + d - 2 ? C.r2 : x < nx - d + 2 ? C.p3 : C.p5);
    }
    balayerDisque(nx, 200, 4, (y, a, b) => { for (let x = a; x <= b; x++) P(x, y, x > nx + 1 ? C.r2 : C.p6); });
    if (femme) for (let x = nx - 5; x <= nx + 5; x++) { P(x, 195, C.p6); P(x, 194, C.p5); }
    else { for (let y = 188; y < 196; y++) { P(nx - 2, y, C.p6); P(nx - 1, y, C.p5); P(nx, y, C.p5); P(nx + 1, y, C.p4); } t.hl(nx - 6, nx + 6, 196, C.p6); }
    t.hl(nx - 12, nx + 12, 250, C.p7); t.hl(nx - 12, nx + 12, 251, C.p3);
  }
  // Pinacles au-dessus des piles
  for (const px of [ARC.x0 + 18, ARC.x1 - 18]) {
    for (let k = 0; k < 34; k++) {
      const d = Math.max(1, 8 - Math.floor(k / 4.5));
      for (let x = px - d; x <= px + d; x++) t.pt(x, 34 - k, x > px + d - 2 ? C.r2 : x < px - d + 2 ? C.p6 : C.p4);
      if (k % 6 === 5) { t.pt(px - d - 1, 34 - k, C.p5); t.pt(px + d + 1, 34 - k, C.r3); }   // crochets
    }
  }
  // Le joug de chêne et ses ferrures, d'une pile à l'autre
  for (let y = 58; y < 70; y++) for (let x = ARC.i0 - 4; x < ARC.i1 + 4; x++) {
    let c = y === 58 ? C.b3 : y > 66 ? C.b0 : ((x * 7 + y * 3) % 23 === 0 ? C.b0 : C.b1);
    if ((x - ARC.i0) % 40 < 4) c = y === 58 ? C.p6 : C.p3;
    t.pt(x, y, c);
  }
  // Petites cloches du carillon, le long d'une traverse plus haute
  for (let y = 46; y < 50; y++) for (let x = 400; x < 560; x++) t.pt(x, y, y === 46 ? C.b3 : C.b1);
  for (let i = 0; i < 7; i++) {
    const cx = 410 + i * 23, top = 50, h = 8 + (i % 3) * 2;
    for (let k = 0; k < h; k++) {
      const d = 2 + Math.round(Math.pow(k / h, 1.5) * 5);
      for (let x = cx - d; x <= cx + d; x++) t.pt(x, top + k, x > cx + d - 2 ? C.r3 : x < cx - d + 2 ? C.z5 : C.z3);
    }
    t.hl(cx - 7, cx + 7, top + h, C.z2);
  }
}

// ---------------------------------------------------------------------------
// La grande cloche, en sprite à part : elle oscille autour de son axe.
// Bronze modelé (clair à gauche, liseré rose à droite), vert-de-gris coulant
// des épaules, bandeau d'inscription, battant qui dépasse sous la lèvre.
// ---------------------------------------------------------------------------
const CLOCHE = { px: 480, py: 66, l: 150, h: 150 };
let SPRITE_CLOCHE = null;
function creerCloche() {
  const L = CLOCHE.l, Hc = CLOCHE.h, cx = L / 2;
  const px = new Uint32Array(L * Hc);
  const prof = v => {         // demi-largeur selon la hauteur (0 = cerveau, 1 = lèvre)
    if (v < .1) return 22 + Math.sqrt(Math.max(0, 1 - Math.pow((.1 - v) / .1, 2))) * 8;     // calotte
    if (v < .62) return 30 + (v - .1) * 9 - Math.sin((v - .1) / .52 * Math.PI) * 2.5;        // taille, un peu creusée
    if (v < .93) { const q = (v - .62) / .31; return 34.7 + q * q * 22; }                    // la panse qui s'évase
    return 56.7 + (v - .93) * 40;                                                            // la lèvre
  };
  const H0 = 14, H1 = 128;    // la cloche entre ces deux lignes du sprite
  for (let y = 0; y < Hc; y++) for (let x = 0; x < L; x++) {
    let c = 0;
    if (y < H0) {
      // anses (couronne) et ferrures sous le joug
      for (const ax of [-9, 0, 9]) {
        const d = Math.hypot(x - cx - ax, (y - 9) * 1.1);
        if (d > 2.5 && d < 5.5 && y < 13) c = x - cx - ax < 0 ? C.z4 : C.z2;
      }
    } else if (y < H1) {
      const v = (y - H0) / (H1 - H0), w = prof(v), u = (x - cx) / w;
      if (Math.abs(u) <= 1) {
        // modelé : cylindre éclairé à gauche, rose à droite
        const n = Math.sqrt(1 - u * u);
        let l = 40 + n * 56 - u * 44 + (fbm(x * .2, y * .1, 2, 61) - .5) * 16;
        if (Math.abs(u + .45) < .1) l += 60 * (1 - Math.abs(u + .45) / .1);    // reflet vertical du bronze poli
        if (v > .93) l += 26 - (v - .93) * 300;                   // la lèvre
        // moulures : filets clairs, gorge sombre
        for (const mv of [.1, .3, .6, .88]) { const dv = (v - mv) * (H1 - H0); if (dv > -1 && dv < 1) l += 34; else if (dv >= 1 && dv < 2.5) l -= 22; }
        let r = l * 1.1, g = l * .72, b = l * .36;
        const kr = Math.max(0, u - .35) * 1.6;
        r += kr * 120; g += kr * 10; b += kr * 90;
        c = BRONZE.tramer(r, g, b, x, y, 2);
        if (u > .82) c = u > .93 ? C.r5 : C.r3;
        // vert-de-gris qui coule des épaules
        const coule = fbm(x * .35, y * .03, 2, 62);
        if (v < .3 && coule > .74 - v * .2 && Math.abs(u) < .9) c = coule > .72 ? C.n3 : coule > .66 ? C.n2 : C.n1;
        if (Math.abs(u) > .985) c = C.z0;
      }
    } else if (y < H1 + 18) {
      // le battant : boule de fer qui dépasse sous la lèvre
      const d = Math.hypot(x - cx, (y - H1 - 7) * 1.2);
      if (d < 8) c = d < 3 ? C.p6 : x < cx ? C.p4 : C.p2;
      if (Math.abs(x - cx) < 2 && y < H1 + 2) c = C.p3;
    }
    px[y * L + x] = c;
  }
  // inscription en relief sur le bandeau
  const s = 'FRICADELLE ETERNELLE';
  const y0 = H0 + Math.round(.4 * (H1 - H0));
  const lw = largeurTexte(s);
  glyphes3x5(s, (gx, gy) => {
    const x = Math.round(cx - lw / 2 + gx), y = y0 + gy;
    if (x >= 0 && x < L) { px[y * L + x] = C.z5; if (y + 1 < Hc) px[(y + 1) * L + x] = px[(y + 1) * L + x] && px[(y + 1) * L + x] !== C.z5 ? C.z1 : px[(y + 1) * L + x]; }
  });
  // contour sombre net
  const out = px.slice();
  for (let y = 0; y < Hc; y++) for (let x = 0; x < L; x++) {
    if (px[y * L + x]) continue;
    const v = (a, b) => a >= 0 && b >= 0 && a < L && b < Hc && px[b * L + a];
    if (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1)) out[y * L + x] = C.k;
  }
  SPRITE_CLOCHE = { l: L, h: Hc, px: out };
}
function cloche(t, temps) {
  const a = Math.sin(temps * 1.25) * .05 + Math.sin(temps * .37) * .015;
  const S = SPRITE_CLOCHE, ca = Math.cos(a), sa = Math.sin(a);
  const ox = S.l / 2, oy = 4;               // pivot : sous le joug
  const R = Math.ceil(Math.hypot(S.l, S.h));
  const x0 = Math.max(0, CLOCHE.px - R / 2 - 20 | 0), x1 = Math.min(W, CLOCHE.px + R / 2 + 20 | 0);
  for (let y = CLOCHE.py; y < CLOCHE.py + S.h + 6; y++) for (let x = x0; x < x1; x++) {
    const dx = x - CLOCHE.px, dy = y - CLOCHE.py;
    const sx = Math.round(dx * ca + dy * sa + ox), sy = Math.round(-dx * sa + dy * ca + oy);
    if (sx < 0 || sy < 0 || sx >= S.l || sy >= S.h) continue;
    const c = S.px[sy * S.l + sx];
    if (c) t.px[y * W + x] = c;
  }
}

// ---------------------------------------------------------------------------
// La balustrade à jours (quadrilobes) de part et d'autre de l'arche, avec
// gargouilles aux angles, et les tourelles d'angle qui cadrent la scène.
// ---------------------------------------------------------------------------
const BAL = { y0: 248, y1: YB };
function peindreBalustrade(t) {
  for (const [a, b] of [[0, ARC.x0], [ARC.i0, ARC.i1], [ARC.x1, W]]) {
    for (let y = BAL.y0; y < BAL.y1 + 2; y++) for (let x = a; x < b; x++) {
      const v = y - BAL.y0;
      let rgb;
      if (v < 8) {
        const l = v === 0 ? 150 : v < 3 ? 120 : v === 7 ? 40 : 90;
        rgb = [l + rose(x, y) * 80, l * .9, l * 1.02 + rose(x, y) * 50];
      } else if (y > BAL.y1 - 6) {
        rgb = pierre(x, y, .6, 18, 6, 7);
      } else {
        // jours en quadrilobes
        const m = (x - a + 1000) % 26 - 13, n = y - (BAL.y0 + 8 + 15);
        const lobe = [[0, -6], [0, 6], [-6, 0], [6, 0]].some(([lx, ly]) => Math.hypot(m - lx, n - ly) < 5.5);
        if (lobe) continue;           // on voit la ville à travers
        rgb = pierre(x, y, .7, 26, 30, 8);
        if (Math.abs(m) === 13 || Math.abs(m) === 12) rgb = [rgb[0] * .6, rgb[1] * .6, rgb[2] * .6];
      }
      t.px[y * W + x] = PIERRE.tramer(rgb[0], rgb[1], rgb[2], x, y, 2);
    }
  }
  // Gargouilles (des têtes de lion qui crachent l'eau) aux angles de l'arche
  for (const [gx, s] of [[ARC.x0 - 2, -1], [ARC.x1 + 1, 1]]) {
    for (let k = 0; k < 24; k++) for (let j = 0; j < 9 - (k >> 2); j++) {
      const x = gx + s * k, y = BAL.y0 - 4 + j + (k >> 3);
      t.pt(x, y, j === 0 ? C.p6 : j > 6 - (k >> 2) ? C.p1 : (s > 0 && j < 3 ? C.r2 : C.p3));
    }
    t.pt(gx + s * 18, BAL.y0 - 2, C.r5);    // œil rose
    GARGOUILLES.push([gx + s * 24, BAL.y0 + 2]);
  }
  // Tourelles d'angle aux bords de l'écran
  for (const [a, b] of [[0, 40], [920, W]]) {
    for (let y = 0; y < YB + 6; y++) for (let x = a; x < b; x++) {
      const u = (x - a) / (b - a);
      const rgb = pierre(x, y, .55 + Math.sin(u * Math.PI) * .25 - (a ? .05 : 0), 14, 9, 11, a ? 1.4 : .5);
      let c = PIERRE.tramer(rgb[0], rgb[1], rgb[2], x, y, 2);
      // meurtrières
      if (Math.abs(x - (a + b) / 2) < 2 && (y % 70) > 30 && (y % 70) < 46) c = C.k;
      t.pt(x, y, c);
    }
  }
}
const GARGOUILLES = [];

// ---------------------------------------------------------------------------
// La friterie éternelle : une baraque à frites montée là-haut on ne sait
// comment. Tôle rouge et blanche, auvent rayé, comptoir, friteuse qui fume,
// enseigne lumineuse, cornets accrochés, un bidon d'huile, une chaise.
// ---------------------------------------------------------------------------
const FRIT = { x0: 70, x1: 214, y0: 196, y1: YB + 4 };
function peindreFriterie(t) {
  const { x0, x1, y0, y1 } = FRIT;
  // caisse de tôle ondulée
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const ond = (x - x0) % 5;
    let c = y < y0 + 30 ? (ond === 0 ? C.c1 : C.c2) : (ond === 0 ? C.x1 : ond < 3 ? C.x2 : C.x3);
    if (y > y1 - 6) c = C.s2;
    if (hacher(x, y >> 2, 71) < .04) c = C.l1;               // rouille
    if (x >= x1 - 6) c = c === C.c2 ? C.c1 : C.x1;           // côté
    t.pt(x, y, c);
  }
  // le guichet ouvert, intérieur jaune, la friteuse, le cuistot
  const gx0 = x0 + 10, gx1 = x1 - 18, gy0 = y0 + 34, gy1 = y0 + 70;
  for (let y = gy0; y < gy1; y++) for (let x = gx0; x < gx1; x++) {
    const v = (y - gy0) / (gy1 - gy0);
    t.pt(x, y, CHAUD.tramer(230 - v * 60, 170 - v * 60, 80 - v * 30, x, y, 2));
  }
  // carrelage du fond, friteuse inox, cornets
  for (let x = gx0; x < gx1; x += 6) t.vl(x, gy0, gy1 - 1, C.l2);
  t.rect(gx0 + 6, gy1 - 16, 30, 14, C.p5); t.hl(gx0 + 6, gx0 + 35, gy1 - 16, C.p7); t.rect(gx0 + 9, gy1 - 13, 24, 4, C.l3);
  balayerDisque(gx1 - 30, gy0 + 14, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.c2); });   // toque
  t.rect(gx1 - 36, gy0 + 10, 13, 4, C.c2);
  balayerDisque(gx1 - 30, gy0 + 24, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.l1); });
  t.rect(gx1 - 38, gy0 + 28, 16, 8, C.c2);
  t.pt(gx1 - 32, gy0 + 23, C.k); t.pt(gx1 - 28, gy0 + 23, C.k);
  // comptoir
  for (let x = gx0 - 4; x < gx1 + 4; x++) { t.pt(x, gy1, C.p7); t.pt(x, gy1 + 1, C.p5); t.pt(x, gy1 + 2, C.p2); }
  // cornets de frites posés sur le comptoir
  for (const cx of [gx0 + 50, gx0 + 62]) {
    for (let k = 0; k < 9; k++) t.hl(cx - 4 + (k >> 1), cx + 4 - (k >> 1), gy1 - 1 - k + 9 - 9, C.c2);
    for (let k = 0; k < 6; k++) t.vl(cx - 3 + k, gy1 - 14 - (k % 3), gy1 - 9, k & 1 ? C.l4 : C.l3);
  }
  // auvent rayé rouge et blanc, festonné
  for (let y = y0 + 24; y < y0 + 36; y++) for (let x = x0 - 6; x < x1 + 4; x++) {
    const m = (x - x0 + 60) % 12;
    if (y > y0 + 32 && Math.abs(m - 6) > 7 - (y - y0 - 32) * 2) continue;
    t.pt(x, y, m < 6 ? (y < y0 + 27 ? C.x3 : C.x2) : (y < y0 + 27 ? C.w : C.c2));
  }
  // Enseigne : caisson lumineux sur le toit
  const ex0 = x0 - 8, ex1 = x1 + 8, ey0 = y0 - 30, ey1 = y0 - 2;
  for (let y = ey0; y < ey1; y++) for (let x = ex0; x < ex1; x++) t.pt(x, y, x === ex0 || x === ex1 - 1 || y === ey0 || y === ey1 - 1 ? C.k : C.l5);
  for (let x = ex0 + 6; x < ex1 - 6; x += 30) for (let y = ey1; y < y0; y++) t.pt(x, y, C.p2);
  texte(t, 'FRITERIE', Math.round((ex0 + ex1) / 2 - largeurTexte('FRITERIE', 2) / 2), ey0 + 4, C.x2, 2);
  texte(t, 'ETERNELLE', Math.round((ex0 + ex1) / 2 - largeurTexte('ETERNELLE') / 2), ey0 + 18, C.r2);
  t.rect(Math.round((ex0 + ex1) / 2 - largeurTexte('ETERNELLE') / 2) + 1, ey0 + 16, 2, 1, C.r2);
  halo(t, (ex0 + ex1) / 2, (ey0 + ey1) / 2, 90, C.l4, .4, 1.6);
  // ardoise des prix posée contre la caisse, bidon d'huile, chaise pliante
  t.rect(x1 + 6, y1 - 34, 22, 30, C.b1); t.rect(x1 + 8, y1 - 32, 18, 26, C.s2);
  texte(t, 'FRIC', x1 + 9, y1 - 30, C.c2); texte(t, '1000', x1 + 9, y1 - 23, C.l4); texte(t, 'ANS', x1 + 11, y1 - 16, C.c2);
  t.ligne(x1 + 8, y1 - 4, x1 + 4, y1 + 2, C.b1); t.ligne(x1 + 26, y1 - 4, x1 + 30, y1 + 2, C.b1);
  for (let y = y1 - 20; y < y1; y++) for (let x = x0 - 20; x < x0 - 6; x++) t.pt(x, y, (y - y1 + 20) % 7 === 0 ? C.l1 : x < x0 - 16 ? C.l3 : C.l2);
  texte(t, 'HUILE', x0 - 21, y1 - 14, C.b0);
  LUMIERES.push([(gx0 + gx1) / 2, gy1, 30, .8]);
  // flaque de lumière jaune devant la friterie
  for (let y = YB; y < YB + 90; y++) for (let x = x0 - 70; x < x1 + 90; x++) {
    const d = Math.hypot((x - (x0 + x1) / 2) / 130, (y - YB) / 80);
    if (d < 1) t.teinte(x, y, PAL, C.l3, .6 * Math.pow(1 - d, 1.6));
  }
}

// ---------------------------------------------------------------------------
// La terrasse : grandes dalles de pierre, usées, luisantes, joints moussus,
// une rosace gravée au centre (où la cloche tomberait), flaques roses.
// ---------------------------------------------------------------------------
function peindreTerrasse(t) {
  FLAQUE = new Uint8Array(W * H);
  for (let y = YB; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    const D = y - YH;
    const rz = Math.floor((Z - 60) / 4.2), dec = (rz & 1) * 27;
    const fz = (Z - 60) / 4.2 - rz, cx = (X + dec + 2000) / 54, fx = cx - Math.floor(cx);
    const id = Math.floor(cx) * 31 + rz;
    const hRang = 4.2 * D * D / 51000, lD = 54 * 852 / D;
    const jz = fz > 1 - 1.1 / hRang, jx = fx * lD < 1.1;
    const h = hacher(id, 0, 81);
    let l = 64 + (h - .5) * 18 + (fbm(X * .03, Z * .5, 3, 82) - .5) * 22;
    if (jz || jx) l = 30;
    else if (fz < .1) l += 8;
    // rosace gravée au centre
    const rx = X, rzz = (Z - 70.5) * 11;
    const dr = Math.hypot(rx, rzz);
    if (dr < 120) {
      const an = Math.atan2(rzz, rx);
      if (Math.abs(dr - 112) < 3 || Math.abs(dr - 70) < 2 || (dr < 70 && Math.abs(Math.sin(an * 4)) < .05 * 70 / Math.max(10, dr))) l -= 22;
      if (Math.abs(dr - 92) < 9 && Math.abs(Math.sin(an * 8)) > .9) l += 10;
    }
    // la lueur rose vient du fond
    const kr = Math.exp(-(y - YB) / 110) * rose(x, YB) * 1.4;
    l *= 1 - lisse(YB, H, y) * .2;
    t.px[y * W + x] = SOL.tramer(l * .96 + kr * 70, l * .92 + kr * 10, l * 1.1 + kr * 50, x, y, 2);
  }
  // le rebord de la terrasse au pied de la balustrade
  for (let x = 0; x < W; x++) { t.pt(x, YB, C.p6); t.pt(x, YB + 1, C.p4); t.pt(x, YB + 2, C.p2); t.pt(x, YB + 3, C.s0); }
}
function peindreFlaques(t) {
  const src = new Uint32Array(t.px);
  for (let y = YB + 6; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    const n = fbm(X * .008, Z * .11, 2, 91) * .86 + fbm(X * .05, Z * .7, 2, 92) * .14;
    if (n < .59) continue;
    const bord = n < .62;
    const ys = Math.round(YB - 8 - (y - YB) * .34);
    const c = src[clamp(ys, 0, H - 1) * W + x];
    const c0 = t.px[y * W + x], m = bord ? .16 : .34;
    const cr = r8(c), cg = v8(c), cb = b8(c), gr = (cr + cg + cb) / 3;
    const c2 = [gr + (cr - gr) * .45, gr + (cg - gr) * .45, gr + (cb - gr) * .45];
    const r = (c2[0] * .7) * m + r8(c0) * .7 * (1 - m), g = (c2[1] * .65) * m + v8(c0) * .7 * (1 - m), b = (c2[2] * .75 + 8) * m + b8(c0) * .75 * (1 - m);
    t.px[y * W + x] = PAL.tramer(r, g, b, x, y, 2);
    if (!bord) FLAQUE[y * W + x] = 1;
  }
  for (const L of LUMIERES) {
    if (!L) continue;
    const [lx, , rr, f] = L;
    for (let y = YB + 4; y < H; y++) {
      const d = y - YB, larg = rr * (.6 + d / 220);
      for (let x = Math.floor(lx - larg * 2); x <= lx + larg * 2; x++) {
        if (x < 0 || x >= W) continue;
        const ex = Math.abs(x - lx) / (larg + 1);
        let k = f * Math.exp(-ex * ex * 2) * Math.exp(-d / 200) * (FLAQUE[y * W + x] ? .9 : .2);
        k *= .8 + .4 * (hacher(x >> 1, y >> 2, 88) - .5);
        if (k > .06) t.teinte(x, y, PAL, C.l4, k);
      }
    }
  }
  // la grande traînée rose de l'arche sur la terrasse mouillée
  for (let y = YB + 4; y < H; y++) {
    const d = y - YB, larg = 70 + d * .5;
    for (let x = Math.floor(480 - larg * 1.6); x <= 480 + larg * 1.6; x++) {
      const ex = Math.abs(x - 480) / larg;
      const k = .34 * Math.exp(-ex * ex * 1.5) * Math.exp(-d / 220) * (FLAQUE[y * W + x] ? 1 : .35);
      if (k > .06) t.teinte(x, y, PAL, C.r4, k);
    }
  }
}

// ---------------------------------------------------------------------------
// Ce qui bouge : éclairs, pluie oblique, braises roses, vapeur de la friterie
// ---------------------------------------------------------------------------
// Les éclairs : un toutes les quelques secondes, en double coup. Pendant le
// flash on recopie un fond pré-éclairé (pas de teinte sur tout l'écran).
const ECLAIRS = [];
function creerEclairs() {
  for (let n = 0; n < 4; n++) {
    const pts = [];
    let x = 140 + hacher(n, 0, 301) * 680, y = 0;
    const branches = [];
    while (y < HORIZON - 10) {
      const nx = x + (hacher(n, y, 302) - .5) * 40, ny = y + 8 + hacher(n, y, 303) * 16;
      pts.push([x, y, nx, ny]);
      if (hacher(n, y, 304) < .2) {
        let bx = nx, by = ny;
        for (let k = 0; k < 4; k++) { const ex = bx + (hacher(n, y + k, 305) - .3) * 30, ey = by + 8 + hacher(n, y + k, 306) * 10; branches.push([bx, by, ex, ey]); bx = ex; by = ey; }
      }
      x = nx; y = ny;
    }
    ECLAIRS.push({ pts, branches });
  }
}
function eclair(temps) {
  // renvoie [intensité 0..1, numéro de l'éclair]
  const per = 6.5, cyc = Math.floor(temps / per), u = temps - cyc * per;
  const debut = 1 + hacher(cyc, 0, 311) * 3.5;
  const s = u - debut;
  if (s < 0 || s > .5) return [0, 0];
  const k = s < .07 ? 1 : s < .14 ? .2 : s < .22 ? .85 : Math.max(0, 1 - (s - .22) / .28) * .4;
  return [k, cyc % ECLAIRS.length];
}
function tracerEclair(t, n, k) {
  const E = ECLAIRS[n];
  const P = (c) => (v, x, y) => CIELM[y * W + x] ? c : v;
  for (const [ax, ay, bx, by] of E.pts) { t.ligne(ax, ay, bx, by, 0, P(C.w)); t.ligne(ax + 1, ay, bx + 1, by, 0, P(k > .6 ? C.r6 : C.r5)); }
  for (const [ax, ay, bx, by] of E.branches) t.ligne(ax, ay, bx, by, 0, P(k > .6 ? C.r5 : C.r4));
}

const GOUTTES = [];
for (let i = 0; i < 520; i++) {
  const prof = hacher(i, 0, 201), proche = prof > .3;
  const yFin = proche ? YB + 6 + Math.floor(hacher(i, 1, 201) * (H - YB - 6)) : 20 + Math.floor(hacher(i, 1, 201) * 240);
  GOUTTES.push({ x: hacher(i, 2, 201) * (W + 400) - 300, v: proche ? 760 + prof * 420 : 480 + prof * 300, L: proche ? 8 + Math.round(prof * 10) : 5, yFin, ph: hacher(i, 3, 201), k: proche ? .3 + prof * .4 : .22, proche });
}
const PENTE = .45;
function pluie(t, temps) {
  for (const g of GOUTTES) {
    const duree = (g.yFin + 30) / g.v + .3;
    const u = (temps / duree + g.ph) % 1 * duree;
    const y = -30 + u * g.v;
    if (y < g.yFin) {
      for (let k = 0; k < g.L; k++) {
        const yy = Math.round(y) - k;
        if (yy >= g.yFin) continue;
        t.teinte(Math.round(g.x + PENTE * yy), yy, PAL, C.v8, g.k * (1 - k / g.L * .6));
      }
    } else if (g.proche) {
      const s = u - (g.yFin + 30) / g.v;
      const xf = Math.round(g.x + PENTE * g.yFin), yf = g.yFin;
      if (s < .05) { t.teinte(xf - 1, yf - 1, PAL, C.w, .6); t.teinte(xf + 1, yf - 1, PAL, C.w, .6); t.teinte(xf + 1, yf - 2, PAL, C.w, .5); }
      else if (s < .1) { t.teinte(xf - 1, yf - 1, PAL, C.v8, .4); t.teinte(xf + 3, yf - 1, PAL, C.v8, .5); t.teinte(xf + 4, yf, PAL, C.v8, .3); }
      if (xf >= 0 && xf < W && FLAQUE[yf * W + xf] && s < .3) {
        const r = 1 + s * 14, k = .5 * (1 - s / .3);
        for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; t.teinte(Math.round(xf + Math.cos(an) * r), Math.round(yf + Math.sin(an) * r * .35), PAL, C.r5, k); }
      }
    }
  }
}
// Braises roses qui montent du sol et tourbillonnent vers le ciel.
function braises(t, temps) {
  for (let i = 0; i < 70; i++) {
    const per = 4 + hacher(i, 0, 321) * 4, q = ((temps + hacher(i, 1, 321) * per) / per) % 1;
    const x0 = hacher(i, 2, 321) * W, y0 = YB + 20 + hacher(i, 3, 321) * (H - YB - 20);
    const x = Math.round(x0 + Math.sin(temps * 1.3 + i) * 10 * q + q * 60), y = Math.round(y0 - q * (y0 + 20));
    const vie = Math.sin(q * Math.PI);
    const c = vie > .7 ? C.r6 : vie > .4 ? C.r5 : C.r4;
    t.pt(x, y, c);
    if (vie > .5) { t.teinte(x + 1, y, PAL, C.r4, .5); t.teinte(x, y + 1, PAL, C.r3, .5); t.teinte(x - 1, y, PAL, C.r3, .3); }
  }
}
function panache(t, temps, sx, sy, n, vitesse, montee, vent, rmax, cible, kmax, graine) {
  for (let i = 0; i < n; i++) {
    const q = (temps * vitesse + i / n) % 1;
    const x = sx + vent * q * montee + Math.sin(temps * .9 + i * 1.7) * 3 * q, y = sy - q * montee, r = 1.5 + q * rmax;
    const k = kmax * (q < .1 ? q / .1 : 1 - (q - .1) / .9), r2 = r * r;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
      const d = ((xx - x) * (xx - x) + (yy - y) * (yy - y)) / r2;
      if (d >= 1) continue;
      const kk = k * (1 - d) * (.7 + .6 * hacher(xx >> 1, yy >> 1, graine + i));
      if (kk > .05) t.teinte(xx, yy, PAL, cible, kk);
    }
  }
}
// L'eau que crachent les gargouilles.
function crachats(t, temps) {
  for (const [gx, gy] of GARGOUILLES) {
    const s = gx < 480 ? -1 : 1;
    for (let k = 0; k < 40; k++) {
      const q = (k / 40 + temps * 2) % 1, x = gx + s * q * 10, y = gy + q * q * 46;
      t.teinte(Math.round(x), Math.round(y), PAL, C.v8, .6);
    }
  }
}
// La lueur rose respire derrière l'arche.
function pouls(t, temps) {
  const k = .07 + .05 * Math.sin(temps * 1.7) + .03 * Math.sin(temps * 4.3);
  for (let y = ARC.apex + 4; y < YB; y += 1) for (let x = ARC.i0; x < ARC.i1; x++) {
    if ((x + y) & 1) continue;
    if (!dansArc(x, y)) continue;
    const d = Math.hypot((x - 480) / 140, (y - 170) / 130);
    if (d < 1) t.teinte(x, y, PAL, C.r4, k * (1 - d));
  }
}

function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  peindreLointain(t);
  peindreSusano(t);
  peindreArche(t);
  peindreBalustrade(t);
  peindreTerrasse(t);
  peindreFriterie(t);
  peindreFlaques(t);
  // Vignette
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = lisse(.65, 1.15, Math.hypot((x - 480) / 520, (y - 300) / 330)) * .5;
    if (k > .05) t.teinte(x, y, PAL, C.v0, k);
  }
  FOND = t;
  // Le même, éclairé par la foudre : le ciel blanchit, la pierre prend un
  // liseré froid, le sol renvoie le flash.
  FLASH = new Toile(W, H);
  FLASH.copier(t);
  CIELM = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ciel = y < BAL.y0 && x >= 40 && x < 920 && !(x >= ARC.x0 && x < ARC.x1 && !dansArc(x, y)) && !dansFrit(x, y);
    if (ciel) CIELM[y * W + x] = 1;
    const c = t.px[y * W + x], lum = (r8(c) + v8(c) + b8(c)) / 765;
    // le flash garde les noirs : il éclaire ce qui est déjà clair, et tout le ciel
    let k = ciel ? .4 + lum * .6 : y > YB ? .08 + lum * .8 : .04 + lum * .6;
    if (dansFrit(x, y) || (x >= FRIT.x0 - 22 && x < FRIT.x1 + 32 && y >= YB - 36 && y <= YB + 6)) k = 0;
    FLASH.teinte(x, y, PAL, ciel ? C.v9 : C.v8, k);
  }
}
let CIELM = null;
const dansFrit = (x, y) => (x >= FRIT.x0 - 8 && x < FRIT.x1 + 8 && y >= FRIT.y0 - 30 && y < FRIT.y0) || (x >= FRIT.x0 - 6 && x < FRIT.x1 + 4 && y >= FRIT.y0 && y <= YB + 4);

export function creer() {
  if (!FOND) { peindreFond(); creerCloche(); creerEclairs(); }
  const t = new Toile(W, H);
  function image(temps) {
    const [ke, ne] = eclair(temps);
    t.copier(ke > .5 ? FLASH : FOND);
    if (ke > .5) tracerEclair(t, ne, ke);
    pouls(t, temps);
    cloche(t, temps);
    panache(t, temps, FRIT.x0 + 60, FRIT.y0 + 40, 6, .3, 60, .8, 8, C.c2, .55, 331);
    crachats(t, temps);
    braises(t, temps);
    pluie(t, temps);
    return t;
  }
  return { image };
}
