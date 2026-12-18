// ---------------------------------------------------------------------------
// DANS LA BORNE — chapitre 8, salle 3. On est tombé dans un vieux jeu de
// plateforme 8 bits, vu de haut : un chemin de dalles au-dessus du VIDE.
//
// LUMIÈRE (déclarée d'abord) : aucune ombre portée, comme dans les vieilles
// consoles : un ciel bleu plat, des aplats francs, quatre couleurs par objet.
// Seul le vide, sous les dalles, a de la profondeur (une grille qui fuit).
//
// MATIÈRES : briques orange à joints noirs, dalles-pièges beiges qui se
// fendent puis tombent, tuyaux verts, blocs « ? », nuages et collines en
// aplats, drapeau d'arrivée.
//
// CE QUI BOUGE (toujours en aplats, en gros pixels) : les nuages qui
// glissent, les collines qui clignent des yeux, les blocs « ? » qui sautent
// et crachent une pièce, LE VIDE qui fuit en profondeur (deux grilles qui
// défilent à des vitesses différentes, des étoiles qui scintillent, des
// éclats de dalles qui tombent au loin en rapetissant), le drapeau du
// château, les pièces, les dalles qui tremblent puis tombent.
//
// Le chemin : départ en briques (colonnes 0-1), arrivée en briques (12-13),
// entre les deux des dalles solides « S » et des dalles qui tombent « C ».
// Un tuyau mène du départ à l'îlot du milieu. ETAT.dalles est tenu par le
// script du chapitre : 0 posée, 1 qui tremble, 2 qui tombe, 3 tombée.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, texte, halo, forme, remplir, carreBloc, Toile, hacher } from './oublie.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];
const SOL = 250;
export const CASE = { x0: 50, y0: 264, l: 62, h: 46, cols: 14, rangs: 7 };
const PLAN = [
  'SCSS SCSCS',
  'C CSCS SCC',
  'SSC SCCS S',
  'S CSSC SCS',
  'SCS CSSC S',
  'CS SCS CSS',
  'SSCS SCSCC',
];
export const TUYAUX = [{ c: 1, r: 1, vers: 1 }, { c: 4, r: 3, vers: 0 }];
export const ETAT = { dalles: [], t: 0 };
for (let r = 0; r < CASE.rangs; r++) for (let i = 0; i < 10; i++) {
  const k = PLAN[r][i];
  if (k !== ' ') ETAT.dalles.push({ c: i + 2, r, type: k, etat: 0, t: 0 });
}
// La case sous un point du décor : 'sol' (départ, arrivée, dalle posée), ou null (le vide)
export function caseDe(xd, yd) {
  const c = Math.floor((xd - CASE.x0) / CASE.l), r = Math.floor((yd - CASE.y0) / CASE.h);
  if (r < 0) return { sol: true };
  if (c <= 1 || c >= 12) return { sol: true, c, r };
  if (r >= CASE.rangs) return null;
  const d = ETAT.dalles.find(d => d.c === c && d.r === r);
  return d && d.etat < 2 ? { sol: true, dalle: d, c, r } : null;
}
export const centreCase = (c, r) => [CASE.x0 + c * CASE.l + CASE.l / 2, CASE.y0 + r * CASE.h + CASE.h / 2];

function peindreCiel(t) {
  remplir(t, 0, 0, W, SOL, () => C.b3);
  // (les nuages glissent : ils sont dessinés à l'image)
  // les collines vertes, rondes, avec leurs yeux de buisson
  for (const [cx, r] of [[180, 90], [560, 60], [760, 110]]) {
    forme(t, cx - r, SOL - r * .8, cx + r, SOL, (x, y) => (Math.hypot((x - cx) / r, (y - SOL) / (r * .8)) < 1 ? (((x + y) >> 3) % 5 === 0 ? C.e1 : C.e2) : 0), C.k);
    t.rect(cx - 6, SOL - r * .5, 3, 8, C.k); t.rect(cx + 4, SOL - r * .5, 3, 8, C.k);
  }
  // une rangée de briques au fond, des blocs « ? », un château au bout
  for (let x = 0; x < W; x += 16) for (let y = SOL - 32; y < SOL; y += 8) brique(t, x + ((y >> 3) & 1) * 8, y, 16, 8);
  for (const x of [260, 300, 340, 620]) { blocQ(t, x, SOL - 80); }
  forme(t, 840, 110, 940, SOL, (x, y) => ((y - 110) % 12 === 0 || (x - 840 + ((y - 110) / 12 | 0) * 6) % 12 === 0 ? C.i1 : C.i2), C.k);
  for (let x = 840; x < 940; x += 20) t.rect(x, 96, 12, 14, C.i2);
  forme(t, 876, 196, 904, SOL, () => C.k);
}
const NUAGES = [[120, 40, 3, 6], [420, 70, 2, 9], [700, 34, 4, 4], [880, 90, 2, 7]];
function nuage(t, cx, cy, n) {
  cx = Math.round(cx);
  forme(t, cx - n * 16, cy - 10, cx + n * 16, cy + 12, (x, y) => {
    const bosse = Math.sin((x - cx) / 16 * Math.PI) * 6;
    return y > cy - 6 - Math.abs(bosse) ? (y > cy + 6 ? C.b4 : C.w) : 0;
  }, C.b2);
}
function brique(t, x, y, l, h) { t.rect(x, y, l, h, C.k); t.rect(x + 1, y + 1, l - 2, h - 2, C.i2); t.rect(x + 1, y + 1, l - 2, 1, C.i3); }
function blocQ(t, x, y, vide = false) {
  t.rect(x, y, 24, 24, C.k); t.rect(x + 1, y + 1, 22, 22, vide ? C.i1 : C.j2);
  t.rect(x + 1, y + 1, 22, 2, vide ? C.i2 : C.j3);
  for (const [a, b] of [[3, 3], [19, 3], [3, 19], [19, 19]]) t.rect(x + a, y + b, 2, 2, C.k);
  if (!vide) texte(t, '?', x + 9, y + 7, C.i1, 2);
}
function peindreSol(t) {
  // LE VIDE (redessiné à chaque image : il défile en profondeur)
  vide(t, 0);
  // le départ et l'arrivée : du sol en briques
  for (const [c0, c1] of [[0, 2], [12, 14]]) {
    const x0 = CASE.x0 + c0 * CASE.l - (c0 ? 0 : CASE.x0), x1 = c1 === 14 ? W : CASE.x0 + c1 * CASE.l;
    for (let y = SOL; y < H; y += 12) for (let x = x0 - ((y / 12 | 0) & 1) * 12; x < x1; x += 24) brique(t, Math.max(x0, x), y, Math.min(24, x1 - Math.max(x0, x)), 12);
    // le bord qui tombe dans le vide
    t.vl(c0 ? x0 : x1 - 1, SOL, H, C.k);
  }
  // des buissons sur les briques, le panneau du départ « 1-1 »
  for (const [x, y] of [[20, 300], [70, 560], [880, 330], [930, 570]]) forme(t, x - 18, y - 12, x + 18, y + 4, (a, b) => (Math.min(Math.hypot((a - x + 8) / 10, (b - y + 2) / 9), Math.hypot((a - x - 8) / 10, (b - y + 2) / 9), Math.hypot((a - x) / 9, (b - y + 6) / 9)) < 1 ? (b < y - 6 ? C.e3 : C.e2) : 0), C.k);
  forme(t, 60, 262, 108, 290, () => C.i3, C.k); t.rect(82, 290, 4, 22, C.i1); texte(t, '1-1', 70, 270, C.k, 3);
  // le drapeau d'arrivée
  t.rect(892, 270, 3, 150, C.e1); forme(t, 886, 262, 900, 276, () => C.e3);
}
// LE VIDE : un bleu nuit, deux grilles qui fuient vers le bas à des vitesses
// différentes (la lointaine, sombre et lente ; la proche, plus claire), des
// étoiles qui scintillent. Les cases du vide font 3 px au moins : l'écran
// passe en gros pixels.
const VX0 = CASE.x0 + 2 * CASE.l, VX1 = CASE.x0 + 12 * CASE.l;
const ETOILES = [];
for (let i = 0; i < 150; i++) ETOILES.push([Math.floor(hacher(i, 1, 831) * W), SOL + 4 + Math.floor(hacher(i, 2, 831) * (H - SOL - 8))]);
function vide(t, temps, x0 = 0, x1 = W) {
  const d1 = temps * 10, d2 = temps * 26, px = t.px;
  for (let y = SOL; y < H; y++) {
    const p = (y - SOL) / (H - SOL), ech = 1.2 - p * .5, r = y * W;
    const v1 = ((((y - SOL) * (1.5 - p) * .6 + d1) % 30) + 30) % 30 < 1.4, v2 = ((((y - SOL) * (1.5 - p) + d2) % 40) + 40) % 40 < 2.4;
    const proche = p > .3 ? C.u3 : C.u2;
    px.fill(v2 ? proche : v1 ? C.u1 : C.u0, r + x0, r + x1);
    if (v2) continue;
    // les lignes qui fuient : la grille lointaine (pas de 50) puis la proche (pas de 40)
    for (const [pas, l, c] of [[50, 2.4, C.u1], [40, 2.4, proche]]) {
      const k0 = Math.ceil(((x0 - 480) * ech + 480 - pas) / pas), k1 = Math.floor(((x1 - 480) * ech + 480) / pas);
      for (let k = k0; k <= k1; k++) {
        const a = Math.max(x0, Math.ceil(480 + (k * pas - 480) / ech)), b = Math.min(x1, Math.ceil(480 + (k * pas + l - 480) / ech));
        if (b > a) px.fill(c, r + a, r + b);
      }
    }
  }
  // les étoiles, qui scintillent
  const sc = Math.floor(temps * 2);
  for (const [x, y] of ETOILES) if (x >= x0 && x < x1 && px[y * W + x] === C.u0) { const c = hacher(x, y + sc, 832) > .4 ? C.u6 : C.u3; t.rect(x, y, 2, 2, c); }
}
// des éclats de dalles qui tombent très loin dans le vide, en rapetissant
function eclats(t, temps) {
  for (let i = 0; i < 7; i++) {
    const per = 3 + hacher(i, 1, 833) * 2, q = ((temps + hacher(i, 2, 833) * per) % per) / per;
    const x0 = VX0 + 30 + hacher(i, 3, 833) * (VX1 - VX0 - 60), y = SOL + 20 + q * 300, s = Math.max(1, Math.round((1 - q) * 6));
    const x = Math.round(x0 + (x0 - 480) * q * .3);
    t.rect(x, Math.round(y), s * 2, s, (i & 1) ? C.j1 : C.i1);
  }
}
let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  peindreSol(t);
  FOND = t;
}
function dalle(t, d, temps) {
  let [cx, cy] = centreCase(d.c, d.r);
  if (d.etat === 3) return;
  let k = 1;
  if (d.etat === 1) cx += (Math.floor(temps * 40) & 1) ? 1 : -1;
  if (d.etat === 2) k = Math.max(0, 1 - d.t / .5);
  const l = Math.round((CASE.l - 4) * k), h = Math.round((CASE.h - 4) * k), x = Math.round(cx - l / 2), y = Math.round(cy - h / 2) + (d.etat === 2 ? Math.round(d.t * 30) : 0);
  if (l < 4) return;
  // l'ombre portée dans le vide (la profondeur)
  t.rect(x + 4, y + h, l, 6, C.k);
  if (d.type === 'S') {
    for (let yy = 0; yy < h; yy += 12) for (let xx = -((yy / 12 | 0) & 1) * 12; xx < l; xx += 24) brique(t, x + Math.max(0, xx), y + yy, Math.min(24, l - Math.max(0, xx)), Math.min(12, h - yy));
    t.rect(x, y, l, 2, C.i3);
  } else {
    t.rect(x, y, l, h, C.k); t.rect(x + 1, y + 1, l - 2, h - 2, d.etat ? C.j2 : C.j3);
    t.rect(x + 1, y + h - 4, l - 2, 3, C.j1);
    for (let k2 = 0; k2 < 4; k2++) t.rect(x + 6 + k2 * (l - 14) / 3, y + 6, 2, 2, C.j1);
    // une fissure toujours visible : la dalle beige est fragile
    t.ligne(x + l * .3, y + 3, x + l * .45, y + h * .5, C.i1); t.ligne(x + l * .45, y + h * .5, x + l * .38, y + h - 5, C.i1);
    if (d.etat === 1) { t.rect(x + l / 2 - 2, y - 18, 5, 11, C.r2); t.rect(x + l / 2 - 2, y - 5, 5, 4, C.r2); }
    if (d.etat === 1) for (let k2 = 0; k2 < 5; k2++) t.ligne(x + l / 2 + (k2 - 2) * 6, y + 4, x + l / 2 + (k2 - 2) * 9 + (k2 & 1 ? 6 : -6), y + h - 6, C.i1);
  }
}
function tuyau(t, c, r, temps) {
  const [cx, cy] = centreCase(c, r);
  forme(t, cx - 18, cy - 30, cx + 18, cy + 6, (x, y) => {
    const u = (x - cx + 18) / 36;
    if (y < cy - 20) return u < .18 ? C.e4 : u > .8 ? C.e1 : C.e3;
    return x < cx - 14 || x > cx + 14 ? 0 : (u < .22 ? C.e4 : u > .76 ? C.e1 : C.e2);
  });
  t.rect(cx - 13, cy - 28, 26, 6, C.k);
  halo(t, cx, cy - 26, 26, C.e4, .12 + .08 * Math.sin(temps * 4));
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    vide(t, temps, VX0, VX1);
    eclats(t, temps);
    // les nuages glissent ; ils repassent derrière les collines et les briques
    for (const [cx, cy, n, v] of NUAGES) { const x = ((cx + temps * v) % (W + 160) + W + 160) % (W + 160) - 80; nuage(t, x, cy, n); }
    for (let i = 0; i < W * (SOL - 50); i++) if (FOND.px[i] !== C.b3) t.px[i] = FOND.px[i];
    // les collines clignent des yeux
    for (const [cx, r] of [[180, 90], [560, 60], [760, 110]]) if ((temps + cx * .013) % 4 < .18) { t.rect(cx - 6, SOL - r * .5, 3, 8, C.e2); t.rect(cx + 4, SOL - r * .5, 3, 8, C.e2); t.rect(cx - 7, SOL - r * .5 + 4, 15, 2, C.k); }
    // les blocs « ? » sautent à tour de rôle et crachent une pièce
    [260, 300, 340, 620].forEach((x, i) => {
      const q = (temps * .5 + i * .27) % 1.6;
      if (q < .5) {
        const sb = Math.round(Math.sin(Math.min(1, q / .15) * Math.PI) * 6);
        if (q < .15) { t.rect(x, SOL - 80 - 8, 24, 32, C.b3); blocQ(t, x, SOL - 80 - sb, false); }
        const cy = SOL - 92 - Math.sin(q / .5 * Math.PI) * 40, l = Math.max(1, Math.round(Math.abs(Math.cos(temps * 12)) * 5));
        t.rect(x + 12 - l - 1, Math.round(cy) - 7, l * 2 + 2, 14, C.k); t.rect(x + 12 - l, Math.round(cy) - 6, l * 2, 12, C.j2);
      } else if ((Math.floor(temps * 3) + x) % 4 === 0) blocQ(t, x, SOL - 80, false);   // le point d'interrogation qui tourne
    });
    // le fanion du château
    { const o = Math.round(Math.sin(temps * 5) * 2); t.rect(888, 70, 2, 26, C.k); forme(t, 890, 70 + o, 906, 80 - o, (x, y) => (x - 890 < (10 - Math.abs(y - 75)) * 1.6 ? C.w : 0), C.k); }
    const tri = [...ETAT.dalles].sort((a, b) => a.r - b.r);
    for (const d of tri) dalle(t, d, temps);
    for (const p of TUYAUX) tuyau(t, p.c, p.r, temps);
    // des pièces qui tournent au-dessus des dalles solides
    ETAT.dalles.forEach((d, i) => {
      if (d.type !== 'S' || i % 2 || d.etat > 1) return;
      const [cx, cy] = centreCase(d.c, d.r), l = Math.max(1, Math.round(Math.abs(Math.cos(temps * 4 + i)) * 5));
      const y = Math.round(cy - 24 + Math.sin(temps * 3 + i) * 2);
      t.rect(cx - l - 1, y - 7, l * 2 + 2, 14, C.k); t.rect(cx - l, y - 6, l * 2, 12, C.j2); if (l > 2) t.rect(cx - 1, y - 4, 2, 8, C.j3);
    });
    // le drapeau qui flotte
    const o = Math.round(Math.sin(temps * 6) * 2);
    forme(t, 870, 278 + o, 892, 294 - o, (x, y) => (x - 870 > (y - 278 - o) * .9 ? C.w : 0));
    void carreBloc;
    return t;
  }
  return { image };
}
void PAL; void H;
