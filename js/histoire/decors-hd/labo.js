// ---------------------------------------------------------------------------
// LE LABO DES VENTOUSES — chapitre 3, salle 5. Les lapins crétins ont monté
// un labo de savant fou avec les débris du vaisseau d'or des méchants :
// cuves vertes où flottent des lapins, chaîne de ventouses au plafond,
// pupitres qui clignotent, câbles qui crachent des étincelles, un gros levier.
//
// LUMIÈRE (déclarée d'abord) :
//  - à gauche, trois cuves de liquide vert acide : la lumière principale,
//    verte, qui coule sur le mur et fait une grande flaque sur le sol ;
//  - à droite, les écrans cyan et les voyants rouges/ambre des pupitres :
//    une lumière froide, découpée ;
//  - au centre, l'ascenseur d'or vers la salle du trône : sa couronne de
//    lampes chaudes fait luire l'or et le palier devant lui ;
//  - les étincelles du câble arraché : des éclairs blancs-bleus, brefs ;
//  - le reste dans une pénombre d'acier bleu nuit.
//
// MATIÈRES : tôles d'acier rivetées, plaques d'or cabossées arrachées à
// l'épave, verre épais des cuves, caoutchouc rouge des ventouses, manches de
// bois, tôle larmée du sol, bandes de danger jaune et noir.
//
// Plan : plafond 0-44 (rail des ventouses), mur 44-250, cuves 30-320,
// levier 352, cuve géante éventrée 420-540, pupitres 590-930, sol 250-600.
//
// UN LONG COULOIR (2400 × 600) : après le labo d'origine, la chaîne des
// ventouses (presse VENTOUSATRON, tapis roulant au sol, x 960-1680), puis la
// soute des Sans-Visage (capsules d'or ouvertes, x 1680-2100) et l'ascenseur
// d'or tout au bout (la sortie, x 2160-2312). Le sol fuit vers trois centres
// (480, 1320, 2236), les raccords cachés sous deux bandes de danger.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerEllipse, glyphes3x5 } from '../../render/pixelart.js';

export const LARGEUR = 2400;
export const BORNES = [40, 254, 2350, 588];
export const SORTIE = [2170, 196, 2300, 228];
const W = LARGEUR, H = 600;
const AX = 2236;          // le milieu de l'ascenseur
const SOL = 250;
const YH = -300;

const PAL = new Palette({
  k: '#06070c',
  // Acier
  s0: '#0c0f18', s1: '#141a26', s2: '#1e2636', s3: '#2a3448', s4: '#3a465c', s5: '#4e5c74', s6: '#687890', s7: '#8a9ab0', s8: '#b8c6d6',
  // Or de l'épave
  o0: '#241404', o1: '#462808', o2: '#704210', o3: '#9c6418', o4: '#c88a24', o5: '#ecb63c', o6: '#ffdc80', o7: '#fff4d0',
  // Vert des cuves
  g0: '#03140a', g1: '#08301a', g2: '#0e5426', g3: '#1c8a30', g4: '#40c43a', g5: '#9cf05a', g6: '#e2ffb0',
  // Rouge, ambre, cyan des écrans
  r1: '#4a0a10', r2: '#901820', r3: '#e0302c', r4: '#ff8070',
  a1: '#6a3a06', a2: '#d88a10', a3: '#ffd040',
  c1: '#06303a', c2: '#0c6a7a', c3: '#22c0d0', c4: '#a0f6ff',
  // Bois, lapin, rose
  b1: '#3a200e', b2: '#6a3e1e', b3: '#a06a36', w: '#f4f8ff', ro: '#ff9cc0',
  // Jaune danger
  y1: '#6a5208', y2: '#d8aa10', y3: '#ffe050'
});
const C = PAL.c;
const ACIER = PAL.sous(['k', 's0', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8']);
const OR = PAL.sous(['k', 'o0', 'o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7']);
const VERT = PAL.sous(['k', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6']);
const SOLP = PAL.sous(['k', 's0', 's1', 's2', 's3', 's4', 's5', 's6']);

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c)) * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
const centreSol = x => x < 960 ? 480 : x < 1680 ? 1320 : AX;
function solXZ(x, y) { const D = y - YH; return [(x - centreSol(x)) * 852 / D, 51000 / D]; }
function halo(t, cx, cy, r, cible, k, ey = 1) {
  for (let y = Math.max(0, Math.floor(cy - r / ey)); y < Math.min(H, cy + r / ey); y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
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
// Tête de lapin crétin (voir wc.js) : 0 rien, 1 poil, 2 oreille, 3 œil,
// 4 pupille, 5 bouche, 6 dent.
function lapin(u, v) {
  let p = 0;
  for (const s of [-1, 1]) {
    const eu = u - s * .42, ev = v + 1.25, a = s * .18;
    const ru = eu * Math.cos(a) + ev * Math.sin(a), rv = -eu * Math.sin(a) + ev * Math.cos(a);
    if ((ru / .24) ** 2 + (rv / .78) ** 2 <= 1) p = (ru / .1) ** 2 + ((rv - .08) / .58) ** 2 <= 1 ? 2 : 1;
  }
  if (u * u + (v / .86) ** 2 <= 1) p = 1;
  for (const s of [-1, 1]) {
    const du = u - s * .34, dv = v + .2;
    if (du * du + dv * dv <= .37 * .37) { p = 3; const pu = s < 0 ? -.08 : .1, pv = s < 0 ? .06 : -.1; if ((du - pu) ** 2 + (dv - pv) ** 2 <= .01) p = 4; }
  }
  if ((u / .44) ** 2 + ((v - .44) / .26) ** 2 <= 1 && v > .3) { p = 5; if (Math.abs(u) < .15 && Math.abs(u) > .015 && v < .58) p = 6; }
  return p;
}

// ---------------------------------------------------------------------------
// La lumière
// ---------------------------------------------------------------------------
const CUVES = [{ x: 74 }, { x: 170 }, { x: 266 }];
const ASC = { x0: AX - 76, x1: AX + 76, y0: 106, y1: SOL };
function lumVert(x, y) { let k = 0; for (const c of [...CUVES, { x: 480 }]) k += Math.exp(-(((x - c.x) / 70) ** 2 + ((y - 150) / 110) ** 2)); return Math.min(1.2, k); }
function lumOr(x, y) { return Math.exp(-(((x - AX) / 110) ** 2 + ((y - 170) / 120) ** 2)) + lumPlafond(x, y); }
function lumCyan(x, y) { return Math.exp(-(((x - 760) / 160) ** 2 + ((y - 110) / 80) ** 2)); }
function eclairer(v, x, y) {
  const g = lumVert(x, y), o = lumOr(x, y), c = lumCyan(x, y);
  return [v * (.5 + o * .7) + g * 10, v * (.55 + g * .5 + o * .45 + c * .25) + g * 26, v * (.7 + c * .45 + o * .1) + c * 18];
}

// ---------------------------------------------------------------------------
// Le mur : tôles d'acier rivetées et plaques d'or arrachées à l'épave
// ---------------------------------------------------------------------------
function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    const pw = 64, ph = 46, ry = Math.floor(y / ph), off = (ry & 1) * 24, rx = Math.floor((x + off) / pw);
    const jx = x + off - rx * pw, jy = y - ry * ph;
    const dore = hacher(rx, ry, 3) < .28 && y > 44;
    let v = 96 + (hacher(rx, ry, 4) - .5) * 24 + (fbm(x * .05, y * .05, 3, 5) - .5) * 30;
    // bosses de l'or cabossé, coulures sur l'acier
    if (dore) v += (fbm(x * .12, y * .12, 2, 6) - .5) * 70;
    else if (fbm(x * .3, y * .02, 2, 7) > .7) v *= .8;
    if (jx === 0 || jy === 0) v *= 1.35; else if (jx === pw - 1 || jy === ph - 1) v *= .35;
    if ((jx === 5 || jx === pw - 6) && (jy === 5 || jy === ph - 6)) v *= 1.7;       // rivets
    if ((jx === 6 || jx === pw - 5) && (jy === 6 || jy === ph - 5)) v *= .5;
    v *= 1 - lisse(SOL - 40, SOL, y) * .25;
    const [r, g, b] = eclairer(v, x, y);
    t.px[y * W + x] = dore ? OR.tramer(r * 1.25, g * .9, b * .3, x, y, 2) : ACIER.tramer(r * .9, g * .95, b * 1.1, x, y, 2);
  }
  // plinthe à bandes de danger au pied du mur
  for (let y = SOL - 12; y < SOL; y++) for (let x = 0; x < W; x++) {
    const raie = ((x + y) >> 3) & 1;
    let c = raie ? (y < SOL - 9 ? C.y3 : C.y2) : C.k;
    if (y === SOL - 12) c = C.s6; if (y === SOL - 1) c = C.k;
    t.pt(x, y, c);
  }
  // plafond : poutre d'acier, tuyaux
  for (let y = 0; y < 44; y++) for (let x = 0; x < W; x++) {
    let v = y < 14 ? 40 : y < 18 ? 120 - (y - 14) * 20 : 60 - (y - 18) * 1.2;
    if (y >= 30 && y < 40) { const u = (y - 35) / 5; v = 60 + (1 - u * u) * 70 - u * 30; }
    if (x % 80 < 3 && y > 18) v = 30;
    const [r, g, b] = eclairer(v, x, y + 40);
    t.px[y * W + x] = ACIER.tramer(r, g, b, x, y, 2);
  }
  t.hl(0, W - 1, 44, C.k);
}

// ---------------------------------------------------------------------------
// Les cuves : verre épais, liquide vert, un lapin endormi qui flotte dedans
// ---------------------------------------------------------------------------
const CUVE = { y0: 62, y1: 226, r: 36 };
function peindreCuves(t) {
  for (let i = 0; i < CUVES.length; i++) {
    const cx = CUVES[i].x, { y0, y1, r } = CUVE;
    // tuyaux qui montent au plafond
    for (const dx of [-14, 12]) for (let y = 44; y < y0 - 8; y++) for (let k = -3; k <= 3; k++) t.pt(cx + dx + k, y, k === -3 || k === 3 ? C.k : k < 0 ? C.s6 : C.s4);
    // le verre et le liquide
    for (let y = y0; y < y1; y++) for (let x = cx - r; x <= cx + r; x++) {
      const u = (x - cx) / r, n = Math.sqrt(Math.max(0, 1 - u * u));
      let v = 90 + n * 90 + (fbm(x * .08, y * .05, 2, 10 + i) - .5) * 40 + (1 - (y - y0) / (y1 - y0)) * 30;
      let c = VERT.tramer(v * .35, v, v * .4, x, y, 2);
      // le lapin endormi
      const p = lapin((x - cx) / 17, (y - y0 - 62 - i * 6) / 17);
      if (p) c = p === 3 ? C.g5 : p === 4 ? C.g6 : p === 5 ? C.g0 : p === 6 ? C.g4 : C.g1;
      if (!p && ((x - cx) / 15) ** 2 + ((y - y0 - 108 - i * 6) / 22) ** 2 <= 1) c = C.g1;
      if (y < y0 + 6) c = (y - y0) < 2 ? C.g6 : C.g4;           // surface
      if (Math.abs(u + .6) < .08 && y > y0 + 8) c = C.g6;         // reflet du verre
      if (Math.abs(u - .7) < .05 && y > y0 + 8) c = C.g4;
      if (Math.abs(u) > .94) c = C.g1;
      t.pt(x, y, c);
    }
    // couvercle et socle de métal, d'or pour la cuve du milieu
    for (const [ya, yb] of [[y0 - 10, y0], [y1, SOL - 12]]) for (let y = ya; y < yb; y++) for (let x = cx - r - 5; x <= cx + r + 5; x++) {
      const u = (x - cx) / (r + 5), v = 60 + (1 - u * u) * 90 - u * 40 + (y === ya ? 50 : 0);
      t.pt(x, y, x === cx - r - 5 || x === cx + r + 5 || y === yb - 1 ? C.k : i === 1 ? OR.tramer(v * 1.2, v * .85, v * .3, x, y, 2) : ACIER.tramer(v * .9, v, v * 1.1, x, y, 2));
    }
    // jauge et étiquette
    t.rect(cx - 12, y1 + 6, 24, 7, C.k); 
    for (let k = 0; k < 22; k++) t.pt(cx - 11 + k, y1 + 8 + (k > 15 ? 0 : 1), k < 16 ? C.g4 : C.r3);
    t.vl(cx - r - 1, y0, y1 - 1, C.k); t.vl(cx + r + 1, y0, y1 - 1, C.k);
  }
  // le halo vert sur le mur et le sol
  for (const c of CUVES) halo(t, c.x, 150, 120, C.g4, .3, .9);
}

// ---------------------------------------------------------------------------
// L'ascenseur d'or vers la salle du trône (la sortie)
// ---------------------------------------------------------------------------
const LAMPES = [];
function peindreAscenseur(t) {
  const A = ASC;
  // cadre d'or massif, en gradins
  for (let y = A.y0 - 22; y < A.y1; y++) for (let x = A.x0 - 18; x < A.x1 + 18; x++) {
    const ex = Math.min(x - (A.x0 - 18), A.x1 + 17 - x), ey = y - (A.y0 - 22);
    const e = Math.min(ex, ey);
    if (e >= 18) continue;
    let v = 120 + (e % 6 < 2 ? 70 : e % 6 === 5 ? -60 : 0) + (fbm(x * .1, y * .1, 2, 20) - .5) * 30;
    if (ex < ey && x > AX) v *= .75;
    v *= .8 + lumOr(x, y) * .5;
    t.pt(x, y, e === 0 || e === 17 ? C.k : OR.tramer(v * 1.15, v * .82, v * .32, x, y, 2));
  }
  // les portes coulissantes, fermées : panneaux d'or brossé, joint au centre
  for (let y = A.y0 - 4; y < A.y1; y++) for (let x = A.x0; x < A.x1; x++) {
    const gauche = x < AX, u = gauche ? (x - A.x0) / 76 : (A.x1 - 1 - x) / 76;
    let v = 140 + u * 30 + ((x * 3 + y) % 7 === 0 ? -14 : 0);
    if (x === (AX - 1) || x === AX) v = 20;
    if (x === (AX - 2) || x === (AX + 1)) v = 210;
    // tête de lapin gravée à cheval sur le joint
    const p = lapin((x - AX) / 30, (y - 186) / 30);
    if (p) v = p === 1 ? v + 26 : p === 2 ? v - 30 : p === 3 ? 230 : p === 4 ? 30 : p === 5 ? 50 : 230;
    const yl = y - A.y0;
    if (yl === 26 || yl === 128) v -= 50; if (yl === 27 || yl === 129) v += 40;
    v *= .85 + lumOr(x, y) * .3;
    t.pt(x, y, OR.tramer(v * 1.12, v * .82, v * .34, x, y, 2));
  }
  t.hl(A.x0, A.x1 - 1, A.y0 - 5, C.k);
  // fronton : panneau noir, TRÔNE et flèche
  const fx0 = (AX - 50), fx1 = (AX + 50), fy0 = A.y0 - 50, fy1 = A.y0 - 26;
  t.rect(fx0, fy0, fx1 - fx0, fy1 - fy0, C.k);
  t.rect(fx0 + 2, fy0 + 2, fx1 - fx0 - 4, fy1 - fy0 - 4, C.s1);
  const lt = largeurTexte('TRONE', 2);
  texte(t, 'TRONE', AX - lt / 2 + 8, fy0 + 7, C.o6, 2, C.o1);
  for (let k = 0; k < 6; k++) t.hl((AX - 32) - k, (AX - 32) + k, fy0 + 6 + k, C.o5);
  t.rect((AX - 34), fy0 + 12, 5, 5, C.o5);
  // couronne de lampes autour du cadre (elles s'allument en chenillard)
  for (let x = A.x0 - 10; x <= A.x1 + 10; x += 12) LAMPES.push([x, A.y0 - 14]);
  for (let y = A.y0 - 2; y < A.y1 - 14; y += 12) { LAMPES.push([A.x0 - 10, y]); LAMPES.push([A.x1 + 9, y]); }
  for (const [x, y] of LAMPES) { t.rect(x - 2, y - 2, 5, 5, C.k); t.rect(x - 1, y - 1, 3, 3, C.o2); }
  halo(t, AX, 175, 150, C.o5, .3, 1);
  // bouton d'appel
  t.rect(A.x1 + 24, 170, 12, 20, C.k); t.rect(A.x1 + 25, 171, 10, 18, C.s4);
  t.rect(A.x1 + 27, 174, 6, 5, C.y3); t.rect(A.x1 + 27, 181, 6, 5, C.s2);
}

// ---------------------------------------------------------------------------
// Le gros levier, sur son socle à bandes
// ---------------------------------------------------------------------------
function peindreLevier(t) {
  const cx = 354;
  forme(t, cx - 20, 190, cx + 20, SOL - 12, (x, y) => {
    const u = (x - cx) / 20, v = 70 + (1 - u * u) * 60 - u * 30 + (y < 194 ? 60 : 0);
    return ACIER.tramer(v * .9, v, v * 1.1, x, y, 2);
  });
  for (let y = 200; y < 214; y++) for (let x = cx - 16; x <= cx + 16; x++) t.pt(x, y, ((x + y) >> 2) & 1 ? C.y3 : C.k);
  // le bras, levé, penché vers la gauche, et sa boule rouge
  for (let k = 0; k < 70; k++) {
    const x = Math.round(cx - k * .42), y = 190 - k;
    for (let d = -2; d <= 2; d++) t.pt(x + d, y, d === -2 || d === 2 ? C.k : d < 0 ? C.s8 : C.s5);
  }
  forme(t, cx - 42, 108, cx - 18, 132, (x, y) => {
    const d = Math.hypot(x - (cx - 30), y - 120);
    if (d > 11) return 0;
    return Math.hypot(x - (cx - 34), y - 116) < 4 ? C.r4 : d < 8 ? C.r3 : C.r2;
  });
  balayerEllipse(cx, 190, 9, 4, (y, a, b) => t.hl(a, b, y, C.s3));
  texte(t, 'NE PAS', cx - 11, 218, C.k); texte(t, 'TIRER', cx - 9, 225, C.k);
  for (let y = 216; y < 232; y++) for (let x = cx - 14; x <= cx + 14; x++) if (t.lire(x, y) !== C.k) t.pt(x, y, C.y3);
  texte(t, 'NE PAS', cx - 11, 218, C.k); texte(t, 'TIRER', cx - 9, 225, C.k);
}

// ---------------------------------------------------------------------------
// Les pupitres : trois écrans, une console inclinée couverte de boutons
// ---------------------------------------------------------------------------
const ECRANS = [{ x0: 600, x1: 690 }, { x0: 704, x1: 816 }, { x0: 830, x1: 920 }];
const BOUTONS = [];
function peindrePupitres(t) {
  const ey0 = 72, ey1 = 142;
  for (const E of ECRANS) {
    for (let y = ey0 - 6; y < ey1 + 6; y++) for (let x = E.x0 - 6; x < E.x1 + 6; x++) {
      const bord = x === E.x0 - 6 || x === E.x1 + 5 || y === ey0 - 6 || y === ey1 + 5;
      const v = 70 + (y < ey0 - 3 ? 40 : 0) - (x > E.x1 + 2 ? 20 : 0);
      t.pt(x, y, bord ? C.k : ACIER.tramer(v * .9, v, v * 1.1, x, y, 2));
    }
    for (let y = ey0; y < ey1; y++) for (let x = E.x0; x < E.x1; x++) t.pt(x, y, y % 3 === 0 ? C.c1 : (hacher(x, y, 30) < .04 ? C.c2 : C.k));
  }
  // écran du milieu : la tête d'un lapin qui hurle
  for (let y = ey0 + 4; y < ey1 - 10; y++) for (let x = 704; x < 816; x++) {
    const p = lapin((x - 760) / 20, (y - 104) / 20);
    if (p) t.pt(x, y, p === 3 || p === 6 ? C.c4 : p === 4 || p === 5 ? C.k : y % 3 === 0 ? C.c2 : C.c3);
  }
  texte(t, 'BWAAAH', 760 - largeurTexte('BWAAAH') / 2, ey1 - 8, C.c4);
  texte(t, 'VENTOUSES', 606, ey0 + 4, C.c3);
  texte(t, 'NIVEAU', 836, ey0 + 4, C.c3);
  // console inclinée
  const cy0 = 164, cy1 = SOL - 12;
  for (let y = cy0; y < cy1; y++) for (let x = 590; x < 930; x++) {
    const plateau = y < cy0 + 30;
    let v = plateau ? 110 - (y - cy0) * 1.2 : 50 + (hacher(Math.floor(x / 40), 0, 31) < .5 ? 10 : 0);
    if (x % 40 === 0 && !plateau) v = 20;
    const [r, g, b] = eclairer(v, x, y);
    t.pt(x, y, x === 590 || x === 929 || y === cy0 || y === cy0 + 30 ? C.k : ACIER.tramer(r * .9, g, b * 1.1, x, y, 2));
  }
  t.hl(590, 929, cy0 + 1, C.s8);
  // boutons, voyants, curseurs
  for (let i = 0; i < 26; i++) {
    const x = 600 + i * 12 + (i % 2) * 3, y = cy0 + 7 + (i % 3) * 7;
    BOUTONS.push([x, y, hacher(i, 0, 32)]);
    t.rect(x - 1, y - 1, 6, 5, C.k);
  }
  for (let i = 0; i < 8; i++) {
    const x = 604 + i * 40, y = cy0 + 40;
    t.rect(x, y, 24, 14, C.k); t.rect(x + 1, y + 1, 22, 12, C.s2);
    for (let k = 0; k < 4; k++) { t.vl(x + 4 + k * 5, y + 3, y + 10, C.s0); t.rect(x + 3 + k * 5, y + 3 + Math.floor(hacher(i, k, 33) * 6), 3, 2, C.s7); }
  }
  // câbles qui pendent du plafond (dont un arraché qui crache)
  for (const [a, b, creux, col] of [[300, 600, 40, C.r2], [560, 940, 30, C.s3], [620, 900, 52, C.y1], [0, 330, 24, C.s3]]) {
    for (let x = a; x <= b; x++) {
      const u = (x - a) / (b - a), y = Math.round(44 + Math.sin(u * Math.PI) * creux);
      t.pt(x, y, col); t.pt(x, y + 1, col); t.pt(x, y + 2, C.k); t.pt(x, y - 1, C.k);
    }
  }
  // le câble arraché : il pend du plafond, gaine rouge, cuivre à nu
  for (let y = 44; y < 108; y++) {
    const x = Math.round(694 + Math.sin((y - 44) / 22) * 6);
    t.pt(x - 1, y, C.k); t.pt(x, y, C.r3); t.pt(x + 1, y, C.r2); t.pt(x + 2, y, C.k);
  }
  for (let k = 0; k < 5; k++) t.pt(695 + (k % 2) * 2 - 1, 108 + k, C.a3);
}
const ETINC = { x: 696, y: 112 };

// ---------------------------------------------------------------------------
// Le sol : tôle larmée, bandes de danger devant l'ascenseur, flaques de lumière
// ---------------------------------------------------------------------------
function peindreSol(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    const D = y - YH;
    const tx = (X + 3000) / 64, tz = (Z - 40) / 3.6;
    const ix = Math.floor(tx), iz = Math.floor(tz), fx = tx - ix, fz = tz - iz;
    const px = 64 * 852 / D, pz = 3.6 * D * D / 51000;
    let v = 70 + (hacher(ix, iz, 40) - .5) * 14 + (fbm(X * .02, Z * .4, 3, 41) - .5) * 22;
    // larmes de la tôle : petits traits en chevrons
    const lx = (X + 3000) / 7, lz = (Z - 40) / .42;
    const cx = lx - Math.floor(lx) - .5, cz = lz - Math.floor(lz) - .5;
    const sens = ((Math.floor(lx) + Math.floor(lz)) & 1) ? 1 : -1;
    if (Math.abs(cx * sens + cz) < .12 && Math.abs(cx) < .3 && D > 600) v += 26;
    if (fx * px < 1.2 || fz * pz < 1.2) v = 30;
    else if (fz * pz < 2.4) v += 18;
    // boulons aux coins des plaques
    if (fx * px < 5 && fx * px > 2.5 && fz * pz < 5 && fz * pz > 2.5) v += 40;
    v *= 1 - (y - SOL) / 900;
    const g = lumVert(x, SOL + 10) * Math.exp(-(y - SOL) / 170), o = lumOr(x, 200) * Math.exp(-(y - SOL) / 140), c = lumCyan(x, 120) * Math.exp(-(y - SOL) / 120);
    t.px[y * W + x] = SOLP.tramer(v * (.62 + o * .3), v * (.7 + g * .3 + o * .2 + c * .2) + g * 10, v * (.82 + c * .3) + c * 8, x, y, 2.4);
  }
  // palier devant l'ascenseur, cerné de bandes de danger
  for (let y = SOL; y < 330; y++) {
    const [X0] = solXZ(AX - 80, y), D = y - YH;
    for (let x = AX - 96; x < AX + 96; x++) {
      const [X, Z] = solXZ(x, y);
      const bandeX = Math.abs(X) > 150 * 852 / 600 - 0 && Math.abs(X) < 999;
      const bord = Math.abs(Math.abs((x - AX) / (96 + (y - SOL) * .2)) - 1) < 10 / (96 + (y - SOL) * .2) || (y >= 318);
      if (Math.abs(x - AX) > 96 + (y - SOL) * .2) continue;
      if (bord) t.pt(x, y, (Math.floor((X + Z * 6) / 9) & 1) ? C.y2 : C.k);
    }
  }
  t.hl(0, W - 1, SOL, C.s6); t.hl(0, W - 1, SOL + 1, C.k);
  // flaque de vert sous les cuves, d'or devant l'ascenseur
  for (const c of CUVES) halo(t, c.x, SOL + 30, 100, C.g4, .24, 2);
  halo(t, AX, SOL + 30, 130, C.o5, .28, 2);
  halo(t, 480, SOL + 30, 110, C.g4, .2, 2);
  for (const lx of LAMPES_PL) halo(t, lx, SOL + 40, 120, C.a3, .1, 2);
  // les raccords du sol : deux bandes de danger, de biais
  for (const sx of [960, 1680]) for (let y = SOL + 2; y < H; y++) for (let k = -8; k <= 8; k++) {
    const x = sx + k + Math.round((y - SOL) * .04 * (sx < 1300 ? 1 : -1));
    t.pt(x, y, Math.abs(k) === 8 ? C.k : ((y + k * 2) >> 3) & 1 ? C.y2 : C.s1);
  }
  halo(t, 760, SOL + 30, 170, C.c3, .2, 2.2);
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// Les ventouses suspendues à la chaîne du plafond, qui défilent vers la droite.
function ventouse(t, x, y) {
  // crochet, manche de bois, cloche de caoutchouc rouge en bas
  t.vl(x, y, y + 4, C.s8); t.pt(x + 1, y + 4, C.s7); t.pt(x - 1, y + 1, C.s7);
  for (let k = 5; k < 20; k++) { t.pt(x - 3, y + k, C.k); t.pt(x - 2, y + k, C.b3); t.pt(x - 1, y + k, C.b3); t.pt(x, y + k, C.b2); t.pt(x + 1, y + k, C.b1); t.pt(x + 2, y + k, C.k); }
  t.hl(x - 3, x + 2, y + 5, C.k);
  for (let k = 0; k < 13; k++) {
    const w = 3 + Math.round(Math.sqrt(k / 12) * 10);
    t.pt(x - w - 1, y + 20 + k, C.k); t.pt(x + w, y + 20 + k, C.k);
    for (let d = -w; d < w; d++) t.pt(x + d, y + 20 + k, d < -w + 3 ? C.r4 : d > w - 4 ? C.r1 : k < 3 ? C.r3 : C.r2);
  }
  t.hl(x - 14, x + 13, y + 33, C.r1); t.hl(x - 14, x + 13, y + 34, C.k);
}
function chaine(t, temps) {
  const dec = (temps * 30) % 64;
  for (let x = -64 + dec; x < W + 64; x += 64) ventouse(t, Math.round(x), 17);
  // les maillons de la chaîne
  const d2 = Math.floor(temps * 30) % 6;
  for (let x = 0; x < W; x++) t.pt(x, 17, ((x - d2) % 6 + 6) % 6 < 3 ? C.s7 : C.s3);
}
function bulles(t, temps) {
  for (let i = 0; i < CUVES.length; i++) {
    const cx = CUVES[i].x;
    for (let b = 0; b < 14; b++) {
      const per = 2 + hacher(i, b, 50) * 2.5, q = ((temps / per + hacher(i, b, 51)) % 1);
      const y = Math.round(CUVE.y1 - 4 - q * (CUVE.y1 - CUVE.y0 - 10));
      const x = Math.round(cx + (hacher(i, b, 52) - .5) * 52 + Math.sin(temps * 3 + b) * 2);
      const r = hacher(i, b, 53) < .3 ? 2 : 1;
      if (r === 2) { t.pt(x, y - 1, C.g6); t.pt(x - 1, y, C.g6); t.pt(x + 1, y, C.g5); t.pt(x, y + 1, C.g5); t.pt(x, y, C.g3); }
      else t.pt(x, y, C.g6);
    }
    // la lueur de la cuve respire
    const k = .1 + .08 * Math.sin(temps * 2 + i * 2.1);
    for (let y = CUVE.y0 + 6; y < CUVE.y1; y += 2) for (let x = cx - 30; x <= cx + 30; x += 2) t.teinte(x + ((y >> 1) & 1), y, PAL, C.g6, k);
  }
}
function voyants(t, temps) {
  const f = Math.floor(temps * 6);
  for (let i = 0; i < BOUTONS.length; i++) {
    const [x, y, h] = BOUTONS[i];
    const on = hacher(i, Math.floor(f * (.3 + h)), 60) < .55;
    const c = h < .4 ? (on ? C.r3 : C.r1) : h < .7 ? (on ? C.a3 : C.a1) : (on ? C.g5 : C.g2);
    t.rect(x, y, 4, 3, c);
    if (on) t.pt(x, y, C.w);
  }
  // onde sur l'écran de gauche, barres sur celui de droite
  for (let x = 602; x < 688; x++) {
    const y = Math.round(112 + Math.sin(x * .2 - temps * 6) * 10 * Math.sin(x * .05 + temps));
    t.pt(x, y, C.c4); t.pt(x, y + 1, C.c3);
  }
  for (let k = 0; k < 8; k++) {
    const h = Math.round(12 + 30 * Math.abs(Math.sin(temps * 2.3 + k * 1.3)));
    t.rect(836 + k * 10, 138 - h, 7, h, h > 34 ? C.r3 : C.c3);
  }
  // chenillard autour de l'ascenseur
  const n = LAMPES.length, tete = Math.floor(temps * 12) % n;
  for (let i = 0; i < n; i++) {
    const [x, y] = LAMPES[i];
    const d = (tete - i + n) % n;
    if (d < 4 || i % 4 === Math.floor(temps * 2) % 4) { t.rect(x - 1, y - 1, 3, 3, d < 2 ? C.o7 : C.o5); t.pt(x, y, C.o7); }
  }
}
function etincelles(t, temps) {
  const cyc = Math.floor(temps / .9), u = temps - cyc * .9;
  if (u > .45) return;
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (.15 + hacher(cyc, i, 70) * .7), v = 40 + hacher(cyc, i, 71) * 90;
    const x = ETINC.x + Math.cos(a) * v * u * (hacher(cyc, i, 72) < .5 ? -1 : 1), y = ETINC.y + Math.sin(a) * v * u + 180 * u * u;
    t.pt(Math.round(x), Math.round(y), u < .15 ? C.w : C.a3);
    t.pt(Math.round(x - Math.cos(a) * 2), Math.round(y - 2), C.a2);
  }
  if (u < .08) {
    halo(t, ETINC.x, ETINC.y, 26, C.c4, .6, 1);
    for (let k = 0; k < 6; k++) t.pt(ETINC.x + Math.round((hacher(cyc, k, 73) - .5) * 14), ETINC.y + Math.round((hacher(cyc, k, 74) - .5) * 10), C.w);
  }
}

// ---------------------------------------------------------------------------
// LA CUVE GÉANTE ÉVENTRÉE (x 420-540), là où se cachaient les Sans-Visage :
// le verre a éclaté en couronne, l'intérieur est vide et dégouline de vert.
// ---------------------------------------------------------------------------
function peindreCuveGeante(t) {
  const cx = 480, y0 = 70, y1 = 226, r = 58;
  for (const dx of [-20, 18]) for (let y = 44; y < y0 - 10; y++) for (let k = -4; k <= 4; k++) t.pt(cx + dx + k, y, k === -4 || k === 4 ? C.k : k < 0 ? C.s6 : C.s4);
  // la cassure : un bord dentelé, plus haut sur les côtés
  const casse = x => { const u = Math.abs(x - cx) / r; return y0 + 60 - u * u * 52 + Math.floor(hacher(Math.floor(x / 5), 0, 90) * 22); };
  for (let y = y0; y < y1; y++) for (let x = cx - r; x <= cx + r; x++) {
    const u = (x - cx) / r, n = Math.sqrt(Math.max(0, 1 - u * u));
    let c;
    if (y < casse(x)) {
      // le vide : le mur du fond, vu à travers, assombri
      const v = 30 + n * 20 + (fbm(x * .1, y * .05, 2, 91) - .5) * 12;
      c = ACIER.tramer(v * .8, v * .95, v * 1.1, x, y, 2);
      if (Math.abs(u) > .9) c = C.g1;
    } else {
      // le fond de la cuve : métal mouillé, filets de vert qui coulent
      let v = 50 + n * 60 - (y1 - y) * .1;
      const coule = hacher(x, 0, 92) < .18 && ((y + Math.floor(hacher(x, 1, 92) * 40)) % 40) < 26;
      c = coule ? (y % 7 === 0 ? C.g5 : C.g3) : VERT.tramer(v * .3, v * .8, v * .35, x, y, 2);
      if (y === casse(x) || y === casse(x) + 1) c = C.g6;
    }
    // le verre restant : épais, verdâtre, avec un reflet
    if (y >= casse(x) && Math.abs(u) > .82) c = Math.abs(u) > .95 ? C.g1 : (u < 0 ? C.g5 : C.g3);
    t.pt(x, y, c);
  }
  // le couvercle arraché, qui pend de travers sur un tuyau
  for (let k = 0; k < 90; k++) {
    const x = Math.round(cx - 54 + k), y = Math.round(y0 - 22 + k * .28);
    for (let d = 0; d < 7; d++) t.pt(x, y + d, d === 0 || d === 6 ? C.k : d < 3 ? C.s7 : C.s4);
  }
  // le socle, d'or cabossé
  for (let y = y1; y < SOL - 12; y++) for (let x = cx - r - 6; x <= cx + r + 6; x++) {
    const u = (x - cx) / (r + 6), v = 60 + (1 - u * u) * 90 - u * 40 + (y === y1 ? 50 : 0) + (fbm(x * .2, y * .2, 2, 93) - .5) * 40;
    t.pt(x, y, x === cx - r - 6 || x === cx + r + 6 || y === SOL - 13 ? C.k : OR.tramer(v * 1.2, v * .85, v * .3, x, y, 2));
  }
  t.vl(cx - r - 1, y0, y1 - 1, C.k); t.vl(cx + r + 1, y0, y1 - 1, C.k);
  // des éclats de verre au pied
  for (let i = 0; i < 24; i++) {
    const x = cx - 90 + Math.floor(hacher(i, 0, 94) * 180), y = SOL + 4 + Math.floor(hacher(i, 1, 94) * 40);
    t.pt(x, y, C.g6); t.pt(x + 1, y, C.g4); if (i % 3 === 0) t.pt(x, y - 1, C.g5);
  }
  // la plaque : SUJET 0
  t.rect(cx - 26, y1 + 10, 52, 11, C.k); t.rect(cx - 25, y1 + 11, 50, 9, C.s2);
  texte(t, 'SUJET 0', cx - largeurTexte('SUJET 0') / 2, y1 + 13, C.a3);
}

// ---------------------------------------------------------------------------
// LA CHAÎNE DES VENTOUSES (x 960-1680) : la trémie de caoutchouc, la presse
// VENTOUSATRON 3000 (son piston bouge, image()), les caisses de la sortie de
// chaîne ; et au sol, le TAPIS ROULANT, qui pousse vers la gauche (le script
// fait la même chose aux joueurs).
// ---------------------------------------------------------------------------
export const TAPIS = [1010, 352, 1630, 452];   // en pieds (= l'écran au sol)
const PRESSE = { x: 1320, y0: 62, enclume: 204 };
function peindreChaine(t) {
  // la trémie : un entonnoir d'acier plein de caoutchouc rouge
  forme(t, 1060, 70, 1180, 200, (x, y) => {
    const q = (y - 70) / 130, w = q < .55 ? 60 : 60 - (q - .55) / .45 * 44;
    if (Math.abs(x - 1120) > w) return 0;
    const u = (x - 1120) / w;
    if (q < .08) return u < -.8 ? C.s8 : C.s6;
    const v = 60 + (1 - u * u) * 70 - u * 30;
    return ACIER.tramer(v * .9, v, v * 1.1, x, y, 2);
  });
  for (let x = 1064; x < 1176; x++) for (let y = 62; y < 72; y++) { const b = Math.sin(x * .3) * 2 + Math.sin(x * .11) * 3; if (y > 68 - b) t.pt(x, y, (x + y) % 5 ? C.r2 : C.r3); }
  texte(t, 'CAOUTCHOUC', 1120 - largeurTexte('CAOUTCHOUC') / 2, 110, C.y3, 1, C.k);
  for (let y = 200; y < SOL - 12; y++) for (let k = -5; k <= 5; k++) t.pt(1120 + k, y, k === -5 || k === 5 ? C.k : k < 0 ? C.s5 : C.s3);
  // la presse : deux montants, une traverse, l'enclume
  const P = PRESSE;
  for (const [a, b] of [[1236, 1262], [1378, 1404]]) for (let y = 44; y < SOL - 12; y++) for (let x = a; x < b; x++) {
    const u = (x - a) / (b - a) * 2 - 1, v = 60 + (1 - u * u) * 80 - u * 40;
    let c = ACIER.tramer(v * .85, v * .95, v * 1.1, x, y, 2);
    if (((x + y) >> 3) & 1 && y > SOL - 40) c = C.y2;
    if (x === a || x === b - 1) c = C.k;
    t.pt(x, y, c);
  }
  for (let y = P.y0 - 18; y < P.y0 + 6; y++) for (let x = 1228; x < 1412; x++) {
    const v = 80 + (y < P.y0 - 14 ? 60 : 0) - (y - P.y0 + 18) * 2;
    t.pt(x, y, y === P.y0 - 18 || y === P.y0 + 5 ? C.k : ACIER.tramer(v * .9, v, v * 1.1, x, y, 2));
  }
  texte(t, 'VENTOUSATRON 3000', 1320 - largeurTexte('VENTOUSATRON 3000') / 2, P.y0 - 11, C.a3);
  // le corps du vérin, fixe
  for (let y = P.y0 + 6; y < P.y0 + 40; y++) for (let x = 1296; x < 1344; x++) {
    const u = (x - 1320) / 24, v = 70 + (1 - u * u) * 90 - u * 40;
    t.pt(x, y, x === 1296 || x === 1343 ? C.k : ACIER.tramer(v * .9, v, v * 1.1, x, y, 2));
  }
  // l'enclume, et une ventouse à moitié écrasée dessus
  forme(t, 1276, P.enclume, 1364, SOL - 12, (x, y) => {
    const v = 90 - (y - P.enclume) * 2 + (y < P.enclume + 4 ? 70 : 0);
    return ACIER.tramer(v * .9, v, v * 1.1, x, y, 2);
  });
  // les voyants de la presse
  for (let k = 0; k < 4; k++) { t.rect(1384, 90 + k * 12, 14, 8, C.k); t.rect(1386, 92 + k * 12, 10, 4, [C.r3, C.a3, C.g4, C.c3][k]); }
  // la sortie de chaîne : caisses de ventouses empilées, un écran « QUOTA »
  for (const [x, y, w, h] of [[1440, 168, 70, 50], [1520, 168, 64, 50], [1470, 118, 70, 50], [1600, 190, 56, 28]]) {
    forme(t, x, y, x + w, y + h, (xx, yy) => (yy - y) % 12 === 0 || xx === x || xx === x + w ? C.b1 : xx < x + 5 ? C.b3 : C.b2);
    texte(t, 'PLOP', x + w / 2 - 7, y + 18, C.b1);
    for (let k = 0; k < Math.floor(w / 18); k++) { const vx = x + 9 + k * 18; t.rect(vx - 5, y - 7, 11, 7, C.r2); t.hl(vx - 5, vx + 5, y - 7, C.r3); t.rect(vx - 1, y - 17, 3, 10, C.b2); }
  }
  t.rect(1530, 66, 110, 64, C.k); t.rect(1534, 70, 102, 56, C.c1);
  for (let y = 70; y < 126; y += 3) t.hl(1534, 1635, y, C.c2);
  texte(t, 'QUOTA', 1546, 76, C.c4, 2);
  texte(t, '9999 %', 1552, 96, C.a3, 2);
  texte(t, 'BWAH', 1562, 114, C.c3);
}
function peindreTapis(t) {
  const [x0, y0, x1, y1] = TAPIS;
  // l'épaisseur du tapis, et ses rouleaux vus de face
  for (let y = y1; y < y1 + 16; y++) for (let x = x0 - 12; x <= x1 + 12; x++) {
    const k = ((x - x0 + 1000) % 26);
    let c = y === y1 + 15 ? C.k : k < 2 ? C.k : ACIER.tramer(60 + (y1 + 8 - y) * 4, 66 + (y1 + 8 - y) * 4, 80 + (y1 + 8 - y) * 4, x, y, 2);
    if (k >= 8 && k <= 18 && y > y1 + 3 && y < y1 + 13) c = Math.hypot(k - 13, y - y1 - 8) < 5 ? (k < 12 ? C.s7 : C.s4) : c;
    t.pt(x, y, c);
  }
  // la bande de caoutchouc noir (les chevrons défilent dans image())
  for (let y = y0; y < y1; y++) for (let x = x0; x <= x1; x++) {
    let v = 34 + (hacher(x >> 2, y >> 2, 95) - .5) * 6 + (y < y0 + 4 ? 20 : 0);
    t.px[y * W + x] = SOLP.tramer(v * .8, v * .85, v, x, y, 2);
  }
  // les rails, cerclés de bandes de danger, et les tambours des extrémités
  for (const ya of [y0 - 8, y1 - 2]) for (let y = ya; y < ya + 8; y++) for (let x = x0 - 12; x <= x1 + 12; x++) {
    const raie = ((x + y) >> 3) & 1;
    t.pt(x, y, y === ya || y === ya + 7 ? C.k : raie ? (y < ya + 3 ? C.y3 : C.y2) : C.s1);
  }
  for (const xa of [x0 - 12, x1 + 1]) for (let y = y0; y < y1; y++) for (let x = xa; x < xa + 12; x++) {
    const u = (x - xa) / 11, v = 60 + Math.sin(u * Math.PI) * 100;
    t.pt(x, y, x === xa || x === xa + 11 ? C.k : ACIER.tramer(v * .9, v, v * 1.1, x, y, 2));
  }
  // les flèches peintes de chaque côté : ça part vers la gauche
  for (const x of [x0 + 20, x1 - 40]) for (let k = 0; k < 9; k++) { t.hl(x + 8 - k, x + 22 - k, y0 - 22 + k, C.y3); t.hl(x + 8 - k, x + 22 - k, y0 - 22 + 17 - k, C.y3); }
}
function chevrons(t, temps) {
  const [x0, y0, x1, y1] = TAPIS, dec = (temps * 70) % 40;
  for (let x = x0 + 40 - dec; x < x1; x += 40) for (let y = y0 + 6; y < y1 - 4; y++) {
    const dx = Math.round(Math.abs(y - (y0 + y1) / 2) * .35);
    const xx = Math.round(x + dx);
    if (xx < x0 + 2 || xx > x1 - 4) continue;
    t.pt(xx, y, C.s5); t.pt(xx + 1, y, C.s4); t.pt(xx + 2, y, C.s2);
  }
}
function presse(t, temps) {
  // le piston descend d'un coup, reste, remonte doucement
  const P = PRESSE, q = (temps % 1.8) / 1.8;
  const k = q < .1 ? q / .1 : q < .3 ? 1 : q < .8 ? 1 - (q - .3) / .5 : 0;
  const yb = Math.round(P.y0 + 40 + k * (P.enclume - P.y0 - 58));
  for (let y = P.y0 + 40; y < yb; y++) for (let x = 1312; x < 1328; x++) t.pt(x, y, x === 1312 || x === 1327 ? C.k : x < 1317 ? C.s8 : C.s6);
  for (let y = yb; y < yb + 14; y++) for (let x = 1292; x < 1348; x++) t.pt(x, y, x === 1292 || x === 1347 || y === yb + 13 ? C.k : y < yb + 3 ? C.s8 : C.s5);
  // la ventouse sous le piston : ronde, puis aplatie
  const plat = q > .08 && q < .8;
  const w = plat ? 20 : 13, h = plat ? 4 : 10, yv = P.enclume - h;
  for (let y = yv; y < P.enclume; y++) for (let x = 1320 - w; x <= 1320 + w; x++) t.pt(x, y, y === yv ? C.r3 : x < 1316 - w / 2 ? C.r3 : C.r2);
  if (q > .1 && q < .18) {
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI, rr = 10 + (q - .1) * 300; t.pt(Math.round(1320 + Math.cos(a) * rr * 1.6), Math.round(P.enclume - 2 - Math.sin(a) * rr * .3), C.a3); }
    texte(t, 'PLOP', 1306, P.enclume - 40, C.w, 2, C.k);
  }
}

// ---------------------------------------------------------------------------
// LA SOUTE DES SANS-VISAGE (x 1680-2400) : deux capsules d'or ouvertes et
// vides, l'emblème au masque lisse, une pancarte des lapins, et l'ascenseur.
// ---------------------------------------------------------------------------
const CAPSULES = [1740, 1880];
function peindreSoute(t) {
  for (const cx of CAPSULES) {
    const y0 = 70, y1 = SOL - 14, r = 38;
    forme(t, cx - r, y0, cx + r, y1, (x, y) => {
      const u = (x - cx) / r, yy = y < y0 + r ? Math.hypot(x - cx, y - y0 - r) / r : Math.abs(u);
      if (yy > 1) return 0;
      // l'intérieur ouvert, sombre, capitonné, avec la forme d'un corps
      if (yy < .72 && y > y0 + 14) {
        const corps = (((x - cx) / 14) ** 2 + ((y - y0 - 40) / 12) ** 2 <= 1) || (Math.abs(x - cx) < 16 - Math.max(0, y - y0 - 120) * .1 && y > y0 + 50 && y < y1 - 10);
        const v = corps ? 16 : 34 + ((x + y) % 10 < 2 ? -10 : 0);
        return ACIER.tramer(v * .7, v * .7, v, x, y, 2);
      }
      const g = 90 + (1 - u * u) * 120 - u * 60 + (fbm(x * .1, y * .05, 2, 96) - .5) * 30;
      return OR.tramer(g * 1.15, g * .82, g * .32, x, y, 2);
    });
    // la porte arrachée, posée de travers au pied
    forme(t, cx + 18, y1 - 30, cx + 70, y1 + 4, (x, y) => {
      const u = (x - cx - 44) / 26, v = (y - y1 + 13) / 17 + u * .3;
      if (u * u + v * v > 1) return 0;
      const g = 110 - u * 50 + (v < -.3 ? 60 : 0);
      return OR.tramer(g * 1.15, g * .82, g * .32, x, y, 2);
    });
    // l'œil jaune d'un voyant encore allumé
    t.rect(cx - 3, y0 + 4, 6, 4, C.k); t.rect(cx - 2, y0 + 5, 4, 2, C.a3);
  }
  // l'emblème : un masque lisse, sans visage, sur une plaque d'or arrachée
  const ex = 2010, ey = 130;
  forme(t, ex - 50, ey - 60, ex + 50, ey + 60, (x, y) => {
    const d = Math.hypot((x - ex) / 50, (y - ey) / 60);
    if (d > 1 || (x - ex) + (y - ey) * .6 > 42 + hacher(y >> 2, 0, 97) * 8) return 0;   // le coin arraché
    const g = 120 + (fbm(x * .08, y * .08, 2, 98) - .5) * 60;
    return OR.tramer(g * 1.1, g * .8, g * .3, x, y, 2);
  });
  balayerEllipse(ex, ey - 4, 22, 30, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x === a || x === b ? C.k : (x - ex) < -8 ? C.o6 : C.o4); });
  for (const s of [-1, 1]) t.hl(ex + s * 9 - 4, ex + s * 9 + 4, ey - 8, C.o1);
  // la pancarte des lapins, clouée sur l'emblème
  forme(t, ex - 36, ey + 34, ex + 40, ey + 58, (x, y) => { const yy = y - Math.round((x - ex) * .08); return yy < ey + 36 || yy > ey + 54 ? 0 : (yy - ey) % 6 === 5 ? C.b1 : C.b2; });
  texte(t, 'PAS TOUCHE', ex - 26, ey + 40, C.r3);
  texte(t, 'BWAH', ex - 6, ey + 48, C.r3);
}
// Les lampes du plafond du couloir
const LAMPES_PL = [1110, 1520, 1810, 2090];
function lumPlafond(x, y) { let k = 0; for (const lx of LAMPES_PL) k += Math.exp(-(((x - lx) / 120) ** 2 + ((y - 90) / 160) ** 2)); return Math.min(1, k) * .55; }
function peindreLampes(t) {
  for (const lx of LAMPES_PL) {
    for (let y = 44; y < 54; y++) t.vl(lx, 44, 54, C.s3);
    forme(t, lx - 20, 54, lx + 20, 64, (x, y) => { const u = (x - lx) / 20; return Math.abs(u) > (y - 54) / 10 * .6 + .4 ? 0 : y > 61 ? C.a3 : u < -.3 ? C.s7 : C.s5; });
    halo(t, lx, 70, 90, C.a3, .18, 1.2);
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreSol(t);
  peindreCuves(t);
  peindreAscenseur(t);
  peindreLevier(t);
  peindreCuveGeante(t);
  peindrePupitres(t);
  peindreChaine(t);
  peindreSoute(t);
  peindreLampes(t);
  peindreTapis(t);
  // rail de la chaîne au plafond
  for (let x = 0; x < W; x++) { t.pt(x, 14, C.s8); t.pt(x, 15, C.s5); t.pt(x, 16, C.k); }
  // vignette
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ex = x < 480 ? x - 480 : x > W - 480 ? x - (W - 480) : 0;
    const k = lisse(.62, 1.2, Math.hypot(ex / 520, (y - 300) / 330)) * .6;
    if (k > .05) t.teinte(x, y, PAL, C.s0, k);
  }
  // premier plan : caisse de ventouses en bas à droite, bidon vert à gauche
  forme(t, 2340, 540, 2398, 598, (x, y) => (y - 540) % 14 === 0 || x === 2340 || x === 2398 ? C.b1 : x < 2346 ? C.b3 : C.b2);
  texte(t, 'PLOP', 2353, 566, C.b1);
  for (const dx of [2350, 2366, 2382]) { t.rect(dx - 5, 532, 11, 9, C.r2); t.hl(dx - 5, dx + 5, 532, C.r3); t.rect(dx - 1, 522, 3, 10, C.b2); }
  forme(t, 6, 530, 44, 598, (x, y) => { const u = (x - 25) / 19; const v = 80 + (1 - u * u) * 100 - u * 40 - ((y - 530) % 22 < 2 ? 40 : 0); return VERT.tramer(v * .35, v, v * .4, x, y, 2); });
  texte(t, 'BWA', 15, 560, C.g0);
  FOND = t;
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    bulles(t, temps);
    voyants(t, temps);
    chaine(t, temps);
    etincelles(t, temps);
    chevrons(t, temps);
    presse(t, temps);
    return t;
  }
  return { image };
}
