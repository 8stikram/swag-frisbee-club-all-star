// ---------------------------------------------------------------------------
// LE VAISSEAU D'APRÈS LE CHAPITRE 10 : le Swag Frisbee Zord. Le vaisseau s'est
// changé en robot géant pour la bataille, il a gagné, il est resté comme ça.
// Même contrat que vaisseau.js ; quatre écrans de large (3840 × 600).
//
//   x 0–2880     le vaisseau d'avant : mêmes meubles, mêmes portes, mêmes
//                stations, au pixel près (ils viennent de vaisseau.js, par
//                ATELIER). Seule la coque est refaite.
//   x 2880–3840  LE HANGAR, dans le torse du robot : le coffre de Neegy, et les
//                pièces des alliés en révision (beffroi, cloche, disque géant,
//                ceinture 777, poing de Winston), huit photos des mondes.
//
// LUMIÈRE (déclarée d'abord) :
//  - un plafond clair et froid partout : la coque est blanche, elle renvoie ;
//  - au poste de pilotage, LE CŒUR DE LUMINAE : or et blanc, il respire, il
//    chauffe la console et le sol ; à sa gauche, la visière laisse entrer un
//    cyan franc ;
//  - salon : les deux suspensions ambrées ; quartiers : violet ; infirmerie :
//    blanc bleuté ; moteurs : magenta du réacteur ;
//  - hangar : une baie de travail par machine, creusée en bleu nuit, bordée de
//    cyan, avec sa rampe blanche en haut ; l'or du coffre à gauche, le feu rose
//    du beffroi, les arcs bleus du poing à droite.
//  La clé vient toujours d'en haut à gauche : c'est elle qui fait les facettes.
//
// MATIÈRES : plaques de blindage blanc-lavande à biseaux francs, bande rose vif,
// boulons et filets d'or, creux bleu nuit, traits de lumière cyan, cadre orange
// et verre cyan de la visière, or massif, brique du Nord, bleu Winston.
//
// CE QUI BOUGE : tout ce qui bougeait déjà, plus le cœur et ses étincelles, les
// mondes derrière la visière, le disque, les rouleaux 777, les flammes roses, les
// arcs, l'or du coffre, le bras soudeur. Le fond, lui, est peint une fois.
// ---------------------------------------------------------------------------
import * as V from './vaisseau.js';
import { Toile, fbm, hacher, lisse, W as _w, TAU, mix, plus, hx, rampe, T, rectF, poly, trait, cable, spline, ruban, ellipse, piece, lampe, halo, objet, cerner, blit, texte, texteC, largeurTexte, flamme, gerbe, barreau, rotule, ombre } from './umbra_kit.js';
void _w;

// ---- ce dont le jeu se sert (coordonnées du monde, les PIEDS des persos) -----------
export const LARGEUR = 3840;
export const BORNES = [V.BORNES[0], V.BORNES[1], 3810, V.BORNES[3]];
export const LUMIERE = [552, 348];      // où l'on se tient pour parler à la lumière de Luminae
export const COEUR = [549, 190];        // le centre du cristal
export const COFFRE = [3010, 364];      // devant le coffre de Neegy
export const OBSTACLES = [
  ...V.OBSTACLES,
  [568, 296, 602, 324],     // le bout de la console, sous le cœur
  [2870, 296, 2922, 322],   // cloison moteurs / hangar
  [2940, 296, 3082, 342],   // coffre de Neegy
  [3112, 296, 3228, 332],   // avant-bras-beffroi
  [3280, 296, 3374, 330],   // servante à outils sous la cloche
  [3434, 296, 3578, 332],   // berceau du disque géant
  [3614, 296, 3812, 332]    // poing de Winston
];
export const STATIONS = { ...V.STATIONS, lumiere: LUMIERE, coffre: COFFRE };
export const NOM = V.NOM;
export const DEPART = V.DEPART;
// NEEGY n'est plus à bord : sa place (PNJ.neegy) reste donnée pour les vieilles
// sauvegardes, mais c'est COFFRE qui le remplace.
export const PNJ = { ...V.PNJ };
export const LITS_MARCO = V.LITS_MARCO;

const A = V.ATELIER, L0 = V.LARGEUR, L = LARGEUR, H = 600, PLAF = 40, SOL = 296, COUPE = 584;

// ---- les rampes ---------------------------------------------------------------------
const ARM = rampe(['#141838', '#29315f', '#434f8c', '#6474b4', '#8b9cd4', '#b4c2ea', '#d8e1f8', '#f3f6ff', '#ffffff'], 16);
const NUIT = rampe(['#070918', '#0e1230', '#181f48', '#263062', '#3a4886', '#5668ae'], 12);
const SOLR = rampe(['#12142e', '#24294e', '#3e4774', '#5c6896', '#7e8ab6', '#a4b0d6', '#ccd6f2'], 14);
const DORE = rampe(['#2e1406', '#6a360c', '#a86414', '#d8962a', '#f4c44a', '#ffe48c', '#fffbe2'], 14);
const ROSE = rampe(['#36082e', '#741452', '#b8247a', '#ee4498', '#ff86c2', '#ffd0e8'], 10);
const ORAN = rampe(['#401204', '#8a3408', '#d2640e', '#ff9630', '#ffd08c'], 10);
const CYAN = rampe(['#041c2c', '#0a4660', '#1486a8', '#30cce6', '#96f4ff', '#f0ffff'], 12);
const BLEU = rampe(['#081038', '#102a78', '#1e50b4', '#3c80e0', '#72b0ff', '#b6dcff', '#f0f8ff'], 14);
const BRIQ = rampe(['#22100e', '#4c241a', '#80442c', '#ae6a44', '#d69a6a', '#f2caa0'], 12);
const BOIS = rampe(['#1c0e08', '#3a1e10', '#5e341a', '#84502a', '#aa7040', '#cc965e'], 14);
const ACIER = rampe(['#0c0e1a', '#22263a', '#454b66', '#727a98', '#a6aec8', '#e0e6f6'], 12);
const ROUG = rampe(['#2c060a', '#741018', '#c8202a', '#ff5a48', '#ffb49c'], 10);
const VERT = rampe(['#06200e', '#0e4a20', '#1e8434', '#52c84c', '#b4f48c'], 10);
const NOIR = hx('#070816'), BL = 0xffffffff, CY = hx('#30d8ee'), CYC = hx('#c8fbff'), RO = hx('#f0449a'), OC = hx('#ffe48c');
const FEUR = rampe(['#6a0f4c', '#c4247c', '#ff4aa2', '#ff96cc', '#ffe0f0', '#ffffff'], 6);

// ---- LA PLAQUE DE BLINDAGE -----------------------------------------------------------
// Un polygone plein à bord biseauté : chaque biseau prend le ton de son
// orientation, la face garde un ton franc. fac : [[x, y, nx, ny, dv]…], les
// grandes cassures de la face (dv ajouté du côté de la normale).
function plaque(t, pts, R, o = {}) {
  const { v = .66, b = 5, fac = [], bord = NOIR, k = .3, pente = .1 } = o, n = pts.length, E = new Float64Array(n * 4);
  let gx = 0, gy = 0, y0 = 1e9, y1 = -1e9; for (const p of pts) { gx += p[0] / n; gy += p[1] / n; y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], d = Math.hypot(bx - ax, by - ay) || 1; let nx = (by - ay) / d, ny = (ax - bx) / d;
    if ((gx - ax) * nx + (gy - ay) * ny > 0) { nx = -nx; ny = -ny; }
    E[i * 4] = nx; E[i * 4 + 1] = ny; E[i * 4 + 2] = nx * ax + ny * ay; E[i * 4 + 3] = (-nx * .5 - ny * .86) * k;
  }
  // un contour rentrant (L, V) : la distance se mesure aux segments, pas aux droites
  let sg = 0, creux = false; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], c = pts[(i + 2) % n], z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(z) > 1e-6) { if (sg && z * sg < 0) creux = true; sg = Math.sign(z); } }
  if (creux) for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], d = Math.hypot(bx - ax, by - ay) || 1, w = sg * ((ay - by)) / d, z = sg * (bx - ax) / d; E[i * 4] = -w; E[i * 4 + 1] = -z; E[i * 4 + 3] = (w * .5 + z * .86) * k; }
  const dist = creux ? (x, y, i) => { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - u * dx, y - ay - u * dy); } : (x, y, i) => E[i * 4 + 2] - E[i * 4] * x - E[i * 4 + 1] * y;
  const hh = Math.max(1, y1 - y0);
  poly(t, pts, (x, y) => {
    let m = 1e9, e = 0; for (let i = 0; i < n; i++) { const q = dist(x + .5, y + .5, i); if (q < m) { m = q; e = i; } }
    if (m < 1) return bord || T(R, v + E[e * 4 + 3]);
    let c = v; for (let i = 0; i < fac.length; i++) { const f = fac[i]; if ((x - f[0]) * f[2] + (y - f[1]) * f[3] > 0) c += f[4]; }
    if (m < b + 1) return T(R, c + E[e * 4 + 3] + (m < 2 ? E[e * 4 + 3] * .35 : 0));
    return T(R, c - (y - y0) / hh * pente + pente / 2);
  });
}
const boulon = (t, x, y, R = DORE) => { t.rect(x - 2, y - 2, 5, 5, NOIR); t.rect(x - 1, y - 1, 3, 3, T(R, .55)); t.pt(x - 1, y - 1, T(R, .98)); t.pt(x, y - 1, T(R, .8)); t.pt(x + 1, y + 1, T(R, .3)); };
const trapeze = (x0, x1, y0, y1, ch = 8, d0 = 0, d1 = 0) => [[x0 + d0 + ch, y0], [x1 + d1 - ch, y0], [x1 + d1, y0 + ch], [x1 - d1, y1 - ch], [x1 - d1 - ch, y1], [x0 - d0 + ch, y1], [x0 - d0, y1 - ch], [x0 + d0, y0 + ch]];
const boiteP = (x0, y0, x1, y1, c = 4) => [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]];
const luisant = (t, x0, x1, y, c = CY, cc = CYC) => { t.hl(x0, x1, y - 1, T(NUIT, .1)); t.hl(x0, x1, y, cc); t.hl(x0, x1, y + 1, c); t.hl(x0, x1, y + 2, T(NUIT, .1)); };

// ---- LA LUMIÈRE ------------------------------------------------------------------------
const AMB = [.77, .79, .9], AMBS = [.78, .8, .9];
// x, y, rx, ry sur le mur ; fy, frx, fry : la flaque au sol ; k, kf
const LUM = [
  [270, 150, 330, 190, [.2, .8, 1], .18, 370, 300, 90, .2], [549, 190, 120, 130, [1.3, .8, .2], .22, 356, 130, 62, .7],
  [680, 290, 130, 100, [.1, .8, .9], .22, 400, 150, 60, .35], [860, 210, 80, 100, [1, .2, .6], .2, 345, 80, 34, .3],
  [1300, 110, 170, 190, [1, .46, .08], .24, 420, 190, 90, .5], [1580, 110, 170, 190, [1, .46, .08], .24, 420, 190, 90, .5],
  [1750, 200, 150, 120, [1.1, .6, .2], .24, 360, 140, 50, .4], [2020, 200, 110, 140, [1, .75, .4], .16, 352, 110, 40, .3],
  [2250, 60, 200, 230, [.4, .15, .8], .2, 430, 200, 90, .2], [2490, 140, 150, 190, [.4, .8, .9], .24, 390, 170, 70, .22],
  [2782, 190, 170, 220, [.9, .1, .75], .3, 400, 190, 110, .45],
  [3010, 240, 100, 90, [1.2, .7, .15], .16, 362, 130, 52, .65], [3168, 230, 80, 90, [1.1, .15, .65], .16, 352, 110, 45, .45],
  [3326, 130, 100, 130, [.9, .8, .7], .12, 380, 150, 70, .2], [3506, 180, 130, 130, [.6, .7, 1], .14, 380, 160, 70, .22],
  [3720, 220, 130, 120, [.2, .6, 1], .12, 360, 150, 60, .4]
];
const GP = 6, GX = Math.ceil(L / GP) + 2, GY = Math.ceil(H / GP) + 2;
let GM = null;
function carte() {
  GM = new Float32Array(GX * GY * 3);
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
    const x = i * GP, y = j * GP, s = y >= SOL - 2, a = s ? AMBS : AMB, o = (j * GX + i) * 3, p = s ? lisse(470, 600, y) * .16 : (1 - lisse(40, 120, y)) * .1 + lisse(226, 296, y) * .12; let r = a[0] - p, g = a[1] - p, b = a[2] - p;
    for (const q of LUM) { const d = s ? ((x - q[0]) / q[7]) ** 2 + ((y - q[6]) / q[8]) ** 2 : ((x - q[0]) / q[2]) ** 2 + ((y - q[1]) / q[3]) ** 2; if (d < 6) { const e = Math.exp(-d) * (s ? q[9] : q[5]); r += q[4][0] * e; g += q[4][1] * e; b += q[4][2] * e; } }
    GM[o] = r; GM[o + 1] = g; GM[o + 2] = b;
  }
}
// multiplie la couleur locale par la lumière du lieu, en paliers francs
function eclairer(t, x0, y0, x1, y1) {
  const px = t.px, N = 22;
  for (let y = y0; y < y1; y++) {
    const fy = y / GP, j = fy | 0, v = fy - j;
    for (let x = x0; x < x1; x++) {
      const i = y * t.l + x, p = px[i], fx = x / GP, k = fx | 0, u = fx - k, a = (j * GX + k) * 3, c = a + GX * 3, m0 = (1 - u) * (1 - v), m1 = u * (1 - v), m2 = (1 - u) * v, m3 = u * v;
      let r = GM[a] * m0 + GM[a + 3] * m1 + GM[c] * m2 + GM[c + 3] * m3, g = GM[a + 1] * m0 + GM[a + 4] * m1 + GM[c + 1] * m2 + GM[c + 4] * m3, b = GM[a + 2] * m0 + GM[a + 5] * m1 + GM[c + 2] * m2 + GM[c + 5] * m3;
      const m = r > g ? (r > b ? r : b) : (g > b ? g : b), q = Math.ceil(m * N) / N / m;
      r = (p & 255) * r * q; g = ((p >>> 8) & 255) * g * q; b = ((p >>> 16) & 255) * b * q;
      px[i] = (0xff000000 | ((b > 255 ? 255 : b) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r)) >>> 0;
    }
  }
}

// ---- LA TRANCHE DU PLAFOND ET CELLE DU PONT -----------------------------------------------
function plafond(t, xa, xb) {
  rectF(t, xa, 0, xb - xa, PLAF, (x, y) => T(NUIT, y > 30 ? .34 - (y - 30) * .02 : .12));
  const P = 120;
  for (let i = Math.floor(xa / P); i * P < xb; i++) {
    const x = i * P, h = hacher(i, 0, 11);
    plaque(t, [[x + 2, 1], [x + P - 14, 1], [x + P - 4, 12], [x + P - 8, 21], [x + 12, 21], [x - 2, 10]], ARM, { v: .8, b: 4, fac: [[x + 40 + h * 30, 10, .8, .6, -.13]] });
    for (let k = 0; k < 3; k++) if (h > .5) t.rect(x + 74 + k * 6, 8, 3, 7, T(NUIT, .2));
    boulon(t, x + 14, 11); boulon(t, x + P - 20, 11);
  }
  // la bande rose du robot, puis la gaine et ses colliers
  rectF(t, xa, 23, xb - xa, 7, (x, y) => y === 23 || y === 29 ? NOIR : T(ROSE, y === 24 ? .82 : y < 28 ? .62 : .4));
  rectF(t, xa, 31, xb - xa, 7, (x, y) => T(ARM, [.5, .72, .6, .46, .34, .24, .1][y - 31]));
  for (let x = Math.ceil(xa / 60) * 60; x < xb; x += 60) { t.rect(x, 30, 9, 9, NOIR); t.rect(x + 1, 31, 7, 7, T(DORE, .45)); t.hl(x + 1, x + 7, 31, T(DORE, .85)); t.vl(x + 1, 31, 36, T(DORE, .7)); }
}
function pont(t, xa, xb) {
  rectF(t, xa, COUPE, xb - xa, H - COUPE, (x, y) => {
    const v = y - COUPE, u = (x + (v > 7 ? 0 : 60)) % 120; if (v === 0) return BL; if (v === 1) return T(ARM, .8); if (v === 2 || v === 7 || v === 11) return NOIR;
    if (v > 7 && v < 11) return T(ROSE, v === 8 ? .8 : v === 9 ? .6 : .42);
    return u < 2 ? NOIR : T(ARM, u === 2 ? .85 : v < 4 || v === 12 ? .74 : v < 6 ? .56 : .4);
  });
  for (let x = Math.ceil(xa / 120) * 120 + 30; x < xb; x += 120) { t.rect(x - 1, COUPE + 3, 3, 3, T(DORE, .6)); t.pt(x - 1, COUPE + 3, T(DORE, 1)); }
}

// ---- LE MUR BLINDÉ ------------------------------------------------------------------------
function corniche(t, xa, xb) {
  rectF(t, xa, PLAF, xb - xa, 15, (x, y) => { const v = y - PLAF; return v === 14 || v === 0 ? NOIR : T(ARM, v < 3 ? .5 : v < 5 ? .88 : v < 11 ? .7 - v * .02 : .34); });
  for (let x = Math.ceil(xa / 40) * 40 + 8; x < xb; x += 40) { t.rect(x + 14, PLAF + 6, 12, 3, T(NUIT, .2)); boulon(t, x, PLAF + 7); }
}
function bandeau(t, xa, xb) {
  rectF(t, xa, 198, xb - xa, 19, (x, y) => {
    const v = y - 198; if (v === 0 || v === 18) return NOIR; if (v < 4) return T(ARM, v === 1 ? .96 : .74); if (v === 4) return NOIR;
    if (v < 11) return T(ROSE, v === 5 ? .8 : v < 9 ? .62 : .44); if (v === 11) return NOIR; if (v < 15) return v === 13 ? CYC : CY; if (v === 15) return NOIR; return T(ARM, .42);
  });
}
function mur(t, xa, xb, g, plein = null) {
  rectF(t, xa, PLAF, xb - xa, SOL - PLAF, (x, y) => T(NUIT, .2 + ((x + y) % 16 < 1 ? .1 : 0)));
  const n = Math.max(1, Math.round((xb - xa) / 138)), w = (xb - xa) / n, pen = k => k === 0 || k === n ? 0 : (k & 1 ? 9 : -9);
  for (let i = 0; i < n; i++) {
    const x0 = Math.round(xa + i * w), x1 = Math.round(xa + (i + 1) * w), d0 = pen(i), d1 = pen(i + 1), h = hacher(i, g, 17), m = (x0 + x1) >> 1;
    // la grande plaque haute : une cassure en travers, une seconde au coin
    const s = h > .5 ? 1 : -1;
    plaque(t, trapeze(x0 + 3, x1 - 3, 58, 195, 11, d0, d1), ARM, { v: .8, b: 6, pente: .16, fac: [[m, 120, .82 * s, .57, -.12], [s > 0 ? x1 - 26 : x0 + 26, 172, .6 * s, .8, -.14]] });
    plaque(t, trapeze(x0 + 3, x1 - 3, 220, 283, 9, -d0 * .6, -d1 * .6), ARM, { v: .66, b: 5, fac: [[m - 20, 250, -.6 * s, .8, -.14]] });
    if (i) for (const [ya, yb, e] of [[60, 192, pen(i)], [222, 281, -pen(i) * .6]]) for (let y = ya; y < yb; y++) { const p = (y - ya) / (yb - ya), x = Math.round(x0 + e * (1 - 2 * p)); t.pt(x - 1, y, CY); t.pt(x, y, CYC); }
    // un détail par plaque, jamais au milieu du regard
    const q = Math.floor(h * 97) % 4, dx = x0 + (d0 > 0 ? 22 : 16);
    if (q === 0) for (let k = 0; k < 3; k++) { t.rect(dx - 1, 167 + k * 7, 26, 5, NOIR); t.rect(dx, 168 + k * 7, 24, 3, T(DORE, .5)); t.hl(dx, dx + 23, 168 + k * 7, T(DORE, .86)); }
    else if (q === 1) { plaque(t, boiteP(dx, 158, dx + 40, 184, 5), NUIT, { v: .34, b: 3 }); luisant(t, dx + 7, dx + 33, 170); }
    else if (q === 2) for (let k = 0; k < 4; k++) poly(t, [[dx + k * 9, 184], [dx + 5 + k * 9, 184], [dx + 13 + k * 9, 168], [dx + 8 + k * 9, 168]], T(ROSE, .6 - k * .06));
    else { t.rect(dx, 170, 34, 13, T(ARM, .5)); texte(t, 'SFC ' + (g + i), dx + 3, 174, T(NUIT, .3)); }
    for (const [bx, by] of [[x0 + 16 + d0, 72], [x1 - 17 + d1, 72], [x0 + 15, 270], [x1 - 16, 270]]) boulon(t, bx, by);
    for (let k = 0; k < 4; k++) t.rect(m - 16 + k * 9, 262, 5, 12, T(NUIT, .2));
  }
  bandeau(t, xa, xb); corniche(t, xa, xb);
  // la plinthe : bleu nuit, une fente de lumière sur deux
  rectF(t, xa, 285, xb - xa, SOL - 285, (x, y) => { const v = y - 285, u = x % 46; if (v === 0) return NOIR; if (v === 1) return T(ARM, .66); if (v === 10) return NOIR; if (v > 3 && v < 7 && u > 6 && u < 30) return v === 5 ? CYC : T(CYAN, .5); return T(ARM, .3 - v * .012); });
  void plein;
}

// ---- LA VISIÈRE -----------------------------------------------------------------------------
const OEIL = [[34, 76], [232, 95], [246, 107], [246, 226], [236, 237], [78, 237], [27, 186], [27, 86]];
const VERRE = [[41, 86], [228, 104], [237, 112], [237, 221], [231, 228], [82, 228], [36, 182], [36, 90]];
const sym = p => p.map(([x, y]) => [508 - x, y]).reverse();
const VX = 30, VY = 80, VL = 450, VH = 152, VITRE = new Uint8Array(VL * VH);       // 1 verre, 2 sous un reflet
const vitre = (x, y) => x < VX || y < VY || x >= VX + VL || y >= VY + VH ? 0 : VITRE[(y - VY) * VL + x - VX];
const PLA = { x: 376, y: 158, r: 50 };
function visiere(t) {
  // le nez de la coque
  rectF(t, 0, PLAF, 494, 246 - PLAF, (x, y) => T(NUIT, .16 + ((x - y) % 14 === 0 ? .1 : 0)));
  plaque(t, [[0, 56], [18, 56], [24, 80], [24, 190], [44, 214], [44, 294], [0, 294]], ARM, { v: .6, b: 5, fac: [[12, 190, .2, .98, -.12]] });
  plaque(t, [[46, 216], [74, 240], [484, 240], [494, 230], [494, 294], [46, 294]], ARM, { v: .56, b: 4 });
  for (const P of [[[4, 194], [26, 194], [72, 240], [4, 240]]]) { plaque(t, sym(P).map(([x, y]) => [Math.min(x, 493), y]), ARM, { v: .6, b: 3 }); }
  plaque(t, [[487, 62], [494, 62], [494, 182], [487, 182]], ARM, { v: .5, b: 2 });
  for (const P of [OEIL, sym(OEIL)]) plaque(t, P, ORAN, { v: .6, b: 4, k: .36 });
  for (const P of [VERRE, sym(VERRE)]) {
    poly(t, P, (x, y) => {
      if (x >= VX && x < VX + VL && y >= VY && y < VY + VH) { const r = ((x + y * .8) % 236 + 236) % 236; VITRE[(y - VY) * VL + x - VX] = (r > 20 && r < 40) || (r > 47 && r < 53) ? 2 : 1; }
      // l'espace guéri : bleu canard profond, une nébuleuse cyan et une poussière d'or
      const n = fbm(x * .012, y * .02, 4, 70), m = fbm(x * .02 + 7, y * .03, 3, 73), q = lisse(.42, .7, n), p = lisse(.52, .74, m), e = Math.exp(-(((x - PLA.x) / 150) ** 2) - ((y - PLA.y) / 80) ** 2);
      let c = T(CYAN, .1 + q * .2 + e * .16 + (y - 80) * .0005); if (p > .1) c = mix(c, hx('#5a2a78'), Math.ceil(p * 5) / 5 * .55); if (m < .36) c = mix(c, hx('#b08a3a'), Math.ceil((.36 - m) * 30) / 5 * .3);
      if (hacher(x, y, 72) < .004) c = T(CYAN, .7);
      return c;
    });
    // l'arête de verre et l'ombre du cadre
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; t.ligne(a[0], a[1], b[0], b[1], NOIR); }
  }
  // le nez entre les deux yeux
  plaque(t, [[240, 88], [268, 88], [264, 130], [264, 224], [272, 244], [236, 244], [244, 224], [244, 130]], ARM, { v: .78, b: 4, fac: [[254, 150, 1, 0, -.2]] });
  luisant(t, 249, 258, 212); luisant(t, 249, 258, 204);
  // les sourcils : deux grandes plaques blanches qui plongent vers le centre
  const G = [[4, 55], [252, 55], [252, 86], [238, 92], [30, 72], [4, 66]];
  plaque(t, G, ARM, { v: .92, b: 5, pente: .06, fac: [[120, 74, .09, .99, -.14], [196, 60, .9, .4, -.08]] });
  plaque(t, sym(G), ARM, { v: .84, b: 5, pente: .06, fac: [[388, 74, -.09, .99, -.16], [330, 60, .9, .4, -.1]] });
  for (const x of [40, 110, 180]) { boulon(t, x, 63); boulon(t, 508 - x, 63); }
  // la gemme du front
  plaque(t, [[254, 50], [272, 62], [272, 80], [254, 98], [236, 80], [236, 62]], DORE, { v: .62, b: 5, k: .4 });
  plaque(t, [[254, 60], [264, 66], [264, 77], [254, 87], [244, 77], [244, 66]], CYAN, { v: .72, b: 3, k: .5 });
  t.rect(248, 66, 3, 5, BL);
  corniche(t, 0, 606);
  // halo d'air autour de la planète
  for (let y = PLA.y - 62; y <= PLA.y + 62; y++) for (let x = PLA.x - 62; x <= PLA.x + 62; x++) { const d = Math.hypot(x - PLA.x, y - PLA.y) - PLA.r; if (d > 0 && d < 12 && vitre(x, y)) t.px[y * t.l + x] = plus(t.lire(x, y), hx(x + y < PLA.x + PLA.y ? '#7af0ff' : '#ffc860'), Math.ceil((1 - d / 12) * 4) / 4 * .5); }
}
const EAU = ['#0a2a58', '#1258a0', '#2a94dc', '#7ce0ff'].map(hx), TERRE = ['#0e3a30', '#2a8a3c', '#6cd048', '#d0f47c'].map(hx), SABLE = ['#4a3018', '#a87830', '#ecc45c', '#fff0a8'].map(hx), NUAGE = ['#3a4a86', '#a4b8e6', '#eef4ff', '#ffffff'].map(hx);
const TON = [EAU, EAU, SABLE, TERRE, NUAGE, NUAGE];
let PLANETE = null;
function planete(t, temps) {
  const D = PLANETE, px = t.px, rot = temps * 2.4, TW = A.TW, TEX = A.TEX;
  for (let i = 0; i < D.n; i++) {
    const ci = (((D.col[i] + rot) % TW) + TW) % TW | 0, cl = TEX[D.row[i] * TW + ci], s = D.sh[i];
    let c = TON[cl][s < .02 ? 0 : s < .4 ? 1 : s < .84 ? 2 : 3];
    if (s < .02 && cl > 1 && cl < 4 && hacher(ci, D.row[i], 9) < .16) c = OC;
    if (D.bord[i]) c = s > .1 ? CYC : EAU[1];
    px[D.idx[i]] = c;
  }
}
// Les mondes, séparés de nouveau : huit petites boules, chacune avec son signe
const MONDES = [[82, 128, 13, 0], [134, 176, 17, 1], [184, 132, 12, 2], [208, 194, 13, 3], [292, 132, 11, 4], [300, 200, 13, 5], [448, 128, 12, 6], [446, 198, 13, 7]];
function sphere(t, cx, cy, r, R, det) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + .3) continue; let v = .62 - (x * .5 + y * .72) / r * .36 - (d > r - 1.5 ? .1 : 0); if (det) v += det(x, y); t.pt(cx + x, cy + y, T(R, v)); } }
function monde(i, r) {
  return cerner(objet(52, 58, t => {
    const x = 26, y = 36, top = y - r, P = [ACIER, VERT, ROSE, NUIT, ARM, NUIT, DORE, ORAN][i];
    if (i === 0) for (const [dx, h, w] of [[-9, 8, 5], [-3, 15, 6], [4, 10, 6]]) { t.rect(x + dx, top - h + 5, w, h + 4, T(ACIER, .6)); t.vl(x + dx, top - h + 5, top + 6, T(ACIER, .95)); for (let k = 0; k < h; k += 3) t.rect(x + dx + 2, top - h + 7 + k, 2, 1, OC); }
    if (i === 1) { t.rect(x - 4, top - 14, 9, 20, T(BRIQ, .55)); t.vl(x - 4, top - 14, top + 5, T(BRIQ, .85)); poly(t, [[x - 6, top - 13], [x + 6.5, top - 13], [x + .5, top - 22]], T(BLEU, .5)); t.rect(x - 2, top - 10, 5, 5, BL); t.pt(x, top - 8, NOIR); }
    if (i === 2) for (const s of [-1, 1]) piece(t, spline([[x + s * 3, top + 4], [x + s * 3, top - 8], [x + s * 6, top - 16], [x + s * 9, top - 8], [x + s * 8, top + 4]], 5), ARM, { r: 4 });
    if (i === 3) { poly(t, [[x - 9, top + 6], [x - 1, top - 12], [x + 9, top + 6]], (a) => T(NUIT, a < x - 1 ? .95 : .55)); sphere(t, x - 7, top - 9, 4, DORE); sphere(t, x + 7, top - 9, 4, ARM); sphere(t, x + 9, top - 10, 3, NUIT); }
    if (i === 4) for (let k = 0; k < 3; k++) poly(t, [[x - 8 + k * 2, top + 5 - k * 6], [x + 9 - k * 2, top + 5 - k * 6], [x + .5, top - 7 - k * 6]], (a) => T(VERT, a < x ? .75 : .45));
    if (i === 6) { t.rect(x - 9, top - 9, 18, 13, T(DORE, .7)); t.rect(x - 7, top - 7, 14, 9, BL); for (let k = 0; k < 3; k++) texte(t, '7', x - 6 + k * 5, top - 5, T(ROUG, .6)); }
    if (i === 7) { trait(t, x - 1, top - 9, x - 7, top - 17, T(ACIER, .8)); trait(t, x + 1, top - 9, x + 7, top - 17, T(ACIER, .8)); t.rect(x - 9, top - 9, 18, 14, T(BRIQ, .5)); t.rect(x - 7, top - 7, 11, 10, T(CYAN, .75)); t.rect(x - 5, top - 5, 4, 2, BL); t.rect(x + 6, top - 5, 2, 2, OC); }
    sphere(t, x, y, r, P, (a, b) => i === 5 ? ((a + 40) % 5 === 0 || (b + 40) % 5 === 0 ? .4 : 0) : (fbm((a + i * 40) * .16, b * .2, 3, 91 + i) - .5) * .8);
    if (i === 5) { trait(t, x - r - 6, y + 4, x + r + 8, y - 8, RO, 2); trait(t, x - r - 6, y + 4, x + r + 8, y - 8, hx('#ffd0e8')); }
  }), T(NUIT, .05));
}
let SMONDES = null, REFLETS = null;
const ASTRES = []; for (let i = 0; i < 90; i++) ASTRES.push([i % 3, hacher(i, 0, 90), VY + 6 + Math.floor(hacher(i, 1, 90) * (VH - 12)), hacher(i, 2, 90)]);
function espace(t, temps) {
  const vit = [3, 8, 18], px = t.px;
  for (const [l, bx, y, h] of ASTRES) { const x = VX + Math.floor((bx * VL + temps * vit[l]) % VL); if (!vitre(x, y)) continue; t.pt(x, y, l === 0 ? T(CYAN, .5) : l === 1 ? T(CYAN, .8) : BL); if (l === 2 && vitre(x - 2, y)) { t.pt(x - 1, y, T(CYAN, .7)); t.pt(x - 2, y, T(CYAN, .45)); } if (l === 1 && h > .8 && Math.sin(temps * 3 + bx * 40) > 0 && vitre(x, y - 1) && vitre(x, y + 1)) { t.pt(x, y - 1, CY); t.pt(x, y + 1, CY); } }
  planete(t, temps);
  for (let i = 0; i < 8; i++) { const [x, y] = MONDES[i]; blit(t, SMONDES[i], x - 26, y - 36 + Math.round(Math.sin(temps * .8 + i * 1.7) * 2)); }
  const R = REFLETS; for (let i = 0; i < R.length; i++) px[R[i]] = mix(px[R[i]], CYC, .28);
}

// ---- LE CŒUR DE LUMINAE ------------------------------------------------------------------------
const CRIST = [[0, -15], [8, -25], [17, -25], [24, -16], [22, -4], [0, 28], [-22, -4], [-24, -16], [-17, -25], [-8, -25]];
const TABLE = [[0, -8], [6, -16], [14, -16], [16, -11], [14, -3], [0, 15], [-14, -3], [-16, -11], [-14, -16], [-6, -16]];
const LUEUR = rampe(['#b45c08', '#f09a1c', '#ffc844', '#ffe68c', '#fff8d4', '#ffffff'], 12);
function autel(t) {
  const [cx, cy] = COEUR;
  // la niche : bleu nuit, cernée d'or, pour que l'or du cœur ressorte
  plaque(t, [[494, 55], [604, 55], [604, 292], [494, 292]], ARM, { v: .44, b: 5, fac: [[549, 120, .7, .7, -.08]] }); boulon(t, 503, 66); boulon(t, 595, 66);
  plaque(t, [[cx - 24, 80], [cx + 24, 80], [cx + 45, 108], [cx + 45, 236], [cx + 34, 247], [cx - 34, 247], [cx - 45, 236], [cx - 45, 108]], DORE, { v: .6, b: 3, k: .42 });
  poly(t, [[cx - 21, 86], [cx + 21, 86], [cx + 39, 110], [cx + 39, 247], [cx - 39, 247], [cx - 39, 110]], (x, y) => { const d = Math.hypot(x - cx, (y - cy) * .8); return T(NUIT, .36 - d * .004); }, NOIR);
  // l'aile de lumière, en éventail, gravée au fond de la niche
  for (const pl of [1, 0]) for (let k = -5; k <= 5; k++) { if ((k & 1) !== pl) continue; const a = -Math.PI / 2 + k * .27, c = Math.cos(a), s = Math.sin(a), lo = (pl ? 78 : 66) - Math.abs(k) * 6, p = [-s, c], w = pl ? 3 : 4; poly(t, [[cx + c * 16 + p[0] * 2, cy + s * 16 + p[1] * 2], [cx + c * lo * .62 + p[0] * w, cy + s * lo * .62 + p[1] * w], [cx + c * lo, cy + s * lo], [cx + c * lo * .62 - p[0] * w, cy + s * lo * .62 - p[1] * w], [cx + c * 16 - p[0] * 2, cy + s * 16 - p[1] * 2]], (x, y) => { const q = (x - cx) * p[0] + (y - cy) * p[1]; return Math.abs(q) < .8 ? T(DORE, .8) : q < 0 ? T(DORE, pl ? .46 : .6) : T(DORE, pl ? .28 : .4); }, T(DORE, .06)); }
  // la prise : un socle blanc planté dans la console, bande rose, griffes d'or
  plaque(t, [[cx - 18, 226], [cx + 18, 226], [cx + 26, 240], [cx + 27, 262], [cx - 27, 262], [cx - 26, 240]], ARM, { v: .7, b: 4, fac: [[cx + 8, 240, 1, .1, -.16]] });
  rectF(t, cx - 25, 241, 51, 5, (x, y) => T(ROSE, .74 - (y - 241) * .09));
  for (const s of [-1, 1]) {
    piece(t, ruban([[cx + s * 8, 230, 5], [cx + s * 22, 222, 5], [cx + s * 31, 206, 4], [cx + s * 30, 190, 1.5]], 8), DORE, { r: 5, amb: .3, bord: NOIR });
    boulon(t, cx + s * 25, 234);
  }
  plaque(t, [[cx - 11, 218], [cx + 11, 218], [cx + 15, 226], [cx + 8, 232], [cx - 8, 232], [cx - 15, 226]], DORE, { v: .6, b: 3, k: .4 });
}
function cristal(t, k) {
  const [cx, cy] = COEUR, n = CRIST.length, P = p => [cx + p[0], cy + p[1]];
  for (let i = 0; i < n; i++) { const a = CRIST[i], b = CRIST[(i + 1) % n], c = TABLE[(i + 1) % n], d = TABLE[i]; let nx = (b[1] - a[1]), ny = (a[0] - b[0]); const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m; const v = .4 + k * .12 - (nx * .5 + ny * .8) * .36; poly(t, [P(a), P(b), P(c), P(d)], T(LUEUR, v)); }
  poly(t, TABLE.map(P), (x, y) => { const d = Math.hypot(x - cx, y - cy + 3); return d + Math.abs(x - cx) * .5 < 5 + k * 3 ? BL : T(LUEUR, .7 + k * .12 - (x > cx ? .12 : 0) - (y > cy - 4 ? .06 : 0)); });
  for (let i = 0; i < n; i++) { const a = P(TABLE[i]), b = P(TABLE[(i + 1) % n]), c = P(CRIST[i]); t.ligne(a[0], a[1], b[0], b[1], hx('#fffbe0')); if (i !== 0) t.ligne(a[0], a[1], c[0], c[1], T(LUEUR, .9)); }
  for (let i = 0; i < n; i++) { const a = P(CRIST[i]), b = P(CRIST[(i + 1) % n]); t.ligne(a[0], a[1], b[0], b[1], T(LUEUR, i > 5 ? .5 : .04)); }
  t.rect(cx - 14, cy - 20, 5, 2, BL); t.rect(cx - 16, cy - 18, 2, 4, BL);
}
let SOUFFLE = null;
const ajout = (t, cx, cy, rx, ry, c, k, n = 7) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const d = 1 - Math.hypot((x - cx) / rx, (y - cy) / ry); if (d > 0 && x >= 0 && x < t.l && y >= 0 && y < H) { const i = y * t.l + x; t.px[i] = plus(t.px[i], c, Math.ceil(d * n) / n * k); } } };
function coeurAnime(t, temps) {
  const [cx, cy] = COEUR, r = .5 + .5 * Math.sin(temps * 1.7), k = r * r * (3 - 2 * r);
  SOUFFLE.poser(t, .45 + k * .55);
  cristal(t, k);
  // quelques étincelles montent, et se perdent
  for (let i = 0; i < 9; i++) {
    const per = 3 + hacher(i, 0, 31) * 2.4, p = (temps / per + hacher(i, 1, 31)) % 1, x = Math.round(cx + (hacher(i, 2, 31) - .5) * 52 + Math.sin(p * 7 + i) * 5), y = Math.round(cy + 18 - p * 118);
    const c = p < .35 ? BL : p < .7 ? OC : T(DORE, .6); t.pt(x, y, c); if (i % 3 === 0 && p < .75) { t.pt(x - 1, y, T(DORE, .7)); t.pt(x + 1, y, T(DORE, .7)); t.pt(x, y - 1, T(DORE, .7)); t.pt(x, y + 1, T(DORE, .7)); }
  }
}
// la console : le pupitre d'origine, une façade de blindage neuve
function facade(t) {
  for (let i = 0; i < 4; i++) { const x0 = 58 + i * 127, x1 = x0 + 125; plaque(t, [[x0, 281], [x1, 281], [x1, 308], [x1 - 9, 320], [x0 + 9, 320], [x0, 308]], ARM, { v: .74, b: 4, fac: [[x0 + 80, 300, .8, .6, -.12]] }); for (let k = 0; k < 5; k++) t.rect(x0 + 46 + k * 8, 294, 4, 14, T(NUIT, .25)); boulon(t, x0 + 12, 290); boulon(t, x1 - 12, 290); }
  rectF(t, 57, 272, 509, 9, (x, y) => { const v = y - 272; return v === 0 || v === 8 ? NOIR : v < 3 ? T(ARM, .95) : v < 6 ? T(ROSE, .7 - v * .02) : v === 6 ? CYC : CY; });
  // le module du cœur, au bout de la console
  plaque(t, [[566, 247], [598, 247], [601, 254], [601, 272], [566, 272]], ARM, { v: .5, b: 2 }); t.rect(572, 252, 22, 14, NOIR); for (let k = 0; k < 4; k++) { t.rect(574, 254 + k * 3, 18 - (k * 5) % 9, 2, T(DORE, .85 - k * .08)); }
  plaque(t, [[566, 281], [601, 281], [601, 308], [594, 320], [566, 320]], ARM, { v: .7, b: 4 });
  rectF(t, 566, 272, 36, 9, (x, y) => { const v = y - 272; return v === 0 || v === 8 || x === 601 ? NOIR : v < 3 ? T(ARM, .95) : v < 6 ? T(ROSE, .7 - v * .02) : v === 6 ? CYC : CY; });
  A.ombrePied(t, 540, 601, 323);
  const x = COEUR[0], l = largeurTexte('LUMINAE'); plaque(t, boiteP(x - l / 2 - 8, 285, x + l / 2 + 7, 299, 3), DORE, { v: .66, b: 2, k: .4 }); texteC(t, 'LUMINAE', x, 290, hx('#4a2206'));
}
// un siège en blindage, à la place exacte de l'ancien
function siege(t, cx, n) {
  const yb = 376; A.ombreEllipse(t, cx, yb, 26, 5, .6);
  plaque(t, [[cx - 12, 367], [cx + 12, 367], [cx + 19, 377], [cx - 19, 377]], ARM, { v: .5, b: 2 });
  barreau(t, cx, 350, cx, 368, 5, 5, ACIER, NOIR);
  for (const s of [-1, 1]) plaque(t, [[cx + s * 25, 326], [cx + s * 37, 326], [cx + s * 36, 338], [cx + s * 27, 340]], ARM, { v: .74, b: 2 });
  plaque(t, [[cx - 17, 293], [cx + 17, 293], [cx + 28, 304], [cx + 26, 342], [cx + 16, 352], [cx - 16, 352], [cx - 26, 342], [cx - 28, 304]], ARM, { v: .84, b: 5, fac: [[cx + 6, 320, .9, .3, -.14]] });
  poly(t, [[cx - 13, 301], [cx + 13, 301], [cx + 17, 309], [cx + 13, 342], [cx - 13, 342], [cx - 17, 309]], (x, y) => T(ROSE, .5 - (x - cx) * .008 + (y < 304 ? .2 : 0)), NOIR);
  plaque(t, [[cx - 11, 279], [cx + 11, 279], [cx + 15, 285], [cx + 12, 295], [cx - 12, 295], [cx - 15, 285]], DORE, { v: .66, b: 3, k: .36 });
  texte(t, String(n), cx - 3, 313, BL, 2, T(ROSE, .1)); t.hl(cx - 9, cx + 9, 332, CY);
}

// ---- LES CLOISONS ----------------------------------------------------------------------------
const CLOISONS = [[936, 984, 'COCKPIT', 'SALON'], [1896, 1944, 'SALON', 'CABINES'], [2624, 2672, 'CABINES', 'MOTEURS'], [2872, 2920, 'MOTEURS', 'HANGAR']];
function cloison(t, [x0, x1, g, d]) {
  const cx = (x0 + x1) >> 1;
  plaque(t, [[x0 - 14, 0], [x1 + 14, 0], [x1 + 8, 40], [x0 - 8, 40]], ARM, { v: .86, b: 4, fac: [[cx + 8, 20, 1, .2, -.16]] });
  rectF(t, x0 - 10, 23, x1 - x0 + 21, 7, (x, y) => T(ROSE, .78 - (y - 23) * .06));
  for (const s of [-1, 1]) { const b = s < 0 ? x0 : x1; plaque(t, [[b, 40], [b + s * 34, 40], [b + s * 26, 52], [b, 84]], ARM, { v: s < 0 ? .7 : .56, b: 4 }); boulon(t, b + s * 9, 50); }
  plaque(t, [[x0, 40], [x1, 40], [x1, 322], [x0, 322]], ARM, { v: .5, b: 3 });
  // trois plaques en chevron, la fente de la porte au milieu
  for (const [ya, yb, v] of [[104, 176, .86], [178, 238, .76], [240, 296, .66]]) {
    plaque(t, [[x0 + 3, ya], [cx - 5, ya + 9], [cx - 5, yb + 7], [x0 + 3, yb - 2]], ARM, { v, b: 3 });
    plaque(t, [[x1 - 3, ya], [cx + 5, ya + 9], [cx + 5, yb + 7], [x1 - 3, yb - 2]], ARM, { v: v - .18, b: 3 });
  }
  t.rect(cx - 4, 108, 9, 190, NOIR); for (let y = 112; y < 296; y++) { t.rect(cx - 2, y, 4, 1, y % 24 < 3 ? T(ROSE, .6) : T(ORAN, .55)); t.pt(cx - 2, y, T(ORAN, .9)); }
  for (const x of [x0 + 7, x1 - 8]) for (let y = 124; y < 290; y++) if (y % 60 > 6) { t.pt(x, y, CYC); t.pt(x + 1, y, CY); }
  rectF(t, x0, 299, x1 - x0 + 1, 22, (x, y) => ((x + y) >> 3) & 1 ? hx('#ffd23a') : NOIR); t.hl(x0, x1, 298, NOIR); t.hl(x0, x1, 299, OC);
  // le panneau de direction
  plaque(t, boiteP(x0 + 1, 70, x1 - 1, 101, 3), NUIT, { v: .3, b: 2, bord: T(DORE, .7) });
  const fl = (x, y, s) => { for (let k = 0; k < 3; k++) t.vl(x + (s < 0 ? k : 2 - k), y + 2 - k, y + 2 + k, OC); };
  fl(x0 + 4, 76, -1); texte(t, g, x0 + 9, 76, CYC); texte(t, d, x1 - 9 - largeurTexte(d), 89, CYC); fl(x1 - 7, 89, 1);
  A.ombrePied(t, x0, x1, 323);
}

// ---- LE SOL ------------------------------------------------------------------------------------
const RANGS = [SOL, 326, 364, 412, 470, 536, 604];
function sol(t, xa, xb) {
  for (let r = 0; r + 1 < RANGS.length; r++) {
    const y0 = RANGS[r], y1 = RANGS[r + 1], P = 176, dx = (r & 1) * 88, ch = 6 + r;
    for (let y = y0; y < Math.min(y1, COUPE); y++) for (let x = xa; x < xb; x++) {
      const id = Math.floor((x + dx) / P), u = (x + dx) - id * P, b = P - 1 - u, h = y - y0, q = y1 - 1 - y, mx = u < b ? u : b, my = h < q ? h : q, c = (mx + my * 1.6 - ch) * .7, d = Math.min(mx, my, c); let v = .44 + (hacher(id, r, 85) - .5) * .06;
      if (d < 1) v = .06; else if (d < 3) v += (d === c ? (h < q ? .1 : -.08) : h <= 2 || u <= 2 ? .16 : -.12);
      else { if (u + h * 2.4 < 70 + hacher(id, r, 86) * 60) v += .06; if (u - h * 1.4 > 118) v -= .05; if (mx > 11 && mx < 15 && my > 4 && my < 8) { t.px[y * t.l + x] = T(DORE, mx < 13 && my < 6 ? .9 : .45); continue; } }
      if (y < SOL + 16) v -= (SOL + 16 - y) * .014;
      t.px[y * t.l + x] = T(SOLR, v);
    }
  }
  for (let y = 545; y < 549; y++) t.hl(xa, xb - 1, y, y === 545 ? NOIR : T(ROSE, y === 546 ? .74 : .52)); t.hl(xa, xb - 1, 549, NOIR);
  for (let x = Math.ceil(xa / 48) * 48 + 12; x < xb; x += 48) { t.rect(x - 1, 555, 20, 5, NOIR); t.rect(x, 556, 18, 3, CY); t.hl(x + 1, x + 16, 557, CYC); }
}
function parquet(t, xa, xb) {
  rectF(t, xa, SOL, xb - xa, COUPE - SOL, (x, y) => {
    const h = y - SOL, r = Math.floor(h / 14), j = h % 14, lg = 100 + Math.floor(hacher(r, 0, 80) * 70), q = x + Math.floor(hacher(r, 1, 80) * lg), id = Math.floor(q / lg), u = q % lg;
    if (j === 13 || u === 0) return T(BOIS, .06);
    let v = .5 + (hacher(id, r, 81) - .5) * .16 + (fbm(x * .03 + id * 7, y * .6, 2, 82) - .5) * .34; if (j === 0 || u === 1) v += .1;
    return T(BOIS, v - (h < 16 ? (16 - h) * .015 : 0));
  });
}
function caillebotis(t, xa, xb) {
  rectF(t, xa, SOL, xb - xa, COUPE - SOL, (x, y) => {
    const u = (x - xa) % 22, r = RANGS.findIndex(k => k > y) - 1, h = (y - RANGS[r]) % 16;
    if (u < 4 || h < 3) return T(SOLR, u === 0 || h === 0 ? .72 : u === 3 || h === 2 ? .2 : .5);
    const g = Math.exp(-(((x - 2782) / 110) ** 2) - ((y - 360) / 110) ** 2); return g > .15 ? T(ROSE, Math.ceil((g + (hacher(x >> 1, y >> 1, 8) - .5) * .06) * 14) / 14 * .42 - (h < 6 ? .1 : 0)) : T(NUIT, h < 6 ? .04 : .12);
  });
}
function seuil(t, a, b) {
  rectF(t, a - 2, SOL, b - a + 5, COUPE - SOL, (x, y) => { const u = x - a + 2, n = b - a + 4, m = n >> 1; if (u === 0 || u === n) return NOIR; if (u < 4 || u > n - 4) return T(DORE, u === 1 || u === n - 3 ? .84 : .5); if (Math.abs(u - m) < 2) return u === m ? CYC : CY; const p = (y - SOL) % 26, k = Math.abs(u - m) * .5; return p < 2 ? NOIR : T(ARM, (((p + k) | 0) % 13 < 6 ? .62 : .5) - (y < SOL + 16 ? .2 : 0)); });
}
function reflets(t, nu, xa, xb) {
  const px = t.px, l = t.l;
  for (let y = 1; y < 74; y++) { const k = Math.ceil((1 - y / 74) * 7) / 7 * .22; for (let x = xa; x < xb; x++) { const i = (SOL + y) * l + x; if (px[i] === nu[i]) px[i] = mix(px[i], px[(SOL - y) * l + x], k); } }
}

// ===========================================================================
// LE HANGAR (x 2920–3840)
// ===========================================================================
const BAIES = [[2934, 3088], [3102, 3238], [3252, 3402], [3416, 3598], [3612, 3808]];
function niche(t, x0, x1) {
  plaque(t, trapeze(x0, x1, 106, 291, 16), ARM, { v: .7, b: 4 });
  const P = trapeze(x0 + 8, x1 - 8, 114, 285, 13), m = (x0 + x1) >> 1;
  poly(t, P, (x, y) => {
    // le fond : grandes tôles bleu nuit en éventail, éclairées par la rampe du haut
    const u = (x - m) / (x1 - x0), a = Math.floor((x - m) / 26 + (y - 114) * u * .02), j = (((x - m) + (y - 114) * u * .5) % 26 + 26) % 26; let v = .6 - (y - 114) / 171 * .34 - Math.abs(u) * .24 + (hacher(a, Math.floor((y - 114) / 58), 23) - .5) * .1;
    if (j < 1 || (y - 114) % 58 === 0) v -= .16; else if (j < 2) v += .1;
    return T(NUIT, v);
  }, NOIR);
  t.rect(x0 + 26, 116, x1 - x0 - 52, 5, NOIR); t.rect(x0 + 28, 117, x1 - x0 - 56, 3, BL); t.hl(x0 + 28, x1 - 29, 119, CYC);
  for (const s of [x0 + 12, x1 - 13]) for (let y = 136; y < 266; y++) if (y % 44 > 5) t.pt(s, y, CY);
  boulon(t, x0 + 12, 112); boulon(t, x1 - 12, 112);
}
// Huit photos, une par monde visité : le cadre d'or, la vue, la bande blanche
function vue(t, i, x, y) { // 42 × 26
  const F = (a, b, l, h, c) => rectF(t, x + a, y + b, l, h, c), Q = (p, c, b) => poly(t, p.map(([a, e]) => [x + a, y + e]), c, b);
  const ciel = (R, a, b) => F(0, 0, 42, 26, (X, Y, p, u, v) => T(R, a + (b - a) * v / 25));
  if (i === 0) { ciel(ORAN, .5, .95); for (const [a, h, l] of [[1, 12, 7], [9, 18, 8], [18, 10, 6], [25, 21, 7], [33, 14, 8]]) { F(a, 26 - h, l, h, (X, Y, p, u) => T(NUIT, u < 2 ? .7 : .34)); for (let k = 2; k < h - 1; k += 3) for (let u = 2; u < l - 1; u += 2) if (hacher(a + u, k, 5) > .4) F(u + a, 26 - h + k, 1, 1, OC); } }
  if (i === 1) { ciel(BLEU, .75, .95); F(0, 21, 42, 5, T(VERT, .5)); F(8, 7, 9, 16, (X, Y, p, u) => T(BRIQ, u < 3 ? .8 : .5)); Q([[6, 8], [19, 8], [12.5, 0]], T(ARM, .4)); F(10, 10, 5, 5, BL); F(12, 11, 1, 2, NOIR); Q([[24, 13], [38, 13], [35, 25], [27, 25]], T(ROUG, .6)); for (let k = 0; k < 6; k++) F(25 + k * 2, 6 + (k * 5) % 4, 2, 8, T(DORE, k & 1 ? .78 : .62)); }
  if (i === 2) { ciel(ROSE, .75, .95); F(0, 22, 42, 4, T(VERT, .62)); for (const s of [0, 1]) { Q([[14 + s * 8, 14], [13 + s * 9, 1], [17 + s * 6, 0], [19 + s * 5, 13]], T(ARM, .85)); F(15 + s * 8, 3, 2, 9, T(ROSE, .6)); } Q([[12, 13], [30, 13], [33, 18], [30, 25], [12, 25], [9, 18]], T(ARM, .82)); F(14, 15, 5, 5, BL); F(23, 15, 5, 5, BL); F(16, 17, 2, 2, NOIR); F(24, 17, 2, 2, NOIR); F(19, 21, 4, 4, BL); F(21, 21, 1, 4, NOIR); }
  if (i === 3) { F(0, 0, 21, 26, T(ORAN, .85)); F(21, 0, 21, 26, T(NUIT, .4)); Q([[4, 26], [21, 5], [38, 26]], X => T(NUIT, X < x + 21 ? .85 : .2)); Q([[16, 11], [21, 5], [26, 11], [22, 13], [20, 11]], BL); for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const d = Math.hypot(a, b); if (d < 4.6) F(8 + a, 7 + b, 1, 1, T(DORE, .85)); if (d < 4.6 && Math.hypot(a - 2.4, b + 1.4) > 3.8) F(33 + a, 7 + b, 1, 1, BL); } }
  if (i === 4) { ciel(NUIT, .3, .7); F(0, 21, 42, 5, BL); for (let k = 0; k < 3; k++) Q([[12 + k * 2, 21 - k * 5], [31 - k * 2, 21 - k * 5], [21.5, 9 - k * 5 + 1]], X => T(VERT, X < x + 21 ? .74 : .46)); F(20, 20, 3, 4, T(BRIQ, .4)); for (const [a, b, c] of [[18, 18, ROUG], [25, 16, DORE], [21, 12, BLEU], [23, 19, ROSE]]) F(a, b, 2, 2, T(c, .7)); F(21, 0, 1, 3, OC); F(20, 1, 3, 1, OC); for (let k = 0; k < 12; k++) F(hacher(k, 0, 4) * 41, hacher(k, 1, 4) * 20, 1, 1, BL); }
  if (i === 5) { ciel(NUIT, .1, .25); for (let k = 0; k < 6; k++) { F(0, 15 + k * 2, 42, 1, T(ROSE, .3 + k * .05)); trait(t, x + 21 + (k - 2.5) * 5, y + 15, x + 21 + (k - 2.5) * 15, y + 25, T(ROSE, .45)); } F(0, 0, 0, 0, 0); trait(t, x + 1, y + 3, x + 40, y + 12, CY); trait(t, x + 1, y + 11, x + 40, y + 2, RO); Q([[14, 8], [22, 8], [23, 14], [30, 16], [30, 20], [12, 20]], T(ARM, .85)); F(13, 20, 18, 2, T(ROSE, .6)); for (const a of [14, 19, 24, 28]) F(a, 22, 3, 3, T(DORE, .8)); }
  if (i === 6) { ciel(ROUG, .2, .45); Q([[4, 5], [38, 5], [38, 22], [4, 22]], T(DORE, .68), T(DORE, .2)); for (let k = 0; k < 3; k++) { F(7 + k * 10, 8, 8, 11, BL); texte(t, '7', x + 8 + k * 10, y + 8, T(ROUG, .6), 2); } for (let k = 0; k < 9; k++) F(4 + k * 4, 2, 2, 2, k & 1 ? OC : BL); }
  if (i === 7) { ciel(BRIQ, .55, .4); trait(t, x + 19, y + 6, x + 12, y, T(ACIER, .9)); trait(t, x + 21, y + 6, x + 29, y, T(ACIER, .9)); Q([[7, 6], [35, 6], [35, 24], [7, 24]], T(ORAN, .6), T(ORAN, .1)); F(10, 9, 17, 12, T(CYAN, .3)); for (let k = 0; k < 6; k++) F(10 + k * 3, 9, 3, 12, T([ARM, DORE, CYAN, VERT, ROSE, BLEU][k], .7)); F(30, 10, 3, 3, NOIR); F(30, 15, 3, 3, NOIR); }
}
function photo(t, i, cx) {
  const x = cx - 27, y = 58;
  t.ligne(cx, 50, x + 10, y, T(DORE, .6)); t.ligne(cx, 50, x + 44, y, T(DORE, .6));
  rectF(t, x + 2, y + 3, 56, 43, T(ARM, .26)); // l'ombre du cadre
  plaque(t, boiteP(x, y, x + 54, y + 41, 2), DORE, { v: .62, b: 3, k: .42 }); t.rect(x + 5, y + 5, 44, 31, BL); blit(t, objet(42, 26, o => vue(o, i, 0, 0)), x + 6, y + 6);
  for (let k = 0; k < 8; k++) t.pt(x + 8 + k, y + 13 - k, plus(t.lire(x + 8 + k, y + 13 - k), BL, .5));
}
const chaine = (t, x, y0, y1) => { for (let y = y0; y < y1; y++) { const k = (y - y0) % 8; if (k < 5) { t.rect(x - 2, y, 5, 1, NOIR); if (k === 0 || k === 4) t.rect(x - 1, y, 3, 1, T(ACIER, k ? .4 : .8)); else { t.pt(x - 2, y, T(ACIER, .8)); t.pt(x + 2, y, T(ACIER, .4)); t.pt(x - 1, y, NOIR); } } else { t.rect(x - 1, y, 3, 1, NOIR); t.pt(x, y, T(ACIER, .65)); } } };
function berceau(t, x0, x1, y0, y1) { // un socle de maintenance : dessus, face, patins
  plaque(t, [[x0 + 8, y0], [x1 - 8, y0], [x1, y0 + 9], [x0, y0 + 9]], ARM, { v: .86, b: 2 });
  plaque(t, [[x0, y0 + 9], [x1, y0 + 9], [x1, y1 - 6], [x1 - 8, y1], [x0 + 8, y1], [x0, y1 - 6]], ARM, { v: .58, b: 3 });
  rectF(t, x0 + 1, y0 + 14, x1 - x0 - 1, 4, (x, y) => T(ROSE, .72 - (y - y0 - 14) * .1));
  for (let x = x0 + 18; x < x1 - 20; x += 24) { t.rect(x, y0 + 23, 14, 3, T(NUIT, .2)); }
  boulon(t, x0 + 8, y1 - 9); boulon(t, x1 - 8, y1 - 9); A.ombrePied(t, x0, x1, y1 + 1, 9, .6);
}

// --- baie 1 : la fenêtre sur les étoiles et LE COFFRE DE NEEGY -----------------------------
const HUB = [[2964, 126], [3056, 126], [3070, 140], [3070, 176], [3056, 190], [2964, 190], [2950, 176], [2950, 140]];
function fenetre(t) {
  plaque(t, HUB.map(([x, y]) => [x + (x > 3010 ? 7 : -7), y + (y > 158 ? 7 : -7)]), ORAN, { v: .6, b: 4, k: .36 });
  poly(t, HUB, (x, y) => { const n = fbm(x * .018, y * .03, 3, 77), e = hacher(x, y, 78); return e < .008 ? BL : e < .02 ? T(CYAN, .6) : T(CYAN, .08 + lisse(.4, .75, n) * .3); }, NOIR);
  for (const d of [18, 34]) for (let k = 0; k < (d === 18 ? 9 : 4); k++) for (let y = 127; y < 190; y++) { const x = 2966 + d * 1.6 + k - (y - 127) * .5; if (x > 2952) t.px[y * t.l + (x | 0)] = mix(t.lire(x, y), CYC, .22); }
}
const NX = 3010, NB = 330;
const PIECES = [];
function piecette(t, x, y, k = 1) { for (let b = -3; b <= 4; b++) for (let a = -6; a <= 6; a++) if (Math.hypot(a / 6.2, (b < 0 ? b : b > 1 ? b - 1 : 0) / 3.2) <= 1) t.pt(x + a, y + b, T(DORE, .1)); for (let b = -2; b <= 3; b++) for (let a = -5; a <= 5; a++) { const d = Math.hypot(a / 5.2, (b < 0 ? b : b > 1 ? b - 1 : 0) / 2.3); if (d > 1) continue; t.pt(x + a, y + b, b === 3 || (b === 2 && Math.abs(a) > 3) ? T(DORE, .2) : b === 2 ? T(DORE, .42) : d > .75 ? T(DORE, a < 0 ? .95 : .6) : T(DORE, k * (a === 0 ? .56 : .8))); } }
function coffre(t) {
  const P = a => a.map(([x, y, w]) => [NX + x, NB + y, w]), O = { bord: NOIR, amb: .34 };
  const ride = (x0, y0, x1, y1, c = .28) => trait(t, NX + x0, NB + y0, NX + x1, NB + y1, T(DORE, c), 2);
  A.ombreEllipse(t, NX, NB + 4, 74, 9, .75);
  // l'intérieur du crâne : une fournaise d'or
  poly(t, P([[-52, -66], [-52, -78], [56, -100], [54, -66]]), (x, y) => T(LUEUR, .25 + (y - NB + 100) / 34 * .5), NOIR);
  // le tas de pièces qui dépasse
  for (let i = 0; i < 60; i++) { const u = hacher(i, 0, 63) * 2 - 1, h = (1 - u * u) * 17 * hacher(i, 1, 63); PIECES.push([u * 46, -63 - h - (u + 1) * 5]); }
  PIECES.sort((a, b) => a[1] - b[1]); for (const [x, y] of PIECES) piecette(t, NX + Math.round(x), NB + Math.round(y));
  // les oreilles, grandes et décollées
  for (const s of [-1, 1]) { piece(t, ellipse(NX + s * 58, NB - 38, s < 0 ? 15 : 12, 19), DORE, { ...O, r: 9 }); piece(t, ellipse(NX + s * 59, NB - 38, s < 0 ? 8 : 5, 11), DORE, { r: 6, amb: 0, lum: [.4, .6, .3] }); }
  // le visage : la caisse du coffre
  piece(t, spline(P([[-51, -66], [0, -63], [53, -66], [57, -44], [51, -20], [36, -3], [0, 0], [-36, -3], [-51, -20], [-56, -44]]), 7), DORE, { ...O, r: 17, detail: (x, y) => (Math.abs(y - NB + 60) < 1 ? -.2 : 0) });
  // la ferrure de bronze au bord, comme un bandeau, et ses rivets
  poly(t, P([[-54, -68], [55, -68], [56, -57], [-55, -57]]), (x, y) => T(DORE, y < NB - 66 ? .62 : y > NB - 59 ? .14 : .32), NOIR); for (let x = -46; x <= 48; x += 12) if (Math.abs(x) > 10) boulon(t, NX + x, NB - 62);
  // les yeux mi-clos sous des sourcils lourds
  for (const x of [-26, 20]) {
    poly(t, spline(P([[x - 11, -44], [x - 4, -51], [x + 7, -51], [x + 13, -44], [x + 7, -37], [x - 5, -37]]), 5), (a, b) => T(DORE, b < NB - 47 ? .82 : 1), T(DORE, .06));
    t.rect(NX + x, NB - 47, 7, 8, hx('#3a2008')); t.rect(NX + x + 1, NB - 46, 2, 2, BL);
    poly(t, spline(P([[x - 13, -45], [x - 5, -54], [x + 8, -54], [x + 15, -46], [x + 8, -48], [x - 5, -48]]), 5), (a, b) => T(DORE, b < NB - 51 ? .76 : .5), T(DORE, .06));
    if (x < 0) ride(x - 7, -33, x + 6, -32, .4);
  }
  // la bouche boudeuse et les deux dents de lapin
  poly(t, spline(P([[-20, -19], [4, -22], [30, -17], [26, -11], [2, -12], [-17, -12]]), 5), hx('#3a1408'), T(DORE, .1));
  for (const x of [-5, 5]) plaque(t, P([[x - 4, -20], [x + 5, -20], [x + 5, -4], [x - 4, -4]]), ARM, { v: .92, b: 2, bord: hx('#3a1408') });
  ride(-27, -23, -22, -10, .34); ride(34, -20, 31, -9, .34);
  // le grand nez en trompe, qui file à droite
  A.ombreEllipse(t, NX + 38, NB - 17, 26, 6, .5);
  piece(t, ruban(P([[-4, -40, 4], [6, -33, 8], [26, -27, 8], [48, -25, 8], [65, -25, 10], [72, -24, 5]]), 9), DORE, { ...O, r: 10, amb: .4 });
  t.rect(NX + 65, NB - 20, 4, 3, T(DORE, .12)); for (const x of [22, 31, 40]) ride(x, -33, x - 1, -28, .5);
  // le couvercle : le haut du crâne, basculé, son épaisseur en bronze
  piece(t, spline(P([[-55, -78], [-59, -94], [-52, -114], [-32, -130], [-2, -138], [28, -138], [50, -128], [61, -112], [59, -99]]).concat(P([[30, -96], [0, -90], [-30, -83]])), 6), DORE, { ...O, r: 24, amb: .38, detail: (x, y) => { const u = x - NX, v = y - NB, a = Math.round(-103 - u * .16 + Math.sin(u * .12) * 2), b = Math.round(-112 - u * .16 + Math.sin(u * .1 + 1) * 2); return Math.abs(u) < 30 && (v === a || v === b) ? -.24 : Math.abs(u) < 30 && (v === a + 1 || v === b + 1) ? .12 : 0; } });
  poly(t, P([[-58, -82], [60, -104], [59, -94], [-56, -73]]), (x, y) => { const v = y - NB + 82 + (x - NX + 58) * .186; return T(DORE, v < 2 ? .62 : v > 7 ? .14 : .34); }, NOIR);
  for (let x = -48; x <= 50; x += 14) boulon(t, NX + x, NB - 78 - Math.round((x + 58) * .186) + 1);
  // la mèche rebelle
  piece(t, ruban(P([[4, -135, 3], [2, -146, 2.6], [-8, -153, 2], [-15, -149, 1.2]]), 7), DORE, { r: 3, bord: NOIR }); piece(t, ruban(P([[8, -136, 2.4], [12, -146, 2], [20, -148, 1]]), 7), DORE, { r: 3, bord: NOIR });
  // le moraillon entre les sourcils : ce visage est bien un coffre
  plaque(t, P([[-9, -72], [5, -72], [7, -60], [-2, -51], [-11, -60]]), ACIER, { v: .72, b: 2, k: .36 }); t.rect(NX - 3, NB - 66, 3, 4, NOIR); t.rect(NX - 2, NB - 63, 1, 5, NOIR);
  // les pièces tombées, en nappe au pied
  const S = []; for (let i = 0; i < 22; i++) { const s = hacher(i, 2, 64) < .4 ? -1 : 1; S.push([s * (30 + hacher(i, 3, 64) * 36), 1 + hacher(i, 4, 64) * 9]); } S.sort((a, b) => a[1] - b[1]); for (const [x, y] of S) piecette(t, NX + Math.round(x), NB + Math.round(y));
  // la plaque
  plaque(t, boiteP(NX - 24, NB - 1, NX + 24, NB + 14, 3), ARM, { v: .84, b: 2, bord: T(DORE, .25) }); texteC(t, 'NEEGY', NX + 1, NB + 5, T(NUIT, .2));
}

// --- baie 2 : L'AVANT-BRAS-BEFFROI ---------------------------------------------------------------
const BX = 3168, CAD = [[3154, 178, 17, 17], [3207, 180, 8, 15]];
function cadran(t, cx, cy, rx, ry) {
  for (let y = -ry - 4; y <= ry + 4; y++) for (let x = -rx - 4; x <= rx + 4; x++) { const d = Math.hypot(x / rx, y / ry), e = Math.hypot(x / (rx + 3.4), y / (ry + 3.4)); if (e > 1) continue; t.pt(cx + x, cy + y, e > .95 ? NOIR : d > 1 ? T(DORE, .6 - (x / rx + y / ry) * .28) : d > .93 ? T(DORE, .15) : T(ARM, .97 - d * .12)); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, q = k % 3 ? .82 : .7; trait(t, cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, cx + Math.cos(a) * rx * .88, cy + Math.sin(a) * ry * .88, T(NUIT, .2)); }
}
function brique(t, P, k) { poly(t, P, (x, y) => { const r = Math.floor(y / 6), u = (x + (r & 1) * 6) % 12, v = y % 6; if (!u || !v) return T(BRIQ, .16 * k + .06); return T(BRIQ, (.52 + (hacher(Math.floor((x + (r & 1) * 6) / 12), r, 27) - .5) * .24 + (v === 1 ? .12 : 0)) * k); }, NOIR); }
function beffroi(t) {
  berceau(t, 3112, 3226, 296, 328);
  // la face, puis le flanc dans l'ombre
  brique(t, [[3130, 146], [3192, 146], [3192, 286], [3130, 286]], 1); brique(t, [[3192, 146], [3222, 154], [3222, 278], [3192, 286]], .62);
  // les fenêtres en arc où brûle le feu
  for (const [x, l, y0] of [[3138, 20, 212], [3165, 20, 212], [3200, 15, 214]]) { poly(t, [[x, 270], [x, y0 + 9], [x + l * .25, y0 + 2], [x + l * .5, y0], [x + l * .75, y0 + 2], [x + l, y0 + 9], [x + l, 270]], T(FEUR, .05), NOIR); t.vl(x - 1, y0 + 8, 270, T(ARM, .8)); t.vl(x + l + 1, y0 + 8, 270, T(ARM, .4)); }
  // les montants de blindage aux arêtes
  for (const [a, b, v] of [[3124, 3136, .86], [3186, 3197, .74]]) plaque(t, [[a, 150], [b, 150], [b, 282], [a, 282]], ARM, { v, b: 3 }); plaque(t, [[3217, 156], [3226, 158], [3226, 276], [3217, 279]], ARM, { v: .4, b: 2 });
  for (const y of [204]) { plaque(t, [[3122, y - 5], [3198, y - 5], [3198, y + 3], [3122, y + 3]], ARM, { v: .9, b: 2 }); plaque(t, [[3198, y - 5], [3228, y - 4], [3228, y + 4], [3198, y + 3]], ARM, { v: .46, b: 2 }); }
  for (const c of CAD) cadran(t, ...c);
  // la base : blanc, rose, blanc, et l'attache orange
  plaque(t, [[3116, 272], [3198, 272], [3202, 298], [3112, 298]], ARM, { v: .8, b: 3 }); plaque(t, [[3198, 272], [3230, 268], [3234, 290], [3202, 298]], ARM, { v: .42, b: 3 });
  poly(t, [[3114, 281], [3200, 281], [3201, 288], [3113, 288]], T(ROSE, .66), NOIR); poly(t, [[3200, 281], [3232, 277], [3233, 284], [3201, 288]], T(ROSE, .36), NOIR);
  plaque(t, [[3146, 274], [3172, 274], [3172, 292], [3178, 300], [3140, 300], [3146, 292]], ORAN, { v: .66, b: 4, k: .36 });
  // le couronnement crénelé
  brique(t, [[3120, 134], [3198, 134], [3198, 150], [3120, 150]], 1.15); brique(t, [[3198, 134], [3228, 140], [3228, 156], [3198, 150]], .7);
  for (let k = 0; k < 4; k++) brique(t, [[3138 + k * 13, 125], [3146 + k * 13, 125], [3146 + k * 13, 135], [3138 + k * 13, 135]], 1.2);
  plaque(t, [[3118, 148], [3200, 148], [3200, 153], [3118, 153]], ARM, { v: .8, b: 1 });
  // deux échauguettes à toit bleu
  for (const [x, k] of [[3125, 1], [3199, .84], [3226, .6]]) { piece(t, [[x - 9, 122], [x + 9, 122], [x + 9, 148], [x + 4, 162], [x, 168], [x - 4, 162], [x - 9, 148]], BRIQ, { r: 9, amb: .3 * k, bord: NOIR, detail: (a, b) => b % 6 === 0 ? -.14 : (1 - k) * -.3 }); plaque(t, [[x, 98], [x + 11, 123], [x - 11, 123]], ARM, { v: .5 * k + .1, b: 3, fac: [[x + 1, 110, 1, 0, -.18]] }); t.rect(x - 1, 94, 3, 5, T(DORE, .8)); t.pt(x, 92, OC); }
  // l'étai et ses vérins
  for (const [x, s] of [[3116, 1], [3224, -1]]) { barreau(t, x, 306, x + s * 10, 262, 4, 3, ACIER, NOIR); rotule(t, x + s * 10, 262, 5, DORE, NOIR); }
}
// --- baie 3 : LA CLOCHE ET LA SERVANTE À OUTILS ---------------------------------------------------
const CLX = 3327;
function cloche(t) {
  const P = a => a.map(([x, y, w]) => [CLX + x, y, w]);
  for (const s of [-1, 1]) chaine(t, CLX + s * 40, 104, 146); chaine(t, CLX, 104, 124);
  // l'anneau
  for (let a = 0; a < TAU; a += .02) { const c = Math.cos(a), s = Math.sin(a); for (let r = 9; r < 14; r += .7) t.pt(CLX + c * r, 132 + s * r, r < 9.8 || r > 13.1 ? NOIR : T(DORE, .58 - (c + s) * .26)); }
  // le battant, puis la robe d'or : pans francs, la lumière à gauche
  piece(t, ellipse(CLX, 250, 11, 11), DORE, { r: 11, amb: .1, bord: NOIR });
  const prof = [[150, 34], [164, 40], [182, 44], [202, 49], [218, 56], [232, 68]], pans = [-1, -.62, -.2, .24, .64, 1], tv = [.72, .98, .8, .56, .36];
  for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < 5; k++) { const [y0, w0] = prof[i], [y1, w1] = prof[i + 1]; poly(t, P([[pans[k] * w0, y0], [pans[k + 1] * w0, y0], [pans[k + 1] * w1, y1 + 1], [pans[k] * w1, y1 + 1]]), T(DORE, tv[k] - i * .025 + (i === 4 ? .08 : 0))); }
  // de longs éclats, comme sur le métal poli
  poly(t, P([[-15, 164], [-8, 164], [-12, 208], [-22, 208]]), BL); poly(t, P([[12, 170], [17, 170], [24, 214], [16, 214]]), T(DORE, .62));
  // les sangles de blindage et le cerclage
  for (const [a, v] of [[-.62, .86], [.24, .62], [.92, .38]]) plaque(t, P([[a * 36 - 3, 150], [a * 36 + 4, 150], [a * 52 + 4, 212], [a * 52 - 4, 212]]), ARM, { v, b: 2 });
  plaque(t, P([[-52, 208], [52, 208], [57, 221], [-57, 221]]), ARM, { v: .7, b: 3, fac: [[CLX - 20, 214, 1, 0, -.14], [CLX + 26, 214, 1, 0, -.16]] });
  plaque(t, P([[-60, 224], [60, 224], [71, 236], [66, 243], [-66, 243], [-71, 236]]), DORE, { v: .7, b: 4, k: .4, fac: [[CLX - 10, 230, 1, 0, -.12], [CLX + 34, 230, 1, 0, -.16]] });
  for (const x of [-30, 14, 46]) plaque(t, P([[x - 6, 220], [x + 6, 220], [x + 7, 236], [x - 5, 236]]), ARM, { v: .9 - (x + 30) * .005, b: 2 });
  // la calotte blanche et la guirlande de Jingle
  plaque(t, P([[-26, 138], [26, 138], [40, 149], [38, 158], [-38, 158], [-40, 149]]), ARM, { v: .92, b: 4, fac: [[CLX + 10, 146, 1, .2, -.16]] });
  for (let k = 0; k < 9; k++) { const x = -40 + k * 9; plaque(t, P([[x, 157 + (k & 1)], [x + 9, 155 + (k & 1)], [x + 10, 166 + (k & 1)], [x + 1, 168 + (k & 1)]]), k & 1 ? ROUG : VERT, { v: .62 - k * .03, b: 2 }); }
}
const SERV = [3284, 3372];
function servante(t) {
  const [x0, x1] = SERV; A.ombrePied(t, x0, x1, 325, 9, .6);
  for (const x of [x0 + 10, x1 - 10]) { rotule(t, x, 321, 5, ACIER, NOIR); t.pt(x, 321, T(DORE, .9)); }
  plaque(t, [[x0, 282], [x1, 282], [x1, 316], [x0, 316]], ROSE, { v: .56, b: 3 });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const x = x0 + 6 + c * 39, y = 288 + r * 13; plaque(t, [[x, y], [x + 36, y], [x + 36, y + 11], [x, y + 11]], ARM, { v: .78 - r * .12 - c * .08, b: 2 }); t.rect(x + 12, y + 4, 13, 3, T(DORE, .5)); t.hl(x + 12, x + 24, y + 4, OC); }
  plaque(t, [[x0 + 4, 268], [x1 - 4, 268], [x1 + 2, 282], [x0 - 2, 282]], ARM, { v: .86, b: 2 });
  // dessus : clé, pot de peinture, casque de chantier, disque à réparer
  trait(t, x0 + 10, 276, x0 + 28, 271, T(ACIER, .85), 3); t.rect(x0 + 27, 267, 5, 6, T(ACIER, .9)); t.rect(x0 + 29, 268, 3, 3, NOIR);
  plaque(t, [[x0 + 36, 258], [x0 + 48, 258], [x0 + 48, 274], [x0 + 36, 274]], ACIER, { v: .7, b: 2 }); t.rect(x0 + 37, 263, 11, 6, RO); t.hl(x0 + 37, x0 + 47, 257, RO);
  piece(t, spline([[x1 - 30, 274], [x1 - 28, 262], [x1 - 18, 256], [x1 - 8, 262], [x1 - 6, 274]], 6), DORE, { r: 10, bord: NOIR }); t.rect(x1 - 33, 272, 31, 4, T(DORE, .5)); t.hl(x1 - 33, x1 - 3, 272, OC); t.rect(x1 - 33, 276, 31, 1, NOIR);
}
// --- baie 4 : LE DISQUE GÉANT -----------------------------------------------------------------------
const DX = 3507, DY = 206, DR = 76, NA = 1024;
let DI = null, DTEX = null;
function disqueGeant(t) {
  // le motif, déroulé : rayon × angle → ton
  DTEX = new Uint32Array((DR + 2) * NA * 2);
  for (let r = 0; r <= DR + 1; r++) for (let a = 0; a < NA; a++) {
    const u = a / NA, s = (u * 12) % 1, q = (u * 6) % 1; for (let e = 0; e < 2; e++) {
      const f = e ? .2 : 0; let c;
      if (r > DR - 14) { const j = Math.min(s, 1 - s) * r * .52; c = j < 1 ? T(ARM, .18) : r > DR - 2 || r < DR - 11 ? T(ARM, .48 + f) : T(ARM, (Math.floor(u * 12) & 1 ? .78 : .66) + f); if (q > .38 && q < .62 && r > DR - 12 && r < DR - 2) c = Math.abs(q - .5) * 90 < (r - DR + 13) ? T(DORE, .56 + f * 1.6) : c; }
      else if (r > DR - 16) c = NOIR; else if (r > DR - 23) c = T(ROSE, .56 + f); else if (r > DR - 25) c = NOIR;
      else if (r > 24) { const j = Math.min(q, 1 - q) * r * 1.05; c = j < 1 ? T(NUIT, .06) : T(NUIT, .26 + f + ((r - 24) % 11 < 1 ? -.12 : 0) + (Math.floor(u * 6) & 1 ? .08 : 0)); if (r > 33 && r < 38 && q > .2 && q < .8) c = r === 35 || r === 36 ? CYC : CY; if (r === 24 + 1) c = T(NUIT, .7); }
      else if (r > 21) c = T(DORE, .5 + f); else if (r > 19) c = NOIR; else { const p = Math.abs((u * 5) % 1 - .5) * TAU / 5, w = 17.5 * 7.5 * .588 / (7.5 * Math.sin(TAU / 10 - p) + 17.5 * Math.sin(p)); c = r < w ? T(DORE, .82 + f * .5) : T(BLEU, .34 + f); if (r < 3) c = BL; }
      DTEX[((r * NA) + a) * 2 + e] = c;
    }
  }
  const D = []; for (let y = -DR; y <= DR; y++) for (let x = -DR; x <= DR; x++) { const d = Math.hypot(x, y); if (d > DR + .3) continue; const cl = (-x * .6 - y * .8) / (d + 6) + Math.sin(Math.atan2(y, x) * 4 + 1) * .16 > .28 ? 1 : 0; D.push((DY + y) * L + DX + x, Math.round(d), Math.round(((Math.atan2(y, x) / TAU) + 1) * NA) % NA, cl); } DI = Int32Array.from(D);
  for (const s of [-1, 1]) plaque(t, [[DX + s * 40, 262], [DX + s * 66, 262], [DX + s * 70, 302], [DX + s * 30, 302]], ARM, { v: s < 0 ? .78 : .56, b: 4 });
  t.rect(DX - 6, 108, 13, 24, NOIR); t.rect(DX - 5, 108, 11, 23, T(ACIER, .5)); t.vl(DX - 4, 108, 130, T(ACIER, .9));
  for (let a = 0; a < TAU; a += .004) { t.pt(DX + Math.cos(a) * (DR + 1), DY + Math.sin(a) * (DR + 1), NOIR); t.pt(DX + Math.cos(a) * (DR + 1.7), DY + Math.sin(a) * (DR + 1.7), NOIR); }
  berceau(t, 3434, 3580, 294, 328);
}
function disqueTourne(t, temps) { const px = t.px, D = DI, r = ((temps * 22) | 0) % NA; for (let i = 0; i < D.length; i += 4) px[D[i]] = DTEX[((D[i + 1] * NA) + ((D[i + 2] - r + NA) % NA)) * 2 + D[i + 3]]; }
function galets(t, temps) { for (const [x, s] of [[DX - 34, 1], [DX + 34, 1]]) { rotule(t, x, 284, 10, ORAN, NOIR); const a = -temps * .9 * s; for (let k = 0; k < 3; k++) trait(t, x + Math.cos(a + k * 2.1) * 3, 284 + Math.sin(a + k * 2.1) * 3, x + Math.cos(a + k * 2.1) * 7, 284 + Math.sin(a + k * 2.1) * 7, T(ORAN, .1), 2); } }
// --- baie 5 : LA CEINTURE 777 ET LE POING DE WINSTON ---------------------------------------------------
const CEI = [3648, 118, 126, 44], ROUL = [3669, 3703, 3737];
function ceinture(t) {
  const [x, y, l, h] = CEI; for (const c of [x + 14, x + l - 14]) chaine(t, c, 104, y + 2);
  plaque(t, [[x, y + 4], [x + 14, y], [x + 14, y + h], [x, y + h - 4]], DORE, { v: .46, b: 3, k: .36 });
  plaque(t, [[x + 13, y], [x + l, y], [x + l, y + h], [x + 13, y + h]], DORE, { v: .7, b: 4, k: .42 });
  for (const r of ROUL) t.rect(r - 1, y + 7, 33, 30, NOIR);
  piece(t, spline([[x + l - 22, y], [x + l - 21, y - 8], [x + l - 14, y - 12], [x + l - 7, y - 8], [x + l - 6, y]], 5), ROUG, { r: 6, bord: NOIR, amb: .5 });
}
const SEPT = ['########', '########', '.....###', '....###.', '...###..', '...###..', '..###...', '..###...', '..###...'];
const bande = objet(31, 84, t => { // le ruban d'un rouleau : 7, étoile, disque
  rectF(t, 0, 0, 31, 84, BL); for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) if (SEPT[j][i] === '#') { t.rect(5 + i * 2.6, 3 + j * 2.5, 3, 3, T(ROUG, j < 3 ? .7 : .56)); }
  const E = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k & 1 ? 5 : 12; E.push([15.5 + Math.cos(a) * r, 43 + Math.sin(a) * r]); } poly(t, E, T(DORE, .66), T(DORE, .25));
  poly(t, ellipse(15, 71, 12, 6), (x, y) => y < 70 ? T(CYAN, .85) : T(CYAN, .55), T(CYAN, .2)); poly(t, ellipse(15, 70, 6, 2.6), BL);
});
function rouleaux(t, temps) {
  const y0 = CEI[1] + 8, cyc = temps % 6; let gagne = cyc > 2.6 && cyc < 5.4;
  for (let i = 0; i < 3; i++) {
    const arret = 1.2 + i * .6, off = cyc < arret ? (temps * (150 + i * 20)) | 0 : cyc < arret + .16 ? 3 : 0, x0 = ROUL[i];
    for (let y = 0; y < 28; y++) { const o = ((y - off) % 84 + 84) % 84 * 31, k = y < 2 || y > 25 ? .55 : y < 5 || y > 22 ? .25 : 0, r = (y0 + y) * t.l + x0; for (let x = 0; x < 31; x++) t.px[r + x] = k ? mix(bande.px[o + x], T(NUIT, .4), k) : bande.px[o + x]; }
  }
  const [x, y, l] = CEI; if (gagne && Math.floor(temps * 6) & 1) { t.rect(x + l - 18, y - 9, 8, 6, hx('#ffd0c0')); halo(t, x + l - 14, y - 6, 16, hx('#ff5a48'), .6); }
  for (let k = 0; k < 14; k++) { const on = (k + Math.floor(temps * 8)) % (gagne ? 2 : 4) === 0; t.rect(x + 18 + k * 8, y + 3, 3, 2, on ? BL : T(DORE, .3)); t.rect(x + 18 + k * 8, y + 40, 3, 2, on ? T(DORE, .3) : OC); }
}
function poing(t) {
  berceau(t, 3614, 3806, 294, 328);
  for (const [a, b] of [[3650, 3690], [3738, 3780]]) plaque(t, [[a + 6, 268], [b - 6, 268], [b, 300], [a, 300]], ARM, { v: .7, b: 4 });
  // le manchon : anneaux d'or, coque blanche, verre cyan
  plaque(t, [[3618, 196], [3632, 188], [3632, 276], [3618, 268]], NUIT, { v: .3, b: 3 });
  for (let k = 0; k < 3; k++) piece(t, [[3626 + k * 6, 187 - k * 2], [3633 + k * 6, 187 - k * 2], [3633 + k * 6, 277 + k * 2], [3626 + k * 6, 277 + k * 2]], DORE, { r: 5, amb: .3, bord: NOIR, detail: (x, y) => -(y - 180) * .004 });
  plaque(t, [[3645, 184], [3690, 176], [3702, 196], [3702, 262], [3686, 282], [3645, 278]], ARM, { v: .84, b: 6, fac: [[3670, 232, .1, 1, -.2], [3684, 200, 1, .1, -.1]] });
  plaque(t, [[3651, 206], [3688, 202], [3688, 244], [3651, 246]], CYAN, { v: .6, b: 4, fac: [[3668, 226, .8, .6, -.14]] }); for (let k = 0; k < 7; k++) trait(t, 3656 + k + (k > 4 ? 5 : 0), 242, 3674 + k + (k > 4 ? 5 : 0), 206, T(CYAN, .95));
  // le dos de la main, puis quatre doigts repliés, chacun en trois facettes
  plaque(t, [[3692, 188], [3716, 174], [3736, 178], [3736, 278], [3712, 284], [3694, 268]], BLEU, { v: .5, b: 6, fac: [[3710, 236, .1, 1, -.18]] });
  for (let i = 3; i >= 0; i--) {
    const x = 3720 + i * 20, a = 178 + i * 5, z = 280 - i * 6, q = .04 * i;
    plaque(t, [[x + 1, a + 6], [x + 7, a], [x + 19, a + 1], [x + 23, a + 9], [x + 23, a + 38], [x, a + 40]], BLEU, { v: .7 - q, b: 5, k: .36 });
    plaque(t, [[x, a + 40], [x + 23, a + 38], [x + 22, a + 68 - i * 2], [x, a + 70 - i * 2]], BLEU, { v: .52 - q, b: 5, k: .34 });
    plaque(t, [[x, a + 70 - i * 2], [x + 22, a + 68 - i * 2], [x + 18, z], [x + 3, z + 2]], BLEU, { v: .32 - q * .6, b: 4, k: .28 });
    t.rect(x + 7, a + 10, 9, 3, T(BLEU, .96)); t.rect(x + 5, a + 13, 3, 12, T(BLEU, .86));
  }
  // le pouce, en travers
  plaque(t, [[3694, 214], [3716, 200], [3744, 208], [3764, 226], [3760, 248], [3740, 254], [3716, 244], [3698, 240]], BLEU, { v: .78, b: 7, k: .36, fac: [[3736, 236, .3, .95, -.16]] });
  poly(t, [[3706, 215], [3718, 208], [3738, 214], [3732, 219], [3716, 217]], T(BLEU, .98));
  // les deux bobines Tesla
  for (const [x, y] of [[3666, 176], [3692, 172]]) { for (let k = 0; k < 4; k++) { t.rect(x - 6 + k, y - k * 4, 13 - k * 2, 4, NOIR); t.rect(x - 5 + k, y - k * 4, 11 - k * 2, 3, T(DORE, .5)); t.hl(x - 5 + k, x + 2, y - k * 4, OC); } rotule(t, x, y - 17, 4, CYAN, NOIR); }
}
function eclair(t, x0, y0, x1, y1, g, amp) { let px = x0, py = y0; const n = 7; for (let i = 1; i <= n; i++) { const u = i / n, k = i === n ? 0 : (hacher(i, g, 45) - .5) * amp, x = x0 + (x1 - x0) * u + k * .4, y = y0 + (y1 - y0) * u + k; trait(t, px, py, x, y, CY, 3); trait(t, px, py, x, y, CYC); px = x; py = y; } }
function arcs(t, temps) {
  const g = Math.floor(temps * 14), c = temps % 2.6;
  eclair(t, 3666, 158, 3692, 154, g, 9);
  if (c < .5 || (c > 1.3 && c < 1.55)) { eclair(t, 3692, 155, 3784, 196, g + 50, 26); halo(t, 3784, 198, 14, CY, .6); }
  if (c > .8 && c < 1.2) { eclair(t, 3700, 270, 3790, 262, g + 90, 22); halo(t, 3790, 262, 12, CY, .5); }
  halo(t, 3666, 159, 10 + (g & 1) * 2, CY, .5); halo(t, 3692, 155, 10 + ((g + 1) & 1) * 2, CY, .5);
}
// le bras soudeur, pendu au portique, qui reprend le bandeau du beffroi
function brasSoudeur(t, temps) {
  const a = Math.sin(temps * .5) * .5 + Math.sin(temps * 1.3) * .14, x0 = 3246, y0 = 100, x1 = x0 + 14, y1 = 150 + a * 6, x2 = 3230 + a * 5, y2 = 198 + a * 14;
  barreau(t, x0, y0, x1, y1, 6, 5, ORAN, NOIR); barreau(t, x1, y1, x2, y2, 5, 3, ORAN, NOIR); rotule(t, x0, y0 + 2, 8, ACIER, NOIR); rotule(t, x1, y1, 7, ACIER, NOIR); barreau(t, x2, y2, x2 - 5, y2 + 9, 2, 1, ACIER, NOIR);
  const k = gerbe(t, x2 - 6, y2 + 11, temps, 5, { per: 1.7, n: 14, v: 80 }); if (k || (temps % 1.7) < .5) halo(t, x2 - 6, y2 + 11, 9, hx('#a0e8ff'), .7);
}
function portique(t) {
  plaque(t, [[2922, 101], [3838, 101], [3838, 111], [2922, 111]], ARM, { v: .84, b: 3 }); rectF(t, 2922, 104, 916, 3, (x, y) => T(ROSE, .74 - (y - 104) * .1));
  for (const x of [2950, 3072, 3246, 3327, 3508, 3662, 3760]) { plaque(t, [[x - 11, 97], [x + 11, 97], [x + 8, 114], [x - 8, 114]], DORE, { v: .6, b: 3, k: .36 }); boulon(t, x, 105, ACIER); }
}
function hangar(t) {
  rectF(t, 2880, PLAF, L - 2880, SOL - PLAF, (x, y) => T(ARM, .7 - (y - PLAF) * .0008));
  // les plaques du haut, qui portent les photos, puis les baies creusées
  for (let i = 0; i < 6; i++) { const a = 2922 + i * 153; plaque(t, [[a, 56], [a + 153, 56], [a + 153, 100], [a, 100]], ARM, { v: .66, b: 4, fac: [[a + 90, 80, .7, .7, -.08]] }); }
  corniche(t, 2920, L);
  for (const [a, b] of BAIES) niche(t, a, b);
  for (const x of [3095, 3245, 3409, 3605]) { luisant(t, x - 3, x + 3, 150); luisant(t, x - 3, x + 3, 200); t.rect(x - 2, 212, 5, 40, T(ROSE, .6)); t.vl(x - 2, 212, 251, T(ROSE, .84)); }
  rectF(t, 2920, 291, L - 2920, 5, (x, y) => y === 291 || y === 295 ? NOIR : (x % 40 < 26 && y === 293 ? CYC : T(ARM, .3)));
  // le fond du torse, à droite
  plaque(t, [[3812, 40], [3840, 40], [3840, 296], [3812, 296]], ARM, { v: .5, b: 5 }); for (let y = 60; y < 290; y += 38) { t.rect(3820, y, 14, 4, T(NUIT, .2)); boulon(t, 3826, y + 18); }
  portique(t);
  for (let i = 0; i < 8; i++) photo(t, i, 2970 + i * 112);
  // câbles qui relient les baies
  for (const [a, b, c, d, e, R] of [[3088, 122, 3112, 120, 30, ROSE], [3228, 262, 3262, 250, 26, CYAN], [3392, 130, 3440, 126, 36, VERT], [3590, 240, 3626, 226, 34, ROSE], [3590, 132, 3650, 130, 26, CYAN]]) cable(t, a, b, c, d, e, [T(R, .8), T(R, .5), NOIR], 4);
}
// marquages au sol du hangar : l'aire de dépose, un disque peint, rose et cyan
function aire(t) {
  const cx = 3400, cy = 446, rx = 190, ry = 52;
  for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry), i = y * t.l + x; if (d > 1 || fbm(x * .07, y * .16, 2, 87) < .3) continue; let c = 0, k = .55;
    if (d > .93) c = BL; else if (d > .84 && d < .91) c = RO; else if (d < .5 && d > .45) c = CY; else if (d < .84 && d > .5) { const a = Math.atan2((y - cy) / ry, (x - cx) / rx) / TAU * 12; if (((a % 1) + 1) % 1 < .12) { c = OC; k = .4; } }
    if (c) t.px[i] = mix(t.px[i], c, k);
  }
  texteC(t, 'ZORD', cx, cy - 9, mix(T(SOLR, .5), BL, .6), 4);
}

// Les tôles bleu nuit d'un meuble d'origine, repeintes en blindage : ton pour ton
const TM = new Map(['m0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7'].map((n, i) => [A.C[n], [.08, .24, .38, .48, .57, .68, .8, .92][i]]));
function metalBlanc(t, x0, y0, x1, y1, k = 1) { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * t.l + x, v = TM.get(t.px[i]); if (v !== undefined) t.px[i] = mix(T(ARM, v * k), T(NUIT, .5), .12); } }
// L'ombre portée des meubles sur la coque blanche : vers la droite et le bas
function ombresMur(t, nu) {
  const px = t.px, l = t.l, M = new Uint8Array(l * SOL);
  for (let i = PLAF * l; i < l * SOL; i++) if (px[i] !== nu[i]) M[i] = 1;
  const libre = (x, y) => x > 2676 || x < 604 || (x > 640 && x < 722 && y > 226);
  for (let y = SOL - 1; y > PLAF + 8; y--) for (let x = 604; x < 2676; x++) { const i = y * l + x; if (px[i] !== nu[i] || libre(x, y)) continue; const a = M[i - 4 * l - 5], b = M[i - 7 * l - 10]; if (a || b) px[i] = mix(px[i], T(NUIT, .25), a && b ? .5 : .32); }
}

// ---- L'ASSEMBLAGE --------------------------------------------------------------------------------
let FOND = null, FONDG = null, FEUX = null, OR = null;
function habitacle() {
  const t = new Toile(L0, H);
  for (const [a, b, g] of [[600, 940, 10], [980, 1900, 20], [1940, 2628, 40], [2668, 2880, 60]]) mur(t, a, b, g);
  visiere(t); autel(t);
  sol(t, 0, 936); parquet(t, 984, 1896); sol(t, 1944, 2624); caillebotis(t, 2674, L0); for (const [a, b] of A.SEUILS) seuil(t, a, b);
  plafond(t, 0, L0);
  for (let i = 0; i < 3; i++) cloison(t, CLOISONS[i]);
  const garde = new Uint32Array(VL * VH); for (let y = 0; y < VH; y++) for (let x = 0; x < VL; x++) garde[y * VL + x] = t.px[(VY + y) * L0 + VX + x];
  eclairer(t, 0, 0, L0, H);
  for (let y = 0; y < VH; y++) for (let x = 0; x < VL; x++) if (VITRE[y * VL + x]) t.px[(VY + y) * L0 + VX + x] = garde[y * VL + x];
  const nu = t.px.slice();
  for (const [cx, y, l] of [[860, 135, 44], [1842, 138, 46], [2030, 92, 50], [2134, 128, 50]]) { const b = y + (l === 44 ? 19 : 13); for (const s of [-1, 1]) t.vl(cx + s * (l >> 1), y - 8, y, NOIR); plaque(t, boiteP(cx - (l >> 1) - 6, y, cx + (l >> 1) + 6, b, 3), NUIT, { v: .2, b: 2, bord: T(DORE, .5) }); }
  plaque(t, boiteP(2380, 80, 2462, 112, 5), NUIT, { v: .3, b: 2, bord: T(ARM, .3) });
  plaque(t, boiteP(628, 222, 732, 284, 9), ARM, { v: .56, b: 4 }); plaque(t, boiteP(635, 228, 725, 279, 7), NUIT, { v: .24, b: 2 }); for (let x = 644; x < 722; x += 12) t.vl(x, 231, 276, T(NUIT, .36)); for (let y = 238; y < 276; y += 10) t.hl(638, 722, y, T(NUIT, .36));
  // les meubles d'origine, sous une lumière plus claire
  A.viderListes(); A.construireLumiere([.44, .48, .64], [.4, .43, .58], A.LUMS);
  A.halos(false);
  A.peindreMurCockpit(t); A.peindreConsole(t); facade(t); A.peindreDeco(t); A.peindrePanneau(t); A.peindreRatelier(t); A.peindreCaisses(t); A.peindreSous(t); A.peindreMurNom(t); A.peindreTrophees(t);
  for (const x of [1300, 1580]) A.peindreSuspension(t, x);
  A.peindreCuisine(t); A.peindreGardeRobe(t); A.peindreCasier(t); for (const P of A.PORTES) A.peindrePorte(t, P); A.peindreInfirmerie(t); A.peindreMoteurs(t);
  A.halos(true);
  texte(t, 'INFIRMERIE', 2416, 94, CYC, 1, T(CYAN, .2));
  metalBlanc(t, 2094, 128, 2176, 326); metalBlanc(t, 2700, 50, 2858, 350); metalBlanc(t, 56, 244, 568, 274, .78);
  ombresMur(t, nu); reflets(t, nu, 0, 2670);
  // les halos fixes, en paliers francs plutôt qu'en trame
  for (const x of [1300, 1580]) { ajout(t, x, 82, 80, 41, hx('#ff9a30'), .14, 12); ajout(t, x, 102, 30, 19, hx('#ffd080'), .26, 6); }
  ajout(t, 1743, 204, 76, 44, hx('#ffb040'), .3, 10); ajout(t, 864, 284, 40, 30, hx('#ff5ab0'), .3, 8); ajout(t, 2782, 184, 120, 170, hx('#d040d0'), .16, 12);
  A.logoSol(t, 1440, 466);
  siege(t, 210, 1); siege(t, 400, 2); A.peindreTable(t); metalBlanc(t, 612, 362, 748, 424); A.peindreCanape(t);
  // la chaleur du cœur, posée sur tout ce qui l'entoure
  ajout(t, COEUR[0], 264, 96, 22, hx('#ffa030'), .2, 12); ajout(t, LUMIERE[0], 352, 130, 46, hx('#ffa030'), .2, 16);
  return t;
}
function peindreFond() {
  carte(); A.texturePlanete(); A.preparerGlobe();
  const t = habitacle(); FOND = t;
  PLANETE = A.disque(PLA.x, PLA.y, PLA.r, (x, y) => vitre(x, y) > 0);
  SMONDES = MONDES.map(m => monde(m[3], m[2]));
  const R = []; for (let y = 0; y < VH; y++) for (let x = 0; x < VL; x++) if (VITRE[y * VL + x] === 2) R.push((VY + y) * L0 + VX + x); REFLETS = Int32Array.from(R);
  SOUFFLE = lampe(t, c => { ajout(c, COEUR[0], COEUR[1], 78, 92, hx('#ffa62c'), .42, 9); ajout(c, COEUR[0], COEUR[1], 38, 44, hx('#ffc860'), .3, 6); ajout(c, COEUR[0], 264, 70, 20, hx('#ffa62c'), .2, 12); ajout(c, LUMIERE[0], 350, 100, 36, hx('#ffa62c'), .18, 16); });
  // le hangar, dans la grande toile
  const g = new Toile(L, H); for (let y = 0; y < H; y++) g.px.set(t.px.subarray(y * L0, (y + 1) * L0), y * L);
  hangar(g); sol(g, 2920, L); aire(g); seuil(g, 2872, 2920); plafond(g, 2880, L); pont(g, 0, L);
  // le bout de l'ancienne coque devient un mur, puis la cloison
  mur2(g); cloison(g, CLOISONS[3]);
  eclairer(g, 2860, 0, L, COUPE);
  // les machines ont leur propre modelé : on les pose dans la lumière, pas dessous
  const nu = g.px.slice();
  fenetre(g); beffroi(g); cloche(g); servante(g); disqueGeant(g); ceinture(g); poing(g); coffre(g);
  reflets(g, nu, 2924, L);
  FEUX = lampe(g, c => { ajout(c, 3166, 240, 74, 50, hx('#ff4aa2'), .4); ajout(c, 3166, 330, 70, 22, hx('#ff4aa2'), .3); });
  OR = lampe(g, c => { ajout(c, NX, NB - 80, 90, 34, hx('#ffb030'), .3); ajout(c, NX, NB + 8, 100, 24, hx('#ffa030'), .22); });
  FONDG = g;
}
function mur2(t) { plaque(t, [[2860, 40], [2882, 40], [2882, 296], [2860, 296]], ARM, { v: .5, b: 4 }); }
function aiguilles(t, temps) { for (const [cx, cy, rx, ry] of CAD) for (const [l, v, e] of [[.5, .05, 3], [.74, .6, 2]]) { const a = temps * v - 1.2; trait(t, cx, cy, cx + Math.cos(a) * rx * l, cy + Math.sin(a) * ry * l, NOIR, rx > 10 ? e : 1); } }

export function creer() {
  if (!FONDG) peindreFond();
  const t = new Toile(L0, H), g = new Toile(L, H);
  // tout ce qui bouge tient entre ces deux lignes : le reste n'est copié qu'une fois
  const Y0 = 40, Y1 = 420;
  g.copier(FONDG); t.copier(FOND);
  function image(temps) {
    t.px.set(FOND.px.subarray(Y0 * L0, Y1 * L0), Y0 * L0);
    espace(t, temps); A.animer(t, temps); coeurAnime(t, temps);
    for (let y = Y0; y < Y1; y++) { g.px.set(t.px.subarray(y * L0, y * L0 + 2858), y * L); g.px.set(FONDG.px.subarray(y * L + 2858, (y + 1) * L), y * L + 2858); }
    // le hangar
    const k = .5 + .3 * Math.sin(temps * 9) * Math.sin(temps * 5.3) + .2 * Math.sin(temps * 2);
    FEUX.poser(g, .5 + k * .5);
    flamme(g, 3148, 270, 13, 58, temps, 1, FEUR); flamme(g, 3175, 270, 13, 62, temps, 2, FEUR); flamme(g, 3208, 270, 9, 54, temps, 3, FEUR);
    aiguilles(g, temps); disqueTourne(g, temps); galets(g, temps); rouleaux(g, temps); arcs(g, temps); brasSoudeur(g, temps);
    OR.poser(g, .55 + .45 * Math.sin(temps * 2.3));
    for (let i = 0; i < 7; i++) { const n = temps * .7 + i / 7, p = n % 1, q = Math.floor(n); if (p > .4) continue; const x = NX - 50 + Math.round(hacher(i, q, 66) * 104), y = NB - 92 + Math.round(hacher(i, q, 67) * (i < 4 ? 30 : 96)), r = p < .12 || p > .28 ? 1 : 3; for (let d = -r; d <= r; d++) { g.pt(x + d, y, OC); g.pt(x, y + d, OC); } g.pt(x, y, BL); }
    for (let i = 0; i < 9; i++) { const s = Math.sin(temps * (1 + hacher(i, 3, 68) * 2) + i); if (s > .2) { const x = 2958 + Math.round(hacher(i, 1, 68) * 104), y = 132 + Math.round(hacher(i, 2, 68) * 48); g.pt(x, y, BL); if (s > .8) { g.pt(x + 1, y, CY); g.pt(x - 1, y, CY); g.pt(x, y + 1, CY); g.pt(x, y - 1, CY); } } }
    return g;
  }
  return { image };
}
