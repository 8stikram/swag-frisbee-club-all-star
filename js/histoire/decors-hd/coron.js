// ---------------------------------------------------------------------------
// RUE DES CORONS — chapitre 2, salle 2.
//
// LUMIÈRE (déclarée d'abord) :
//  - fin de jour sous la Grande Drache : ciel bas gris-violet, aucun soleil,
//    une lumière diffuse qui vient d'en haut à gauche ;
//  - au fond, le grand terril noir et les quatre visages des Gardiens taillés
//    dedans : éclairés par le ciel seulement, leurs yeux brillent faiblement
//    de leur couleur (ambre, rouge, orange, rose) ;
//  - dans la rue, des sources chaudes et courtes : fenêtres des corons,
//    réverbères, la vitrine de l'estaminet qui déborde sur le trottoir ;
//  - les pavés mouillés reflètent tout, les flaques encore plus.
//
// MATIÈRES : brique rouge sombre des corons (linteaux en brique claire),
// tuiles flamandes brun-rouge, schiste noir du terril (bouleaux maigres sur
// les flancs), acier riveté rouge oxyde du chevalement, boiserie vert bouteille
// de l'estaminet, pavés de grès.
//
// Plan : ciel et terril 0-110, corons 100-238, trottoir 238-252, rue pavée où
// l'on se bat 252-600. La sortie : la porte de l'estaminet « AU BILOUTE
// ÉTERNEL », en haut à droite (x 800-900).
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
const YF = 238;            // pied des façades
const YB = 252;            // bordure du trottoir : la rue commence
const YH = -300;

const PAL = new Palette({
  v0: '#16141f', v1: '#221f2e', v2: '#302c3e', v3: '#413c50', v4: '#555066', v5: '#6b657b', v6: '#847e92', v7: '#a09aac', v8: '#bdb8c6',
  b0: '#1c0e0e', b1: '#2e1513', b2: '#441d19', b3: '#5c271f', b4: '#753226', b5: '#8f412f', b6: '#a8553b', b7: '#c27a58',
  j1: '#2b2729', j2: '#433d3d', p1: '#4f4c52', p2: '#6a666c', p3: '#8a8588', p4: '#aaa49f', p5: '#cbc4ba', p6: '#e6dfd2',
  // Tuiles flamandes
  q0: '#1e0d0c', q1: '#361612', q2: '#4e2018', q3: '#682c1e', q4: '#833c27',
  // Schiste du terril
  t0: '#09090d', t1: '#111117', t2: '#1a1a22', t3: '#25242e', t4: '#33313d',
  // Acier oxyde du chevalement
  o0: '#2a0f0a', o1: '#4a1a10', o2: '#6e2a18', o3: '#93402a',
  // Boiserie vert bouteille
  f0: '#08110e', f1: '#10201a', f2: '#183026', f3: '#244636', f4: '#38624c',
  g1: '#3d4556', g2: '#566078', g3: '#76829a',
  l0: '#4a2c10', l1: '#8a4e18', l2: '#c97d26', l3: '#f0aa3c', l4: '#ffd677', l5: '#fff1c2',
  s0: '#0f0f16', s1: '#181820', s2: '#22222c', s3: '#2d2d39', s4: '#3a3a47', s5: '#4a4a58', s6: '#5d5c6a', s7: '#74727f',
  u1: '#5a2a14', u2: '#8a4520',
  // Couleurs des Gardiens : bière, VAFC, maroilles, fricadelle
  a1: '#8a5a12', a2: '#e0a02a', x1: '#7a1418', x2: '#c22a2a', m1: '#9a4a12', m2: '#e07a24', m3: '#7cae3a', r1: '#a0306a', r2: '#ff6fbf', r3: '#ffd0ec',
  // Bouleaux, mousse
  e1: '#2c3a26', e2: '#4a5c34', e3: '#c9c6bc',
  // Télé
  i1: '#4a6aa8', i2: '#9ac0ff',
  w: '#f2ede2', w2: '#c9c4ba', k: '#07060a'
});
const C = PAL.c;
const CIEL = PAL.sous(['v0', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8']);
const BRIQUE = PAL.sous(['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'j1', 'j2']);
const PIERRE = PAL.sous(['j1', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6']);
const TUILE = PAL.sous(['q0', 'q1', 'q2', 'q3', 'q4', 'b5']);
const SCHISTE = PAL.sous(['t0', 't1', 't2', 't3', 't4', 'v2', 'v3', 'v4', 'v5', 'v6']);
const CHAUD = PAL.sous(['l0', 'l1', 'l2', 'l3', 'l4', 'l5']);
const PAVE = PAL.sous(['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7']);
const BOIS = PAL.sous(['f0', 'f1', 'f2', 'f3', 'f4']);
const VITRE = PAL.sous(['s1', 's2', 'g1', 'g2', 'g3']);

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const r8 = c => c & 255, v8 = c => (c >>> 8) & 255, b8 = c => (c >>> 16) & 255;
const gs = z => Math.exp(-z * z);

function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c)) * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;

function couleurBrique(x, y, lum, bw = 10, bh = 4, graine = 1) {
  const ry = Math.floor(y / bh), off = (ry & 1) ? (bw >> 1) : 0;
  const rx = Math.floor((x + off) / bw);
  const jx = (x + off) - rx * bw, jy = y - ry * bh;
  const crasse = fbm(x * .07, y * .012, 3, graine + 7);
  if (jy === bh - 1 || jx === bw - 1) { const l = (54 + crasse * 18) * lum; return [l * 1.05, l * .95, l * .95]; }
  const h = hacher(rx, ry, graine);
  let r = 126 + (h - .5) * 46, g = 50 + (h - .5) * 18, b = 38 + (h - .5) * 12;
  if (h > .93) { r -= 40; g -= 16; b -= 8; }
  if (jy === 0) { r += 14; g += 6; b += 5; }
  const k = lum * (1.12 - crasse * .55);
  return [r * k, g * k, b * k];
}
function solXZ(x, y) { const D = y - YH; return [(x - 480) * 900 / D, 54000 / D]; }
function halo(t, cx, cy, r, cible, k, ey = 1.1) {
  for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(H, cy + r); y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}

let FOND = null;
const LUMIERES = [];
let FLAQUE = null;

// ---------------------------------------------------------------------------
// Ciel
// ---------------------------------------------------------------------------
function peindreCiel(t) {
  for (let y = 0; y < 240; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x * .006 + y * .004, y * .03, 4, 11), m = fbm(x * .02, y * .05, 2, 12);
    const k = lisse(0, 150, y);
    let l = 32 + k * 62 + (n - .5) * 56 + (m - .5) * 14;
    if (n > .58) l -= (n - .58) * 70 * (1 - k * .5);
    const st = Math.sin((x + y * .35) * .09 + fbm(x * .01, 0, 2, 13) * 6);
    if (st > .93) l += 7;
    t.px[y * W + x] = CIEL.tramer(l * .93, l * .86, l * 1.12, x, y, 1.6);
  }
}

// ---------------------------------------------------------------------------
// Le grand terril et les quatre Gardiens taillés dedans. Comme le rocher des
// Hokage : une carte de hauteurs éclairée par le haut à gauche plutôt que des
// traits. Chaque tête est casquée et masquée : calotte à arête, visière, deux
// fentes pour les yeux, masque à lames, et l'emblème du Gardien en relief au
// front, encore taché de sa peinture d'origine.
// ---------------------------------------------------------------------------
const TERRIL = { cx: 488, x0: 140, x1: 836, top: 4, base: 140 };
const GARDIENS = [
  { x: 322, y: 62, rx: 25, ry: 29, embl: 'chope', c1: 'a1', c2: 'a2' },
  { x: 402, y: 50, rx: 25, ry: 29, embl: 'ballon', c1: 'x1', c2: 'x2' },
  { x: 488, y: 40, rx: 31, ry: 36, embl: 'fricadelle', c1: 'r1', c2: 'r2' },
  { x: 576, y: 52, rx: 25, ry: 29, embl: 'fromage', c1: 'm1', c2: 'm2' }
];
const ECHAF = { x: 654, y: 66 };      // la place du cinquième, en chantier
function hautTerril(x) {
  const u = (x - TERRIL.cx) / ((x < TERRIL.cx ? TERRIL.cx - TERRIL.x0 : TERRIL.x1 - TERRIL.cx));
  const au = Math.abs(u);
  if (au >= 1) return 999;
  const prof = 1 - Math.pow(au, 1.5);
  return Math.round(TERRIL.base - (TERRIL.base - TERRIL.top) * Math.min(1, prof * 1.25) + fbm(x * .05, 1, 2, 23) * 5 + (au < .25 ? 6 * (1 - au / .25) * 0 : 0));
}
// Emblème : 1 dans la forme, en coordonnées locales (−1..1).
function emblème(sorte, a, b) {
  if (sorte === 'chope') {
    if (a > -.55 && a < .35 && b > -.6 && b < .75) return 1;              // corps
    if (a > -.6 && a < .4 && b > -.95 && b < -.55 && Math.sin(a * 14) > -.4) return 1.3;  // mousse
    const d = Math.hypot(a - .45, b - .05);
    if (d > .22 && d < .42 && a > .35) return 1;                          // anse
    return 0;
  }
  if (sorte === 'ballon') {
    const d = Math.hypot(a, b);
    if (d > .9) return 0;
    const ang = Math.atan2(b, a);
    const pent = d < .32 * (1 + .12 * Math.cos(5 * ang)) ? .6 : 1;         // pentagone central creusé
    return pent;
  }
  if (sorte === 'fromage') {
    if (Math.abs(a) < .8 && Math.abs(b) < .8) return Math.abs(a) > .6 || Math.abs(b) > .6 ? 1.25 : 1;   // croûte en bord
    return 0;
  }
  // fricadelle : une capsule couchée, et sa sauce en trait
  const ca = Math.max(0, Math.abs(a) - .55);
  if (ca * ca + b * b < .38 * .38) return Math.abs(b - Math.sin(a * 5) * .12) < .07 ? .7 : 1.1;
  return 0;
}
function hauteurGardien(g, x, y) {
  const dx = x - g.x, dy = y - g.y, u = dx / g.rx, v = dy / g.ry, au = Math.abs(u);
  let best = -9, m = 0;
  // Épaules et gorgerin : des plaques d'armure qui sortent de la roche, pour
  // que la tête soit posée sur un buste et non collée au terril.
  if (v > .7 && v < 1.9) {
    const lg = 1.0 + (v - .7) * .9;
    if (au < lg) {
      let h = .5 - (v - .7) * .18 + .06 * Math.cos(au / lg * 1.5);
      if (((v - .7) * 7 | 0) % 2 === 1) h -= .05;                         // lames du gorgerin
      h -= .25 * lisse(lg - .15, lg, au);
      best = h; m = 9;
    }
    for (const s of [-1, 1]) {                                            // spalières
      const pu = (u - s * 1.25) / .55, pv = (v - 1.25) / .42, e = pu * pu + pv * pv;
      if (e < 1) { const h = .5 + Math.sqrt(1 - e) * .3 - (Math.abs(pv) > .4 && (pv * 5 | 0) % 2 ? .04 : 0); if (h > best) { best = h; m = 9; } }
    }
  }
  // Le casque déborde du visage : visière et coque
  const carre = g.embl === 'fromage';
  const hu = carre ? Math.pow(Math.pow(au, 4) + Math.pow(Math.max(0, -v - .1) / .95, 4), .25) : Math.hypot(au / 1.08, (v + .1) / 1.0);
  if (v < -.02 && hu < 1) {
    let h = .5 + Math.sqrt(1 - hu * hu) * .62;
    h += .14 * gs((v + .12) / .05);                                       // rebord de visière
    if (g.embl !== 'ballon' && v < -.25) h += .06 * gs(u / .07);         // arête
    if (h > best) { best = h; m = 5; }
  }
  // Le visage masqué
  const uj = v > 0 ? u / (1 - .22 * v) : u;
  const e = uj * uj + v * v;
  if (e < 1) {
    let h = .35 + Math.sqrt(1 - e) * .78, mm = 0;
    if (v < -.02) h = -9;                                                 // sous le casque
    if (v > -.06 && v < .1 && au > .12 && au < .58 && Math.abs(v - .02 - (au - .35) * .14) < .055) { h -= .3; mm = 2; }
    if (v > .22) { h -= .05; if (((v - .22) * 14 | 0) % 2 === 0 && au < .72) h -= .035; }
    h -= .06 * gs((v - .22) / .03) * lisse(.95, .5, au);
    h += .08 * gs((au - .84) / .1) * lisse(-.1, .1, v) * lisse(.85, .5, v);  // garde-joues
    if (h > best) { best = h; m = mm || 1; }
  }
  // Cimiers, chacun le sien
  if (g.embl === 'chope') {
    // un bouillonnement de mousse sur la calotte
    for (const [cu, cv, r] of [[-.45, -.92, .3], [-.12, -1.06, .34], [.22, -1.03, .32], [.5, -.86, .27], [0, -.85, .3]]) {
      const d = Math.hypot(u - cu, v - cv) / r;
      if (d < 1) { const h = .95 + Math.sqrt(1 - d * d) * .3; if (h > best) { best = h; m = 6; } }
    }
  } else if (g.embl === 'ballon') {
    // un cimier à la romaine, d'une oreille à l'autre, rouge et blanc
    const hc = Math.hypot(au / 1.08, (v + .1) / 1.0);
    if (au < .16 && v < -.3 && hc > .9 && hc < 1.5) { const h = 1.2 - (hc - .9) * .3 - au * .6; if (h > best) { best = h; m = 7; } }
  } else if (g.embl === 'fricadelle') {
    // une couronne de pointes : le plus fort des quatre
    for (let k = -3; k <= 3; k++) {
      const an = (-90 + k * 24) * Math.PI / 180, ox = Math.cos(an), oy = Math.sin(an);
      const s1 = u * ox + (v + .15) * oy, d1 = Math.abs(-u * oy + (v + .15) * ox);
      const L = k === 0 ? 1.55 : Math.abs(k) === 1 ? 1.42 : 1.26;
      if (s1 > .78 && s1 < L && d1 < .2 * (L - s1) / (L - .78) + .025) { const h = 1.1 - d1; if (h > best) { best = h; m = 8; } }
    }
  }
  // Emblème au front, sur le casque
  const a = u / .3, b = (v + .5) / .27;
  if (Math.abs(a) < 1.1 && Math.abs(b) < 1.1 && best > 0) {
    const q = emblème(g.embl, a, b);
    if (q > 0) { best += .08 * q; m = q > 1.2 ? 4 : 3; }
  }
  return { h: best, m };
}
function peindreTerril(t) {
  const x0 = TERRIL.x0, x1 = TERRIL.x1, Y = TERRIL.base + 4;
  const Wd = x1 - x0 + 3;
  const HT = new Float32Array(Wd * Y), MAT = new Uint8Array(Wd * Y), QUI = new Int8Array(Wd * Y).fill(-1);
  for (let y = 0; y < Y; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    const i = y * Wd + (x - x0 + 1);
    // Pente de schiste : ravines verticales, éboulis
    let h = .2 + Math.abs(Math.sin(x * .13 + fbm(x * .02, y * .05, 2, 24) * 5)) * .025 + fbm(x * .06, y * .09, 4, 25) * .2;
    for (let n = 0; n < GARDIENS.length; n++) {
      const g = GARDIENS[n];
      if (Math.abs(x - g.x) > g.rx * 2.2 || y - g.y > g.ry * 2 || g.y - y > g.ry * 1.5) continue;
      const r = hauteurGardien(g, x, y);
      if (r.h > h) { h = r.h; MAT[i] = r.m || 1; QUI[i] = n; }
    }
    HT[i] = h;
  }
  const lx = -.55, ly = -.62, lz = .56;
  for (let x = x0; x <= x1; x++) {
    const top = hautTerril(x);
    for (let y = Math.max(0, top); y < Y; y++) {
      const i = y * Wd + (x - x0 + 1);
      const gx = (HT[i + 1] - HT[i - 1]) * 9, gy = (HT[Math.min(Y - 1, y + 1) * Wd + (x - x0 + 1)] - HT[Math.max(0, y - 1) * Wd + (x - x0 + 1)]) * 9;
      const nz = 1 / Math.hypot(gx, gy, 1);
      const lum = Math.max(0, -gx * nz * lx - gy * nz * ly + nz * lz);
      const devant = HT[Math.max(0, y - 2) * Wd + (x - x0 - 1)] - HT[i];
      const porte = devant > .1 ? .5 : 1;
      let l = 14 + lum * 70 * porte + HT[i] * 10;
      if (y - top < 2) l += 16;                                   // crête qui prend le ciel
      // la brume pâlit le bas du terril
      const br = lisse(60, Y, y) * .45;
      l = l + (78 - l) * br;
      let c = SCHISTE.tramer(l * .92, l * .9, l * 1.14, x, y, 2.2);
      const m = MAT[i], n = QUI[i];
      const g = n >= 0 ? GARDIENS[n] : null;
      const plaque = fbm(x * .25, y * .25, 2, 26 + n);
      if (m === 2) c = l > 26 ? C.t1 : C.t0;                        // fond des fentes
      else if (g && g.embl === 'fricadelle' && (m === 5 || m === 9) && plaque > .24) c = PIERRE.tramer(l * 2.3 + 20, l * 2.25 + 18, l * 2.3 + 24, x, y, 2);   // l'armure blanche
      else if (m === 7) c = ((x >> 1) & 1) ? (l > 45 ? C.w : C.w2) : (l > 45 ? C.x2 : C.x1);
      else if (m === 6 && plaque > .35) c = l > 50 ? C.w : C.w2;
      else if (m === 8) c = l > 60 ? C.r3 : l > 38 ? C.r2 : C.r1;
      else if (m >= 3 && m <= 4 && g) {
        // la peinture d'origine, délavée, ne tient plus que par plaques
        if (plaque > .36) c = l > 46 ? C[g.c2] : C[g.c1];
        if (g.embl === 'ballon' && m === 3 && plaque > .36 && hacher(x >> 1, y >> 1, 32) < .5 && l > 40) c = C.w2;
        if (g.embl === 'fromage' && m === 4) c = l > 46 ? C.m2 : C.m1;
        if (g.embl === 'fromage' && m === 3 && plaque > .36) c = l > 46 ? C.l5 : C.l4;
        if (g.embl === 'chope' && m === 4) c = C.w;
        if (g.embl === 'fricadelle' && plaque > .36) c = l > 46 ? C.a2 : C.a1;
      }
      t.px[y * W + x] = c;
    }
  }
  // Bouleaux maigres et touffes sur les flancs, loin des visages
  for (let i = 0; i < 46; i++) {
    const x = x0 + 20 + Math.floor(hacher(i, 0, 27) * (x1 - x0 - 40));
    if (GARDIENS.some(g => Math.abs(x - g.x) < g.rx + 6) || Math.abs(x - ECHAF.x) < 30) continue;
    const top = hautTerril(x), y = top + 6 + Math.floor(hacher(i, 1, 27) * 50);
    if (y > TERRIL.base - 6) continue;
    if (hacher(i, 2, 27) < .45) {
      const h = 10 + Math.floor(hacher(i, 3, 27) * 10);
      for (let k = 0; k < h; k++) t.pt(x, y - k, k % 4 === 1 ? C.t2 : C.e3);
      for (let k = 0; k < 14; k++) {
        const a = hacher(i, k, 28) * Math.PI * 2, r = hacher(i, k, 29) * 5;
        t.pt(Math.round(x + Math.cos(a) * r), Math.round(y - h + 2 + Math.sin(a) * r * 1.3), k & 1 ? C.e1 : C.e2);
      }
    } else {
      for (let k = -2; k <= 2; k++) { t.pt(x + k, y, C.e1); if (Math.abs(k) < 2) t.pt(x + k, y - 1, C.e2); }
    }
  }
  // Le chantier du cinquième : échafaudage, bâche, panneau « BINTOT »
  const ex = ECHAF.x, ey = ECHAF.y;
  for (let y = ey - 30; y < ey + 34; y++) for (let x = ex - 22; x < ex + 22; x++) {
    if (x < ex - 18 || x > ex + 18) continue;
    const pli = Math.sin((x - ex) * .5 + fbm(x * .1, y * .1, 2, 31) * 2);
    if (y > ey - 26) t.pt(x, y, pli > .5 ? C.p3 : pli > -.3 ? C.p2 : C.p1);
  }
  for (const px of [ex - 22, ex - 8, ex + 8, ex + 22]) for (let y = ey - 34; y < ey + 36; y++) t.pt(px, y, C.p4);
  for (const py of [ey - 30, ey - 6, ey + 18]) t.hl(ex - 24, ex + 24, py, C.p4);
  for (let k = 0; k < 24; k++) t.pt(ex - 22 + k, ey - 30 + k, C.p3);
  t.rect(ex - 18, ey - 2, 37, 10, C.l3); t.rect(ex - 17, ey - 1, 35, 8, C.k);
  texte(t, 'BINTOT', ex - 11, ey, C.l3);
}

// Le chevalement : deux jambes en treillis riveté, la jambe de force, les deux
// molettes (elles tournent), la cabine du treuil.
const CHV = { x: 92, top: 26, base: 150 };
function peindreChevalement(t) {
  const { x, top, base } = CHV;
  const pied = (y) => Math.round(18 - (y - top) * -0 - (base - y) * .09);
  for (let y = top + 6; y < base; y++) {
    const d = 8 + Math.round((y - top) * .1);
    for (const s of [-1, 1]) { t.pt(x + s * d, y, C.o2); t.pt(x + s * d + s, y, C.o1); }
    if ((y - top) % 12 === 0) t.hl(x - d, x + d, y, C.o2);
    const k = (y - top) % 12 / 12;
    t.pt(Math.round(x - d + k * 2 * d), y, C.o1); t.pt(Math.round(x + d - k * 2 * d), y, C.o1);
  }
  void pied;
  // jambe de force
  for (let k = 0; k < 2; k++) t.ligne(x + 10 + k, top + 12, x + 58 + k, base, C.o1);
  for (let y = top + 12; y < base; y += 10) { const u = (y - top - 12) / (base - top - 12); t.hl(x + 10 + Math.round(u * 48) - 2, x + 10 + Math.round(u * 48) + 2, y, C.o2); }
  // plate-forme et chapeau
  t.rect(x - 14, top + 4, 30, 3, C.o3); t.hl(x - 14, x + 15, top + 4, C.p3);
  for (let y = top - 4; y < top + 4; y++) for (let xx = x - 12; xx < x + 12; xx++) t.pt(xx, y, y === top - 4 ? C.o3 : C.o1);
  // cabine du treuil au pied
  for (let y = base - 30; y < base; y++) for (let xx = x - 46; xx < x - 18; xx++) {
    const [r, g, b] = couleurBrique(xx, y, .7, 8, 3, 9);
    t.pt(xx, y, BRIQUE.tramer(r, g, b, xx, y, 2));
  }
  for (let k = 0; k < 8; k++) t.hl(x - 48 + k, x - 16 - k, base - 30 - k, C.q2);
  t.rect(x - 38, base - 22, 8, 8, C.l3); t.pt(x - 35, base - 22, C.o1);
}
function molettes(t, temps) {
  const { x, top } = CHV;
  for (const [mx, sens] of [[x - 5, 1], [x + 6, -1]]) {
    const my = top - 9, r = 7, a0 = temps * 1.6 * sens;
    balayerDisque(mx, my, r, (y, a, b) => { t.pt(a, y, C.o2); t.pt(b, y, C.o2); });
    for (let k = 0; k < 4; k++) {
      const a = a0 + k * Math.PI / 4;
      t.ligne(Math.round(mx - Math.cos(a) * r), Math.round(my - Math.sin(a) * r), Math.round(mx + Math.cos(a) * r), Math.round(my + Math.sin(a) * r), C.o1);
    }
    t.pt(mx, my, C.p4);
    // câble qui descend dans le puits
    for (let y = my + 1; y < top + 4; y++) t.pt(mx + sens * r, y, C.k);
  }
}

// ---------------------------------------------------------------------------
// Les corons : une rangée de maisons de mineur identiques, deux travées,
// porte et fenêtre en bas, deux fenêtres en haut, linteaux en arc de brique
// claire, toit de tuiles flamandes, cheminée qui fume.
// ---------------------------------------------------------------------------
const MAISON_L = 78, X_EST = 764;
const MAISONS = [];
for (let x = -16, i = 0; x < X_EST - 20; x += MAISON_L, i++) MAISONS.push({ x, i });
const CHEMINEES = [];
const FENETRES = [];          // [x, y, l, h, id] : celles qui s'allument/s'éteignent
const Y_TOIT = 108, Y_GOUT = 132;
function fenetre(t, x0, y0, l, h, etat, id) {
  // linteau en arc surbaissé de briques claires posées en rayons
  for (let k = -2; k < l + 2; k++) {
    const u = (k + .5) / l - .5, dy = Math.round(3 - u * u * 8);
    for (let j = 0; j < 4; j++) t.pt(x0 + k, y0 - 2 - j - dy + 3, ((k + 20) % 3 === 0) ? C.b4 : C.b7);
  }
  // appui en pierre
  t.hl(x0 - 2, x0 + l + 1, y0 + h, C.p5); t.hl(x0 - 2, x0 + l + 1, y0 + h + 1, C.p2);
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + l; x++) {
    const u = (x - x0) / l, v = (y - y0) / h;
    let c;
    if (etat === 1) c = CHAUD.tramer(170 + (1 - v) * 70 - Math.abs(u - .5) * 60, 100 + (1 - v) * 80, 40 + (1 - v) * 40, x, y, 2);
    else c = VITRE.tramer(36 + (1 - v) * 22, 38 + (1 - v) * 24, 50 + (1 - v) * 30, x, y, 2);
    // rideaux de dentelle, voilages
    if (etat === 1 && (u < .2 || u > .8)) c = ((x + y) & 1) ? C.w2 : C.l3;
    if (etat === 1 && v < .14 && ((x - x0) & 1)) c = C.w;
    if (x === x0 + (l >> 1) || y === y0 + (h >> 1)) c = C.f1;
    if (x === x0 || y === y0) c = C.f0;
    t.pt(x, y, c);
  }
  if (etat === 1) LUMIERES.push([x0 + l / 2, y0 + h, l * .4, .3]);
  if (id !== undefined) FENETRES.push([x0, y0, l, h, id, etat]);
}
function porte(t, x0, y0, l, h, couleurPorte) {
  for (let y = y0 - 4; y < y0; y++) for (let x = x0 - 2; x < x0 + l + 2; x++) t.pt(x, y, y === y0 - 4 ? C.b7 : (x + 20) % 3 === 0 ? C.b4 : C.b6);
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + l; x++) {
    const u = (x - x0) / l;
    let c = couleurPorte[u < .2 ? 2 : u < .8 ? 1 : 0];
    if ((y - y0) % 14 === 0 || x === x0 + 3 || x === x0 + l - 4) c = couleurPorte[0];
    if (y > y0 + 3 && y < y0 + 12 && x > x0 + 4 && x < x0 + l - 5) c = (x + y) % 5 ? C.l2 : C.l3;   // imposte vitrée allumée
    t.pt(x, y, c);
  }
  t.pt(x0 + l - 5, y0 + (h >> 1), C.l4); t.pt(x0 + l - 5, y0 + (h >> 1) + 1, C.l1);   // poignée
  // seuil de pierre bleue, marche
  t.hl(x0 - 3, x0 + l + 2, y0 + h, C.p4); t.hl(x0 - 3, x0 + l + 2, y0 + h + 1, C.p2);
}
function peindreCorons(t) {
  const PORTES = [[C.f0, C.f2, C.f3], [C.q0, C.q2, C.q3], [C.s1, C.s3, C.s4], [C.o0, C.o1, C.o2]];
  for (const { x: mx, i } of MAISONS) {
    const x1 = mx + MAISON_L;
    // Façade de brique, plus sombre en bas (éclaboussures), traînées sous les appuis
    for (let y = Y_GOUT; y < YF; y++) for (let x = Math.max(0, mx); x < Math.min(W, x1); x++) {
      const lum = .8 - lisse(200, YF, y) * .25 + (i % 2 ? .02 : 0);
      const [r, g, b] = couleurBrique(x, y, lum, 10, 4, 1 + (i % 3));
      t.px[y * W + x] = BRIQUE.tramer(r, g, b, x, y, 2.2);
    }
    // soubassement goudronné noir, typique des corons
    for (let y = YF - 12; y < YF; y++) for (let x = Math.max(0, mx); x < Math.min(W, x1); x++) t.px[y * W + x] = PAVE.tramer(28 + (y === YF - 12 ? 18 : 0), 26, 32, x, y, 2);
    // bandeau de brique claire entre les deux niveaux, frise en dents de scie sous la gouttière
    for (let x = mx; x < x1; x++) {
      t.pt(x, 184, C.b7); t.pt(x, 185, C.b6); t.pt(x, 186, C.b2);
      const m = (x - mx) % 6;
      for (let k = 0; k < 3 - Math.abs(m - 2.5) | 0; k++) t.pt(x, Y_GOUT + 1 + k, C.b6);
    }
    // descente d'eau pluviale entre deux maisons
    for (let y = Y_GOUT; y < YF; y++) { t.pt(x1 - 1, y, C.s2); t.pt(x1, y, C.s4); }
    // Rez : porte à gauche, fenêtre à droite ; étage : deux fenêtres
    const allume = hacher(i, 0, 61);
    porte(t, mx + 10, 190, 20, 46, PORTES[i % 4]);
    fenetre(t, mx + 40, 196, 28, 26, allume < .7 ? 1 : 0, i * 3);
    fenetre(t, mx + 12, 146, 20, 24, hacher(i, 1, 61) < .4 ? 1 : 0, i * 3 + 1);
    fenetre(t, mx + 44, 146, 20, 24, hacher(i, 2, 61) < .3 ? 1 : 0, i * 3 + 2);
    // numéro émaillé, plaque bleue
    t.rect(mx + 34, 200, 5, 5, C.g2); t.pt(mx + 36, 202, C.w);
    // Toit de tuiles flamandes (pannes en S) : ondes et rangs, rive sombre
    for (let y = Y_TOIT; y < Y_GOUT; y++) {
      const ret = Math.round((y - Y_TOIT) * 0);
      for (let x = mx - 2 + ret; x < x1 + 2; x++) {
        const rang = (y - Y_TOIT) % 5, onde = Math.sin((x + ((y - Y_TOIT) / 5 | 0) * 3) * Math.PI / 6);
        let l = 74 + onde * 22 - (rang === 4 ? 30 : 0) + (rang === 0 ? 10 : 0) + (hacher(x / 12 | 0, y / 5 | 0, 62) - .5) * 18;
        l -= lisse(Y_TOIT, Y_GOUT, y) * 10;
        if (hacher(x >> 2, y >> 2, 63) < .06) l = 40;                    // mousse, tuile cassée
        t.px[y * W + x] = TUILE.tramer(l * 1.2, l * .55, l * .45, x, y, 2);
      }
    }
    for (let x = mx - 2; x < x1 + 2; x++) { t.pt(x, Y_TOIT - 1, C.q4); t.pt(x, Y_TOIT, C.q3); t.pt(x, Y_GOUT, C.k); t.pt(x, Y_GOUT + 1, C.s4); }
    // gouttière de zinc
    for (let x = mx; x < x1; x++) { t.pt(x, Y_GOUT + 1, C.p3); t.pt(x, Y_GOUT + 2, C.p1); }
    // tabatière sur un toit sur deux
    if (i % 2) { t.rect(mx + 30, 114, 14, 10, C.s2); t.hl(mx + 30, mx + 43, 114, C.p3); t.rect(mx + 32, 116, 10, 6, hacher(i, 4, 61) < .5 ? C.l2 : C.g1); }
    // cheminée de brique sur le faîtage, côté droit, avec mitre
    if (i % 2 === 0) {
      const cx = x1 - 4;
      for (let y = Y_TOIT - 20; y < Y_TOIT + 2; y++) for (let x = cx - 6; x < cx + 6; x++) {
        const [r, g, b] = couleurBrique(x, y, x < cx - 2 ? .95 : .7, 6, 3, 8);
        t.pt(x, y, BRIQUE.tramer(r, g, b, x, y, 2));
      }
      t.hl(cx - 7, cx + 6, Y_TOIT - 21, C.p4); t.hl(cx - 7, cx + 6, Y_TOIT - 20, C.p2);
      for (const dx of [-3, 2]) { t.rect(cx + dx, Y_TOIT - 26, 3, 5, C.u1); t.pt(cx + dx, Y_TOIT - 26, C.u2); }
      CHEMINEES.push([cx - 2, Y_TOIT - 27], [cx + 3, Y_TOIT - 27]);
    }
  }
  // Le long des façades : la bordure du trottoir
}

// ---------------------------------------------------------------------------
// L'estaminet « AU BILOUTE ÉTERNEL » : maison d'angle plus haute, devanture de
// bois vert bouteille, grande vitrine embuée et dorée, enseigne en lettres
// peintes, potence en fer forgé avec une chope, double porte vitrée (la
// sortie), ardoise du jour.
// ---------------------------------------------------------------------------
const EST = { x0: X_EST, x1: 970, haut: 80 };
const PORTE_EST = { x0: 818, x1: 884, y0: 170, y1: YF };
function peindreEstaminet(t) {
  const { x0, x1, haut } = EST;
  // Façade de brique, deux étages
  for (let y = haut; y < YF; y++) for (let x = x0; x < Math.min(W, x1); x++) {
    const [r, g, b] = couleurBrique(x, y, .86 - lisse(150, YF, y) * .2, 10, 4, 12);
    t.px[y * W + x] = BRIQUE.tramer(r, g, b, x, y, 2.2);
  }
  // Pignon à gradins vers la rue
  for (let k = 0; k < 5; k++) {
    const y0 = haut - (k + 1) * 9, a = x0 + 10 + k * 18, b = Math.min(W, x1) - 2;
    for (let y = y0; y < y0 + 9; y++) for (let x = a; x < b; x++) {
      const [r, g, b2] = couleurBrique(x, y, .9, 10, 4, 12);
      t.pt(x, y, BRIQUE.tramer(r, g, b2, x, y, 2));
    }
    t.hl(a - 2, b, y0, C.p5); t.hl(a - 2, b, y0 + 1, C.p3);
  }
  // Étage : deux fenêtres, l'une allumée avec la silhouette du patron
  fenetre(t, x0 + 24, 96, 26, 24, 1, 900);
  fenetre(t, x0 + 74, 96, 26, 24, 0, 901);
  fenetre(t, x0 + 124, 96, 26, 24, 1, 902);
  // Bandeau de bois : l'enseigne peinte
  const yE = 128;
  for (let y = yE; y < yE + 22; y++) for (let x = x0 + 4; x < Math.min(W, x1); x++) {
    const l = 56 + (y === yE ? 30 : 0) + (y === yE + 21 ? -30 : 0) + (fbm(x * .2, y * .5, 2, 71) - .5) * 14;
    t.px[y * W + x] = BOIS.tramer(l * .5, l, l * .75, x, y, 2);
  }
  for (let x = x0 + 4; x < W; x++) { t.pt(x, yE + 2, C.l1); t.pt(x, yE + 19, C.l1); }
  {
    const s = 'AU BILOUTE ETERNEL', lw = largeurTexte(s, 2), tx = Math.round((x0 + 4 + W) / 2 - lw / 2);
    texte(t, s, tx, yE + 6, C.l4, 2, C.f0);
    // l'accent du É, à la main
    const ex = tx + largeurTexte('AU BILOUTE ', 2);
    t.rect(ex + 2, yE + 3, 2, 2, C.l4);
  }
  // Devanture : pilastres, vitrine, soubassement à panneaux
  for (let y = yE + 22; y < YF; y++) for (let x = x0 + 4; x < W; x++) {
    let l = 50 + (fbm(x * .3, y * .05, 2, 72) - .5) * 12;
    const ux = x - x0;
    if (ux < 10 || (ux > 40 && ux < 46)) l += ux % 10 < 2 ? 26 : 8;          // pilastres
    if (y > YF - 20) l += ((y - YF + 20) % 10 === 0) ? -20 : 6;               // soubassement
    t.px[y * W + x] = BOIS.tramer(l * .5, l, l * .75, x, y, 2);
  }
  // Grande vitrine dorée, embuée, avec silhouettes au comptoir et lettrage
  const vx0 = x0 + 14, vx1 = x0 + 40, vy0 = yE + 28, vy1 = YF - 22;
  for (let y = vy0; y < vy1; y++) for (let x = vx0; x < vx1; x++) {
    const u = (x - vx0) / (vx1 - vx0), v = (y - vy0) / (vy1 - vy0);
    let c = CHAUD.tramer(200 - v * 60, 130 - v * 50, 50, x, y, 2);
    if (x === vx0 || y === vy0 || x === vx1 - 1) c = C.f0;
    t.pt(x, y, c);
    void u;
  }
  t.rect(vx0 + 6, vy0 + 16, 4, 18, C.l0); balayerDisque(vx0 + 8, vy0 + 13, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.l0); });
  LUMIERES.push([(vx0 + vx1) / 2, vy1, 14, .7]);
  // Seconde vitrine, à droite de la porte : comptoir, tireuses, lettrage doré
  {
    const ax = 896, bx = 956, ay = vy0, by = vy1;
    for (let y = ay; y < by; y++) for (let x = ax; x < bx; x++) {
      const v = (y - ay) / (by - ay);
      let c = CHAUD.tramer(210 - v * 70, 140 - v * 60, 55 - v * 10, x, y, 2);
      if (y > by - 14) c = (x + y) % 4 ? C.l1 : C.l0;                          // le comptoir
      if (y === by - 14) c = C.l3;
      if (x === ax || y === ay || x === bx - 1 || x === ax + 30) c = C.f0;
      t.pt(x, y, c);
    }
    for (const tx of [906, 912, 918]) { t.rect(tx, by - 24, 2, 10, C.p4); t.pt(tx, by - 25, C.a2); t.pt(tx + 1, by - 25, C.a2); }   // tireuses
    // un client accoudé, et le patron qui essuie un verre
    balayerDisque(936, ay + 18, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.l0); });
    t.rect(931, ay + 22, 11, by - 14 - ay - 22, C.l0);
    t.rect(944, by - 20, 3, 6, C.a2); t.pt(944, by - 21, C.w);
    texte(t, 'BIERE', ax + 4, ay + 4, C.l5);
    texte(t, 'FRITE', ax + 33, ay + 4, C.l5);
    LUMIERES.push([(ax + bx) / 2, by, 18, .7]);
  }
  // Double porte vitrée (la sortie), imposte, lanterne au-dessus
  const P = PORTE_EST;
  for (let y = P.y0 - 6; y < P.y1; y++) for (let x = P.x0 - 4; x < P.x1 + 4; x++) {
    if (y < P.y0 || x < P.x0 || x >= P.x1) { t.pt(x, y, y === P.y0 - 6 ? C.f4 : C.f1); continue; }
    const u = (x - P.x0) / (P.x1 - P.x0), v = (y - P.y0) / (P.y1 - P.y0);
    const battant = u < .5 ? u * 2 : (u - .5) * 2;
    let c;
    if (v < .62 && battant > .14 && battant < .86 && v > .06) {
      c = CHAUD.tramer(235 - v * 70, 160 - v * 60, 70 - v * 20, x, y, 2);
      if (Math.abs(battant - .5) < .04) c = C.f1;                    // petit-bois
    } else {
      c = BOIS.tramer(60 - battant * 30, 100 - battant * 40, 80 - battant * 30, x, y, 2);
      if (v > .7 && v < .9 && battant > .2 && battant < .8 && (battant < .24 || battant > .76 || v < .72 || v > .88)) c = C.f4;
    }
    if (Math.abs(u - .5) < .02) c = C.f0;
    t.pt(x, y, c);
  }
  // Ombres de clients derrière les vitres de la porte
  balayerDisque(P.x0 + 16, P.y0 + 18, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.l1); });
  t.rect(P.x0 + 10, P.y0 + 23, 13, 20, C.l1);
  balayerDisque(P.x1 - 15, P.y0 + 20, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.l1); });
  t.rect(P.x1 - 21, P.y0 + 25, 12, 18, C.l1);
  t.rect(P.x1 - 9, P.y0 + 22, 3, 7, C.a2); t.pt(P.x1 - 9, P.y0 + 21, C.w);  // une chope levée
  // Inscription ESTAMINET sur l'imposte
  t.rect(P.x0 - 4, P.y0 - 18, P.x1 - P.x0 + 8, 11, C.f0);
  t.hl(P.x0 - 4, P.x1 + 3, P.y0 - 18, C.l1);
  texte(t, 'ESTAMINET', Math.round((P.x0 + P.x1) / 2 - largeurTexte('ESTAMINET') / 2), P.y0 - 15, C.l4);
  // Marche de pierre bleue et paillasson
  t.rect(P.x0 - 6, YF, P.x1 - P.x0 + 12, 3, C.p4); t.hl(P.x0 - 6, P.x1 + 5, YF + 3, C.p2);
  // La flaque de lumière qui sort de la porte
  for (let y = YF + 2; y < YB + 70; y++) for (let x = P.x0 - 60; x < P.x1 + 60; x++) {
    const d = Math.hypot((x - (P.x0 + P.x1) / 2) / 70, (y - YF) / 60);
    if (d < 1) t.teinte(x, y, PAL, C.l3, .5 * (1 - d) * (1 - d));
  }
  LUMIERES.push([(P.x0 + P.x1) / 2, P.y1 - 20, 20, .9]);
  // Ardoise du jour sur le trottoir
  const ax = x0 + 2, ay = YF - 6;
  for (let y = ay - 30; y < ay + 10; y++) for (let x = ax; x < ax + 24; x++) {
    const bord = x === ax || x === ax + 23 || y === ay - 30;
    t.pt(x, y, bord ? C.l1 : C.s2);
  }
  t.ligne(ax + 2, ay + 10, ax - 2, ay + 14, C.l1); t.ligne(ax + 21, ay + 10, ax + 25, ay + 14, C.l1);
  texte(t, 'FRICA', ax + 2, ay - 26, C.w);
  texte(t, 'FRITE', ax + 2, ay - 19, C.w);
  texte(t, '5E', ax + 6, ay - 11, C.l4);
  t.ligne(ax + 2, ay - 2, ax + 20, ay - 3, C.w2);
  // Potence en fer forgé et son enseigne : une chope qui pend
  const gx = x0 + 6, gy = 92;
  t.hl(gx - 36, gx, gy, C.f0); t.hl(gx - 36, gx, gy + 1, C.f1);
  for (let k = 0; k < 16; k++) t.pt(gx - k, gy + 16 - k, C.f0);
  balayerDisque(gx - 10, gy + 6, 4, (y, a, b) => { t.pt(a, y, C.f0); t.pt(b, y, C.f0); });
  for (const dx of [-32, -22]) t.vl(gx + dx, gy + 1, gy + 6, C.f0);
  ENSEIGNE.x = gx - 27; ENSEIGNE.y = gy + 6;
}
const ENSEIGNE = { x: 0, y: 0 };
function enseigne(t, temps) {
  // la chope de tôle se balance au vent
  const a = Math.sin(temps * 1.3) * .12 + Math.sin(temps * 3.1) * .03;
  const ox = ENSEIGNE.x, oy = ENSEIGNE.y;
  const P = (dx, dy) => [Math.round(ox + dx * Math.cos(a) - dy * Math.sin(a)), Math.round(oy + dx * Math.sin(a) + dy * Math.cos(a))];
  for (let dy = 0; dy < 26; dy++) for (let dx = -9; dx <= 13; dx++) {
    let c = 0;
    if (dy < 3 && dx > -6 && dx < 6) c = dx < 0 ? C.f0 : C.f0;            // anneaux
    else if (dy >= 3 && dy < 8 && dx >= -8 && dx <= 7) c = (dx + dy) & 1 ? C.w : C.w2;   // mousse
    else if (dy >= 8 && dy < 25 && dx >= -7 && dx <= 6) c = dx < -4 ? C.l4 : dx < 2 ? C.l3 : C.l2;
    else if (dy >= 11 && dy < 20 && dx >= 7 && dx <= 11 && !(dx >= 8 && dx <= 9 && dy >= 13 && dy < 18)) c = C.l1;
    if (dy === 25 && dx >= -7 && dx <= 6) c = C.l1;
    if (c) { const [x, y] = P(dx, dy); t.pt(x, y, c); }
  }
  const [hx, hy] = P(0, 0); t.ligne(ox - 5, oy - 5, hx - 4, hy, C.f0); t.ligne(ox + 5, oy - 5, hx + 4, hy, C.f0);
}

// ---------------------------------------------------------------------------
// Le trottoir, la rue pavée mouillée, le caniveau
// ---------------------------------------------------------------------------
function peindreRue(t) {
  FLAQUE = new Uint8Array(W * H);
  // Trottoir de dalles de schiste, bordure de granit
  for (let y = YF; y < YB; y++) for (let x = 0; x < W; x++) {
    const v = y - YF;
    let l = 54 + (fbm(x * .05, y * .3, 2, 81) - .5) * 14 + ((x + (v > 6 ? 13 : 0)) % 26 === 0 ? -16 : 0) - (v === 6 ? 14 : 0);
    if (v === 0) l = 36;
    t.px[y * W + x] = PAVE.tramer(l * .96, l * .95, l * 1.08, x, y, 2);
  }
  for (let x = 0; x < W; x++) { t.pt(x, YB - 3, C.p4); t.pt(x, YB - 2, C.p3); t.pt(x, YB - 1, C.p2); t.pt(x, YB, C.s1); }
  // Pavés bombés en rangs décalés, perspective vers le fond
  for (let y = YB + 1; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    const pz = Z / .55, rp = Math.floor(pz), px = X / 12 + (rp & 1) * .5 + hacher(rp, 0, 85) * .3;
    const fx = px - Math.floor(px), fz = pz - rp;
    const ech = 900 / (y - YH), hR = (y - YH) * (y - YH) / 54000 * .55, lR = 12 * ech;
    const ex = Math.min(fx, 1 - fx) * lR, ez = Math.min(fz, 1 - fz) * hR;
    const id = Math.floor(px) * 7 + rp * 131;
    const coin = ex < 2.2 && ez < 1.6;
    let l;
    if (ex < 1 || ez < .8 || coin) l = 16 + (hacher(x, y, 82) < .25 ? 10 : 0);
    else {
      const nx = 2 * fx - 1, nz = 2 * fz - 1, h = hacher(id, 0, 83);
      l = 60 + (-nx * .45 - nz * .9) * 16 + (h - .5) * 24 + (fbm(X * .06, Z * .8, 2, 84) - .5) * 12;
      if ((fx - .36) ** 2 + (fz - .3) ** 2 < .03) l += 16;                  // reflet mouillé
      if (ex < 1.8 || ez < 1.4) l -= 8;
      if (h > .92) l -= 14;
    }
    // la rigole centrale : deux rangs de pavés plats, plus sombres et luisants
    if (Z > 77.5 && Z < 79.7) l = (ez < .8 ? 20 : 30 + (hacher(Math.floor(X / 20), 0, 87) - .5) * 8 + (Z < 78.3 ? 26 : 0));
    // le caniveau, au pied de la bordure : pavés plus plats, eau
    if (y < YB + 9) l = l * .7 + 10;
    l *= 1.04 - lisse(YB, H, y) * .16;
    // le ciel se reflète dans la rue mouillée, plus fort au fond
    l += (1 - lisse(YB, 420, y)) * 8;
    const teinteP = hacher(Math.floor(px), rp, 86);
    t.px[y * W + x] = PAVE.tramer(l * (teinteP > .7 ? 1.02 : .94), l * .93, l * (teinteP < .3 ? 1.16 : 1.06), x, y, 2);
  }
}
function peindreFlaques(t) {
  const src = new Uint32Array(t.px);
  for (let y = YB + 2; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    let n = fbm(X * .0075, Z * .11, 2, 91) * .86 + fbm(X * .05, Z * .7, 2, 92) * .14;
    if (y < YB + 9) n += .3;                                               // le caniveau est plein
    const seuil = .63;
    if (n < seuil - .03) continue;
    const bord = n < seuil;
    const ys = Math.round(YB - 8 - (y - YB) * .3);
    const c = src[clamp(ys, 0, H - 1) * W + x];
    let r = r8(c), g = v8(c), b = b8(c);
    const gris = (r + g + b) / 3; r = gris + (r - gris) * .5; g = gris + (g - gris) * .5; b = gris + (b - gris) * .5;
    const c0 = t.px[y * W + x], m = bord ? .2 : .42;
    r = (r * .55 + 4) * m + r8(c0) * .7 * (1 - m); g = (g * .55 + 6) * m + v8(c0) * .7 * (1 - m); b = (b * .6 + 14) * m + b8(c0) * .75 * (1 - m);
    t.px[y * W + x] = PAL.tramer(r, g, b, x, y, 2);
    if (!bord) FLAQUE[y * W + x] = 1;
  }
  for (const [lx, ly, rr, f] of LUMIERES) {
    void ly;
    for (let y = YB + 2; y < H; y++) {
      const d = y - YB, larg = rr * (.6 + d / 220);
      for (let x = Math.floor(lx - larg * 2); x <= lx + larg * 2; x++) {
        if (x < 0 || x >= W) continue;
        const ex = Math.abs(x - lx) / (larg + 1);
        let k = f * Math.exp(-ex * ex * 2) * Math.exp(-d / 200) * (FLAQUE[y * W + x] ? .9 : .22);
        k *= .8 + .4 * (hacher(x >> 1, y >> 2, 88) - .5);
        if (k > .06) t.teinte(x, y, PAL, C.l4, k);
      }
    }
  }
}

// Réverbère de fonte à lanterne, et la flaque de lumière à son pied.
const REVERBERES = [{ x: 236, y: 146 }, { x: 560, y: 146 }];
function reverbere(t, x, yTop, yBas) {
  for (let y = yTop + 18; y < yBas; y++) {
    const ep = y > yBas - 14 ? 3 : 2;
    for (let dx = -ep; dx <= ep; dx++) t.pt(x + dx, y, dx === -ep + 1 ? C.f4 : dx === ep ? C.f0 : C.f2);
    if ((y - yTop) % 22 === 0) t.hl(x - 3, x + 3, y, C.f3);
  }
  t.hl(x - 5, x + 5, yBas - 1, C.f1);
  for (let k = 0; k < 5; k++) t.hl(x - 2 - k, x + 2 + k, yTop + k, k === 0 ? C.f4 : C.f1);
  for (let y = yTop + 5; y < yTop + 16; y++) {
    const d = 6 - Math.round((y - yTop - 5) * .3);
    for (let dx = -d; dx <= d; dx++) t.pt(x + dx, y, Math.abs(dx) === d || dx === 0 ? C.f1 : y < yTop + 9 ? C.l5 : C.l4);
  }
  t.hl(x - 4, x + 4, yTop + 16, C.f1); t.hl(x - 3, x + 3, yTop + 17, C.f3);
  t.pt(x, yTop - 1, C.f3); t.pt(x, yTop - 2, C.f1);
  // l'échelle d'allumeur
  t.hl(x - 8, x + 8, yTop + 22, C.f1);
}

// Le linge tendu d'une fenêtre à l'autre : chemise, maillot rouge et blanc,
// chaussettes, une culotte immense. Il se balance (dessiné chaque image).
const LINGE = { x0: 330, x1: 446, y: 142 };
const PIECES = [
  { dx: 12, l: 16, h: 20, sorte: 'maillot' }, { dx: 34, l: 6, h: 12, sorte: 'chaussette' }, { dx: 44, l: 6, h: 12, sorte: 'chaussette' },
  { dx: 58, l: 22, h: 16, sorte: 'culotte' }, { dx: 88, l: 16, h: 20, sorte: 'chemise' }
];
function linge(t, temps) {
  const { x0, x1, y } = LINGE;
  const fleche = 8;
  const yFil = x => y + Math.round(fleche * 4 * ((x - x0) / (x1 - x0)) * (1 - (x - x0) / (x1 - x0)));
  for (let x = x0; x <= x1; x++) t.pt(x, yFil(x), C.p2);
  for (const p of PIECES) {
    const xa = x0 + p.dx, ya = yFil(xa + (p.l >> 1));
    const ph = Math.sin(temps * 2.2 + p.dx * .3);
    for (let j = 0; j < p.h; j++) {
      const dec = Math.round(ph * j / p.h * 2.5);
      for (let i = 0; i < p.l; i++) {
        let c = 0;
        const u = i / p.l, v = j / p.h;
        if (p.sorte === 'maillot') {
          const manche = j < 6 && (i < 3 || i > p.l - 4);
          if (manche || (i >= 3 && i <= p.l - 4)) c = ((i >> 2) & 1) ? C.w : C.x2;
          if (j === 0 && i > 5 && i < p.l - 6) c = 0;
          if (j > 6 && (i < 3 || i > p.l - 4)) c = 0;
          if (j === 2 && i > 6 && i < p.l - 7) c = 0;
        } else if (p.sorte === 'chaussette') {
          c = j < 8 ? (j < 2 ? C.x2 : C.w2) : (i > 1 || j < 10 ? C.w2 : 0);
          if (j >= 8 && i < 2 && j < 12) c = C.w2;
          if (j > 9 && i >= 4) c = 0;
        } else if (p.sorte === 'culotte') {
          if (v < .5 || (u < .38 || u > .62)) c = ((i + j) % 6 === 0) ? C.r2 : C.w;   // à pois roses
          if (v > .5 && (u < .05 || u > .95)) c = C.w2;
        } else {
          const manche = j < 6 && (i < 3 || i > p.l - 4);
          if (manche || (i >= 3 && i <= p.l - 4)) c = i === (p.l >> 1) ? C.g2 : C.g3;
          if (j > 6 && (i < 3 || i > p.l - 4)) c = 0;
        }
        if (c) t.pt(xa + i + dec, ya + 1 + j, c);
      }
    }
    // pinces à linge
    t.pt(xa + 1, ya, C.l2); t.pt(xa + p.l - 2, ya, C.l2);
  }
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
const GOUTTES = [];
for (let i = 0; i < 480; i++) {
  const prof = hacher(i, 0, 201), proche = prof > .35;
  const yFin = proche ? YB + 4 + Math.floor(hacher(i, 1, 201) * (H - YB - 4)) : 30 + Math.floor(hacher(i, 1, 201) * 210);
  GOUTTES.push({ x: hacher(i, 2, 201) * (W + 60) - 30, v: proche ? 620 + prof * 380 : 380 + prof * 300, L: proche ? 7 + Math.round(prof * 9) : 4, yFin, ph: hacher(i, 3, 201), k: proche ? .3 + prof * .4 : .22, proche });
}
const PENTE = .16;
function pluie(t, temps) {
  for (const g of GOUTTES) {
    const duree = (g.yFin + 30) / g.v + .35;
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
      if (s < .05) { t.teinte(xf - 1, yf - 1, PAL, C.w, .6); t.teinte(xf + 1, yf - 1, PAL, C.w, .6); t.teinte(xf, yf - 2, PAL, C.w, .5); }
      else if (s < .1) { t.teinte(xf - 2, yf - 1, PAL, C.v8, .5); t.teinte(xf + 2, yf - 1, PAL, C.v8, .5); t.teinte(xf - 3, yf, PAL, C.v8, .3); t.teinte(xf + 3, yf, PAL, C.v8, .3); }
      if (FLAQUE[yf * W + clamp(xf, 0, W - 1)] && s < .35) {
        const r = 1 + s * 14, k = .55 * (1 - s / .35);
        for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; t.teinte(Math.round(xf + Math.cos(an) * r), Math.round(yf + Math.sin(an) * r * .35), PAL, C.v7, k); }
      }
    }
  }
}
function panache(t, temps, sx, sy, n, vitesse, montee, vent, rmax, cible, kmax, graine) {
  for (let i = 0; i < n; i++) {
    const q = (temps * vitesse + i / n) % 1;
    const x = sx + vent * q * montee + Math.sin(temps * .9 + i * 1.7) * 3 * q + (hacher(i, 0, graine) - .5) * 6 * q;
    const y = sy - q * montee, r = 1.5 + q * rmax;
    const k = kmax * (q < .1 ? q / .1 : 1 - (q - .1) / .9), r2 = r * r;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
      const d = ((xx - x) * (xx - x) + (yy - y) * (yy - y)) / r2;
      if (d >= 1) continue;
      const kk = k * (1 - d) * (.7 + .6 * hacher(xx >> 1, yy >> 1, graine + i));
      if (kk > .05) t.teinte(xx, yy, PAL, cible, kk);
    }
  }
}
// Brume qui dérive au pied du terril et au ras des pavés
const BR_W = 960, BR_Y0 = 70, BR_Y1 = 300;
const BRUME = new Float32Array(BR_W * (BR_Y1 - BR_Y0));
for (let y = BR_Y0; y < BR_Y1; y++) for (let x = 0; x < BR_W; x++) {
  const s = x / BR_W;
  const n = fbm(x * .006, y * .03, 3, 231) * (1 - s) + fbm((x + BR_W) * .006, y * .03, 3, 231) * s;
  BRUME[(y - BR_Y0) * BR_W + x] = Math.max(0, n - .44) * 2.2;
}
function brume(t, temps) {
  const off = Math.floor(temps * 8);
  for (let y = BR_Y0; y < BR_Y1; y++) {
    const prof = y < 140 ? lisse(BR_Y0, 130, y) * .6 : y < 232 ? 0 : lisse(BR_Y1, 255, y) * .45;
    if (prof < .04) continue;
    const ligne = (y - BR_Y0) * BR_W;
    for (let x = 0; x < W; x++) {
      const k = BRUME[ligne + ((x + off) % BR_W)] * prof;
      if (k > .07) t.teinte(x, y, PAL, C.v7, k);
    }
  }
}
// Fenêtres qui s'allument et s'éteignent, une télé qui clignote bleu.
function fenetres(t, temps) {
  for (const [x0, y0, l, h, id, etat] of FENETRES) {
    if (id >= 900) continue;
    const per = 6 + hacher(id, 0, 241) * 9, cycle = Math.floor((temps + hacher(id, 1, 241) * per) / per);
    const bascule = hacher(id, cycle, 242) < .18;
    if (id === 7) {   // la télé
      const k = .35 + .3 * hacher(Math.floor(temps * 7), 0, 243);
      for (let y = y0 + 1; y < y0 + h; y++) for (let x = x0 + 1; x < x0 + l; x++) {
        if (x === x0 + (l >> 1) || y === y0 + (h >> 1)) continue;
        t.teinte(x, y, PAL, C.i2, k);
      }
      continue;
    }
    if (!bascule) continue;
    for (let y = y0 + 1; y < y0 + h; y++) for (let x = x0 + 1; x < x0 + l; x++) {
      if (x === x0 + (l >> 1) || y === y0 + (h >> 1)) continue;
      if (etat === 1) t.teinte(x, y, PAL, C.s1, .75);
      else t.pt(x, y, ((x + y) & 1) ? C.l3 : C.l2);
    }
  }
}
// Le caniveau charrie l'eau vers la droite : reflets qui glissent.
function caniveau(t, temps) {
  for (let i = 0; i < 40; i++) {
    const x = Math.floor((hacher(i, 0, 251) * W + temps * (30 + hacher(i, 1, 251) * 30)) % W);
    const y = YB + 2 + Math.floor(hacher(i, 2, 251) * 6);
    t.teinte(x, y, PAL, C.v8, .6); t.teinte(x + 1, y, PAL, C.v8, .4); t.teinte(x - 1, y, PAL, C.v8, .25);
  }
}
// Les yeux des Gardiens luisent, chacun à son souffle.
function yeux(t, temps) {
  GARDIENS.forEach((g, n) => {
    const k = .35 + .25 * Math.sin(temps * (1.1 + n * .23) + n * 2);
    for (const s of [-1, 1]) {
      const ex = Math.round(g.x + s * g.rx * .35), ey = Math.round(g.y + g.ry * .01);
      for (let d = -Math.round(g.rx * .18); d <= Math.round(g.rx * .18); d++) {
        t.teinte(ex + d, ey, PAL, C[g.c2], k + .2);
        if (Math.abs(d) < g.rx * .1) t.teinte(ex + d, ey - 1, PAL, C[g.c2], k);
      }
      halo(t, ex, ey, 7, C[g.c2], k * .5);
    }
  });
}

function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  peindreTerril(t);
  // Brume posée sur le pied du terril
  for (let y = 70; y < 160; y++) for (let x = 0; x < W; x++) {
    const k = lisse(80, 150, y) * .55 * (.6 + .6 * fbm(x * .01, y * .04, 2, 101));
    if (k > .05) t.teinte(x, y, PAL, C.v6, k);
  }
  peindreChevalement(t);
  peindreCorons(t);
  peindreEstaminet(t);
  peindreRue(t);
  for (const r of REVERBERES) reverbere(t, r.x, r.y, YB - 2);
  for (const r of REVERBERES) {
    halo(t, r.x, r.y + 10, 30, C.l4, .4);
    for (let y = YF; y < YB + 110; y++) for (let x = r.x - 150; x < r.x + 150; x++) {
      const d = Math.hypot((x - r.x) / 150, (y - YB + 4) / 95);
      if (d < 1) t.teinte(x, y, PAL, C.l2, (y < YB ? .3 : .55) * Math.pow(1 - d, 1.6));
    }
    LUMIERES.push([r.x, r.y + 10, 7, .9]);
  }
  peindreFlaques(t);
  // Plaque d'égout et bouche de caniveau
  balayerEllipse(388, 440, 18, 7, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y > 443 ? C.s6 : C.s0); });
  balayerEllipse(388, 440, 15, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, (((x + 2 * y) & 3) === 0 || ((x - 2 * y) & 3) === 0) ? C.s0 : y < 438 ? C.s6 : C.s4); });
  texte(t, 'CH', 384, 438, C.p4);
  // Feuilles, mégots, un capsule de bière
  for (let i = 0; i < 80; i++) {
    const x = Math.floor(hacher(i, 0, 96) * 900) + 30, y = YB + 12 + Math.floor(hacher(i, 1, 96) * (H - YB - 16));
    if (FLAQUE[y * W + x]) continue;
    if (i % 4) { const c = [C.u1, C.u2, C.l1][i % 3]; t.pt(x, y, c); t.pt(x + 1, y, c); t.pt(x + 1, y - 1, C.u1); }
    else { t.pt(x, y, C.a2); t.pt(x + 1, y, C.a1); }
  }
  // Vignette
  for (let y = YB; y < H; y++) for (let x = 0; x < W; x++) {
    const k = lisse(.6, 1.1, Math.hypot((x - 480) / 520, (y - 330) / 300)) * .4;
    if (k > .05) t.teinte(x, y, PAL, C.s0, k);
  }
  FOND = t;
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    yeux(t, temps);
    molettes(t, temps);
    fenetres(t, temps);
    for (let i = 0; i < CHEMINEES.length; i++) {
      const [x, y] = CHEMINEES[i];
      panache(t, temps + i * .7, x, y, 6, .16 + (i % 3) * .02, 80, .6, 11, C.v6, .75, 300 + i);
    }
    linge(t, temps);
    enseigne(t, temps);
    brume(t, temps);
    caniveau(t, temps);
    pluie(t, temps);
    return t;
  }
  return { image };
}
