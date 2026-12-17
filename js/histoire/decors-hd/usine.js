// ---------------------------------------------------------------------------
// L'USINE À CADEAUX — chapitre 5 « Jingle Bells », salle 2.
// La grande halle de l'usine du Père Noël, en pleine grève. Murs de briques
// noircies, deux tapis roulants au fond qui charrient des cadeaux sans que
// personne ne les emballe, d'énormes engrenages, des tuyaux qui crachent de
// la vapeur, et devant : le PIQUET DE GRÈVE des lutins (banderole, pancartes,
// un brasero dans un bidon). Une horloge pointeuse au mur, et un tableau
// « JOURS SANS ACCIDENT : 0 ».
//
// LUMIÈRE (déclarée d'abord) :
//  - trois grosses suspensions industrielles : des cônes de lumière JAUNE
//    sale qui tombent sur le sol ;
//  - le brasero : une lueur ORANGE vivante, qui danse sur les visages et le
//    sol autour ;
//  - au fond, le néon rouge « PRODUCTION » qui clignote, à moitié mort.
// Le reste est sombre, enfumé : brique et acier dans le brun-noir.
//
// MATIÈRES : brique, mortier, acier riveté, caoutchouc noir des tapis,
// papier cadeau (rouge, vert, or) et rubans, bois des caisses, tôle du
// bidon, tissu de la banderole, carton des pancartes, béton du sol taché
// d'huile, rails de chariot.
//
// Plan : mur 0-250, tapis roulants à y 150 et 200, engrenages x 120 et 820,
// suspensions x 240, 480, 720, banderole sur la porte de sortie (droite),
// sol de béton 250-600, brasero (380, 330) décoratif.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, BOIS, ROUGE, OR, SAPIN, ACIER, BRIQUE, texte, halo, forme, vignette, ombreSol, fumee, yeuxCaches, Toile, fbm, hacher, lisse } from './pole.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];

const SOL = 250;
const LAMPES = [240, 480, 720];
function lumL(x, y) { let k = 0; for (const lx of LAMPES) { if (y < 60) continue; const w = 20 + (y - 60) * .32; const d = Math.abs(x - lx) / w; if (d < 1) k += (1 - d * d) * (y > SOL ? 1 : .5); } return k; }

function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    const rang = Math.floor(y / 9), dec = rang & 1 ? 11 : 0, bx = (x + dec) % 22, by = y % 9;
    const joint = by === 0 || bx === 0;
    const h = hacher(Math.floor((x + dec) / 22), rang, 61);
    let v = joint ? 30 : 58 + h * 30 + (fbm(x * .05, y * .05, 3, 62) - .5) * 30;
    if (!joint && by === 1) v += 14;
    v -= lisse(80, 0, y) * 40;                                    // la suie en haut
    v += lumL(x, y) * 40;
    t.px[y * W + x] = BRIQUE.tramer(v * 1.15, v * .62, v * .5, x, y, 2);
  }
  // poutrelles d'acier au plafond
  for (let x = 0; x < W; x++) for (let y = 0; y < 16; y++) t.pt(x, y, y === 15 ? C.m4 : y > 12 ? C.m1 : ((x + y) % 24 < 2 ? C.m3 : C.m2));
  for (let x = 0; x < W; x += 80) for (let y = 16; y < 60; y++) { t.pt(x + Math.round((y - 16) * .5), y, C.m2); t.pt(x + 40 - Math.round((y - 16) * .5), y, C.m2); }
}
function peindreEngrenage(t, cx, cy, R, dents, coul) {
  forme(t, cx - R - 6, cy - R - 6, cx + R + 6, cy + R + 6, (x, y) => {
    const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx);
    const dent = Math.cos(a * dents) > .3 ? 6 : 0;
    if (d > R + dent || d < R * .28) return 0;
    if (d < R * .7 && d > R * .45 && Math.cos(a * 5) > .6) return 0;   // les trous
    const v = 110 - (x - cx + y - cy) * .4 + (d > R - 2 ? -30 : 0);
    return coul.proche(v * 1.1, v * .9, v * .7);
  }, C.k);
  t.rect(cx - 4, cy - 4, 9, 9, C.m1); t.pt(cx, cy, C.m5);
}
function peindreTapis(t) {
  for (const [y0, sens] of [[146, 1], [196, -1]]) {
    // structure : longeron, pieds, rouleaux
    t.rect(0, y0, W, 10, C.m1); t.hl(0, W - 1, y0, C.m4); t.hl(0, W - 1, y0 + 9, C.k);
    for (let x = 30; x < W; x += 90) { t.rect(x, y0 + 10, 5, SOL - y0 - 10, C.m2); t.vl(x, y0 + 10, SOL, C.m3); }
    void sens;
  }
  // panneau « EMBALLAGE » et le tableau des jours sans accident
  forme(t, 400, 64, 560, 92, (x, y) => (y < 66 ? C.m4 : C.m1));
  texte(t, 'JOURS SANS ACCIDENT', 412, 70, C.i7);
  t.rect(468, 79, 22, 10, C.k); texte(t, '0', 476, 81, C.r4);
  // l'horloge pointeuse
  forme(t, 60, 70, 96, 120, (x, y) => ACIER.proche(150 - (y - 70) * 2, 150, 150));
  t.rect(66, 76, 24, 12, C.n1); texte(t, '23:59', 66, 79, C.v4);
  for (let k = 0; k < 6; k++) t.rect(64 + (k % 3) * 9, 94 + Math.floor(k / 3) * 10, 7, 8, C.i6);
}
function peindrePorte(t) {
  // la grande porte de sortie (droite), rideau métallique à moitié levé
  forme(t, 852, 70, 950, SOL, (x, y) => {
    if (y > 180 && x > 860 && x < 942) return C.k;                // l'ouverture
    const v = 110 + ((y - 70) % 6 === 0 ? -50 : 0) + (x < 858 || x > 944 ? -30 : 0);
    return ACIER.proche(v, v, v * 1.05);
  });
  // chevrons jaunes et noirs au bas du rideau
  for (let x = 860; x < 942; x++) for (let y = 174; y < 180; y++) t.pt(x, y, ((x + y) >> 2) & 1 ? C.o4 : C.k);
  // la banderole de grève, tendue au-dessus
  forme(t, 600, 30, 950, 56, (x, y) => { const v = 220 - (y - 30) * 2 + Math.sin(x * .1) * 10; return PAL.proche(v, v * .96, v * .9); }, C.b1);
  texte(t, 'GREVE ! LUTINS EN COLERE', 640, 36, C.r2, 2);
  t.ligne(600, 30, 560, 18, C.m1); t.ligne(950, 30, 958, 14, C.m1);
}
function peindreSol(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y - SOL) / (H - SOL);
    let v = 44 + p * 20 + (fbm(x * .02 / (.4 + p), y * .04, 3, 63) - .5) * 22;
    if (fbm(x * .015, y * .03, 3, 64) > .7) v -= 14;             // taches d'huile
    // dalles de béton
    const dx = (x - 480) / (.35 + p * .65);
    if (Math.abs(dx % 120) < 1.2) v -= 22;
    if ((y - SOL) % Math.round(30 + p * 30) === 0) v -= 14;
    v += lumL(x, y) * 46;
    t.px[y * W + x] = ACIER.tramer(v * 1.06, v * .96, v * .84, x, y, 2);
  }
  t.hl(0, W - 1, SOL, C.m4); t.hl(0, W - 1, SOL + 1, C.k);
  // caisses de jouets ratés empilées à gauche
  for (const [bx, by, l, h] of [[70, 400, 70, 50], [90, 362, 50, 38], [150, 424, 54, 40]]) {
    forme(t, bx, by, bx + l, by + h, (x, y) => { const v = 120 + (y === by ? 40 : 0) + ((x - bx) % 12 === 0 ? -40 : 0) - (y - by) * .6; return BOIS.proche(v * 1.1, v * .76, v * .5); });
    texte(t, 'REBUT', bx + 6, by + 8, C.r2);
  }
  // l'établi des jouets ratés : des ours à trois yeux, des trains sans roues
  const ex = 200, ey = 300;
  ombreSol(t, ex + 70, ey + 46, 90, 10, .6, C.k);
  forme(t, ex, ey, ex + 140, ey + 10, (x, y) => BOIS.proche(170 - (y - ey) * 8, 110, 70));
  for (const lx of [ex + 6, ex + 128]) t.rect(lx, ey + 10, 6, 34, C.b2);
  t.hl(ex + 6, ex + 133, ey + 34, C.b2);
  // un ours en peluche raté (trois yeux, une oreille)
  forme(t, ex + 14, ey - 22, ex + 34, ey, (x, y) => { const d = Math.hypot(x - ex - 24, y - ey + 8); return d < 10 ? PAL.proche(150, 100, 50) : (Math.hypot(x - ex - 18, y - ey + 19) < 4 ? PAL.proche(150, 100, 50) : 0); });
  for (const k of [-4, 0, 4]) t.pt(ex + 24 + k, ey - 12, C.k);
  // un petit train sans roues, un robot sans tête
  forme(t, ex + 50, ey - 14, ex + 86, ey, (x, y) => (y < ey - 8 && x > ex + 70 ? 0 : x < ex + 62 ? C.r3 : C.g3));
  forme(t, ex + 100, ey - 20, ex + 118, ey, (x, y) => ACIER.proche(160 - (y - ey) * 2, 160, 170));
  t.rect(ex + 106, ey - 24, 6, 4, C.o4);
  for (let k = 0; k < 6; k++) t.pt(ex + 108 + Math.round(Math.cos(k) * 3), ey - 27 - k, C.o3);
  // les sacs de cadeaux empilés à droite, devant la porte
  for (const [gx, gy, c] of [[760, 330, C.r2], [790, 338, C.v2], [774, 312, C.r1], [820, 342, C.o2]]) {
    ombreSol(t, gx + 14, gy + 30, 18, 5, .5, C.k);
    forme(t, gx, gy, gx + 28, gy + 30, (x, y) => { const d = Math.hypot((x - gx - 14) / 14, (y - gy - 18) / 13); if (d > 1 && y > gy + 6) return 0; if (y <= gy + 6 && Math.abs(x - gx - 14) > 4) return 0; return y <= gy + 6 ? C.o4 : (x < gx + 10 ? PAL.proche(200, 60, 50) : c); });
  }
  // un transpalette abandonné
  ombreSol(t, 560, 520, 50, 7, .5, C.k);
  forme(t, 520, 500, 600, 516, (x, y) => (y < 504 ? C.r3 : ACIER.proche(110, 100, 90)));
  t.ligne(522, 500, 506, 450, C.m3); t.ligne(523, 500, 507, 450, C.m4); t.rect(498, 446, 18, 5, C.k);
  for (const rx of [528, 590]) { t.rect(rx, 514, 7, 7, C.k); t.pt(rx + 3, 517, C.m4); }
  // le piquet de grève : pancartes plantées
  const P = [[440, 300, 'NON !'], [560, 290, '35 H'], [640, 470, 'PAYEZ-NOUS']];
  for (const [px, py, s] of P) {
    t.rect(px, py, 3, 40, C.b3);
    const l = Math.max(30, s.length * 4 + 8);
    forme(t, px - l / 2 + 1, py - 22, px + l / 2 + 1, py, (x, y) => PAL.proche(200, 190, 160));
    texte(t, s, px - l / 2 + 5, py - 15, C.r2);
  }
}
// Ce qui bouge : cadeaux sur les tapis, engrenages (petite rotation simulée
// par l'éclat qui tourne), vapeur, néon, brasero
const CADEAUX = [];
for (let i = 0; i < 26; i++) CADEAUX.push({ ligne: i & 1, x: hacher(i, 0, 65), l: 12 + Math.floor(hacher(i, 1, 65) * 12), h: 10 + Math.floor(hacher(i, 2, 65) * 10), c: i % 4 });
function cadeaux(t, temps) {
  const COUL = [[C.r3, C.o4], [C.v3, C.r3], [C.o4, C.r2], [C.g3, C.o5]];
  for (const K of CADEAUX) {
    const y0 = K.ligne ? 196 : 146, sens = K.ligne ? -1 : 1;
    const x = Math.round(((K.x * (W + 60) + sens * temps * 38) % (W + 60) + W + 60) % (W + 60) - 30);
    const [c, r] = COUL[K.c];
    t.rect(x, y0 - K.h, K.l, K.h, c); t.vl(x + (K.l >> 1), y0 - K.h, y0 - 1, r); t.hl(x, x + K.l - 1, y0 - K.h + (K.h >> 1), r);
    t.hl(x, x + K.l - 1, y0 - K.h, C.w); t.vl(x + K.l - 1, y0 - K.h, y0 - 1, C.k);
    t.pt(x + (K.l >> 1) - 1, y0 - K.h - 1, r); t.pt(x + (K.l >> 1) + 1, y0 - K.h - 1, r);
  }
  // les rouleaux qui tournent
  for (const y0 of [146, 196]) for (let x = 0; x < W; x += 8) t.pt(x + (Math.floor(temps * 12) & 7), y0 + 4, C.m3);
}
function engrenages(t, temps) {
  for (const [cx, cy, R, s] of [[150, 110, 40, 1], [820, 120, 30, -1.4]]) {
    const a = temps * s * .8;
    for (let k = 0; k < 3; k++) { const an = a + k * 2.094; t.rect(Math.round(cx + Math.cos(an) * R * .58) - 1, Math.round(cy + Math.sin(an) * R * .58) - 1, 3, 3, C.m5); }
  }
}
function vapeur(t, temps) {
  for (const [vx, vy] of [[330, 24], [640, 20]]) for (let i = 0; i < 7; i++) {
    const q = (temps * .35 + i / 7) % 1, x = vx + Math.sin(temps * 1.5 + i) * 6 + q * 20, y = vy + q * 70, r = 4 + q * 16, k = .35 * (1 - q);
    for (let yy = Math.floor(y - r); yy <= y + r; yy += 1) for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
      const d = ((xx - x) ** 2 + (yy - y) ** 2) / (r * r);
      if (d < 1 && ((xx + yy) & 1)) t.teinte(xx, yy, PAL, C.i5, k * (1 - d));
    }
  }
  // tuyaux
  for (const vx of [330, 640]) { t.rect(vx - 5, 16, 10, 8, C.m2); t.hl(vx - 5, vx + 4, 23, C.m4); }
}
function neon(t, temps) {
  const on = Math.sin(temps * 9) > -.3 && Math.sin(temps * 2.3) > -.8;
  forme(t, 700, 80, 820, 100, () => C.k, C.m2);
  texte(t, 'PRODUCTION', 708, 86, on ? C.r4 : C.r1, 1);
  if (on) halo(t, 760, 90, 70, C.r3, .25, 2);
}
function lampes(t, temps) {
  for (const lx of LAMPES) {
    const bal = Math.sin(temps * .8 + lx) * 1.5;
    t.vl(lx, 16, 54, C.m1);
    forme(t, lx - 14 + bal, 54, lx + 14 + bal, 64, (x, y) => (y > 61 ? C.l4 : ACIER.proche(120, 110, 90)));
  }
}
function brasero(t, temps) {
  const bx = 380, by = 330;
  halo(t, bx, by - 10, 120, C.l3, .2 + .05 * Math.sin(temps * 13), 1.4);
  forme(t, bx - 14, by - 24, bx + 14, by + 10, (x, y) => { const v = 110 - (x - bx) * 2 + ((y - by) % 8 === 0 ? -30 : 0); return ACIER.proche(v, v * .9, v * .8); });
  for (let i = 0; i < 14; i++) {
    const q = (temps * 1.6 + i / 14) % 1, x = bx + Math.sin(i * 2.3 + temps * 5) * (10 - q * 8), y = by - 26 - q * 40;
    const c = q < .3 ? C.l4 : q < .6 ? C.l3 : q < .85 ? C.r3 : C.m2;
    t.rect(Math.round(x), Math.round(y), q < .5 ? 3 : 2, q < .5 ? 3 : 2, c);
  }
}
// Les chaînes de levage qui pendent, crochet et cadeau, qui balancent
function chaines(t, temps) {
  for (const [cx, L, ph] of [[60, 160, 0], [560, 120, 1.7], [900, 70, .6]]) {
    const a = Math.sin(temps * .7 + ph) * .06;
    let x = cx, y = 16;
    for (let k = 0; k < L; k += 3) { x = cx + Math.sin(a) * k; y = 16 + Math.cos(a) * k; t.rect(Math.round(x) - 1, Math.round(y), 3, 2, (k / 3) & 1 ? C.m4 : C.m2); }
    // le crochet
    const hx = Math.round(x), hy = Math.round(y);
    for (let k = 0; k < 8; k++) { t.pt(hx + Math.round(Math.sin(k * .45) * 4), hy + 2 + k, C.m4); }
    if (ph > 1) { t.rect(hx - 9, hy + 10, 18, 14, C.v3); t.vl(hx, hy + 10, hy + 23, C.r3); t.hl(hx - 9, hx + 8, hy + 16, C.r3); t.hl(hx - 9, hx + 8, hy + 10, C.w); }
  }
}
// Une machine qui court-circuite : des étincelles par rafales
function etincelles(t, temps) {
  const cyc = Math.floor(temps / .9), u = temps - cyc * .9;
  if (u > .35) return;
  const sx = 600, sy = 196;
  halo(t, sx, sy, 30, C.g4, .5 * (1 - u / .35), 1);
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + (hacher(cyc, i, 66) - .5) * 2.6, v = 40 + hacher(cyc, i, 67) * 80;
    t.pt(Math.round(sx + Math.cos(a) * v * u), Math.round(sy + Math.sin(a) * v * u + 200 * u * u), u < .12 ? C.w : C.l4);
  }
}
// Le premier plan : de gros tuyaux le long du bas de l'écran
let AVANT = null;
function avant(t) {
  if (!AVANT) {
    AVANT = new Toile(W, H);
    for (const [x0, x1, y] of [[-10, 260, 584], [700, 980, 578]]) {
      for (let x = x0; x < x1; x++) for (let k = 0; k < 18; k++) {
        const v = 150 - Math.abs(k - 6) * 12 + (x % 60 < 4 ? -40 : 0);
        if (x >= 0 && x < W && y + k - 9 < H) AVANT.pt(x, y + k - 9, ACIER.proche(v * 1.05, v * .9, v * .7));
      }
      for (let x = x0 + 30; x < x1; x += 60) if (x >= 0 && x < W) { AVANT.rect(x, y - 12, 8, 24, C.m2); AVANT.vl(x, y - 12, y + 11, C.m4); }
    }
    // une caisse au premier plan, en bas à droite
    forme(AVANT, 860, 540, 960, 600, (x, y) => { const v = 90 + ((x - 860) % 14 === 0 ? -40 : 0) + (y === 540 ? 50 : 0); return BOIS.proche(v * 1.1, v * .7, v * .5); });
  }
  const a = AVANT.px, d = t.px;
  for (let i = (H - 64) * W; i < a.length; i++) if (a[i]) d[i] = a[i];
}
function fumeeSalle(t, temps) {
  for (const lx of LAMPES) for (let y = 64; y < 300; y += 3) {
    const w = 20 + (y - 60) * .32, k = .08 + .03 * Math.sin(temps + y * .05);
    for (let x = Math.floor(lx - w); x < lx + w; x += 2) if (((x + y) >> 1) & 1) t.teinte(x, y, PAL, C.l4, k * (1 - Math.abs(x - lx) / w));
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreEngrenage(t, 150, 110, 40, 12, ACIER);
  peindreEngrenage(t, 820, 120, 30, 9, OR);
  peindreTapis(t);
  peindrePorte(t);
  peindreSol(t);
  vignette(t, C.k, .55);
  FOND = t;
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    cadeaux(t, temps);
    engrenages(t, temps);
    vapeur(t, temps);
    neon(t, temps);
    lampes(t, temps);
    fumeeSalle(t, temps);
    chaines(t, temps);
    etincelles(t, temps);
    brasero(t, temps);
    fumee(t, temps, 380, 300, 120, 8, C.m3, .3);
    // les lutins grévistes qui guettent derrière l'établi et les sacs
    yeuxCaches(t, temps, 240, 326, .4);
    yeuxCaches(t, temps, 300, 330, 2.1);
    yeuxCaches(t, temps, 800, 352, 1.1);
    avant(t);
    return t;
  }
  return { image };
}
