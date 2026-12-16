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
// Trois écrans de large (2880 × 600) : on arrive par la GAUCHE, la caméra
// suit le héros vers la droite ; la sortie reste tout au bout à droite.
//
//   x 0–600      « LE BOUT D'LA RUE » : le grand chevalement de la fosse et
//                ses molettes au fond, une cheminée d'usine ; un jardinet de
//                coulonneux (cabane, pigeonnier, poireaux), deux corons, le
//                « CAFÉ DU CHEVALEMENT » fermé aux volets clos, un jardinet et
//                son tonneau, l'épicerie d'angle « ALIMENTATION » et sa
//                vitrine éclairée, ses cageots sur le trottoir ;
//   x 600–1700   « LA PLACE D'LA DUCASSE » : la fête foraine sous la drache.
//                Au fond un terril jumeau, l'église Sainte-Barbe, une rangée
//                de corons lointains ; devant, le manège de chevaux de bois
//                (x 872–1128), le stand du TIR AUX PIPES (comptoir x 1262–
//                1418), la baraque à gaufres et chichis (x 1500–1650), deux
//                mâts et des guirlandes d'ampoules tendues au-dessus ;
//   x 1700–1920  le passage : mur de jardin, pommier nu, poteau électrique,
//                réverbère, puis la rangée des corons qui reprend ;
//   x 1920–2880  l'ancienne rue (décalée de OX = 1920) : les corons, le
//                terril aux quatre Gardiens, l'estaminet et sa porte (sortie).
//
// SOL : la rue d'origine garde sa perspective (point de fuite à x 2400) ;
// une bordure de granit oblique la sépare de la place, pavée sans point de
// fuite (joints verticaux, rangs qui s'épaississent vers nous), mêmes rangs.
//
// Lumières de la fête : ampoules chaudes et colorées (rouge, jaune, vert,
// bleu, rose) au milieu du gris ; elles coulent sur le trottoir et se
// reflètent dans les flaques. Matières ajoutées : toile rayée rouge et
// blanc, bois peint et doré des chevaux, laiton des barres, toile bleue et
// blanche du tir, pipes en terre blanche, peluches, tôle et bois crème de
// la baraque, enduit écaillé du café fermé, bois goudronné et planches
// chaulées du pigeonnier, poireaux, casiers de bière jaunes, groupe
// électrogène vert.
//
// Ce qui bouge en plus : le manège tourne (toit rayé qui défile, chevaux
// qui montent et descendent), les ampoules chenillent, les pipes défilent
// au tir, la baraque et le groupe fument, un pigeon picore, les molettes du
// grand chevalement tournent, la pluie tombe sur toute la largeur.
//
// Plan vertical : ciel et terril 0-110, corons 100-238, trottoir 238-252, rue
// pavée où l'on se bat 252-600. La sortie : la porte de l'estaminet « AU
// BILOUTE ÉTERNEL », en haut à droite (x 2720-2820).
//
// TECHNIQUE : tout le code peint en coordonnées LOCALES de l'ancienne rue
// (x local = x − 1920, donc la nouvelle partie va de −1920 à 0) ; la toile
// « Decale » ajoute OX. Les bruits étant positionnels, ciel, brume, trottoir
// et pavés se raccordent sans couture.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

// Ce dont le jeu se sert (BORNES, OBSTACLES : PIEDS des persos ; SORTIE :
// centre du perso, les pieds sont 48 px plus bas).
export const LARGEUR = 2880;
export const OX = 1920;                       // l'ancienne rue commence ici
export const BORNES = [40, 254, 2840, 588];
export const SORTIE = [2720, 196, 2820, 228];
export const OBSTACLES = [
  [520, 402, 572, 424],     // la pile de casiers de bière devant l'épicerie
  [1590, 420, 1666, 446]    // le groupe électrogène des forains
];
export const MANEGE = 1000;                   // centre du manège
export const STAND_TIR = [1262, 1418];        // le comptoir du tir aux pipes
export const DUCASSE = [600, 1700];           // la place de la ducasse

const S = LARGEUR;            // pas d'une ligne de la toile
const XA = -OX;               // bord gauche, en coordonnées locales
const L = xg => xg - OX;      // abscisse du jeu → locale
const W = 960, H = 600;
const YF = 238;            // pied des façades
const YB = 252;            // bordure du trottoir : la rue commence
const YH = -300;

const DEF = {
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
};
const PAL = new Palette(DEF);
// La palette de la fête : la même, plus les couleurs des forains. Elle ne
// sert qu'à la nouvelle partie, pour que l'ancienne rue reste au pixel près.
const PALF = new Palette({
  ...DEF,
  // Toile bleue du tir
  n0: '#101a3a', n1: '#1c2d62', n2: '#2f4f9a', n3: '#5f86d0',
  // Vert du store, ampoules vertes et bleues
  h0: '#123a22', h1: '#1f7a3e', h2: '#3ad06a', z1: '#6ac8ff',
  // Poireaux
  e4: '#7fa244', e5: '#b4cf78'
});
const C = PAL.c, CF = PALF.c;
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
  for (let y = 0; y < 240; y++) for (let x = XA; x < W; x++) {
    const n = fbm(x * .006 + y * .004, y * .03, 4, 11), m = fbm(x * .02, y * .05, 2, 12);
    const k = lisse(0, 150, y);
    let l = 32 + k * 62 + (n - .5) * 56 + (m - .5) * 14;
    if (n > .58) l -= (n - .58) * 70 * (1 - k * .5);
    const st = Math.sin((x + y * .35) * .09 + fbm(x * .01, 0, 2, 13) * 6);
    if (st > .93) l += 7;
    t.px[y * S + OX + x] = CIEL.tramer(l * .93, l * .86, l * 1.12, x, y, 1.6);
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
      t.px[y * S + OX + x] = c;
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
// Les deux corons du bout de la rue (x 120–276 du jeu), puis la maison qui
// prolonge la rangée d'origine vers la gauche (x 1826 du jeu).
MAISONS.push({ x: L(120), i: 21 }, { x: L(198), i: 22 }, { x: -16 - MAISON_L, i: 13 });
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
    for (let y = Y_GOUT; y < YF; y++) for (let x = Math.max(XA, mx); x < Math.min(W, x1); x++) {
      const lum = .8 - lisse(200, YF, y) * .25 + (i % 2 ? .02 : 0);
      const [r, g, b] = couleurBrique(x, y, lum, 10, 4, 1 + (i % 3));
      t.px[y * S + OX + x] = BRIQUE.tramer(r, g, b, x, y, 2.2);
    }
    // soubassement goudronné noir, typique des corons
    for (let y = YF - 12; y < YF; y++) for (let x = Math.max(XA, mx); x < Math.min(W, x1); x++) t.px[y * S + OX + x] = PAVE.tramer(28 + (y === YF - 12 ? 18 : 0), 26, 32, x, y, 2);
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
        t.px[y * S + OX + x] = TUILE.tramer(l * 1.2, l * .55, l * .45, x, y, 2);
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
    t.px[y * S + OX + x] = BRIQUE.tramer(r, g, b, x, y, 2.2);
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
    t.px[y * S + OX + x] = BOIS.tramer(l * .5, l, l * .75, x, y, 2);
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
    t.px[y * S + OX + x] = BOIS.tramer(l * .5, l, l * .75, x, y, 2);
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
  FLAQUE = new Uint8Array(S * H);
  // Trottoir de dalles de schiste, bordure de granit
  for (let y = YF; y < YB; y++) for (let x = XA; x < W; x++) {
    const v = y - YF;
    let l = 54 + (fbm(x * .05, y * .3, 2, 81) - .5) * 14 + ((x + (v > 6 ? 13 : 0)) % 26 === 0 ? -16 : 0) - (v === 6 ? 14 : 0);
    if (v === 0) l = 36;
    t.px[y * S + OX + x] = PAVE.tramer(l * .96, l * .95, l * 1.08, x, y, 2);
  }
  for (let x = XA; x < W; x++) { t.pt(x, YB - 3, C.p4); t.pt(x, YB - 2, C.p3); t.pt(x, YB - 1, C.p2); t.pt(x, YB, C.s1); }
  // Pavés bombés en rangs décalés. Dans l'ancienne rue : perspective vers le
  // fond (point de fuite x local 480). Sur la place : sans point de fuite,
  // joints verticaux, les mêmes rangs. Entre les deux, une bordure de granit
  // oblique (la rue débouche sur la place).
  for (let y = YB + 1; y < H; y++) {
    const D = y - YH, xBd = 480 + XBANDE * D / 900, xBg = 480 + (XBANDE - BANDE) * D / 900;
    const ech = 900 / D, hR = D * D / 54000 * .55, lR = 12 * ech;
    for (let x = XA; x < W; x++) {
      let X, Z = 54000 / D, place = false;
      if (x > xBd) X = (x - 480) * ech;
      else if (x > xBg) { t.px[y * S + OX + x] = bordurePlace(x, y, (x - 480) * ech, Z); continue; }
      else place = true;
      const pz = Z / .55, rp = Math.floor(pz);
      if (place) X = x * 900 * (rp + .5) * .55 / 54000;
      const px = X / 12 + (rp & 1) * .5 + hacher(rp, 0, 85) * .3;
      const fx = px - Math.floor(px), fz = pz - rp;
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
      t.px[y * S + OX + x] = PAVE.tramer(l * (teinteP > .7 ? 1.02 : .94), l * .93, l * (teinteP < .3 ? 1.16 : 1.06), x, y, 2);
    }
  }
}
// La bordure de la place : deux files de longues pierres de granit, plates,
// plus claires que les pavés, qui suivent la ligne de fuite de la rue.
const XBANDE = -480 * 900 / (YB - YH), BANDE = 15;
function bordurePlace(x, y, X, Z) {
  const u = (X - (XBANDE - BANDE)) / BANDE;                 // 0 côté place, 1 côté rue
  const file = u < .5 ? 0 : 1, fu = file ? (u - .5) * 2 : u * 2;
  const lz = Z / (1.3 + file * .2) + file * .5, fz = lz - Math.floor(lz);
  const hR = (y - YH) * (y - YH) / 54000;
  let l;
  if (Math.min(fz, 1 - fz) * hR * 1.3 < .7 || fu < .08 || fu > .94) l = 22;
  else {
    const h = hacher(Math.floor(lz), file, 89);
    l = 66 + (h - .5) * 16 - (fz - .5) * 10 + (fbm(X * .2, Z * 2, 2, 90) - .5) * 10;
    if (fu < .3) l += 8;                                    // l'arête qui prend le ciel
  }
  if (y < YB + 9) l = l * .7 + 10;
  l *= 1.04 - lisse(YB, H, y) * .16;
  l += (1 - lisse(YB, 420, y)) * 8;
  return PAVE.tramer(l * .95, l * .95, l * 1.08, x, y, 2);
}
// Coordonnées « de sol » d'un pixel, pour les flaques : celles de la rue
// d'origine à droite de la bordure, celles de la place à gauche ; null sur la
// bordure elle-même (sèche, bombée).
function solFlaque(x, y) {
  const D = y - YH, Z = 54000 / D;
  if (x > 480 + XBANDE * D / 900 + 2) return [(x - 480) * 900 / D, Z];
  if (x < 480 + (XBANDE - BANDE) * D / 900 - 2) return [x * 900 * (Math.floor(Z / .55) + .5) * .55 / 54000 + 9000, Z];
  return null;
}
function peindreFlaques(t) {
  const src = new Uint32Array(t.px);
  const tir0 = L(1236), tir1 = L(1444);
  for (let y = YB + 2; y < H; y++) for (let x = XA; x < W; x++) {
    const q = solFlaque(x, y);
    if (!q) continue;
    const [X, Z] = q;
    let n = fbm(X * .0075, Z * .11, 2, 91) * .86 + fbm(X * .05, Z * .7, 2, 92) * .14;
    if (y < YB + 9) n += .3;                                               // le caniveau est plein
    else if (x > tir0 && x < tir1 && y < 350) n -= .3;                     // le sol devant le tir reste sec et calme
    const seuil = .63;
    if (n < seuil - .03) continue;
    const bord = n < seuil;
    const ys = Math.round(YB - 8 - (y - YB) * .3);
    const c = src[clamp(ys, 0, H - 1) * S + OX + x];
    let r = r8(c), g = v8(c), b = b8(c);
    const sat = x < 0 ? .85 : .5;                // la fête garde ses couleurs dans l'eau
    const gris = (r + g + b) / 3; r = gris + (r - gris) * sat; g = gris + (g - gris) * sat; b = gris + (b - gris) * sat;
    const c0 = t.px[y * S + OX + x], m = bord ? .2 : .42;
    r = (r * .55 + 4) * m + r8(c0) * .7 * (1 - m); g = (g * .55 + 6) * m + v8(c0) * .7 * (1 - m); b = (b * .6 + 14) * m + b8(c0) * .75 * (1 - m);
    t.px[y * S + OX + x] = (x < 0 ? PALF : PAL).tramer(r, g, b, x, y, 2);
    if (!bord) FLAQUE[y * S + OX + x] = 1;
  }
  for (const [lx, ly, rr, f, cible] of LUMIERES) {
    void ly;
    for (let y = YB + 2; y < H; y++) {
      const d = y - YB, larg = rr * (.6 + d / 220);
      for (let x = Math.floor(lx - larg * 2); x <= lx + larg * 2; x++) {
        if (x < XA || x >= W) continue;
        const ex = Math.abs(x - lx) / (larg + 1);
        let k = f * Math.exp(-ex * ex * 2) * Math.exp(-d / 200) * (FLAQUE[y * S + OX + x] ? .9 : .22);
        k *= .8 + .4 * (hacher(x >> 1, y >> 2, 88) - .5);
        if (k > .06) { if (x < 0) t.teinte(x, y, PALF, cible || C.l4, k); else t.teinte(x, y, PAL, C.l4, k); }
      }
    }
  }
}

// Réverbère de fonte à lanterne, et la flaque de lumière à son pied.
const REVERBERES = [{ x: 236, y: 146 }, { x: 560, y: 146 }, { x: L(1800), y: 146 }];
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
  GOUTTES.push({ x: hacher(i, 2, 201) * (W + 60) - 30, v: proche ? 620 + prof * 380 : 380 + prof * 300, L: proche ? 7 + Math.round(prof * 9) : 4, yFin, ph: hacher(i, 3, 201), k: proche ? .3 + prof * .4 : .22, proche, pal: PAL });
}
// La même drache sur la nouvelle partie (deux écrans), en palette de fête.
for (let i = 0; i < 960; i++) {
  const prof = hacher(i, 0, 202), proche = prof > .35;
  const yFin = proche ? YB + 4 + Math.floor(hacher(i, 1, 202) * (H - YB - 4)) : 30 + Math.floor(hacher(i, 1, 202) * 210);
  GOUTTES.push({ x: XA - 30 + hacher(i, 2, 202) * (OX + 10), v: proche ? 620 + prof * 380 : 380 + prof * 300, L: proche ? 7 + Math.round(prof * 9) : 4, yFin, ph: hacher(i, 3, 202), k: proche ? .3 + prof * .4 : .22, proche, pal: PALF });
}
const PENTE = .16;
function pluie(t, temps) {
  for (const g of GOUTTES) {
    const PAL = g.pal;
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
      if (FLAQUE[yf * S + OX + clamp(xf, XA, W - 1)] && s < .35) {
        const r = 1 + s * 14, k = .55 * (1 - s / .35);
        for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; t.teinte(Math.round(xf + Math.cos(an) * r), Math.round(yf + Math.sin(an) * r * .35), PAL, C.v7, k); }
      }
    }
  }
}
function panache(t, temps, sx, sy, n, vitesse, montee, vent, rmax, cible, kmax, graine, pal = PAL) {
  for (let i = 0; i < n; i++) {
    const q = (temps * vitesse + i / n) % 1;
    const x = sx + vent * q * montee + Math.sin(temps * .9 + i * 1.7) * 3 * q + (hacher(i, 0, graine) - .5) * 6 * q;
    const y = sy - q * montee, r = 1.5 + q * rmax;
    const k = kmax * (q < .1 ? q / .1 : 1 - (q - .1) / .9), r2 = r * r;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
      const d = ((xx - x) * (xx - x) + (yy - y) * (yy - y)) / r2;
      if (d >= 1) continue;
      const kk = k * (1 - d) * (.7 + .6 * hacher(xx >> 1, yy >> 1, graine + i));
      if (kk > .05) t.teinte(xx, yy, pal, cible, kk);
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
// La brume ne bouge que de 8 px par seconde : on calcule une fois par pas la
// liste des pixels du fond qu'elle voile et leur couleur voilée, et chaque
// image ne fait que les recopier (juste après le fond, sous ce qui bouge).
let BR_PAS = -1, BR_N = 0;
const BR_I = new Int32Array(S * (BR_Y1 - BR_Y0)), BR_C = new Uint32Array(S * (BR_Y1 - BR_Y0));
function brume(t, temps) {
  const off = Math.floor(temps * 8), P = t.px;
  if (off !== BR_PAS) {
    BR_PAS = off; BR_N = 0;
    const F = FOND.px;
    for (let y = BR_Y0; y < BR_Y1; y++) {
      const prof = y < 140 ? lisse(BR_Y0, 130, y) * .6 : y < 232 ? 0 : lisse(BR_Y1, 255, y) * .45;
      if (prof < .04) continue;
      const ligne = (y - BR_Y0) * BR_W, base = y * S + OX;
      for (let x = XA; x < W; x++) {
        const k = BRUME[ligne + ((x + off + OX) % BR_W)] * prof;
        if (k <= .07) continue;
        const i = base + x, c = F[i], v = (x < 0 ? PALF : PAL).teinter(c, C.v7, k, x + OX, y);
        if (v !== c) { BR_I[BR_N] = i; BR_C[BR_N++] = v; }
      }
    }
  }
  for (let n = 0; n < BR_N; n++) P[BR_I[n]] = BR_C[n];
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
  for (let i = 0; i < 80; i++) {
    const x = XA + 2 + Math.floor((hacher(i, 0, 252) * (OX - 4) + temps * (30 + hacher(i, 1, 252) * 30)) % (OX - 4));
    const y = YB + 2 + Math.floor(hacher(i, 2, 252) * 6);
    t.teinte(x, y, PALF, C.v8, .6); t.teinte(x + 1, y, PALF, C.v8, .4); t.teinte(x - 1, y, PALF, C.v8, .25);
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

// ===========================================================================
// LA NOUVELLE PARTIE : x local −1920..0 (x 0–1920 du jeu)
// ===========================================================================

// La toile vue en coordonnées locales : tout ce qu'on y peint est décalé de
// OX. Le tramage (Bayer 4×4) ne bouge pas : OX est un multiple de 4.
class Decale {
  constructor(T) { this.T = T; this.px = T.px; this.l = W; this.h = T.h; }
  pt(x, y, c) { this.T.pt(x + OX, y, c); }
  lire(x, y) { return this.T.lire(x + OX, y); }
  teinte(x, y, pal, c, k) { this.T.teinte(x + OX, y, pal, c, k); }
  rect(x, y, l, h, c) { this.T.rect(x + OX, y, l, h, c); }
  hl(a, b, y, c) { this.T.hl(a + OX, b + OX, y, c); }
  vl(x, a, b, c) { this.T.vl(x + OX, a, b, c); }
  ligne(a, b, c, d, col) { this.T.ligne(a + OX, b, c + OX, d, col); }
}

const LOIN = PAL.sous(['b1', 'b2', 'b3', 'b4', 'v2', 'v3', 'v4', 'v5', 'v6', 'q1', 'q2', 's2', 's3', 's4']);
const ROUGEBLANC = PALF.sous(['k', 'x1', 'x2', 'b1', 'b2', 'b3', 'q1', 'w', 'w2', 'p3', 'p4', 'p5', 'v5', 'v6']);
const ENDUIT = PAL.sous(['j2', 'p1', 'p2', 'p3', 'p4', 'p5', 'v4', 'v5', 'v6']);
const VOLET = PAL.sous(['f0', 'f1', 'f2', 'f3', 'f4', 'v3', 'v4', 'v5', 'g1', 'g2']);
const INTERIEUR = PALF.sous(['k', 'b0', 'b1', 'b2', 'l0', 'l1', 'q1', 's1', 'u1']);
const TOILE_TIR = PALF.sous(['n0', 'n1', 'n2', 'n3', 'w', 'w2', 'p3', 'p4', 'v5', 'v6', 'l3', 'l4']);
const CREME = PALF.sous(['w', 'w2', 'p3', 'p4', 'p5', 'v5', 'v6', 'l4', 'l5']);
const VERT = PALF.sous(['h0', 'h1', 'h2', 'f1', 'f2', 'f3', 'k']);
const OR = PALF.sous(['l0', 'l1', 'l2', 'l3', 'l4', 'l5', 'u1', 'u2']);

const px = (t, x, y, c) => { t.px[y * S + OX + x] = c; };
function haloF(t, cx, cy, r, cible, k, ey = 1.1) {
  for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(H, cy + r); y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PALF, cible, k * (1 - d) * (1 - d));
  }
}
// Une nappe de lumière posée sur le trottoir et les pavés.
function nappe(t, cx, cy, rx, ry, cible, k) {
  for (let y = Math.max(YF, Math.floor(cy - ry * .3)); y < Math.min(H, cy + ry); y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
    if (d < 1) t.teinte(x, y, PALF, cible, (y < YB ? k * .7 : k) * Math.pow(1 - d, 1.6));
  }
}
function texteF(t, s, x, y, c, ech = 1, ombre = 0) { return texte(t, s, x, y, c, ech, ombre); }
// Une forme tracée en lignes de caractères (« . » = vide).
function forme(lignes, couleurs) {
  const h = lignes.length, l = Math.max(...lignes.map(s => s.length));
  const p = new Uint32Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < lignes[y].length; x++) { const ch = lignes[y][x]; if (ch !== '.') p[y * l + x] = couleurs[ch]; }
  return { l, h, px: p };
}
function poser(t, f, x, y, miroir = false) {
  for (let j = 0; j < f.h; j++) for (let i = 0; i < f.l; i++) {
    const c = f.px[j * f.l + (miroir ? f.l - 1 - i : i)];
    if (c) t.pt(x + i, y + j, c);
  }
}

// Toit de tuiles flamandes, souche de cheminée, mur de brique à chaperon :
// la recette des corons, réutilisable.
function toitTuiles(t, x0, x1, yT, yG) {
  for (let y = yT; y < yG; y++) for (let x = x0 - 2; x < x1 + 2; x++) {
    const rang = (y - yT) % 5, onde = Math.sin((x + ((y - yT) / 5 | 0) * 3) * Math.PI / 6);
    let l = 74 + onde * 22 - (rang === 4 ? 30 : 0) + (rang === 0 ? 10 : 0) + (hacher(x / 12 | 0, y / 5 | 0, 62) - .5) * 18;
    l -= lisse(yT, yG, y) * 10;
    if (hacher(x >> 2, y >> 2, 63) < .06) l = 40;
    px(t, x, y, TUILE.tramer(l * 1.2, l * .55, l * .45, x, y, 2));
  }
  for (let x = x0 - 2; x < x1 + 2; x++) { t.pt(x, yT - 1, C.q4); t.pt(x, yT, C.q3); t.pt(x, yG, C.k); t.pt(x, yG + 1, C.s4); }
  for (let x = x0; x < x1; x++) { t.pt(x, yG + 1, C.p3); t.pt(x, yG + 2, C.p1); }
}
function souche(t, cx, yT, fume) {
  for (let y = yT - 20; y < yT + 2; y++) for (let x = cx - 6; x < cx + 6; x++) {
    const [r, g, b] = couleurBrique(x, y, x < cx - 2 ? .95 : .7, 6, 3, 8);
    px(t, x, y, BRIQUE.tramer(r, g, b, x, y, 2));
  }
  t.hl(cx - 7, cx + 6, yT - 21, C.p4); t.hl(cx - 7, cx + 6, yT - 20, C.p2);
  for (const dx of [-3, 2]) { t.rect(cx + dx, yT - 26, 3, 5, C.u1); t.pt(cx + dx, yT - 26, C.u2); }
  if (fume) CHEMINEES.push([cx - 2, yT - 27], [cx + 3, yT - 27]);
}
function murBrique(t, x0, x1, y0, y1, lum, graine) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const [r, g, b] = couleurBrique(x, y, lum - lisse(y0, y1, y) * .12, 10, 4, graine);
    px(t, x, y, BRIQUE.tramer(r, g, b, x, y, 2.2));
  }
  // chaperon de pierre bleue, et la coulure noire qu'il laisse
  t.hl(x0 - 1, x1, y0 - 3, C.p5); t.hl(x0 - 1, x1, y0 - 2, C.p3); t.hl(x0 - 1, x1, y0 - 1, C.j2);
  for (let x = x0; x < x1; x++) if (hacher(x, 0, graine + 40) < .3) t.vl(x, y0, y0 + 2 + Math.floor(hacher(x, 1, graine + 40) * 6), C.b1);
}
function poireaux(t, x0, x1, yBas, h, graine) {
  for (let x = x0; x <= x1; x += 4) {
    const hh = h + Math.floor(hacher(x, 0, graine) * 5), pen = hacher(x, 1, graine) < .5 ? -1 : 1;
    for (let k = 0; k < 5; k++) { t.pt(x, yBas - k, k < 3 ? C.w : CF.e5); t.pt(x + 1, yBas - k, k < 3 ? C.w2 : CF.e4); }
    for (let k = 5; k < hh; k++) {
      const s = (k - 5) / (hh - 5);
      t.pt(x - Math.round(s * s * 4), yBas - k, k & 1 ? CF.e4 : C.e2);
      t.pt(x + 1 + Math.round(s * 3), yBas - k, C.e2);
      if (k < hh - 3) t.pt(x, yBas - k, CF.e5);
    }
    t.pt(x + pen * 5, yBas - hh + 2, C.e1); t.pt(x + pen * 4, yBas - hh + 1, CF.e4);
  }
  for (let x = x0 - 2; x <= x1 + 3; x++) { t.pt(x, yBas + 1, C.u1); if (hacher(x, 2, graine) < .5) t.pt(x, yBas, C.b1); }
}

// ---------------------------------------------------------------------------
// Au loin : un terril jumeau, un plus petit, l'église Sainte-Barbe, une
// rangée de corons de l'autre côté de la place. Tout pâli par la drache.
// ---------------------------------------------------------------------------
function peindreLointain(t) {
  for (const T of [{ cx: L(990), x0: L(640), x1: L(1400), top: 42, base: 178, g: 401 }, { cx: L(1640), x0: L(1490), x1: L(1830), top: 98, base: 178, g: 405 }]) {
    for (let x = T.x0; x <= T.x1; x++) {
      const u = (x - T.cx) / (x < T.cx ? T.cx - T.x0 : T.x1 - T.cx), au = Math.abs(u);
      const prof = 1 - Math.pow(au, 1.4);
      const top = Math.round(T.base - (T.base - T.top) * Math.min(1, prof * 1.2) + fbm(x * .05, 3, 2, T.g) * 4);
      for (let y = Math.max(0, top); y < T.base; y++) {
        let l = 28 + (u < 0 ? 10 + 8 * (1 - au) : -2) + (fbm(x * .08, y * .1, 3, T.g + 1) - .5) * 14 + Math.abs(Math.sin(x * .15 + fbm(x * .02, y * .05, 2, T.g + 2) * 5)) * 5;
        if (y - top < 2) l += 12;
        const br = lisse(top, T.base, y) * .45 + .22;
        l = l + (76 - l) * br;
        px(t, x, y, SCHISTE.tramer(l * .92, l * .9, l * 1.14, x, y, 2.2));
      }
    }
  }
  // L'église Sainte-Barbe (la patronne des mineurs) : tour de brique, flèche
  // d'ardoise, horloge, abat-sons.
  const ex = L(1452);
  for (let y = 20; y < 78; y++) {
    const w = Math.round(12 * (y - 20) / 58);
    for (let x = ex - w; x <= ex + w; x++) {
      let l = 46 + (x < ex ? 12 : -4) + ((y & 3) === 0 ? -8 : 0) + (x === ex - w ? 14 : 0);
      l = l + (80 - l) * .35;
      px(t, x, y, CIEL.tramer(l * .9, l * .9, l * 1.12, x, y, 2));
    }
  }
  t.vl(ex, 8, 20, C.v3); t.hl(ex - 3, ex + 3, 12, C.v3); t.pt(ex, 7, C.v5);
  for (let y = 78; y < 214; y++) for (let x = ex - 12; x <= ex + 12; x++) {
    const [r, g, b] = couleurBrique(x, y, x < ex - 3 ? .78 : .56, 6, 2, 14);
    const m = .42 + lisse(150, 214, y) * .15;
    px(t, x, y, LOIN.tramer(r + (92 - r) * m, g + (88 - g) * m, b + (110 - b) * m, x, y, 2));
  }
  t.hl(ex - 13, ex + 13, 78, C.v5); t.hl(ex - 13, ex + 13, 79, C.v3);
  for (const dx of [-6, 3]) for (let y = 90; y < 108; y++) { t.pt(ex + dx, y, C.v2); t.pt(ex + dx + 1, y, C.v2); t.pt(ex + dx + 2, y, (y & 1) ? C.v4 : C.v2); }
  balayerDisque(ex, 122, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.p4); });
  t.vl(ex, 119, 122, C.v2); t.hl(ex, ex + 2, 122, C.v2);
  // La rangée de corons d'en face, de l'autre côté de la place
  for (let hx = L(588), i = 0; hx < L(1830); hx += 44, i++) {
    for (let y = 186; y < 214; y++) for (let x = hx; x < hx + 44; x++) {
      const [r, g, b] = couleurBrique(x, y, .55, 6, 2, 15 + i % 3);
      px(t, x, y, LOIN.tramer(r + (88 - r) * .45, g + (84 - g) * .45, b + (104 - b) * .45, x, y, 2));
    }
    for (let y = 174; y < 186; y++) for (let x = hx - 1; x < hx + 45; x++) {
      const l = 50 + Math.sin((x + ((y - 174) / 3 | 0) * 2) * Math.PI / 4) * 8 - ((y - 174) % 3 === 2 ? 12 : 0);
      px(t, x, y, LOIN.tramer(l * 1.25, l * .9, l * .95, x, y, 2));
    }
    t.hl(hx - 1, hx + 44, 173, C.v4); t.hl(hx, hx + 43, 186, C.v2);
    if (i % 2 === 0) { t.rect(hx + 34, 165, 6, 9, C.b2); t.hl(hx + 33, hx + 40, 165, C.v4); }
    t.vl(hx + 43, 186, 213, C.v2);
    const fen = (x, y, l, h, j) => { const on = hacher(i, j, 406) < .32; t.rect(x, y, l, h, on ? (hacher(i, j + 9, 406) < .5 ? C.l3 : C.l2) : C.v2); if (on) t.hl(x, x + l - 1, y, C.l4); };
    fen(hx + 7, 189, 5, 6, 0); fen(hx + 28, 189, 5, 6, 1); fen(hx + 26, 200, 8, 7, 2);
    t.rect(hx + 10, 200, 6, 14, [C.f1, C.q1, C.s2][i % 3]);
  }
  // le pavé de la place, au loin
  for (let y = 214; y < YF; y++) for (let x = L(588); x < L(1830); x++) {
    const v = y - 214, rang = Math.floor(Math.sqrt(v * 6));
    let l = 46 + (fbm(x * .04, y * .3, 2, 404) - .5) * 10 + lisse(0, 24, v) * 6;
    if (rang !== Math.floor(Math.sqrt((v + 1) * 6))) l -= 9;
    if (v < 2) l -= 6;
    px(t, x, y, PAVE.tramer(l * .95, l * .94, l * 1.1, x, y, 2));
  }
}

// ---------------------------------------------------------------------------
// La fosse, plus près : le grand chevalement (x 150 du jeu), ses molettes, et
// la cheminée d'usine en brique derrière le café.
// ---------------------------------------------------------------------------
const CHG = { x: L(150), top: 34, base: 196 };
function peindreChevalementGrand(t) {
  const { x, top, base } = CHG;
  // jambe de force, derrière
  for (let k = 0; k < 3; k++) t.ligne(x + 16 + k, top + 16, x + 104 + k, base, k === 0 ? C.o3 : k === 1 ? C.o2 : C.o1);
  for (let y = top + 26; y < base; y += 14) {
    const u = (y - top - 16) / (base - top - 16), xx = x + 17 + Math.round(u * 88);
    t.hl(xx - 3, xx + 4, y, C.o2); t.hl(xx - 3, xx + 4, y + 1, C.o0);
  }
  // le treillis des deux jambes
  for (let y = top + 8; y < base; y++) {
    const d = 13 + Math.round((y - top) * .14);
    t.pt(x - d - 1, y, C.o3); t.pt(x - d, y, C.o2); t.pt(x - d + 1, y, C.o1);
    t.pt(x + d - 1, y, C.o2); t.pt(x + d, y, C.o1); t.pt(x + d + 1, y, C.o0);
    if ((y - top) % 18 === 0) { t.hl(x - d, x + d, y, C.o2); t.hl(x - d, x + d, y + 1, C.o0); }
    const k = (y - top) % 18 / 18;
    t.pt(Math.round(x - d + k * 2 * d), y, C.o1); t.pt(Math.round(x + d - k * 2 * d), y, C.o1);
    if ((y - top) % 6 === 3) { t.pt(x - d - 1, y, C.o3); t.pt(x + d, y, C.o2); }      // rivets
  }
  // plate-forme et garde-corps, bâti des molettes
  t.rect(x - 26, top + 4, 54, 4, C.o2); t.hl(x - 26, x + 27, top + 4, C.o3); t.hl(x - 26, x + 27, top + 7, C.o0);
  t.hl(x - 26, x + 27, top - 3, C.o2);
  for (let xx = x - 26; xx <= x + 27; xx += 6) t.vl(xx, top - 3, top + 4, C.o1);
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) t.ligne(x + s * (20 + k), top + 4, x + s * (3 + k), top - 16, C.o1);
}
function molettesGrand(t, temps) {
  const { x, top } = CHG;
  for (const [mx, sens] of [[x - 11, 1], [x + 12, -1]]) {
    const my = top - 16, r = 12, a0 = temps * 1.1 * sens;
    balayerDisque(mx, my, r, (y, a, b) => { t.pt(a, y, C.o2); t.pt(b, y, C.o2); t.pt(a + 1, y, C.o1); t.pt(b - 1, y, C.o1); });
    for (let k = 0; k < 3; k++) {
      const a = a0 + k * Math.PI / 3;
      t.ligne(Math.round(mx - Math.cos(a) * (r - 1)), Math.round(my - Math.sin(a) * (r - 1)), Math.round(mx + Math.cos(a) * (r - 1)), Math.round(my + Math.sin(a) * (r - 1)), C.o1);
    }
    t.rect(mx - 1, my - 1, 2, 2, C.p4);
    for (let y = my + 1; y < top + 4; y++) t.pt(mx + sens * r, y, C.k);
  }
}
const USINE = { x: L(352), top: 22 };
function peindreUsine(t) {
  const { x: cx, top } = USINE;
  for (let y = top; y < Y_TOIT; y++) {
    const d = 6 + Math.round((y - top) * .045);
    for (let x = cx - d; x <= cx + d; x++) {
      const [r, g, b] = couleurBrique(x, y, x < cx - 2 ? .78 : x > cx + d - 3 ? .45 : .6, 6, 3, 17);
      const m = .25;
      px(t, x, y, BRIQUE.tramer(r + (80 - r) * m, g + (76 - g) * m, b + (92 - b) * m, x, y, 2));
    }
    if (y === top + 6 || y === top + 44) { t.hl(cx - d, cx + d, y, C.s1); t.hl(cx - d, cx + d, y + 1, C.s3); }
  }
  t.hl(cx - 7, cx + 7, top - 1, C.p3); t.hl(cx - 7, cx + 7, top, C.s2); t.hl(cx - 5, cx + 5, top - 2, C.k);
}

// ---------------------------------------------------------------------------
// LE BOUT D'LA RUE (x 0–600 du jeu)
// ---------------------------------------------------------------------------
const PIGEON = forme([
  '....vv.',
  '...vkvp',
  'vvvgv..',
  '.VVVVv.',
  '..x.x..'
], { v: C.v6, k: C.k, p: C.p5, g: C.e2, V: C.v4, x: C.x2 });
const PIGEONS = [];
function peindreColombier(t) {
  const x0 = L(0), x1 = L(118);
  murBrique(t, x0, x1, 190, YF, .55, 18);
  // la cabane goudronnée
  const c0 = L(24), c1 = L(80);
  for (let y = 196; y < YF; y++) for (let x = c0; x < c1; x++) {
    const q = (x - c0) % 7;
    let l = 34 + (q === 0 ? -14 : q === 1 ? 8 : 0) + (fbm(x * .3, y * .05, 2, 501) - .5) * 10 - lisse(200, YF, y) * 6;
    px(t, x, y, PAVE.tramer(l, l * .97, l * 1.05, x, y, 2));
  }
  t.hl(c0 - 3, c1 + 2, 195, C.s4); t.hl(c0 - 3, c1 + 2, 196, C.s1);
  // porte et sa traverse en Z
  t.rect(c0 + 20, 208, 18, YF - 208, C.s2); for (let y = 208; y < YF; y++) if ((y - 208) % 7 === 0) t.hl(c0 + 20, c0 + 37, y, C.s1);
  t.ligne(c0 + 21, YF - 4, c0 + 36, 212, C.p2); t.hl(c0 + 21, c0 + 36, 211, C.p2); t.hl(c0 + 21, c0 + 36, YF - 4, C.p2);
  t.pt(c0 + 34, 222, C.l3);
  t.rect(c0 + 5, 199, 46, 7, C.f1); t.hl(c0 + 5, c0 + 50, 199, C.l1);
  texte(t, 'COULONNEUX', c0 + 9, 200, C.w2);
  // le pigeonnier sur la cabane : planches chaulées, trous d'envol
  const b0 = L(18), b1 = L(86), yh = 150, yb = 194;
  for (let y = yh; y < yb; y++) for (let x = b0; x < b1; x++) {
    let l = 150 - ((y - yh) % 5 === 4 ? 38 : 0) + (fbm(x * .2, y * .4, 2, 502) - .5) * 20 - lisse(yh, yb, y) * 26;
    l -= Math.max(0, fbm(x * .4, y * .03, 2, 503) - .55) * 160;           // coulures de pluie
    if (x > b1 - 8) l -= 30;
    px(t, x, y, ENDUIT.tramer(l * .98, l * .97, l * .95, x, y, 2));
  }
  t.hl(b0, b1 - 1, yb, C.s1); t.hl(b0, b1 - 1, yb + 1, C.p2);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) {
    const hx = b0 + 8 + k * 15, hy = yh + 6 + r * 20;
    t.rect(hx, hy + 1, 6, 7, C.k); t.hl(hx + 1, hx + 4, hy, C.k);
    t.hl(hx - 2, hx + 7, hy + 8, C.u2); t.hl(hx - 2, hx + 7, hy + 9, C.u1);
    if (hacher(k, r, 504) < .55) PIGEONS.push([hx + (hacher(k, r, 505) < .5 ? -1 : 1), hy + 3, hacher(k, r, 506) < .5]);
  }
  // pignon de bois et toit de tôle
  const mid = (b0 + b1) >> 1;
  for (let y = 128; y < yh; y++) {
    const w = Math.round((y - 128) / (yh - 128) * ((b1 - b0) / 2 + 4));
    for (let x = mid - w; x <= mid + w; x++) {
      const bord = Math.abs(x - mid) > w - 3;
      const l = bord ? 40 + (x < mid ? 16 : 0) : 120 - ((y - 128) % 5 === 4 ? 30 : 0);
      px(t, x, y, bord ? CIEL.tramer(l * .9, l * .9, l * 1.1, x, y, 2) : ENDUIT.tramer(l, l * .98, l * .95, x, y, 2));
    }
  }
  // la trappe grillagée du coulonneux
  t.rect(mid - 6, 138, 13, 10, C.s1);
  for (let y = 139; y < 147; y++) for (let x = mid - 5; x < mid + 6; x++) if (((x + y) & 1) === 0) t.pt(x, y, C.p3);
  // girouette en pigeon
  t.vl(mid, 118, 128, C.s1); poser(t, PIGEON, mid - 3, 114);
  PIGEONS.push([mid - 22, 136, false], [b1 - 4, 145, true]);
  poireaux(t, L(88), L(114), YF - 2, 15, 507);
  poireaux(t, L(2), L(18), YF - 2, 13, 508);
}
function pigeons(t, temps) {
  PIGEONS.forEach(([x, y, m], i) => {
    const picore = i === 1 && Math.sin(temps * 5) > .3;
    if (!picore) { poser(t, PIGEON, x, y, m); return; }
    // celui-là picore : la tête plonge
    for (let j = 2; j < 5; j++) for (let k = 0; k < 7; k++) { const c = PIGEON.px[j * 7 + (m ? 6 - k : k)]; if (c) t.pt(x + k, y + j, c); }
    const hx = m ? x : x + 5;
    t.pt(hx, y + 2, C.v6); t.pt(hx + (m ? -1 : 1), y + 3, C.v6); t.pt(hx + (m ? -2 : 2), y + 4, C.p5);
  });
}

function peindreCafeFerme(t) {
  const x0 = L(276), x1 = L(420);
  toitTuiles(t, x0, x1, Y_TOIT, Y_GOUT);
  souche(t, x1 - 10, Y_TOIT, false);
  // façade enduite, écaillée : la brique reparaît par plaques
  for (let y = Y_GOUT + 3; y < YF; y++) for (let x = x0; x < x1; x++) {
    const ec = fbm(x * .07, y * .07, 3, 65);
    if (ec > .63 && y < 178) { const [r, g, b] = couleurBrique(x, y, .7, 10, 4, 5); px(t, x, y, BRIQUE.tramer(r, g, b, x, y, 2.2)); continue; }
    let l = 128 - lisse(140, 178, y) * 22 + (fbm(x * .3, y * .02, 2, 66) - .5) * 26 + (fbm(x * .05, y * .05, 2, 67) - .5) * 18;
    if (ec > .6) l -= 34;
    px(t, x, y, ENDUIT.tramer(l * .98, l * .95, l * .88, x, y, 2));
  }
  // étage : trois fenêtres aux persiennes fermées
  for (const fx of [x0 + 14, x0 + 60, x0 + 106]) {
    const y0 = 138, h = 20, l = 24;
    for (let y = y0; y < y0 + h; y++) for (let x = fx; x < fx + l; x++) {
      let c;
      if ((y - y0) % 3 === 0) c = C.f0;
      else { const k = 74 + ((y - y0) % 3 === 1 ? 10 : -6) + (fbm(x * .2, y * .2, 2, 68) - .5) * 24; c = VOLET.tramer(k * .7, k * .95, k * .9, x, y, 2); if (fbm(x * .3, y * .3, 2, 69) > .7) c = C.v5; }
      if (x === fx || x === fx + l - 1 || x === fx + (l >> 1)) c = C.f0;
      t.pt(x, y, c);
    }
    t.hl(fx - 2, fx + l + 1, y0 + h, C.p5); t.hl(fx - 2, fx + l + 1, y0 + h + 1, C.p2);
    t.pt(fx + 2, y0 + 4, C.k); t.pt(fx + 2, y0 + h - 5, C.k); t.pt(fx + l - 3, y0 + 4, C.k); t.pt(fx + l - 3, y0 + h - 5, C.k);
  }
  // l'enseigne délavée
  for (let y = 162; y < 176; y++) for (let x = x0 + 2; x < x1 - 2; x++) {
    const l = 52 + (y === 162 ? 18 : 0) + (y === 175 ? -20 : 0) + (fbm(x * .2, y * .5, 2, 70) - .5) * 14;
    px(t, x, y, TUILE.tramer(l * 1.1, l * .5, l * .5, x, y, 2));
  }
  {
    const s = 'CAFE DU CHEVALEMENT', tx = Math.round((x0 + x1) / 2 - largeurTexte(s) / 2);
    glyphes3x5(s, (gx, gy) => { if (hacher(gx, gy, 71) > .18) t.pt(tx + gx, 167 + gy, hacher(gx, gy, 72) < .5 ? C.p4 : C.p3); });
  }
  // devanture : cadre de bois bordeaux, deux vitrines aux volets de bois clos,
  // barrées de fer, et la porte condamnée
  for (let y = 176; y < YF; y++) for (let x = x0; x < x1; x++) {
    const l = 46 + (fbm(x * .3, y * .05, 2, 73) - .5) * 12 + ((x - x0) % 72 < 5 ? 12 : 0);
    px(t, x, y, TUILE.tramer(l * 1.05, l * .5, l * .52, x, y, 2));
  }
  const volet = (a, b, y0, y1) => {
    for (let y = y0; y < y1; y++) for (let x = a; x < b; x++) {
      const q = (x - a) % 6;
      let k = 70 + (q === 0 ? -26 : q === 1 ? 12 : 0) + (fbm(x * .15, y * .12, 2, 74) - .5) * 22 - lisse(y0, y1, y) * 10;
      let c = VOLET.tramer(k * .72, k * .95, k * .92, x, y, 2);
      if (fbm(x * .25, y * .25, 2, 75) > .7) c = (x + y) & 1 ? C.v5 : C.v4;
      t.pt(x, y, c);
    }
    for (const by of [y0 + 10, y1 - 12]) { t.hl(a - 1, b, by, C.s1); t.hl(a - 1, b, by + 1, C.s3); t.pt(a + 2, by, C.p3); t.pt(b - 3, by, C.p3); }
  };
  volet(x0 + 9, x0 + 55, 182, 230);
  volet(x0 + 89, x0 + 135, 182, 230);
  volet(x0 + 61, x0 + 83, 184, YF - 1);
  // le papier scotché sur la porte
  t.rect(x0 + 62, 198, 21, 10, C.w2); t.hl(x0 + 62, x0 + 82, 207, C.p3); t.pt(x0 + 82, 198, C.p4);
  texte(t, 'FERME', x0 + 63, 200, C.k);
  t.pt(x0 + 62, 198, C.l4); t.pt(x0 + 82, 207, C.l4);
  // soubassement goudronné et seuil
  for (let y = YF - 8; y < YF; y++) for (let x = x0; x < x1; x++) if (!(x >= x0 + 61 && x < x0 + 83)) px(t, x, y, PAVE.tramer(30, 28, 34, x, y, 2));
  t.hl(x0 + 58, x0 + 85, YF, C.p4); t.hl(x0 + 58, x0 + 85, YF + 1, C.p2);
  // la descente d'eau, la plaque émaillée, l'applique éteinte
  for (let y = Y_GOUT; y < YF; y++) { t.pt(x1 - 1, y, C.s2); t.pt(x1, y, C.s4); }
  t.rect(x1 - 18, 140, 12, 16, C.w2); t.rect(x1 - 17, 141, 10, 14, CF.n2); texte(t, 'B', x1 - 14, 145, C.w);
  t.rect(x0 + 70, 178, 4, 3, C.s1); t.pt(x0 + 71, 181, C.s3);
}

function peindreJardinet(t) {
  const x0 = L(420), x1 = L(452);
  murBrique(t, x0, x1, 192, YF, .5, 20);
  // le tonneau de récupération sous la descente
  for (let y = 214; y < YF; y++) for (let x = x0 + 2; x < x0 + 16; x++) {
    const u = (x - x0 - 2) / 14, l = 40 + Math.sin(u * Math.PI) * 30 - u * 12;
    px(t, x, y, (y - 214) % 9 === 2 ? C.s1 : BOIS.tramer(l * .9, l * .6, l * .4, x, y, 2));
  }
  t.hl(x0 + 2, x0 + 15, 214, C.s4); t.hl(x0 + 3, x0 + 14, 215, C.s0);
  poireaux(t, x0 + 20, x0 + 30, YF - 2, 14, 509);
}

function peindreEpicerie(t) {
  const x0 = L(452), x1 = L(600), yT = 84, yG = 108;
  toitTuiles(t, x0, x1, yT, yG);
  souche(t, x0 + 14, yT, true);
  for (let y = yG + 3; y < YF; y++) for (let x = x0; x < x1; x++) {
    const [r, g, b] = couleurBrique(x, y, .84 - lisse(170, YF, y) * .2, 10, 4, 19);
    px(t, x, y, BRIQUE.tramer(r, g, b, x, y, 2.2));
  }
  // chaîne d'angle en pierre claire
  for (const [a, b] of [[x0, x0 + 8], [x1 - 10, x1]]) for (let y = yG + 3; y < YF; y++) {
    const bloc = Math.floor((y - yG - 3) / 8), long = bloc & 1, xa = a === x0 ? a : (long ? a - 4 : a);
    const xb = a === x0 ? (long ? b + 4 : b) : b;
    for (let x = xa; x < xb; x++) {
      const l = (y - yG - 3) % 8 === 7 || x === xa ? 70 : 140 + (fbm(x * .3, y * .3, 2, 76) - .5) * 30 - (x > x1 - 4 ? 30 : 0);
      px(t, x, y, ENDUIT.tramer(l * .97, l * .95, l * .9, x, y, 2));
    }
  }
  t.hl(x0, x1 - 1, 146, C.b7); t.hl(x0, x1 - 1, 147, C.b2);
  fenetre(t, x0 + 20, 116, 24, 24, 1);
  fenetre(t, x0 + 62, 116, 24, 24, 0);
  fenetre(t, x0 + 104, 116, 24, 24, 1);
  // l'enseigne peinte
  for (let y = 151; y < 169; y++) for (let x = x0 + 10; x < x1 - 12; x++) {
    const l = 52 + (fbm(x * .2, y * .5, 2, 77) - .5) * 12;
    px(t, x, y, BOIS.tramer(l * .5, l, l * .75, x, y, 2));
  }
  t.hl(x0 + 10, x1 - 13, 151, C.l2); t.hl(x0 + 10, x1 - 13, 168, C.l1); t.vl(x0 + 10, 151, 168, C.l1); t.vl(x1 - 13, 151, 168, C.l1);
  { const s = 'ALIMENTATION', tx = Math.round((x0 + 10 + x1 - 12) / 2 - largeurTexte(s, 2) / 2); texte(t, s, tx, 155, C.w, 2, C.f0); }
  // le store banne rayé vert et crème, festonné
  const s0 = x0 + 4, s1 = x0 + 134;
  for (let y = 171; y < 186; y++) for (let x = s0 + Math.round((186 - y) * .2); x < s1 - Math.round((186 - y) * .2); x++) {
    const raie = Math.floor((x - s0) / 8) & 1, v = (y - 171) / 15;
    const c = raie ? VERT.tramer(40, 120 - v * 40, 64 - v * 20, x, y, 2) : CREME.tramer(215 - v * 60, 208 - v * 60, 190 - v * 60, x, y, 2);
    px(t, x, y, c);
  }
  for (let x = s0; x < s1; x++) {
    const f = (x - s0) % 8, h = Math.round(Math.sqrt(Math.max(0, 16 - (f - 3.5) * (f - 3.5) * 1.1)));
    for (let k = 0; k < h; k++) t.pt(x, 186 + k, (Math.floor((x - s0) / 8) & 1) ? CF.h1 : C.w2);
    t.pt(x, 186 + h, C.k);
  }
  t.hl(s0, s1 - 1, 170, C.s1);
  // la vitrine éclairée : étagères, bocaux, boîtes, paquets de chicorée
  const v0 = x0 + 8, v1 = x0 + 98, vy0 = 191, vy1 = 228;
  for (let y = vy0; y < vy1; y++) for (let x = v0; x < v1; x++) {
    const v = (y - vy0) / (vy1 - vy0), u = (x - v0) / (v1 - v0);
    px(t, x, y, CHAUD.tramer(235 - v * 50 - Math.abs(u - .5) * 30, 170 - v * 55, 80 - v * 25, x, y, 2));
  }
  const PROD = [CF.x2, C.a2, CF.h2, CF.n2, C.r2, C.w2, CF.e4, C.m2];
  for (const [ey, hh] of [[202, 7], [214, 8], [226, 9]]) {
    t.hl(v0, v1 - 1, ey, C.l0); t.hl(v0, v1 - 1, ey + 1, C.l1);
    for (let x = v0 + 2; x < v1 - 4;) {
      const h = hacher(x, ey, 78), c = PROD[Math.floor(h * PROD.length)], w = 3 + Math.floor(hacher(x, ey, 79) * 3), hp = Math.min(hh, 3 + Math.floor(hacher(x, ey, 80) * hh));
      if (h < .85) {
        t.rect(x, ey - hp, w, hp, c);
        t.vl(x + w - 1, ey - hp, ey - 1, C.l0);
        if (hp > 4) t.hl(x, x + w - 2, ey - hp + 2, C.w);
        if (h < .3) t.hl(x, x + w - 1, ey - hp - 1, C.p3);             // couvercle
      }
      x += w + 1;
    }
  }
  // deux paquets de chicorée géants, jaune et bleu, en réclame
  for (const cx of [v0 + 6, v1 - 16]) { t.rect(cx, 216, 10, 10, C.a2); t.rect(cx, 219, 10, 3, CF.n2); t.vl(cx + 9, 216, 225, C.a1); }
  texte(t, 'EPICERIE', Math.round((v0 + v1) / 2 - largeurTexte('EPICERIE') / 2), 193, C.w, 1, C.l1);
  for (let y = vy0 - 1; y <= vy1; y++) { t.pt(v0 - 1, y, C.f0); t.pt(v1, y, C.f0); t.pt(v0 + 30, y, C.f1); t.pt(v0 + 60, y, C.f1); }
  t.hl(v0 - 1, v1, vy0 - 1, C.f0);
  for (let y = vy1; y < YF; y++) for (let x = v0 - 2; x <= v1 + 1; x++) px(t, x, y, BOIS.tramer(24, 50, 38, x, y, 2));
  t.hl(v0 - 2, v1 + 1, vy1, C.f3);
  // la porte vitrée et sa clochette
  const p0 = x0 + 104, p1 = x0 + 128;
  for (let y = 190; y < YF; y++) for (let x = p0; x < p1; x++) {
    let c = BOIS.tramer(28, 58, 44, x, y, 2);
    if (y > 194 && y < 216 && x > p0 + 3 && x < p1 - 4) c = CHAUD.tramer(230 - (y - 194) * 2, 160 - (y - 194) * 2, 70, x, y, 2);
    if (x === p0 || x === p1 - 1 || y === 190) c = C.f0;
    t.pt(x, y, c);
  }
  t.pt(p1 - 5, 222, C.l4); t.pt(p0 + 6, 191, C.a2); t.pt(p0 + 6, 192, C.a1);
  t.hl(p0 - 2, p1 + 1, YF, C.p4); t.hl(p0 - 2, p1 + 1, YF + 1, C.p2);
  for (let y = yG; y < YF; y++) { t.pt(x1, y, C.s1); }
  LUMIERES.push([(v0 + v1) / 2, vy1, 26, .75], [(p0 + p1) / 2, YF - 4, 8, .5]);
  nappe(t, (v0 + v1) / 2, YF + 2, 84, 46, C.l3, .42);
  nappe(t, (p0 + p1) / 2, YF + 2, 26, 26, C.l3, .3);
  // l'étal sur le trottoir : cageots de poireaux, de pommes, de chicons
  const e0 = x0 + 12, e1 = x0 + 86;
  t.rect(e0, 236, e1 - e0, 3, C.u1); t.hl(e0, e1 - 1, 236, C.u2);
  for (const lx of [e0 + 3, e1 - 5]) t.rect(lx, 239, 2, 10, C.u1);
  for (let k = 0; k < 3; k++) {
    const cx = e0 + 2 + k * 24;
    for (let y = 226; y < 236; y++) for (let x = cx; x < cx + 22; x++) t.pt(x, y, (y - 226) % 4 === 3 ? C.l0 : (x - cx) % 11 === 0 ? C.l0 : y < 230 ? C.u2 : C.l1);
    for (let x = cx + 1; x < cx + 21; x++) {
      if (k === 0) { t.pt(x, 225, (x & 1) ? C.w : C.w2); if (x % 3 === 0) { t.vl(x, 218, 224, CF.e4); t.pt(x - 1, 217, C.e2); } }
      if (k === 1) { t.pt(x, 225, (x % 3) ? CF.x2 : C.x1); if (x % 3 === 1) t.pt(x, 224, CF.x2); }
      if (k === 2) { t.pt(x, 225, (x & 1) ? C.w2 : C.l5); if (x % 4 === 1) { t.vl(x, 222, 224, C.w2); t.pt(x, 221, CF.e5); } }
    }
  }
  t.rect(e1 + 4, 214, 30, 9, C.s2); t.hl(e1 + 4, e1 + 33, 214, C.l1); t.vl(e1 + 18, 223, 249, C.u1);
  texte(t, 'CHICONS', e1 + 6, 216, C.w);
}

// ---------------------------------------------------------------------------
// LE PASSAGE (x 1700–1920 du jeu) : mur de jardin, pommier nu, poteau
// électrique, réverbère, et le bout de la rangée des corons.
// ---------------------------------------------------------------------------
const POTEAU = { x: L(1766), top: 44 };
function peindrePassage(t) {
  // le pommier, derrière le mur
  const px0 = L(1792);
  const branche = (x, y, a, l, ep, n) => {
    const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l;
    for (let k = 0; k < ep; k++) t.ligne(x + k, y, x2 + k, y2, k === 0 ? C.t4 : C.t2);
    if (n > 0) { branche(x2, y2, a - .5 - hacher(n, x | 0, 520) * .3, l * .68, Math.max(1, ep - 1), n - 1); branche(x2, y2, a + .45 + hacher(n, y | 0, 521) * .3, l * .62, Math.max(1, ep - 1), n - 1); }
  };
  branche(px0, 200, -Math.PI / 2 - .1, 26, 3, 4);
  t.pt(px0 - 18, 150, C.x1); t.pt(px0 + 14, 156, C.x1);
  // le mur de jardin, ses piliers, le portillon
  murBrique(t, L(1690), L(1826) - 2, 198, YF, .6, 23);
  for (const ax of [L(1690), L(1730), L(1758)]) {
    for (let y = 190; y < YF; y++) for (let x = ax - 3; x < ax + 4; x++) {
      const [r, g, b] = couleurBrique(x, y, x < ax ? .85 : .62, 6, 3, 24);
      px(t, x, y, BRIQUE.tramer(r, g, b, x, y, 2));
    }
    t.hl(ax - 4, ax + 4, 189, C.p5); t.hl(ax - 4, ax + 4, 190, C.p2);
  }
  for (let y = 202; y < YF; y++) for (let x = L(1734); x < L(1755); x++) {
    const q = (x - L(1734)) % 5;
    px(t, x, y, BOIS.tramer(30 + (q === 0 ? -16 : q === 1 ? 10 : 0), 58 + (q === 1 ? 14 : 0), 44, x, y, 2));
  }
  t.hl(L(1734), L(1754), 208, C.f0); t.hl(L(1734), L(1754), YF - 6, C.f0); t.pt(L(1752), 220, C.l3);
  // le bout de la rangée : rive du toit et souche de pignon
  const xr = -16 - MAISON_L;
  t.vl(xr - 3, Y_TOIT - 1, Y_GOUT, C.k); t.vl(xr - 2, Y_TOIT - 1, Y_GOUT, C.q4);
  for (let y = Y_GOUT + 2; y < YF; y++) { t.pt(xr - 1, y, C.b2); }
  souche(t, xr + 4, Y_TOIT, true);
  // le poteau électrique : bois goudronné, traverse, isolateurs de verre
  const { x, top } = POTEAU;
  for (let y = top; y < YB - 1; y++) { t.pt(x - 1, y, C.u2); t.pt(x, y, C.u1); t.pt(x + 1, y, C.b1); if (y % 9 === 0) t.pt(x, y, C.b2); }
  t.rect(x - 18, top + 8, 37, 3, C.u1); t.hl(x - 18, x + 18, top + 8, C.u2);
  for (const dx of [-16, -6, 6, 16]) { t.rect(dx + x, top + 5, 2, 3, C.g3); t.pt(dx + x, top + 5, C.w); }
  // deux fils vers les corons, en chaînette
  for (const [dx, y1] of [[6, 140], [16, 146]]) {
    const xa = x + dx, xb = xr + 10;
    for (let xx = xa; xx <= xb; xx++) { const u = (xx - xa) / (xb - xa); t.pt(xx, Math.round(top + 5 + (y1 - top - 5) * u - 10 * 4 * u * (1 - u) * -.4), C.s1); }
  }
  t.rect(x - 3, YB - 6, 7, 4, C.p2); t.hl(x - 3, x + 3, YB - 6, C.p4);
}

// ---------------------------------------------------------------------------
// LA PLACE D'LA DUCASSE (x 600–1700 du jeu)
// ---------------------------------------------------------------------------
const AMPOULES = [];      // [x, y, couleur, groupe, rang]
const COUL_GUIRL = [CF.x2, C.l4, CF.h2, CF.z1, C.r2];
function mat(t, x, top) {
  for (let y = top; y < YB - 2; y++) {
    const bande = Math.floor((y - top) / 10) & 1;
    t.pt(x - 1, y, bande ? C.w : CF.x2); t.pt(x, y, bande ? C.w2 : C.x1); t.pt(x + 1, y, C.b1);
  }
  balayerDisque(x, top - 2, 2, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, xx < x ? C.l4 : C.l2); });
  for (let k = 0; k < 9; k++) t.vl(x + 2 + k, top + 2 + (k >> 1), top + 8 - (k >> 1), k < 2 ? C.x1 : CF.x2);
  t.rect(x - 4, YB - 8, 9, 6, C.p2); t.hl(x - 4, x + 4, YB - 8, C.p4); t.hl(x - 4, x + 4, YB - 3, C.s1);
}
function guirlande(t, xa, ya, xb, yb, fleche, groupe) {
  let rang = 0;
  for (let x = Math.ceil(xa); x <= xb; x++) {
    const u = (x - xa) / (xb - xa), y = Math.round(ya + (yb - ya) * u + fleche * 4 * u * (1 - u));
    t.pt(x, y, C.s1);
    if ((x - Math.ceil(xa)) % 11 === 5) {
      const c = COUL_GUIRL[rang % COUL_GUIRL.length];
      t.pt(x, y + 1, C.k);
      t.pt(x, y + 2, PALF.proche(r8(c) * .45, v8(c) * .45, b8(c) * .45)); t.pt(x, y + 3, PALF.proche(r8(c) * .3, v8(c) * .3, b8(c) * .3));
      AMPOULES.push([x, y + 2, c, groupe, rang++, 1]);
    }
  }
}

// Le manège de chevaux de bois
const MAN = { x: L(MANEGE), yP: 50, yE: 104, R: 124 };
const yEave = x => { const u = (x - MAN.x) / MAN.R; return MAN.yE + Math.round(6 * Math.sqrt(Math.max(0, 1 - u * u))); };
const PAS_TOIT = Math.PI / 8;
let TOIT_I, TOIT_T, TOIT_R, TOIT_B;
let TAMBOUR = null;
const CHEVAL = [
  '..................ee....',
  '................mmWWe...',
  '...............mmWWWWW..',
  '..............mmWWWkWW..',
  '.............mmWWWWWWWW.',
  '............mmWWWw..WWWn',
  '.ttt.......mmWWWw....ww.',
  'tttt..SSSSSSSWWWw.......',
  'tt.t.WSRRRRRSWWWW.......',
  't...wWSRRRRRSWWWWW......',
  '...wWWWSSSSSWWWWWWw.....',
  '...wWWWWWWWWWWWWWwWw....',
  '....wwwwwwwwwwwww..ww...',
  '...ww...w.....ww....hh..',
  '..ww....w....ww.........',
  '.hh.....hh..hh..........'
];
const SELLES = [CF.x2, CF.n2, CF.h1, C.r1, C.a1];
let CHEVAUX;     // [variante][0 clair / 1 sombre] = forme tournée à droite
function preparerManege() {
  const { x: cx, yP, yE, R } = MAN;
  const I = [], T = [], Rr = [], B = [];
  for (let y = yP; y < yE + 7; y++) {
    const w = y <= yE ? R * Math.pow((y - yP) / (yE - yP), .8) : R;
    for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
      if (y >= yEave(x)) continue;
      const u = clamp((x - cx) / Math.max(1, w), -1, 1), th = Math.asin(u);
      const v = (y - yP) / (yE - yP);
      let s = 1.02 - (u + 1) * .22 - (1 - Math.min(1, v)) * .12 + lisse(yE - 16, yE + 4, y) * .12;
      const bord = Math.abs(x - cx) > w - 1.5;
      if (bord) s *= .55;
      I.push(y * S + OX + x); T.push(th);
      Rr.push(ROUGEBLANC.tramer(196 * s, 40 * s, 40 * s, x, y, 2));
      B.push(ROUGEBLANC.tramer(214 * s, 206 * s, 194 * s, x, y, 2));
    }
  }
  TOIT_I = Int32Array.from(I); TOIT_T = Float32Array.from(T); TOIT_R = Uint32Array.from(Rr); TOIT_B = Uint32Array.from(B);
  // les chevaux : cinq selles, clair (devant) et sombre (derrière)
  CHEVAUX = SELLES.map(sel => [0, 1].map(sombre => {
    const f = forme(CHEVAL, { e: C.w2, m: C.l3, W: C.w, w: C.w2, k: C.k, n: C.s2, t: C.l2, S: sel, R: C.l4, h: C.l1 });
    if (sombre) for (let i = 0; i < f.px.length; i++) { const c = f.px[i]; if (c) f.px[i] = INTERIEUR.proche(r8(c) * .42 + 8, v8(c) * .34 + 4, b8(c) * .3 + 4); }
    return f;
  }));
}
function peindreManege(t) {
  preparerManege();
  const { x: cx, yP, yE, R } = MAN;
  // l'épi doré et son fanion
  t.vl(cx, yP - 22, yP, C.k); t.vl(cx + 1, yP - 12, yP, C.l1);
  balayerDisque(cx, yP - 8, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < cx ? C.l4 : C.l2); });
  for (let k = 0; k < 12; k++) t.vl(cx + 1 + k, yP - 22 + (k >> 2), yP - 16 - (k >> 2), k < 2 ? C.x1 : CF.x2);
  // le toit d'abord peint une fois (l'animation repeint les rayures)
  for (let i = 0; i < TOIT_I.length; i++) t.px[TOIT_I[i]] = (Math.floor(TOIT_T[i] / PAS_TOIT) & 1) ? TOIT_B[i] : TOIT_R[i];
  // l'intérieur : la pénombre chaude sous le chapiteau
  for (let x = cx - R + 4; x <= cx + R - 4; x++) {
    const ye = yEave(x) + 16;
    for (let y = ye; y < 228; y++) {
      const v = (y - ye) / (228 - ye), u = (x - cx) / R;
      let l = 26 + (1 - v) * (1 - v) * 70 - Math.abs(u) * 10;
      if (y < ye + 12) l += ((x - cx + 200) % 24 < 2) ? -14 : 8;        // le bandeau intérieur, ses panneaux
      px(t, x, y, INTERIEUR.tramer(l * 1.2, l * .8, l * .55, x, y, 2));
    }
  }
  // le lambrequin : bandeau rouge et or à miroirs, festons, ampoules
  for (let x = cx - R; x <= cx + R; x++) {
    const ye = yEave(x), u = (x - cx) / R, s = .6 + .4 * Math.sqrt(Math.max(0, 1 - u * u)) - (u > 0 ? u * .15 : 0);
    for (let y = ye; y < ye + 16; y++) {
      let c;
      if (y === ye || y === ye + 15) c = OR.tramer(230 * s, 160 * s, 60 * s, x, y, 2);
      else if (y === ye + 1 || y === ye + 14) c = C.l0;
      else {
        const m = (x - cx + 240) % 20, e = ((m - 10) / 4) ** 2 + ((y - ye - 8) / 4.5) ** 2;
        if (e < 1) c = e < .55 ? (m < 10 && y < ye + 8 ? C.w : C.v7) : C.l2;
        else c = ROUGEBLANC.tramer(150 * s, 30 * s, 34 * s, x, y, 2);
      }
      t.pt(x, y, c);
    }
    const f = (x - cx + 240) % 12, h = Math.round(Math.sqrt(Math.max(0, 20 - (f - 5.5) * (f - 5.5) * .65)));
    for (let k = 0; k < h; k++) t.pt(x, ye + 16 + k, k === h - 1 ? C.k : CF.x2);
    if (f === 6) AMPOULES.push([x, ye + 16 + h, C.l5, 2, Math.round((x - cx + 240) / 12), 0]);
    if ((x - cx + 240) % 10 === 0) AMPOULES.push([x, ye - 1, C.l5, 3, Math.round((x - cx + 240) / 10), 0]);
  }
  {
    const s = 'CHEVAUX D BOIS', lw = largeurTexte(s), y0 = yEave(cx) + 4;
    t.rect(cx - 33, y0 - 2, 66, 9, C.w2); t.hl(cx - 33, cx + 32, y0 - 2, C.l2); t.hl(cx - 33, cx + 32, y0 + 6, C.l1);
    texte(t, s, cx - (lw >> 1), y0, C.x1);
    t.pt(cx - (lw >> 1) + largeurTexte('CHEVAUX D'), y0, C.x1);
  }
  // le tambour central : miroirs et panneaux peints, chapiteau doré
  const D0 = cx - 30, Dl = 61, Dy0 = yEave(cx) + 20, Dh = 226 - Dy0;
  const dp = new Uint32Array(Dl * Dh);
  for (let j = 0; j < Dh; j++) for (let i = 0; i < Dl; i++) {
    const x = D0 + i, y = Dy0 + j, u = (i - 30) / 31, s = .55 + .45 * Math.sqrt(Math.max(0, 1 - u * u)) - Math.max(0, u) * .2;
    const th = Math.asin(clamp(u, -1, 1)), pan = ((th + 2) / .42) | 0, fp = ((th + 2) / .42) % 1;
    let c;
    if (j < 6 || j > Dh - 7) c = j === 0 || j === Dh - 1 ? C.l0 : OR.tramer(220 * s, 150 * s, 50 * s, x, y, 2);
    else if (fp < .1 || fp > .9) c = OR.tramer(200 * s, 130 * s, 40 * s, x, y, 2);
    else if (pan & 1) { c = CREME.tramer(150 * s + 30, 152 * s + 30, 165 * s + 34, x, y, 2); if (hacher(i >> 1, j >> 2, 530) > .8) c = C.w; }
    else c = ROUGEBLANC.tramer(160 * s, 34 * s, 36 * s, x, y, 2);
    dp[j * Dl + i] = c;
  }
  TAMBOUR = { x: D0, y: Dy0, l: Dl, h: Dh, px: dp };
  poser(t, TAMBOUR, D0, Dy0);
  for (let k = 0; k < 5; k++) AMPOULES.push([D0 + 6 + k * 12, Dy0 + 3, C.l5, 4, k, 0]);
  // le plancher, la ceinture dorée et ses ampoules, la jupe peinte
  balayerEllipse(cx, 227, R + 2, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, ((y + (x >> 4)) & 1) ? C.u1 : C.l0); });
  for (let x = cx - R - 4; x <= cx + R + 4; x++) {
    const u = (x - cx) / (R + 4), bas = Math.round(2 * Math.sqrt(Math.max(0, 1 - u * u)));
    for (let y = 231; y < 236 + bas; y++) t.pt(x, y, y === 231 ? C.l4 : y === 235 + bas ? C.l0 : OR.tramer(220, 150, 50, x, y, 2));
    for (let y = 236 + bas; y < 250 + bas; y++) {
      const pan = (x - cx + 256) % 32;
      let c = ROUGEBLANC.tramer(170 - Math.abs(u) * 50, 34, 38, x, y, 2);
      if (pan < 2) c = pan ? C.l1 : C.l3;
      else if (Math.abs(y - 243 - bas - Math.sin((pan - 2) / 30 * Math.PI * 2) * 3) < .8) c = C.l2;
      if (y >= 248 + bas) c = C.k;
      t.pt(x, y, c);
    }
    if ((x - cx + 252) % 12 === 0) AMPOULES.push([x, 233 + (bas >> 1), C.l5, 5, Math.round((x - cx + 252) / 12), 0]);
  }
  t.rect(cx - 14, 248, 29, 5, C.u1); t.hl(cx - 14, cx + 14, 248, C.u2); t.hl(cx - 14, cx + 14, 252, C.s0);
  LUMIERES.push([cx - 70, 236, 22, .55, C.l4], [cx + 70, 236, 22, .55, C.l4], [cx, 236, 34, .35, CF.x2]);
  nappe(t, cx, YB + 4, 240, 96, C.l3, .4);
  nappe(t, cx, YB + 2, 160, 50, CF.x2, .16);
}
function manege(t, temps) {
  const rot = temps * .35;
  const P = t.px;
  for (let i = 0; i < TOIT_I.length; i++) P[TOIT_I[i]] = (Math.floor((TOIT_T[i] - rot) / PAS_TOIT) & 1) ? TOIT_B[i] : TOIT_R[i];
  const N = 10, liste = [];
  for (let k = 0; k < N; k++) { const a = rot + k * Math.PI * 2 / N; liste.push([Math.cos(a), Math.sin(a), k]); }
  liste.sort((p, q) => p[0] - q[0]);
  const yHaut = yEave(MAN.x) + 20;
  const dessiner = ([z, sn, k]) => {
    const hx = MAN.x + Math.round(100 * sn), yD = 226 + Math.round(4 * z);
    const bob = Math.round(6 * (.5 + .5 * Math.sin(temps * 2.2 + k * 1.9)));
    const sombre = z < 0 ? 1 : 0, f = CHEVAUX[k % SELLES.length][sombre];
    const sx = Math.max(.34, Math.abs(z)), lw = Math.max(8, Math.round(f.l * sx)), x0 = hx - (lw >> 1), y0 = yD - 40 - bob;
    for (let y = yHaut; y < yD; y++) { t.pt(hx, y, sombre ? C.l0 : C.l3); t.pt(hx + 1, y, sombre ? C.k : C.l1); }
    const miroir = z < 0;
    for (let i = 0; i < lw; i++) {
      let si = Math.min(f.l - 1, Math.floor(i / sx));
      if (miroir) si = f.l - 1 - si;
      for (let j = 0; j < f.h; j++) { const c = f.px[j * f.l + si]; if (c) t.pt(x0 + i, y0 + j, c); }
    }
    t.pt(hx, y0 + 7, sombre ? C.l1 : C.l4);
  };
  for (const h of liste) if (h[0] < 0) dessiner(h);
  poser(t, TAMBOUR, TAMBOUR.x, TAMBOUR.y);
  for (const h of liste) if (h[0] >= 0) dessiner(h);
}

// Le tir aux pipes
const TIR = { x0: L(1236), x1: L(1444) };
const PIPE = forme(['.....wkw', '.....www', 'wwwwwwWw', '......WW'], { w: C.w, W: C.w2, k: C.k });
const PIPE_CASSEE = forme(['........', '........', 'wwww....', '........'], { w: C.w2 });
const OURS = forme(['.b...b.', '.bbbbb.', '.bkbkb.', '..bmb..', '.bbbbb.', 'bbbbbbb', '.bbbbb.', '.b...b.'], { b: 1, k: C.k, m: C.l4 });
function ours(t, x, y, c, c2) {
  for (let j = 0; j < OURS.h; j++) for (let i = 0; i < OURS.l; i++) {
    const v = OURS.px[j * OURS.l + i];
    if (v === 1) t.pt(x + i, y + j, (i < 3 && j > 3) || j < 2 ? c : (i > 4 ? c2 : c)); else if (v) t.pt(x + i, y + j, v);
  }
}
function peindreTir(t) {
  const { x0, x1 } = TIR, cx = (x0 + x1) >> 1;
  // le fond rayé bleu et blanc, éclairé par en haut
  for (let y = 124; y < 206; y++) for (let x = x0 + 4; x < x1 - 4; x++) {
    const raie = Math.floor((x - x0) / 10) & 1, v = (y - 124) / 82, s = 1 - v * .45;
    px(t, x, y, raie ? TOILE_TIR.tramer(215 * s + 20, 205 * s + 12, 190 * s, x, y, 2) : TOILE_TIR.tramer(48 * s, 80 * s, 160 * s, x, y, 2));
  }
  // l'étagère des lots : une rangée de peluches, et les gros lots aux côtés
  t.rect(x0 + 6, 138, x1 - x0 - 12, 3, C.u2); t.hl(x0 + 6, x1 - 7, 141, C.l0);
  const PEL = [[C.u2, C.u1], [C.r2, C.r1], [CF.n3, CF.n2], [C.w, C.w2], [C.a2, C.a1], [CF.h2, CF.h1]];
  for (let k = 0, x = x0 + 10; x < x1 - 16; x += 9, k++) { const [c, c2] = PEL[k % PEL.length]; ours(t, x, 130, c, c2); }
  for (const [bx, [c, c2]] of [[x0 + 8, PEL[1]], [x1 - 22, PEL[2]]]) {
    // un gros ours pendu par l'oreille
    t.vl(bx + 7, 142, 148, C.k);
    balayerDisque(bx + 7, 154, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < bx + 6 ? c : c2); });
    balayerDisque(bx + 7, 170, 8, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < bx + 5 ? c : c2); });
    t.pt(bx + 1, 149, c); t.pt(bx + 13, 149, c2); t.pt(bx + 5, 153, C.k); t.pt(bx + 9, 153, C.k); t.rect(bx + 6, 156, 3, 2, C.l4);
    t.rect(bx + 1, 176, 4, 4, c); t.rect(bx + 10, 176, 4, 4, c2);
  }
  // la tringle où défilent les pipes, et le râtelier des pipes fixes
  t.hl(x0 + 26, x1 - 27, 158, C.l3); t.hl(x0 + 26, x1 - 27, 159, C.l0);
  for (let x = x0 + 26; x < x1 - 26; x += 14) {
    if (hacher(x, 0, 540) < .25) poser(t, PIPE_CASSEE, x, 178); else poser(t, PIPE, x, 178);
  }
  t.rect(x0 + 24, 182, x1 - x0 - 48, 4, C.u1); t.hl(x0 + 24, x1 - 25, 182, C.u2);
  texte(t, 'GROS LOT', cx - (largeurTexte('GROS LOT') >> 1), 192, C.w, 1, CF.n0);
  // les montants peints, l'auvent rayé rouge et jaune, l'enseigne
  for (const mx of [x0, x1 - 4]) for (let y = 100; y < YB - 2; y++) for (let x = mx; x < mx + 5; x++) t.pt(x, y, x === mx ? C.x1 : (Math.floor((y + x) / 6) & 1) ? C.w2 : CF.x2);
  for (let y = 104; y < 122; y++) for (let x = x0 - 4; x < x1 + 4; x++) {
    const raie = Math.floor((x - x0 + 40) / 10) & 1, v = (y - 104) / 18, s = .7 + v * .3;
    px(t, x, y, raie ? ROUGEBLANC.tramer(200 * s, 44 * s, 40 * s, x, y, 2) : OR.tramer(240 * s, 180 * s, 50 * s, x, y, 2));
  }
  for (let x = x0 - 4; x < x1 + 4; x++) {
    const f = (x - x0 + 40) % 10, h = Math.round(Math.sqrt(Math.max(0, 16 - (f - 4.5) * (f - 4.5) * 1.2)));
    for (let k = 0; k < h; k++) t.pt(x, 122 + k, (Math.floor((x - x0 + 40) / 10) & 1) ? CF.x2 : C.a2);
    t.pt(x, 122 + h, C.k);
    if ((x - x0) % 12 === 6) AMPOULES.push([x, 128, C.l5, 6, (x - x0) / 12 | 0, 0]);
  }
  for (let y = 82; y < 104; y++) for (let x = x0 - 6; x < x1 + 6; x++) px(t, x, y, y === 82 || y === 103 ? C.l2 : y === 83 || y === 102 ? C.l0 : CF.n0);
  t.vl(x0 - 6, 82, 103, C.l2); t.vl(x1 + 5, 82, 103, C.l2);
  { const s = 'TIR AUX PIPES'; texte(t, s, cx - (largeurTexte(s, 2) >> 1), 88, C.l4, 2, C.l0); }
  for (let x = x0 - 2; x <= x1 + 2; x += 8) { AMPOULES.push([x, 80, C.l5, 7, (x - x0) / 8 | 0, 0]); AMPOULES.push([x, 105, C.l5, 7, (x1 - x) / 8 | 0, 0]); }
  // le comptoir : planche, panneaux rouges filetés d'or, carabines enchaînées
  const [k0, k1] = [L(STAND_TIR[0]), L(STAND_TIR[1])];
  for (let y = 206; y < YB - 4; y++) for (let x = k0 - 22; x < k1 + 22; x++) {
    let c;
    if (y < 211) c = y === 206 ? C.l3 : y === 210 ? C.l0 : OR.tramer(170, 110, 50, x, y, 2);
    else {
      const pan = (x - k0 + 220) % 50;
      c = ROUGEBLANC.tramer(150 - (y - 211) * 1.2, 30, 34, x, y, 2);
      if (pan < 2 || y === 213 || y === YB - 6) c = C.l2;
    }
    px(t, x, y, c);
  }
  t.hl(k0 - 22, k1 + 21, YB - 4, C.s0);
  { const s = '5 COUPS 2E'; texte(t, s, cx - (largeurTexte(s) >> 1), 222, C.l5, 1, C.x1); }
  for (const [ax, dir] of [[k0 + 18, 1], [k1 - 46, 1]]) {
    t.ligne(ax, 204, ax + 22 * dir, 202, C.s1); t.ligne(ax, 205, ax + 22 * dir, 203, C.s3);
    t.rect(ax + 22 * dir, 201, 8, 4, C.u2); t.hl(ax + 22 * dir, ax + 29 * dir, 201, C.l1);
    for (let k = 0; k < 5; k++) t.pt(ax - 2 - k * 2, 207 + (k & 1), C.p3);
  }
  LUMIERES.push([cx, 236, 30, .75, C.l4]);
  nappe(t, cx, YB + 4, 150, 80, C.l3, .45);
}
function pipes(t, temps) {
  const { x0, x1 } = TIR, a = x0 + 26, b = x1 - 34, dec = (temps * 14) % 16;
  for (let k = -1; k < (b - a) / 16 + 1; k++) {
    const x = Math.round(a + k * 16 + 16 - dec);
    if (x < a || x > b) continue;
    const slot = Math.floor((temps * 14) / 16) - k;
    poser(t, hacher(slot, 0, 541) < .2 ? PIPE_CASSEE : PIPE, x, 154);
  }
}

// La baraque à gaufres et chichis
const GAUF = { x0: L(1500), x1: L(1650) };
function peindreGaufres(t) {
  const { x0, x1 } = GAUF;
  // la caisse de bois crème, filets bleus
  for (let y = 136; y < 232; y++) for (let x = x0; x < x1; x++) {
    let c = CREME.tramer(190 - (y - 136) * .5 - (x > x1 - 8 ? 40 : 0), 184 - (y - 136) * .5 - (x > x1 - 8 ? 40 : 0), 166 - (y - 136) * .5, x, y, 2);
    if ((x - x0) % 30 === 0 || y === 136 || y === 137) c = CF.n2;
    if (y > 220) c = (x - x0) % 30 === 0 ? CF.n1 : TOILE_TIR.tramer(52, 84, 160, x, y, 2);
    if (y === 220) c = CF.n1;
    px(t, x, y, c);
  }
  // le toit de tôle cintré
  for (let x = x0 - 5; x < x1 + 5; x++) {
    const u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2 + 5), yt = 128 - Math.round(7 * Math.sqrt(Math.max(0, 1 - u * u)));
    for (let y = yt; y < 136; y++) t.pt(x, y, y === yt ? C.p4 : (x - x0) % 6 === 0 ? C.p1 : y < yt + 3 ? C.p3 : C.p2);
    t.pt(x, 136, C.k);
  }
  // l'enseigne
  for (let y = 98; y < 120; y++) for (let x = x0 + 14; x < x1 - 14; x++) px(t, x, y, y === 98 || y === 119 ? C.l2 : ROUGEBLANC.tramer(150, 28, 30, x, y, 2));
  t.vl(x0 + 14, 98, 119, C.l2); t.vl(x1 - 15, 98, 119, C.l2);
  { const cx = (x0 + x1) >> 1; texte(t, 'GAUFRES', cx - (largeurTexte('GAUFRES', 2) >> 1), 101, C.l5, 2, C.x1); texte(t, 'CHICHIS', cx - (largeurTexte('CHICHIS') >> 1), 113, C.l4); }
  for (let x = x0 + 16; x < x1 - 14; x += 10) AMPOULES.push([x, 96, C.l5, 8, (x - x0) / 10 | 0, 0]);
  t.vl(x0 + 20, 119, 122, C.s1); t.vl(x1 - 21, 119, 122, C.s1);
  // la fenêtre de service, toute dorée
  const f0 = x0 + 12, f1 = x0 + 100, fy0 = 156, fy1 = 200;
  for (let y = fy0; y < fy1; y++) for (let x = f0; x < f1; x++) {
    const v = (y - fy0) / (fy1 - fy0);
    px(t, x, y, CHAUD.tramer(250 - v * 40, 196 - v * 60, 110 - v * 50, x, y, 2));
  }
  balayerDisque(x0 + 60, 170, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.l0); });
  t.rect(x0 + 52, 176, 17, 24, C.l0); t.rect(x0 + 56, 162, 9, 3, C.w);
  t.rect(x0 + 20, 186, 22, 10, C.s1); t.hl(x0 + 20, x0 + 41, 186, C.s4); t.rect(x0 + 24, 183, 3, 3, C.s2);
  for (let k = 0; k < 4; k++) { const gx = x0 + 76, gy = 196 - k * 3; t.rect(gx, gy, 16, 3, C.a2); for (let x = gx; x < gx + 16; x += 3) t.pt(x, gy + 1, C.l1); t.hl(gx, gx + 15, gy + 2, C.a1); }
  t.hl(f0 + 26, f0 + 44, 160, C.l0);
  for (let x = f0 + 28; x < f0 + 44; x += 3) { t.vl(x, 161, 178 + (x % 4), C.l2); t.vl(x + 1, 161, 176, C.a1); }
  for (let y = fy0 - 1; y <= fy1; y++) { t.pt(f0 - 1, y, CF.n1); t.pt(f1, y, CF.n1); }
  t.hl(f0 - 1, f1, fy0 - 1, CF.n1);
  t.rect(f0 - 4, fy1, f1 - f0 + 8, 4, C.l1); t.hl(f0 - 4, f1 + 3, fy1, C.l3); t.hl(f0 - 4, f1 + 3, fy1 + 4, C.l0);
  t.rect(f0 + 8, fy1 - 6, 4, 6, C.w); t.pt(f0 + 9, fy1 - 7, C.p3);
  // l'ardoise des prix
  const a0 = x0 + 108, a1 = x1 - 8;
  t.rect(a0, 150, a1 - a0, 52, C.s2); t.hl(a0, a1 - 1, 150, C.l1); t.hl(a0, a1 - 1, 201, C.l0); t.vl(a0, 150, 201, C.l1); t.vl(a1 - 1, 150, 201, C.l1);
  texte(t, 'GAUFRE', a0 + 5, 155, C.w); texte(t, '3E', a0 + 12, 162, C.l4);
  texte(t, 'CHICHI', a0 + 5, 172, C.w); texte(t, '4E', a0 + 12, 179, C.l4);
  texte(t, 'SUCRE', a0 + 7, 190, C.w2);
  // le tuyau du poêle
  const tx = x1 - 14;
  for (let y = 98; y < 128; y++) { t.pt(tx, y, C.s4); t.pt(tx + 1, y, C.s2); t.pt(tx + 2, y, C.s1); }
  t.rect(tx - 2, 95, 7, 3, C.s1); t.hl(tx - 2, tx + 4, 95, C.s4);
  // roues de roulotte
  for (const rx of [x0 + 24, x1 - 24]) {
    balayerDisque(rx, 236, 9, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.k); });
    balayerDisque(rx, 236, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < rx ? C.p3 : C.p2); });
    t.rect(rx - 1, 235, 3, 3, C.s1);
  }
  LUMIERES.push([(f0 + f1) / 2, 228, 22, .8, C.l4]);
  nappe(t, (f0 + f1) / 2, YB + 4, 120, 74, C.l3, .45);
}

function peindreDucasse(t) {
  peindreManege(t);
  peindreTir(t);
  peindreGaufres(t);
  mat(t, L(620), 52);
  mat(t, L(1470), 58);
  // les guirlandes : du mât à l'épi du manège, puis au mât, puis au poteau
  guirlande(t, L(620), 54, MAN.x - 1, MAN.yP - 20, 34, 9);
  guirlande(t, MAN.x + 1, MAN.yP - 20, L(1470), 60, 26, 10);
  guirlande(t, L(1470), 60, POTEAU.x, POTEAU.top + 9, 24, 11);
  // une seconde, plus basse, du mât de gauche à l'épicerie
  guirlande(t, L(596), 110, L(620), 76, 6, 12);
  guirlande(t, L(1470), 84, L(1650) - 4, 98, 10, 12);
}
function ampoules(t, temps) {
  const pas = Math.floor(temps * 5), clign = Math.floor(temps * 2.5);
  for (const [x, y, c, g, k, coul] of AMPOULES) {
    let on;
    if (g >= 9) on = (k + pas) % 5 !== 0 && hacher(k + g * 50, Math.floor(temps * 3), 560) > .07;
    else if (g === 2 || g === 3 || g === 5) on = ((k + (g === 3 ? -pas : pas)) % 3) !== 0;
    else if (g === 7) on = ((k + pas) & 3) !== 0;
    else on = ((k + clign) & 1) === 0 || g === 4 || g === 6;
    if (!on) continue;
    if (coul) { t.pt(x, y, c); t.pt(x, y + 1, c); t.teinte(x, y - 1, PALF, c, .5); t.teinte(x - 1, y, PALF, c, .45); t.teinte(x + 1, y, PALF, c, .45); t.teinte(x - 1, y + 1, PALF, c, .35); t.teinte(x + 1, y + 1, PALF, c, .35); t.teinte(x, y + 2, PALF, c, .4); }
    else { t.pt(x, y, c); t.teinte(x - 1, y, PALF, C.l4, .5); t.teinte(x + 1, y, PALF, C.l4, .5); t.teinte(x, y - 1, PALF, C.l4, .45); t.teinte(x, y + 1, PALF, C.l4, .45); }
  }
}

// ---------------------------------------------------------------------------
// Dans la zone de jeu : la pile de casiers de bière, le groupe électrogène.
// ---------------------------------------------------------------------------
function ombrePortee(t, x0, x1, y0, y1) {
  for (let y = y0 - 2; y < y1 + 4; y++) for (let x = x0 - 4; x < x1 + 6; x++) {
    const d = Math.hypot((x - (x0 + x1) / 2) / ((x1 - x0) / 2 + 6), (y - (y0 + y1) / 2 - 2) / ((y1 - y0) / 2 + 4));
    if (d < 1) t.teinte(x, y, PALF, C.k, .55 * (1 - d * d));
  }
}
function peindreObstacles(t) {
  // les casiers : deux de large, deux de haut, bouteilles brunes capsulées
  {
    const [gx0, gy0, gx1, gy1] = OBSTACLES[0], x0 = L(gx0), x1 = L(gx1), h = 36;
    ombrePortee(t, x0, x1, gy0, gy1);
    for (let y = gy0 - h; y < gy1; y++) for (let x = x0; x < x1; x++) {
      const dessus = y < gy1 - h, col = (x - x0) < (x1 - x0) / 2 ? 0 : 1;
      let c;
      if (dessus) {
        const v = (y - (gy0 - h)) / (gy1 - gy0);
        const bx = (x - x0) % 6, by = Math.floor(v * 4 * 1000) % 1000 / 1000;
        c = bx === 0 || x === x0 ? C.a1 : (bx >= 2 && bx <= 4 && by > .2 && by < .8) ? (bx === 2 ? C.a2 : C.u1) : C.l0;
        if (y === gy0 - h) c = C.a2;
      } else {
        const fy = y - (gy1 - h), etage = fy < h / 2 ? 0 : 1, ly = fy % (h / 2);
        c = OR.tramer(220 - etage * 30 - col * 20, 150 - etage * 20, 40, x, y, 2);
        if (ly === 0) c = C.l4;
        if (ly === h / 2 - 1 || (x - x0) % ((x1 - x0) / 2) === 0) c = C.l0;
        if (ly > 4 && ly < 8 && Math.abs((x - x0) % 26 - 13) < 5) c = C.l0;                     // la poignée
        if (ly > 10 && ly < 13 && (x - x0) % 26 > 3 && (x - x0) % 26 < 22 && ((x + y) & 1)) c = C.a1;
      }
      t.pt(x, y, c);
    }
    t.vl(x1 - 1, gy0 - h, gy1 - 1, C.l0);
    texte(t, 'BIERE', x0 + 4, gy1 - h + 11, C.x1); texte(t, 'D CH NORD', x0 + 4, gy1 - 7, C.x1);
  }
  // le groupe électrogène : caisson vert, ouïes, plaque jaune, pot d'échappement
  {
    const [gx0, gy0, gx1, gy1] = OBSTACLES[1], x0 = L(gx0), x1 = L(gx1), h = 34;
    ombrePortee(t, x0, x1, gy0, gy1);
    for (let y = gy0 - h; y < gy1; y++) for (let x = x0; x < x1; x++) {
      const dessus = y < gy1 - h;
      let c;
      if (dessus) c = VERT.tramer(60, 150 - (y - gy0 + h) * 1.4, 80, x, y, 2);
      else {
        const fy = y - (gy1 - h);
        c = VERT.tramer(34, 104 - fy * .8 - (x > x1 - 6 ? 30 : 0), 56, x, y, 2);
        if (fy > 6 && fy < 24 && (x - x0) > 6 && (x - x0) < 40 && fy % 4 === 0) c = CF.h0;
        if (fy === 0) c = CF.h2;
      }
      if (x === x0 || x === x1 - 1 || y === gy0 - h || y === gy1 - 1) c = C.k;
      t.pt(x, y, c);
    }
    t.rect(x1 - 26, gy1 - h + 8, 16, 11, C.a2); t.rect(x1 - 25, gy1 - h + 9, 14, 9, C.k);
    texte(t, 'KW', x1 - 22, gy1 - h + 11, C.a2);
    t.rect(x0 + 2, gy1 - 4, 8, 4, C.s1); t.rect(x1 - 10, gy1 - 4, 8, 4, C.s1);
    const ex = x1 - 10;
    for (let y = gy0 - h - 14; y < gy0 - h + 6; y++) { t.pt(ex, y, C.s4); t.pt(ex + 1, y, C.s2); }
    t.rect(ex - 1, gy0 - h - 16, 4, 3, C.s1);
    // le câble qui file vers la baraque
    for (let k = 0; k <= 60; k++) {
      const u = k / 60, x = Math.round(x0 + (L(1560) - x0) * u + Math.sin(u * 7) * 10 * (1 - u)), y = Math.round(gy1 - 10 + (YB + 1 - gy1 + 10) * u * u);
      t.pt(x, y, C.k); t.pt(x + 1, y, C.s3);
    }
  }
}

function peindreFond() {
  const T = new Toile(S, H), t = new Decale(T);
  peindreCiel(t);
  peindreLointain(t);
  peindreTerril(t);
  // Brume posée sur le pied du terril
  for (let y = 70; y < 160; y++) for (let x = XA; x < W; x++) {
    const k = lisse(80, 150, y) * .55 * (.6 + .6 * fbm(x * .01, y * .04, 2, 101));
    if (k > .05) t.teinte(x, y, PAL, C.v6, k);
  }
  peindreChevalement(t);
  peindreChevalementGrand(t);
  peindreUsine(t);
  peindreCorons(t);
  peindreEstaminet(t);
  peindreRue(t);
  peindreColombier(t);
  peindreCafeFerme(t);
  peindreJardinet(t);
  peindreEpicerie(t);
  peindrePassage(t);
  peindreDucasse(t);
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
    if (FLAQUE[y * S + OX + x]) continue;
    if (i % 4) { const c = [C.u1, C.u2, C.l1][i % 3]; t.pt(x, y, c); t.pt(x + 1, y, c); t.pt(x + 1, y - 1, C.u1); }
    else { t.pt(x, y, C.a2); t.pt(x + 1, y, C.a1); }
  }
  // ... et sur la place : papiers de gaufre, confettis, mégots (pas devant le tir)
  for (let i = 0; i < 160; i++) {
    const x = XA + 30 + Math.floor(hacher(i, 0, 97) * (OX - 60)), y = YB + 12 + Math.floor(hacher(i, 1, 97) * (H - YB - 16));
    if (FLAQUE[y * S + OX + x] || (x > L(1230) && x < L(1450) && y < 350)) continue;
    const c = i % 5 === 0 ? COUL_GUIRL[i % COUL_GUIRL.length] : i % 5 === 1 ? C.w2 : [C.u1, C.u2, C.l1][i % 3];
    t.pt(x, y, c); if (i % 5 > 1) { t.pt(x + 1, y, c); t.pt(x + 1, y - 1, C.u1); }
  }
  peindreObstacles(t);
  // Vignette : seulement aux deux bouts de la salle, et vers le bas
  for (let y = YB; y < H; y++) for (let x = XA; x < W; x++) {
    const dx = x > 480 ? (x - 480) / 520 : x < XA + 480 ? (XA + 480 - x) / 520 : 0;
    const k = lisse(.6, 1.1, Math.hypot(dx, (y - 330) / 300)) * .4;
    if (k > .05) t.teinte(x, y, x < 0 ? PALF : PAL, C.s0, k);
  }
  FOND = T;
}

export function creer() {
  if (!FOND) peindreFond();
  const T = new Toile(S, H), t = new Decale(T);
  function image(temps) {
    T.copier(FOND);
    brume(t, temps);
    yeux(t, temps);
    molettes(t, temps);
    molettesGrand(t, temps);
    fenetres(t, temps);
    manege(t, temps);
    pipes(t, temps);
    pigeons(t, temps);
    for (let i = 0; i < CHEMINEES.length; i++) {
      const [x, y] = CHEMINEES[i];
      panache(t, temps + i * .7, x, y, 6, .16 + (i % 3) * .02, 80, .6, 11, C.v6, .75, 300 + i);
    }
    panache(t, temps, USINE.x, USINE.top - 3, 8, .09, 120, .8, 17, C.v5, .7, 510);
    panache(t, temps, GAUF.x1 - 13, 92, 6, .3, 60, .5, 9, C.v6, .6, 511, PALF);
    panache(t, temps + 3, L(1657), 368, 4, .55, 34, .4, 6, C.v5, .45, 512, PALF);
    linge(t, temps);
    enseigne(t, temps);
    ampoules(t, temps);
    caniveau(t, temps);
    pluie(t, temps);
    return T;
  }
  return { image };
}
