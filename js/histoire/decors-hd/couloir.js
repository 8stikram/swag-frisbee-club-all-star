// ---------------------------------------------------------------------------
// LE COULOIR DORÉ de Neegy, en pixel art HD (salle 6 du chapitre 1).
//
// Le goût de Neegy : tout en or, rien de discret. Un papier peint damassé
// lie-de-vin à motifs d'or, une frise de guirlandes sous la corniche, cinq
// portes laquées aubergine aux moulures dorées, entre elles ses portraits
// dans des cadres à volutes (lui en buste d'or, lunettes noires, couronne…).
// Deux lustres à pampilles. Au sol un parquet en point de Hongrie ciré et un
// long chemin de tapis d'or qui file vers la double porte du bureau, tout au
// fond à droite, sous l'enseigne NEEGY.
//
// LUMIÈRE : les deux lustres (x = 210 et 570, y ≈ 34), très chauds, plus une
// rampe dorée au-dessus de chaque porte et la lueur de l'enseigne NEEGY. Les
// coins hauts restent dans la pénombre ; le parquet garde le reflet étiré
// des lustres.
//
// Ce qui bouge : les paillettes d'or qui flottent et tournoient, les
// pampilles des lustres qui scintillent, les bougies qui vacillent, l'enseigne
// NEEGY qui respire.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerDisque, balayerEllipse, glyphes3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
const SOL = 248;
const LUSTRES = [210, 570];
const LY = 46;
const PORTES = [30, 210, 390, 570, 750];
const TABLEAUX = [[120, 0], [300, 1], [480, 2], [660, 3]];
const FOND_PORTE = { x0: 870, x1: 950, y0: 90, y1: 240 };
const TAPIS = { y0: 380, y1: 450 };

const PAL = new Palette({
  k: '#0c0608',
  // Papier peint lie-de-vin
  v0: '#1a0812', v1: '#2a0e1c', v2: '#3e1628', v3: '#561e34', v4: '#722a40', v5: '#90404c',
  // Or
  j0: '#3a2408', j1: '#7a5210', j2: '#b07c1c', j3: '#e0aa30', j4: '#ffd86a', j5: '#fff4c0',
  // Laque aubergine des portes
  a0: '#140a10', a1: '#24121c', a2: '#381c2a', a3: '#4e2a3a', a4: '#6a3e4e',
  // Parquet
  b0: '#22120a', b1: '#3a1e0e', b2: '#542e14', b3: '#70401c', b4: '#8e5626', b5: '#b07034', b6: '#d09450',
  // Tapis d'or et sa bordure grenat
  o0: '#3e2806', o1: '#6a4812', o2: '#966a1e', o3: '#c0922c', o4: '#e2b848',
  r0: '#3a0810', r1: '#5e0e1a', r2: '#8a1a26',
  // Fonds des tableaux
  q0: '#0e2a30', q1: '#1a4a4e', n0: '#121636', n1: '#222a5e', e0: '#2a0e2e', e1: '#4a1e52',
  // Lumière
  y1: '#ffd86a', y2: '#fff2c4', w: '#ffffff'
});
const C = PAL.c;
const PAPIER = PAL.sous(['k', 'v0', 'v1', 'v2', 'v3', 'v4', 'v5']);
const OR = PAL.sous(['k', 'j0', 'j1', 'j2', 'j3', 'j4', 'j5']);
const LAQUE = PAL.sous(['k', 'a0', 'a1', 'a2', 'a3', 'a4']);
const BOIS = PAL.sous(['k', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6']);
const TAPISP = PAL.sous(['o0', 'o1', 'o2', 'o3', 'o4']);
const R_OR = [C.j0, C.j1, C.j3, C.j4, C.j5];

// La lumière sur le mur : les deux lustres, les rampes au-dessus des portes.
function lum(x, y) {
  let l = 0;
  for (const lx of LUSTRES) {
    const d = Math.hypot(x - lx, (y - LY) * 1.15);
    if (d < 190) l += (1 - d / 190) ** 2 * 1.1;
  }
  for (const px of PORTES) {
    const d = Math.hypot(x - px - 40, (y - 96) * 2);
    if (d < 60) l += (1 - d / 60) ** 2 * .35;
  }
  const d = Math.hypot(x - 910, (y - 74) * 1.4);
  if (d < 90) l += (1 - d / 90) ** 2 * .5;
  return Math.min(1.3, l);
}

function remplir(t, x0, y0, x1, y1, f) {
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(W, x1 | 0); y1 = Math.min(H, y1 | 0);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = f(x, y); if (c) t.px[y * W + x] = c; }
}
function bloc(t, x0, y0, x1, y1, R, contour = true) {
  remplir(t, x0, y0, x1, y1, (x, y) => {
    if (contour && (x === x0 || y === y0 || x === x1 - 1 || y === y1 - 1)) return R[0];
    const e = contour ? 1 : 0;
    if (y === y0 + e) return R[4];
    if (x === x0 + e) return R[3];
    if (y === y1 - 1 - e || x === x1 - 1 - e) return R[1];
    return R[2];
  });
}
function assombrir(t, x0, y0, x1, y1, k) {
  remplir(t, x0, y0, x1, y1, (x, y) => PAL.teinter(t.px[y * W + x], C.k, k, x, y));
}
function texte(t, s, cx, y, e, f) {
  const l = glyphes3x5(s, () => {});
  const x0 = Math.round(cx - l * e / 2);
  glyphes3x5(s, (gx, gy) => { for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) f(x0 + gx * e + i, y + gy * e + j, i, j); });
}
// Une forme d'or bombée : éclairée en haut à gauche, reflet blanc au sommet.
// Le monogramme N de Neegy, en traits de 2 px (la police 3×5 en fait un « n »).
function lettreN(t, x0, y0, l, h, c) {
  for (let y = y0; y < y0 + h; y++) {
    t.pt(x0, y, c); t.pt(x0 + 1, y, c); t.pt(x0 + l - 2, y, c); t.pt(x0 + l - 1, y, c);
    const x = Math.round(x0 + 1 + (y - y0) * (l - 3) / (h - 1));
    t.pt(x, y, c); t.pt(x + 1, y, c);
  }
}
function orBombe(nx, ny, x, y, gain = 1) {
  const q = 1 - nx * nx - ny * ny;
  if (q < 0) return 0;
  const nz = Math.sqrt(q);
  const l = Math.max(0, -.45 * nx - .55 * ny + .7 * nz) * gain;
  if (l > .97) return C.j5;
  return OR.tramer(60 + l * 200, 36 + l * 160, 8 + l * 60, x, y, 2.2);
}

// ---------------------------------------------------------------------------
// Le mur
// ---------------------------------------------------------------------------
function peindreMur(t) {
  // Le damas : un médaillon en losange fleuronné tous les 32×40, tracé par un
  // champ de distances ; l'or du motif est terni, le fond velouté.
  remplir(t, 0, 62, W, 200, (x, y) => {
    const l = lum(x, y);
    const cx = (x % 32) - 16, ry = ((y - 62 + (Math.floor(x / 32) % 2) * 20) % 40) - 20;
    const ax = Math.abs(cx), ay = Math.abs(ry);
    const losange = ax / 12 + ay / 17;
    const petale = Math.hypot(ax - 5, (ay - 9) * .9);
    let motif = (losange > .86 && losange < 1) || (petale > 2.4 && petale < 3.6) || (ax < 1 && ay < 5) || (ax + ay < 2.5);
    if (losange <= .86 && ay > 13 && ax < 2) motif = true;
    const n = (fbm(x * .04, y * .04, 3, 51) - .5) * .25;
    const f = (.32 + l * .95) * (1 + n);
    if (motif) return OR.tramer(118 * f, 82 * f, 32 * f, x, y, 2.4);
    const velours = ((x + y) & 1) ? 1.04 : .96;
    return PAPIER.tramer(110 * f * velours, 38 * f * velours, 56 * f * velours, x, y, 2.2);
  });
  // La corniche, la frise de guirlandes, la cimaise dorée.
  remplir(t, 0, 0, W, 62, (x, y) => {
    const l = lum(x, Math.max(y, 30));
    if (y < 4) return y === 3 ? C.v0 : C.k;
    if (y === 4) return C.j3;
    if (y < 7) return C.j1;
    if (y < 12) { const d = x % 7; return d < 4 ? (y === 7 ? C.j4 : d === 3 ? C.j0 : C.j2) : C.k; }
    if (y === 12) return C.j4;
    if (y < 15) return C.j1;
    if (y === 15) return C.k;
    if (y >= 56) return [C.k, C.j4, C.j3, C.j2, C.j1, C.k][y - 56];
    // la frise : des guirlandes en festons entre des rosettes
    const fx = x % 48, u = (fx - 24) / 24;
    const feston = 22 + (1 - u * u) * 16;
    const surFeston = Math.abs(y - feston) < 2.2 && fx > 3 && fx < 45;
    const rosette = Math.hypot(fx < 24 ? fx : fx - 48, y - 24);
    if (rosette < 4) return orBombe((fx < 24 ? fx : fx - 48) / 4, (y - 24) / 4, x, y, .3 + l);
    if (surFeston) return OR.tramer(140 * (.4 + l * .7), 100 * (.4 + l * .7), 34, x, y, 2);
    if (Math.abs(y - feston - 4) < 1.6 && (fx % 6) < 3 && fx > 8 && fx < 40) return C.j1;
    const f = .25 + l * .55;
    return PAPIER.tramer(80 * f, 28 * f, 42 * f, x, y, 2);
  });
  // Le soubassement : marbre noir veiné d'or, encadré de baguettes dorées.
  remplir(t, 0, 196, W, SOL, (x, y) => {
    if (y === 196) return C.k;
    if (y === 197) return C.j4;
    if (y === 198) return C.j2;
    if (y === 199) return C.k;
    if (y >= 234) return [C.k, C.j3, C.j1, C.k, C.a1, C.a1, C.a2, C.a1, C.a1, C.a0, C.a0, C.a0, C.a0, C.k][y - 234];
    const n = fbm(x * .03, y * .07, 3, 52);
    if (Math.abs(n - .5) < .01 && fbm(x * .015, y * .02, 2, 53) > .5) return C.j2;
    const l = .3 + lum(x, y) * .5;
    const pan = (x % 90) < 2 ? -.5 : 0;
    return LAQUE.tramer((50 + n * 30) * (l + pan), (24 + n * 18) * (l + pan), (34 + n * 20) * (l + pan), x, y, 2.4);
  });
}

// Une porte de chambre : chambranle doré, laque aubergine à deux panneaux,
// poignée d'or, rampe lumineuse au-dessus.
function porte(t, x) {
  const y0 = 104, y1 = 240, x1 = x + 80;
  assombrir(t, x - 12, y0 - 14, x1 + 12, y1, .4);
  bloc(t, x - 7, y0 - 8, x1 + 7, y1, R_OR);
  bloc(t, x - 3, y0 - 4, x1 + 3, y1, [C.k, C.j1, C.j2, C.j3, C.j4]);
  remplir(t, x, y0, x1, y1, (xx, y) => {
    const u = (xx - x) / 80;
    const l = .55 + lum(xx, y) * .45 - u * .25 + Math.exp(-(((u - .25) / .06) ** 2)) * .25;
    return LAQUE.tramer(70 * l, 38 * l, 54 * l, xx, y, 2.2);
  });
  for (const [p, q] of [[y0 + 10, y0 + 58], [y0 + 70, y1 - 10]]) {
    // panneau à moulure dorée en creux
    t.hl(x + 10, x1 - 11, p, C.j1); t.vl(x + 10, p, q, C.j1);
    t.hl(x + 10, x1 - 11, q, C.j4); t.vl(x1 - 11, p, q, C.j3);
    t.hl(x + 11, x1 - 12, p + 1, C.a0); t.vl(x + 11, p + 1, q - 1, C.a0);
    // un petit fleuron au centre du panneau
    const cy = (p + q) >> 1, cx = x + 40;
    for (const [dx, dy] of [[0, -3], [0, 3], [-3, 0], [3, 0], [0, 0]]) t.pt(cx + dx, cy + dy, dx || dy ? C.j2 : C.j4);
  }
  // la poignée
  balayerDisque(x1 - 12, 172, 3, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, orBombe((xx - x1 + 12) / 3.5, (y - 172) / 3.5, xx, y) || C.j1); });
  t.pt(x1 - 12, 179, C.k); t.pt(x1 - 12, 180, C.k);
  // la rampe lumineuse
  remplir(t, x + 2, y0 - 15, x1 - 2, y0 - 10, (xx, y) => y === y0 - 15 ? C.j1 : y === y0 - 11 ? C.j1 : (xx % 6) < 3 ? C.y2 : C.y1);
  // et la lumière qui tombe de la rampe sur le chambranle
  for (let y = y0 - 9; y < y0 + 12; y++) for (let xx = x - 6; xx < x1 + 6; xx++) t.teinte(xx, y, PAL, C.y1, (1 - (y - y0 + 9) / 21) * .35);
}

// Un portrait de Neegy dans un cadre à volutes.
function tableau(t, x, sorte) {
  const y0 = 110, l = 54, h = 70;
  assombrir(t, x - 8, y0 - 4, x + l + 8, y0 + h + 10, .45);
  // le cadre, épais et bombé
  remplir(t, x - 5, y0 - 5, x + l + 5, y0 + h + 5, (xx, y) => {
    const e = Math.min(xx - x + 5, y - y0 + 5, x + l + 4 - xx, y0 + h + 4 - y);
    if (e > 6) return 0;
    if (e === 0) return C.k;
    const v = (e - 3) / 3, cote = (y - y0 < 4) ? -1 : (xx - x < 4) ? -.6 : (y > y0 + h - 4) ? 1 : .6;
    let c = orBombe(0, v * .9 * Math.sign(cote) * -1, xx, y, 1 - cote * .25);
    if (((xx + y) % 5 === 0) && e > 1 && e < 5) c = C.j1;
    return c || C.j1;
  });
  // les volutes aux coins
  for (const [cx, cy] of [[x - 3, y0 - 3], [x + l + 2, y0 - 3], [x - 3, y0 + h + 2], [x + l + 2, y0 + h + 2]]) {
    balayerDisque(cx, cy, 4, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, orBombe((xx - cx) / 4.5, (y - cy) / 4.5, xx, y) || C.j1); });
    t.pt(cx, cy, C.j0);
  }
  // le fond de la toile
  const fonds = [[C.q0, C.q1], [C.e0, C.e1], [C.n0, C.n1], [C.q0, C.q1]][sorte];
  remplir(t, x + 1, y0 + 1, x + l - 1, y0 + h - 1, (xx, y) => {
    const d = Math.hypot(xx - x - l / 2, y - y0 - 26);
    return (d < 18 ? .2 : d < 26 ? .55 : .85) > ((xx * 7 + y * 13) % 16) / 16 ? fonds[0] : fonds[1];
  });
  const cx = x + l / 2;
  if (sorte === 2) {
    // le disque d'or de Neegy, sur un coussin
    balayerEllipse(cx, y0 + 58, 18, 5, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, y < y0 + 57 ? C.r2 : C.r1); });
    balayerEllipse(cx, y0 + 34, 15, 15, (y, a, b) => { for (let xx = a; xx <= b; xx++) {
      const nx = (xx - cx) / 16, ny = (y - y0 - 34) / 16, r = Math.hypot(nx, ny);
      t.pt(xx, y, r > .78 && r < .9 ? C.j1 : orBombe(nx * .7, ny * .7, xx, y) || C.j2);
    } });
    lettreN(t, cx - 4, y0 + 29, 9, 11, C.j1);
    return;
  }
  // le buste : épaules, cou, tête, socle
  const ty = y0 + 26;
  remplir(t, cx - 12, y0 + 60, cx + 12, y0 + h - 1, (xx, y) => y === y0 + 60 ? C.j4 : xx < cx - 8 ? C.j3 : xx > cx + 8 ? C.j1 : C.j2);
  balayerEllipse(cx, y0 + 58, 19, 12, (y, a, b) => { if (y > y0 + 59) return; for (let xx = a; xx <= b; xx++) t.pt(xx, y, orBombe((xx - cx) / 20, (y - y0 - 52) / 14, xx, y) || C.j1); });
  for (let y = ty + 8; y < ty + 20; y++) for (let xx = cx - 5; xx <= cx + 5; xx++) t.pt(xx, y, xx < cx - 2 ? C.j3 : xx > cx + 2 ? C.j1 : C.j2);
  balayerEllipse(cx, ty, 11, 13, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, orBombe((xx - cx) / 12, (y - ty) / 14, xx, y) || C.j1); });
  // les lunettes noires, et leur reflet
  for (let xx = cx - 9; xx <= cx + 9; xx++) { t.pt(xx, ty - 1, C.k); if (Math.abs(xx - cx) > 1) { t.pt(xx, ty, C.k); t.pt(xx, ty + 1, C.k); } }
  t.pt(cx - 6, ty, C.w); t.pt(cx + 4, ty, C.n1);
  // le sourire
  t.hl(cx - 3, cx + 3, ty + 7, C.j0); t.pt(cx - 4, ty + 6, C.j0); t.pt(cx + 4, ty + 6, C.j0);
  if (sorte === 1) {
    // la couronne
    for (let xx = cx - 9; xx <= cx + 9; xx++) {
      const pic = 5 - Math.abs(((xx - cx + 9) % 6) - 3) * 1.6;
      for (let y = ty - 13 - Math.round(pic); y <= ty - 11; y++) t.pt(xx, y, y === ty - 11 ? C.j1 : xx < cx ? C.j4 : C.j3);
    }
    for (const xx of [cx - 9, cx - 3, cx + 3, cx + 9]) t.pt(xx, ty - 17, C.r2);
  }
  if (sorte === 3) {
    // le cigare et sa fumée
    t.hl(cx + 3, cx + 11, ty + 8, C.b3); t.pt(cx + 11, ty + 8, C.r2);
    for (let k = 0; k < 6; k++) t.pt(cx + 12 + (k & 1), ty + 6 - k * 2, C.a4);
  }
}

// La double porte du bureau, toute d'or, sous l'enseigne NEEGY.
function porteBureau(t) {
  const { x0, x1, y0, y1 } = FOND_PORTE;
  assombrir(t, x0 - 14, y0 - 30, W, y1, .45);
  bloc(t, x0 - 9, y0 - 10, Math.min(W, x1 + 9), y1, [C.k, C.j1, C.j2, C.j3, C.j5]);
  bloc(t, x0 - 4, y0 - 5, x1 + 4, y1, [C.k, C.j0, C.j1, C.j2, C.j3]);
  for (const [a, b] of [[x0, 910], [910, x1]]) remplir(t, a, y0, b, y1, (x, y) => {
    const u = (x - a) / 40, v = (y - y0) / (y1 - y0);
    // capitonnage : losanges bombés à boutons
    const cu = (x - a - 20) / 10, cv = (y - y0 - 8) / 14;
    const fu = cu - Math.round(cu), fv = cv - Math.round(cv);
    const d = Math.abs(fu) + Math.abs(fv);
    if (x === a || x === b - 1) return C.k;
    if (y === y0) return C.j5;
    if (d < .12) return C.j0;
    const l = (1.05 - d * .6) - u * .25 - v * .2 + (lum(x, y) - .3) * .3;
    return OR.tramer(70 + l * 150, 44 + l * 120, 10 + l * 40, x, y, 2.4);
  });
  // les poignées hautes et le monogramme
  for (const px of [904, 915]) for (let y = 150; y < 190; y++) { t.pt(px, y, C.k); t.pt(px + 1, y, y % 10 < 2 ? C.j5 : C.j4); }
  balayerDisque(910, 120, 12, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - 910) / 13, (y - 120) / 13, x, y) || C.j1); });
  lettreN(t, 905, 114, 11, 13, C.j0);
  for (let x = x0; x < x1; x++) { t.pt(x, y1 - 1, C.k); t.pt(x, y1 - 2, C.j0); }
}
function enseigne(t, k) {
  // un caisson noir à filet d'or ; les lettres néon dorées, plus ou moins vives
  if (k === undefined) {
    bloc(t, 872, 60, 948, 86, [C.j1, C.k, C.k, C.a0, C.a0]);
    return;
  }
  texte(t, 'NEEGY', 910, 66, 3, (x, y) => {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0], [0, 2]]) {
      const c = t.lire(x + dx, y + dy);
      if (c !== C.j4 && c !== C.j5) t.teinte(x + dx, y + dy, PAL, C.j3, .3 * k);
    }
  });
  texte(t, 'NEEGY', 910, 66, 3, (x, y, i, j) => t.pt(x, y, k > .6 ? (j === 0 ? C.j5 : C.j4) : C.j2));
}

// Un lustre : chaîne, fût en perles d'or, deux rangs de bougies (huit
// grandes, cinq petites), guirlandes de perles et pampilles de cristal.
const BRAS = [-46, -34, -22, -10, 10, 22, 34, 46];
const BRAS2 = [-26, -13, 0, 13, 26];
function bougie(t, cx, yc, h) {
  t.hl(cx - 2, cx + 2, yc, C.j4); t.hl(cx - 2, cx + 2, yc + 1, C.j1);
  for (let y = yc - h; y < yc; y++) { t.pt(cx - 1, y, C.w); t.pt(cx, y, C.y2); t.pt(cx + 1, y, C.y1); }
}
function lustre(t, lx) {
  for (let y = 0; y < 18; y++) { t.pt(lx, y, y % 3 === 2 ? C.j1 : C.j3); if (y % 3 === 1) t.pt(lx + 1, y, C.j1); }
  balayerEllipse(lx, 18, 5, 2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < lx ? C.j4 : C.j2); });
  // le petit rang, en couronne
  for (const bx of BRAS2) {
    const s = Math.sign(bx) || 0;
    for (let k = 0; k <= 10; k++) { const u = k / 10, x = Math.round(lx + s * 3 + (bx - s * 3) * u), y = Math.round(34 + Math.sin(u * Math.PI) * 3 - u * 6); t.pt(x, y, C.j3); t.pt(x, y + 1, C.j1); }
    bougie(t, lx + bx, 27, 6);
  }
  // le fût, en perles d'or empilées
  for (const [cy, r] of [[22, 3], [28, 4], [35, 5], [43, 7], [52, 9], [60, 6], [67, 4], [73, 3]]) {
    balayerEllipse(lx, cy, r, 3.2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - lx) / (r + .6), (y - cy) / 3.8, x, y) || C.j1); });
  }
  // le grand rang : bras en S, une bougie au bout de chacun
  for (const bx of BRAS) {
    const s = Math.sign(bx);
    for (let k = 0; k <= 28; k++) {
      const u = k / 28, x = Math.round(lx + s * 7 + (bx - s * 7) * u), y = Math.round(55 + Math.sin(u * Math.PI) * 7 - u * 8);
      t.pt(x, y, C.j3); t.pt(x, y + 1, C.j1);
    }
    const cx = lx + bx;
    bougie(t, cx, 46, 8);
    // les pampilles qui pendent sous la coupelle
    for (let y = 50; y < 56 + (Math.abs(bx) > 30 ? 5 : 0); y++) t.pt(cx, y, y % 2 ? C.y2 : C.j3);
    t.pt(cx, 56 + (Math.abs(bx) > 30 ? 5 : 0), C.w);
  }
  // les guirlandes de perles entre les bras
  for (let i = 0; i + 1 < BRAS.length; i++) {
    const a = lx + BRAS[i], b = lx + BRAS[i + 1];
    if (a < lx && b > lx) continue;
    for (let x = a + 1; x < b; x++) { const u = (x - a) / (b - a); if (x % 2 === 0) t.pt(x, Math.round(49 + Math.sin(u * Math.PI) * 8), C.y2); }
  }
  // la couronne de cristaux sous le fût, et la grosse goutte
  for (let k = -4; k <= 4; k++) {
    const x = lx + k * 5, y1 = 72 - Math.abs(k);
    for (let y = 64; y < y1; y++) t.pt(x, y, y % 2 ? C.j4 : C.y2);
    t.pt(x, y1, C.w);
  }
  balayerEllipse(lx, 81, 3, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < lx ? C.w : y > 83 ? C.j4 : C.y2); });
}

// ---------------------------------------------------------------------------
// Le sol : parquet en point de Hongrie, ciré, chevrons pointés vers le
// bureau ; le chemin de tapis d'or.
// ---------------------------------------------------------------------------
function peindreSol(t) {
  const HR = 26, P = 46;
  for (let y = SOL; y < H; y++) {
    const prof = (y - SOL) / (H - SOL);
    for (let x = 0; x < W; x++) {
      if (y >= TAPIS.y0 && y < TAPIS.y1) continue;
      const rang = Math.floor((y - SOL) / HR), ly = (y - SOL) % HR;
      const pli = Math.abs(ly - HR / 2 + .5);
      const s = x + pli * 1.4 + rang * 11;
      const lame = Math.floor(s / P), fs = s - lame * P;
      const haut = ly < HR / 2;
      // joints : entre deux lames, et la ligne de pointe des chevrons
      if (fs < 1.5) { t.px[y * W + x] = C.b1; continue; }
      if (ly === 0) { t.px[y * W + x] = C.b2; continue; }
      const h = hacher(lame, rang * 2 + (haut ? 0 : 1), 61);
      let v = 1 + (h - .5) * .2 + (haut ? .04 : -.04);
      // le fil du bois, dans le sens de la lame
      v += (fbm(s * .12, (ly + h * 40) * .7, 2, 62) - .5) * .26;
      if (fs < 2.2) v += .14;
      if (ly === 1) v += .1;
      // la lumière : plus vive près du mur, reflets étirés des lustres et des portes
      let l = 1.08 - prof * .42;
      for (const lx of LUSTRES) l += Math.exp(-(((x - lx) / 26) ** 2)) * .5 * lisse(370, SOL + 6, y);
      for (const px of PORTES) l += Math.exp(-(((x - px - 40) / 22) ** 2)) * .16 * lisse(300, SOL, y);
      l += Math.exp(-(((x - 910) / 26) ** 2)) * .3 * lisse(330, SOL, y);
      const f = v * l;
      t.px[y * W + x] = BOIS.tramer(150 * f, 90 * f, 46 * f, x, y, 2.2);
    }
  }
  // l'ombre du soubassement sur le parquet
  for (let y = SOL; y < SOL + 6; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.k, .55 - (y - SOL) * .09);
  // le tapis d'or : bordure grenat à grecque, champ d'or à médaillons
  const { y0, y1 } = TAPIS;
  for (let y = y0 - 2; y < y1 + 3; y++) for (let x = 0; x < W; x++) {
    if (y < y0 || y >= y1) { if (y >= y1) t.teinte(x, y, PAL, C.k, .5 - (y - y1) * .15); continue; }
    const ly = y - y0, e = Math.min(ly, y1 - 1 - y);
    let c;
    if (e === 0) c = C.k;
    else if (e < 3) c = e === 1 ? C.o4 : C.o2;
    else if (e < 10) {
      // la grecque : un créneau de 8 px
      const g = (x + (y < (y0 + y1) / 2 ? 0 : 4)) % 8, ee = e - 3;
      c = (ee === 0 || ee === 6 || (g === 0 && ee < 5) || (g === 4 && ee > 1) || (ee === 4 && g < 4) || (ee === 2 && g > 4)) ? C.o3 : (ee + x) & 1 ? C.r1 : C.r2;
    } else if (e === 10) c = C.o4;
    else {
      // médaillons en ovale tous les 70 px, rinceaux entre eux
      const mx = ((x + 35) % 70) - 35, my = ly - (y1 - y0) / 2;
      const d = Math.hypot(mx / 22, my / 13);
      let v = 1;
      if (d < 1 && d > .82) v = 1.35;
      else if (d < .4) v = 1.25;
      else if (d < .82) v = .82;
      else if (Math.abs(my - Math.sin(mx * .25) * 5) < 1.2) v = 1.2;
      const n = (hacher(x, y, 63) - .5) * .18 + (fbm(x * .04, y * .1, 2, 64) - .5) * .2;
      const f = (v + n) * (.95 + Math.exp(-(((x - 210) / 60) ** 2)) * .2 + Math.exp(-(((x - 570) / 60) ** 2)) * .2);
      c = TAPISP.tramer(190 * f, 140 * f, 52 * f, x, y, 2.2);
    }
    t.px[y * W + x] = c;
  }
}

// ---------------------------------------------------------------------------
let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreSol(t);
  for (const x of PORTES) porte(t, x);
  for (const [x, s] of TABLEAUX) tableau(t, x, s);
  porteBureau(t);
  enseigne(t);
  for (const lx of LUSTRES) lustre(t, lx);
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// Une paillette : un point d'or qui tourne sur lui-même (elle montre sa
// tranche, puis sa face, et lance un éclat en croix quand elle accroche la
// lumière).
function paillettes(t, temps) {
  for (let i = 0; i < 46; i++) {
    const v = 6 + hacher(i, 1, 71) * 10;
    const per = 560;
    const y = 20 + ((hacher(i, 2, 71) * per + temps * v) % per);
    const x = Math.round((hacher(i, 3, 71) * W + Math.sin(temps * .4 + i) * 22 + temps * 4) % W);
    const yy = Math.round(y);
    const face = Math.sin(temps * (2 + hacher(i, 4, 71) * 3) + i * 1.7);
    const lumi = .4 + lum(x, Math.min(yy, 200)) * .7;
    if (face > .92 && lumi > .7) {
      t.pt(x, yy, C.w);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) t.pt(x + dx, yy + dy, C.j4);
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) t.teinte(x + dx, yy + dy, PAL, C.j4, .5);
    } else if (face > .2) t.pt(x, yy, lumi > .8 ? C.j4 : C.j3);
    else if (face > -.5) t.pt(x, yy, C.j2);
  }
}
function scintillement(t, temps) {
  for (const lx of LUSTRES) {
    for (const bx of BRAS) {
      const cx = lx + bx;
      // la flamme vacille
      const v = Math.sin(temps * 11 + cx) + Math.sin(temps * 27 + cx * .7);
      t.pt(cx, 37, v > 0 ? C.y2 : C.y1); t.pt(cx, 36, v > .8 ? C.w : C.y1);
      if (v > 1.4) t.pt(cx + (v > 1.7 ? 1 : -1), 35, C.y2);
      // une pampille accroche la lumière
      const n = Math.floor(temps * 6 + hacher(cx, 1, 72) * 10);
      if (hacher(cx, n, 73) < .22) {
        const y = 50 + Math.floor(hacher(cx, n, 74) * 6);
        t.pt(cx, y, C.w);
        t.teinte(cx - 1, y, PAL, C.y2, .7); t.teinte(cx + 1, y, PAL, C.y2, .7);
        t.teinte(cx, y - 1, PAL, C.y2, .5); t.teinte(cx, y + 1, PAL, C.y2, .5);
      }
    }
    for (const bx of BRAS2) { const v = Math.sin(temps * 13 + bx); t.pt(lx + bx, 21, v > .3 ? C.w : C.y2); }
    // l'éclat de la grosse goutte
    const n = Math.floor(temps * 2.5 + lx);
    if (hacher(lx, n, 75) < .35) {
      t.pt(lx - 1, 79, C.w);
      for (let k = 2; k < 7; k++) { const a = 1 - k * .14; t.teinte(lx - 1 - k, 79, PAL, C.y2, a); t.teinte(lx - 1 + k, 79, PAL, C.y2, a); t.teinte(lx - 1, 79 - k, PAL, C.y2, a); t.teinte(lx - 1, 79 + k, PAL, C.y2, a); }
    }
  }
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    // l'enseigne respire, et faiblit un instant de loin en loin
    const k = Math.sin(temps * 2.1) + Math.sin(temps * 15.3) > 1.8 ? .3 : .75 + Math.sin(temps * 1.4) * .25;
    enseigne(t, k);
    scintillement(t, temps);
    paillettes(t, temps);
    return t;
  }
  return { image };
}
