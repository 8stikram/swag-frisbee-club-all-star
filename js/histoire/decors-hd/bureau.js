// ---------------------------------------------------------------------------
// LE BUREAU DE NEEGY, en pixel art HD (salle 7 du chapitre 1, le boss).
//
// Le dernier étage. Tout le mur du fond est une baie vitrée sur Aeropolis la
// nuit : ciel indigo qui vire au magenta sur l'horizon, la lune, trois rangs
// de tours aux fenêtres allumées, enseignes néon, voitures volantes. Deux
// colonnes cannelées d'or encadrent la baie, un néon cyan court au plafond.
// Devant : deux statues dorées de Neegy sur socles de marbre (il brandit son
// disque), le trône capitonné rouge et or, le grand bureau de laque noire à
// médaillon d'or ; au sol, des dalles de marbre noir veiné d'or où la ville se
// reflète, et le tapis rouge qui monte au bureau.
//
// LUMIÈRE : la ville, froide et violette, entre par la baie (reflets au sol,
// contre-jour sur le trône) ; la lampe de bureau, chaude, et l'or qui la
// renvoie. Les statues sont éclairées en haut à gauche.
//
// Ce qui bouge : voitures volantes et feux d'antennes dans la baie, une
// enseigne qui grésille, un reflet qui glisse lentement sur la vitre, les
// paillettes d'or dans l'air, l'éclat qui court sur les statues.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerDisque, balayerEllipse, glyphes3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
const SOL = 248;
const BAIE = { x0: 44, x1: 916, y0: 24, y1: 222 };
const MENEAUX = [253, 393, 567, 707];
const STATUES = [150, 810];

const PAL = new Palette({
  k: '#08060c',
  // Ciel
  c0: '#0a0820', c1: '#140d32', c2: '#221448', c3: '#381a5a', c4: '#562266', c5: '#7e2c6c', c6: '#ac4270',
  // Tours : lointaines (brume), proches
  f0: '#1a1232', f1: '#261a44', f2: '#342456', f3: '#46306a',
  d0: '#0c0a18', d1: '#141226', d2: '#1e1a34', d3: '#2a2646', d4: '#3a3458',
  // Fenêtres et néons de la ville
  y0: '#b0802e', y1: '#ffd86a', y2: '#fff2c4', l0: '#1a6a8a', l1: '#35e0ff', e0: '#8a2a62', e1: '#f2698c', v1: '#b45cff',
  lu: '#f4ecd0', lu2: '#c8bfa8', lu3: '#948c80',
  // Or
  j0: '#3a2408', j1: '#7a5210', j2: '#b07c1c', j3: '#e0aa30', j4: '#ffd86a', j5: '#fff4c0',
  // Marbre noir
  n0: '#0e0b12', n1: '#17131d', n2: '#221c2a', n3: '#2f2838', n4: '#423a4e', n5: '#5a5068',
  // Rouge (tapis, velours)
  r0: '#2a060c', r1: '#4c0c16', r2: '#741620', r3: '#9e2228', r4: '#c83e34',
  w: '#ffffff'
});
const C = PAL.c;
const CIEL = PAL.sous(['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6']);
const LOIN = PAL.sous(['f0', 'f1', 'f2', 'f3', 'c4']);
const PRES = PAL.sous(['k', 'd0', 'd1', 'd2', 'd3', 'd4']);
const OR = PAL.sous(['k', 'j0', 'j1', 'j2', 'j3', 'j4', 'j5']);
const MARBRE = PAL.sous(['k', 'n0', 'n1', 'n2', 'n3', 'n4', 'n5']);
const ROUGE = PAL.sous(['k', 'r0', 'r1', 'r2', 'r3', 'r4']);
const R_OR = [C.j0, C.j1, C.j3, C.j4, C.j5];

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
function texte(t, s, cx, y, e, f) {
  const l = glyphes3x5(s, () => {});
  const x0 = Math.round(cx - l * e / 2);
  glyphes3x5(s, (gx, gy) => { for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) f(x0 + gx * e + i, y + gy * e + j, i, j); });
}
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
  return OR.tramer(56 + l * 205, 34 + l * 165, 8 + l * 62, x, y, 2.2);
}

// ---------------------------------------------------------------------------
// La baie : le ciel, la lune, trois rangs de tours. VITRE marque les pixels
// de verre (là où passent les voitures et le reflet).
// ---------------------------------------------------------------------------
let VITRE = null;
const dansBaie = (x, y) => x >= BAIE.x0 && x < BAIE.x1 && y >= BAIE.y0 && y < BAIE.y1;
function peindreCiel(t) {
  const { x0, x1, y0, y1 } = BAIE;
  remplir(t, x0, y0, x1, y1, (x, y) => {
    const k = (y - y0) / (y1 - y0);
    const r = 12 + k * k * 160, g = 9 + k * 30, b = 34 + k * 74;
    const nuage = fbm(x * .012, y * .05, 3, 81);
    const bande = lisse(.52, .7, nuage) * (1 - k) * 22;
    return CIEL.tramer(r + bande, g + bande * .6, b + bande, x, y, 1.6);
  });
  // les étoiles, pâles
  for (let i = 0; i < 70; i++) {
    const x = x0 + Math.floor(hacher(i, 1, 82) * (x1 - x0)), y = y0 + Math.floor(hacher(i, 2, 82) * 80);
    t.pt(x, y, hacher(i, 3, 82) < .25 ? C.lu : C.f3);
  }
  // la lune, ses mers, son halo en deux crans
  const lx = 180, ly = 64;
  for (let y = ly - 34; y < ly + 34; y++) for (let x = lx - 34; x < lx + 34; x++) {
    const d = Math.hypot(x - lx, y - ly);
    if (d > 17 && d < 33) t.teinte(x, y, PAL, C.c5, (1 - (d - 17) / 16) * .55);
  }
  balayerDisque(lx, ly, 16, (y, a, b) => { for (let x = a; x <= b; x++) {
    const nx = (x - lx) / 17, ny = (y - ly) / 17;
    const mer = fbm(x * .15, y * .15, 2, 83) > .56;
    const bord = nx * nx + ny * ny > .72 && nx > 0;
    t.pt(x, y, bord ? C.lu3 : mer ? C.lu2 : C.lu);
  } });
}
// Un rang de tours. Chaque tour : silhouette, toit (gradins, flèche,
// réservoir), arête éclairée par la ville, grille de fenêtres.
function rangDeTours(t, graine, base, hmin, hmax, lmin, lmax, pal, teinte, allume, proche) {
  let x = BAIE.x0 - 10, i = 0;
  while (x < BAIE.x1 + 10) {
    const l = lmin + Math.floor(hacher(i, 1, graine) * (lmax - lmin));
    const h = hmin + Math.floor(hacher(i, 2, graine) * (hmax - hmin));
    const top = base - h, forme = hacher(i, 3, graine);
    const [r, g, b] = teinte;
    const px = (xx, y) => {
      if (!dansBaie(xx, y)) return;
      const k = (y - top) / h;
      const v = 1 + (1 - k) * .25 + (xx === x ? .4 : 0) + (xx === x + l - 1 ? -.3 : 0);
      t.px[y * W + xx] = pal.tramer(r * v, g * v, b * v, xx, y, 2.4);
    };
    for (let y = top; y < base; y++) for (let xx = x; xx < x + l; xx++) px(xx, y);
    // le toit
    if (forme < .3) { for (let k = 1; k <= 3; k++) for (let y = top - k * 5; y < top - (k - 1) * 5; y++) for (let xx = x + k * 4; xx < x + l - k * 4; xx++) px(xx, y); }
    else if (forme < .5) { const cx = x + (l >> 1); for (let y = top - 26; y < top; y++) { px(cx, y); if (y > top - 10) { px(cx - 1, y); px(cx + 1, y); } } ANTENNES.push([cx, top - 27, proche]); }
    else if (forme < .65) { for (let y = top - 9; y < top; y++) for (let xx = x + l - 16; xx < x + l - 5; xx++) px(xx, y); }
    // les fenêtres
    const pw = proche ? 7 : 5, ph = proche ? 9 : 7;
    for (let y = top + 5; y < base - 4; y += ph) for (let xx = x + 3; xx + 3 < x + l - 2; xx += pw) {
      if (!dansBaie(xx, y)) continue;
      const hh = hacher(xx, y, graine + 7);
      if (hh < allume) {
        const c = hh < allume * .7 ? C.y1 : hh < allume * .85 ? C.l1 : hh < allume * .93 ? C.e1 : C.v1;
        const fonce = c === C.y1 ? C.y0 : c === C.l1 ? C.l0 : C.e0;
        for (let yy = y; yy < y + (proche ? 4 : 3); yy++) for (let k = 0; k < (proche ? 3 : 2); k++) if (dansBaie(xx + k, yy)) t.px[yy * W + xx + k] = yy === y + (proche ? 3 : 2) ? fonce : c;
      } else if (proche) for (let yy = y; yy < y + 4; yy++) for (let k = 0; k < 3; k++) if (dansBaie(xx + k, yy)) t.px[yy * W + xx + k] = C.d0;
    }
    x += l + 2 + Math.floor(hacher(i, 4, graine) * 8);
    i++;
  }
}
const ANTENNES = [];
// Les enseignes néon des tours proches (la troisième grésille, voir plus bas).
const ENSEIGNES = [
  { txt: 'HOTEL', x: 330, y: 120, c: C.l1, f: C.l0, vertical: true },
  { txt: 'BAR', x: 640, y: 138, c: C.e1, f: C.e0 },
  { txt: 'AERO', x: 800, y: 100, c: C.y1, f: C.y0, vertical: true }
];
function enseigneVille(t, e, allume) {
  const lettres = e.vertical ? [...e.txt] : [e.txt];
  lettres.forEach((s, k) => {
    const y = e.y + (e.vertical ? k * 8 : 0);
    if (allume) texte(t, s, e.x, y, 1, (x, yy) => { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (dansBaie(x + dx, yy + dy)) t.teinte(x + dx, yy + dy, PAL, e.c, .45); });
    texte(t, s, e.x, y, 1, (x, yy) => { if (dansBaie(x, yy)) t.pt(x, yy, allume ? e.c : e.f); });
  });
}
function peindreBaie(t) {
  peindreCiel(t);
  rangDeTours(t, 91, 222, 60, 120, 20, 46, LOIN, [46, 32, 86], .16, false);
  // la brume magenta au pied des tours lointaines
  remplir(t, BAIE.x0, 170, BAIE.x1, 222, (x, y) => PAL.teinter(t.px[y * W + x], C.c5, (y - 170) / 52 * .35, x, y));
  rangDeTours(t, 92, 222, 40, 100, 30, 64, PRES, [30, 26, 54], .3, true);
  // deux grandes tours au premier rang, sur les bords
  for (const [x, l, top] of [[90, 70, 60], [780, 84, 44]]) {
    for (let y = top; y < 222; y++) for (let xx = x; xx < x + l; xx++) {
      const u = (xx - x) / l, v = .85 + (u < .1 ? .5 : 0) - u * .35;
      t.px[y * W + xx] = PRES.tramer(26 * v, 22 * v, 44 * v, xx, y, 2.4);
    }
    for (let y = top + 6; y < 218; y += 10) for (let xx = x + 5; xx < x + l - 6; xx += 8) {
      const h = hacher(xx, y, 93);
      const c = h < .25 ? C.y1 : h < .32 ? C.l1 : C.d0;
      for (let yy = y; yy < y + 5; yy++) for (let k = 0; k < 4; k++) t.pt(xx + k, yy, yy === y + 4 && c !== C.d0 ? (c === C.y1 ? C.y0 : C.l0) : c);
    }
    t.hl(x, x + l - 1, top, C.d4);
    ANTENNES.push([x + (l >> 1), top - 1, true]);
  }
  for (const e of ENSEIGNES) {
    // le support de l'enseigne : un caisson sombre
    const n = e.vertical ? e.txt.length : 1, l = e.vertical ? 5 : e.txt.length * 4 - 1;
    remplir(t, e.x - (l >> 1) - 3, e.y - 3, e.x + (l >> 1) + 4, e.y + (e.vertical ? n * 8 : 5) + 2, (x, y) => dansBaie(x, y) ? C.k : 0);
    enseigneVille(t, e, true);
  }
  // le verre : un voile très léger, plus marqué en haut
  remplir(t, BAIE.x0, BAIE.y0, BAIE.x1, BAIE.y1, (x, y) => {
    VITRE[y * W + x] = 1;
    const k = lisse(80, 24, y) * .12;
    return k > 0 ? PAL.teinter(t.px[y * W + x], C.d4, k, x, y) : 0;
  });
}
// Le cadre de la baie et ses meneaux de bronze doré.
function cadreBaie(t) {
  const { x0, x1, y0, y1 } = BAIE;
  // les pans de mur de part et d'autre de la baie : marbre noir, filets d'or
  for (const [a, b] of [[0, x0 - 8], [x1 + 8, W]]) remplir(t, a, 0, b, 232, (x, y) => {
    if (x === a + 4 || x === b - 5) return C.j1;
    const n = fbm(x * .06, y * .03, 3, 95);
    if (Math.abs(n - .5) < .008 && fbm(x * .02, y * .02, 2, 96) > .55) return C.j2;
    return MARBRE.tramer(26 + n * 16, 22 + n * 12, 34 + n * 18, x, y, 2.4);
  });
  bloc(t, x0 - 8, y0 - 8, x1 + 8, y0, [C.k, C.j0, C.j1, C.j2, C.j3]);
  for (const mx of MENEAUX) {
    remplir(t, mx - 3, y0, mx + 3, y1, (x, y) => { VITRE[y * W + x] = 0; return [C.k, C.j3, C.j2, C.j1, C.j0, C.k][x - mx + 3]; });
    // les traverses en éventail en haut de chaque meneau
    for (let k = 1; k < 14; k++) { t.pt(mx - 3 - k, y0 + k, C.j1); t.pt(mx + 2 + k, y0 + k, C.j1); }
  }
  // l'appui de la baie
  remplir(t, x0 - 8, y1, x1 + 8, 232, (x, y) => [C.j4, C.j3, C.j2, C.j2, C.j1, C.j1, C.j0, C.j0, C.k, C.k][y - y1]);
  // le soubassement sous la baie : marbre noir, filet doré
  remplir(t, 0, 232, W, SOL, (x, y) => {
    if (y === 232) return C.k;
    if (y === 233) return C.j4;
    if (y === 234) return C.j2;
    if (y === SOL - 1) return C.k;
    if (y === SOL - 2) return C.j2;
    const n = fbm(x * .05, y * .2, 3, 84);
    if (Math.abs(n - .5) < .012) return C.j2;
    return MARBRE.tramer(30 + n * 18, 26 + n * 14, 38 + n * 18, x, y, 2.4);
  });
  // le plafond et le néon cyan qui fait le tour de la pièce
  remplir(t, 0, 0, W, y0 - 8, (x, y) => {
    if (y === 6) return C.l1;
    if (y === 5 || y === 7) return C.l0;
    const c = (x % 40) < 2 ? C.k : C.d1;
    return y > 9 && y < 14 ? ((x % 40) === 20 ? C.j2 : C.d2) : c;
  });
  for (const x of [6, 953]) for (let y = 6; y < 246; y++) { t.pt(x, y, C.l1); t.teinte(x - 1, y, PAL, C.l1, .45); t.teinte(x + 1, y, PAL, C.l1, .45); }
  for (let x = 0; x < W; x++) { t.teinte(x, 8, PAL, C.l1, .3); t.teinte(x, 9, PAL, C.l1, .15); }
}

// Une colonne cannelée d'or, de 40 px, chapiteau et base.
function colonne(t, x0) {
  const x1 = x0 + 40;
  remplir(t, x0, 20, x1, SOL, (x, y) => {
    const u = (x - x0) / 40;
    if (x === x0 || x === x1 - 1) return C.k;
    if (y < 32 || y >= SOL - 12) {
      // chapiteau et base : moulures horizontales
      const m = y < 32 ? y - 20 : y - (SOL - 12);
      if (m === 0 || m === 11) return C.k;
      const v = [1.3, 1.1, .7, 1.2, 1, .6, .9, 1.2, .8, .6, .4][m - 1] || .8;
      return OR.tramer((90 + (1 - u) * 120) * v, (60 + (1 - u) * 95) * v, (14 + (1 - u) * 30) * v, x, y, 2);
    }
    // le fût : six cannelures creuses, éclairées à gauche
    const fu = ((x - x0 - 2) % 6);
    let v = 1.05 - u * .55;
    if (fu === 0) v *= .45; else if (fu === 1) v *= 1.25; else if (fu === 5) v *= .75;
    v += (y - 32) < 30 ? 0 : 0;
    return OR.tramer(60 + v * 150, 36 + v * 120, 8 + v * 40, x, y, 2.4);
  });
  // la lueur violette de la ville sur la tranche intérieure
  const xi = x0 < 480 ? x1 - 2 : x0 + 1;
  for (let y = 32; y < SOL - 12; y++) t.teinte(xi, y, PAL, C.c5, .5);
}

// Une statue de Neegy en or : il brandit son disque, l'autre poing sur la
// hanche, lunettes noires. Peinte dans un calque, cernée d'encre.
function statue(t, cx, s) {
  const L = 90, Hh = 130, ox = cx - 45, oy = 170;
  const cal = new Uint32Array(L * Hh);
  const pose = (x, y, c) => { x -= ox; y -= oy; if (c && x >= 0 && y >= 0 && x < L && y < Hh) cal[y * L + x] = c; };
  const ellipse = (ex, ey, rx, ry, g = 1) => balayerEllipse(ex, ey, rx, ry, (y, a, b) => { for (let x = a; x <= b; x++) pose(x, y, orBombe((x - ex) / (rx + .6), (y - ey) / (ry + .6), x, y, g)); });
  const capsule = (ax, ay, bx, by, r, g = 1) => {
    const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.max(ay, by) + r; y++) for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.max(ax, bx) + r; x++) {
      const q = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / l2));
      const nx = (x - ax - vx * q) / (r + .5), ny = (y - ay - vy * q) / (r + .5);
      pose(x, y, orBombe(nx, ny, x, y, g));
    }
  };
  const pied = 288;
  // jambes, bassin, torse, épaules
  capsule(cx - 6, pied - 38, cx - 8 * s - 1, pied - 3, 5);
  capsule(cx + 6, pied - 38, cx + 5 * s + 4, pied - 3, 5);
  ellipse(cx - 8 * s - 1, pied - 2, 7, 3); ellipse(cx + 5 * s + 4, pied - 2, 7, 3);
  ellipse(cx, pied - 42, 12, 9);
  ellipse(cx, pied - 58, 14, 15);
  ellipse(cx, pied - 70, 17, 7);
  // le bras sur la hanche
  capsule(cx - s * 15, pied - 68, cx - s * 22, pied - 52, 4);
  capsule(cx - s * 22, pied - 52, cx - s * 12, pied - 44, 4);
  // le cou, la tête
  capsule(cx, pied - 78, cx, pied - 74, 4);
  ellipse(cx, pied - 88, 9, 10);
  // le bras levé, et le disque
  capsule(cx + s * 15, pied - 70, cx + s * 22, pied - 92, 4);
  capsule(cx + s * 22, pied - 92, cx + s * 24, pied - 112, 4);
  balayerEllipse(cx + s * 24, pied - 118, 14, 4, (y, a, b) => { for (let x = a; x <= b; x++) {
    const nx = (x - cx - s * 24) / 15, ny = (y - pied + 118) / 5;
    pose(x, y, Math.abs(ny) > .55 ? C.j1 : orBombe(nx * .9, ny * .4 - .3, x, y, 1.1));
  } });
  // les lunettes noires, le sourire, la ceinture
  for (let x = cx - 8; x <= cx + 8; x++) { pose(x, pied - 90, C.k); if (Math.abs(x - cx) > 1) { pose(x, pied - 89, C.k); pose(x, pied - 88, C.k); } }
  pose(cx - 5, pied - 89, C.w); pose(cx + 3, pied - 89, C.n4);
  for (let x = cx - 3; x <= cx + 3; x++) pose(x, pied - 82, C.j0);
  for (let x = cx - 11; x <= cx + 11; x++) pose(x, pied - 47, C.j1);
  pose(cx, pied - 47, C.j5);
  // cerne d'encre, puis on pose le calque
  for (let y = 0; y < Hh; y++) for (let x = 0; x < L; x++) {
    const c = cal[y * L + x];
    if (c) { t.pt(ox + x, oy + y, c); continue; }
    const v = (dx, dy) => { const xx = x + dx, yy = y + dy; return xx >= 0 && yy >= 0 && xx < L && yy < Hh && cal[yy * L + xx]; };
    if (v(1, 0) || v(-1, 0) || v(0, 1) || v(0, -1)) t.pt(ox + x, oy + y, C.k);
  }
}
function socle(t, cx) {
  // l'ombre au sol
  balayerEllipse(cx + 4, 332, 44, 7, (y, a, b) => { for (let x = a; x <= b; x++) t.teinte(x, y, PAL, C.k, .6); });
  // le dessus, plus clair, puis la face de marbre noir et ses filets d'or
  remplir(t, cx - 32, 286, cx + 32, 330, (x, y) => {
    if (x === cx - 32 || x === cx + 31 || y === 329) return C.k;
    if (y < 292) return y === 286 ? C.k : y === 287 ? C.n5 : C.n4;
    if (y === 292 || y === 322) return C.j4;
    if (y === 293 || y === 323) return C.j1;
    const n = fbm(x * .08, y * .08, 3, 85 + cx);
    if (Math.abs(n - .5) < .02) return C.j2;
    const u = (x - cx + 32) / 64;
    const v = 1.2 - u * .6;
    return MARBRE.tramer((28 + n * 22) * v, (24 + n * 18) * v, (36 + n * 22) * v, x, y, 2.4);
  });
  // la plaque gravée
  bloc(t, cx - 16, 301, cx + 16, 313, R_OR);
  texte(t, 'NEEGY', cx, 305, 1, (x, y) => t.pt(x, y, C.j0));
}

// Le trône : haut dossier capitonné de velours rouge, cadre d'or, couronne.
function trone(t) {
  const x0 = 450, x1 = 510, y0 = 186, y1 = 264;
  remplir(t, x0 - 4, y0 - 6, x1 + 4, y1, (x, y) => {
    const u = (x - x0) / (x1 - x0), v = (y - y0) / (y1 - y0);
    const e = Math.min(x - x0 + 4, x1 + 3 - x, y - y0 + 6);
    // le dossier arrondi en haut
    const arc = y - (y0 - 6) - (1 - Math.cos((u - .5) * Math.PI)) * 0 + 0;
    if (arc < 0) return 0;
    if (e === 0) return C.k;
    if (e < 5) return orBombe(0, (e - 2.5) / 3 * (x < 480 ? 1 : -1) * .9, x, y, 1 - u * .4);
    // le capitonnage
    const cu = (x - x0 - 4) / 13, cv = (y - y0 - 2) / 14;
    const fu = cu - Math.round(cu), fv = cv - Math.round(cv);
    const d = Math.abs(fu) + Math.abs(fv);
    if (d < .1) return C.j3;
    const l = 1.1 - d * .9 - u * .35 + (1 - v) * .1;
    return ROUGE.tramer(170 * l, 44 * l, 44 * l, x, y, 2.2);
  });
  // la couronne au sommet
  for (let x = 464; x <= 496; x++) {
    const pic = 9 - Math.abs(((x - 464) % 8) - 4) * 2;
    for (let y = y0 - 7 - pic; y <= y0 - 6; y++) t.pt(x, y, y === y0 - 6 ? C.j1 : x < 478 ? C.j4 : C.j3);
    t.pt(x, y0 - 8 - pic, C.k);
  }
  for (const x of [464, 472, 480, 488, 496]) t.pt(x, y0 - 18, C.r4);
  // le contre-jour de la ville sur la tranche
  for (let y = y0; y < y1; y++) { t.teinte(x0 - 4, y, PAL, C.c5, .6); t.teinte(x1 + 3, y, PAL, C.c5, .6); }
}

// Le grand bureau de laque noire : plateau à filet d'or, façade à médaillon,
// la lampe, le téléphone d'or, les liasses.
function grandBureau(t) {
  // l'ombre portée
  balayerEllipse(480, 324, 156, 10, (y, a, b) => { for (let x = a; x <= b; x++) t.teinte(x, y, PAL, C.k, .65); });
  // la façade
  remplir(t, 344, 276, 616, 322, (x, y) => {
    if (x === 344 || x === 615 || y === 321) return C.k;
    if (y === 277) return C.j1;
    if (y === 318 || y === 319) return y === 318 ? C.j3 : C.j1;
    // trois panneaux en creux
    const p = x < 434 ? 0 : x < 526 ? 1 : 2, px0 = [350, 440, 532][p], px1 = [428, 520, 610][p];
    if (x >= px0 && x < px1 && y >= 284 && y < 312) {
      if (y === 284 || x === px0) return C.k;
      if (y === 311 || x === px1 - 1) return C.n4;
      const l = .6 + Math.exp(-(((x - px0 - 14) / 10) ** 2)) * .5;
      return MARBRE.tramer(34 * l, 28 * l, 44 * l, x, y, 2);
    }
    if (x === px0 - 1 || x === px1) return C.j2;
    const l = .9 - (y - 276) / 60;
    return MARBRE.tramer(40 * l, 32 * l, 50 * l, x, y, 2);
  });
  // le plateau, épais, vu un peu d'en haut ; la ville s'y reflète
  remplir(t, 336, 258, 624, 277, (x, y) => {
    if (y === 258 || x === 336 || x === 623) return C.k;
    if (y >= 272) return [C.j4, C.j3, C.j2, C.j1, C.k][y - 272];
    const u = (x - 336) / 288;
    const reflet = ((x - y * 2) % 90 + 90) % 90 < 10 ? .35 : 0;
    const l = .7 + reflet + (1 - Math.abs(u - .5) * 2) * .15;
    if (y === 259) return C.n5;
    return MARBRE.tramer(44 * l, 36 * l, 60 * l, x, y, 2);
  });
  // le médaillon d'or au centre de la façade
  balayerDisque(480, 298, 14, (y, a, b) => { for (let x = a; x <= b; x++) {
    const nx = (x - 480) / 15, ny = (y - 298) / 15, r = Math.hypot(nx, ny);
    t.pt(x, y, r > .82 ? C.k : r > .7 ? C.j1 : orBombe(nx * .8, ny * .8, x, y) || C.j2);
  } });
  lettreN(t, 475, 292, 11, 13, C.j0);
  // la lampe de bureau : pied d'or, abat-jour vert banquier, sa flaque de lumière
  for (let y = 258; y < 272; y++) for (let x = 360; x < 420; x++) {
    const d = Math.hypot((x - 384) / 1.6, y - 268);
    if (d < 22) t.teinte(x, y, PAL, C.y1, (1 - d / 22) * .7);
  }
  balayerEllipse(384, 262, 8, 2, (y, a, b) => t.hl(a, b, y, C.j2));
  t.hl(377, 391, 261, C.j4);
  for (let y = 236; y < 260; y++) { t.pt(384, y, C.j3); t.pt(385, y, C.j1); }
  for (let k = 0; k < 9; k++) for (let x = 372 + k; x <= 396 - k; x++) t.pt(x, 236 - k, k === 0 ? C.j3 : x < 382 ? C.l1 : C.l0);
  for (let x = 372; x <= 396; x++) t.pt(x, 237, C.y2);
  // le téléphone d'or
  balayerEllipse(578, 262, 11, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - 578) / 12, (y - 262) / 5, x, y) || C.j1); });
  for (let x = 568; x <= 588; x++) { const y = 254 + Math.round(((x - 578) / 10) ** 2 * 3); t.pt(x, y, C.j4); t.pt(x, y + 1, C.j1); }
  balayerEllipse(568, 257, 3, 2, (y, a, b) => t.hl(a, b, y, C.j3)); balayerEllipse(588, 257, 3, 2, (y, a, b) => t.hl(a, b, y, C.j3));
  t.ligne(589, 263, 604, 270, C.k);
  // les liasses de billets
  for (const [x, y] of [[428, 266], [448, 266], [438, 262]]) {
    remplir(t, x, y - 4, x + 16, y + 2, (xx, yy) => yy === y - 4 ? C.w : xx === x + 7 ? C.r3 : yy === y + 1 ? C.l0 : (xx + yy) & 1 ? C.y2 : C.lu2);
  }
  // le stylo-plume et le sous-main
  remplir(t, 500, 264, 552, 271, (x, y) => y === 264 ? C.r4 : C.r2);
  t.ligne(512, 266, 536, 268, C.j4);
}

// ---------------------------------------------------------------------------
// Le sol : dalles de marbre noir en perspective, joints d'or, veines ; la
// ville et l'or s'y reflètent ; le tapis rouge monte au bureau.
// ---------------------------------------------------------------------------
const VY = -500, TX = 64, TY = 46;
function peindreSol(t) {
  const lnBase = Math.log(SOL - VY);
  for (let y = SOL; y < H; y++) {
    const s = (y - VY) / (H - VY), v = (H - VY) / TY * (Math.log(y - VY) - lnBase);
    const j = Math.floor(v), fv = v - j, dv = 1 / (TY * s);
    const prof = (y - SOL) / (H - SOL);
    for (let x = 0; x < W; x++) {
      const X = 480 + (x - 480) / s, du = 1 / (TX * s);
      // le tapis rouge, à galons d'or, entre le bureau et le bas
      if (X >= 410 && X < 550 && y >= 318) {
        const tx = X - 410;
        if (tx < 2 || tx >= 138) { t.px[y * W + x] = C.k; continue; }
        if (tx < 7 || tx >= 133) { t.px[y * W + x] = (tx < 4 || tx >= 136) ? C.j3 : C.j1; continue; }
        const f = (1 - prof * .3) * (.92 + (hacher(x, y, 86) - .5) * .14 + (fbm(X * .05, v, 2, 87) - .5) * .2);
        const mu = ((tx - 70) / 18), mv = v * 1.4, dm = Math.abs(mu - Math.round(mu)) + Math.abs(mv - Math.round(mv));
        const motif = dm < .3 && dm > .2 ? 1.22 : 1;
        t.px[y * W + x] = ROUGE.tramer(150 * f * motif, 34 * f * motif, 36 * f * motif, x, y, 2);
        continue;
      }
      const u = (X - 480) / TX + .5, i = Math.floor(u), fu = u - i;
      // les joints d'or
      if (fu < du || fv < dv) { t.px[y * W + x] = (x + y) % 4 ? C.j1 : C.j2; continue; }
      let rel = 0;
      if (fv < dv * 2) rel = .2; else if (fv > 1 - dv) rel = -.2;
      if (fu < du * 2) rel += .1;
      const n = fbm(X * .02 + i * 7, v * 1.3 + j * 3, 3, 88);
      const zone = fbm(X * .008 + 3, v * .5, 2, 90);
      const veine = Math.abs(n - .5) + (zone < .55 ? 1 : 0);
      if (veine < .006) { t.px[y * W + x] = zone > .62 ? C.j2 : C.j1; continue; }
      const f = (1 - prof * .35) * (1 + rel + (hacher(i, j, 89) - .5) * .12) + (veine < .025 ? .25 : 0);
      t.px[y * W + x] = MARBRE.tramer((30 + n * 16) * f, (26 + n * 12) * f, (40 + n * 18) * f, x, y, 2.4);
    }
  }
  // l'ombre du soubassement
  for (let y = SOL; y < SOL + 5; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.k, .6 - (y - SOL) * .12);
}
// La baie se reflète dans le marbre ciré : d'abord ses teintes, retournées
// et faibles ; puis, sous chaque colonne de fenêtres allumées, une traînée
// verticale de leur couleur, qui s'efface en s'éloignant du mur.
function refletBaie(t) {
  const VIVES = [C.y1, C.l1, C.e1, C.v1, C.lu];
  for (let x = BAIE.x0; x < BAIE.x1; x++) {
    const compte = new Map();
    for (let y = 120; y < BAIE.y1; y++) {
      const c = t.px[y * W + x];
      if (VITRE[y * W + x] && VIVES.includes(c)) compte.set(c, (compte.get(c) || 0) + 1);
    }
    let coul = 0, n = 0;
    for (const [c, k] of compte) if (k > n) { n = k; coul = c; }
    for (let y = SOL + 2; y < 440; y++) {
      const dest = t.px[y * W + x];
      if (dest === C.j1 || dest === C.j2 || dest === C.j3 || dest === C.r1 || dest === C.r2 || dest === C.r3 || dest === C.r4 || dest === C.k) continue;
      const fond = 1 - (y - SOL) / 192;
      const ys = Math.round(BAIE.y1 - (y - SOL) * 1.1);
      let c = dest;
      if (ys >= BAIE.y0 && VITRE[ys * W + x]) c = PAL.teinter(c, t.px[ys * W + x], fond * fond * .3, x, y);
      if (n > 3) c = PAL.teinter(c, coul, Math.min(.75, n / 22) * fond ** 1.5, x, y);
      t.px[y * W + x] = c;
    }
  }
}

// ---------------------------------------------------------------------------
let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  VITRE = new Uint8Array(W * H);
  peindreBaie(t);
  cadreBaie(t);
  const avant = t.px.slice();
  peindreSol(t);
  refletBaie(t);
  for (const x of [40, 880]) colonne(t, x);
  trone(t);
  for (const [k, cx] of STATUES.entries()) { socle(t, cx); statue(t, cx, k ? -1 : 1); }
  grandBureau(t);
  // ce qui a été peint devant la vitre (colonnes, trône, statues) la masque
  for (let i = 0; i < W * H; i++) if (VITRE[i] && t.px[i] !== avant[i]) VITRE[i] = 0;
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
function voitures(t, temps) {
  for (let k = 0; k < 8; k++) {
    const voie = k % 2, sens = voie ? -1 : 1;
    const v = (44 + (k * 37) % 50) * sens, y = 96 + voie * 34 + (k % 3) * 5;
    const per = BAIE.x1 - BAIE.x0 + 60;
    const x = Math.round(BAIE.x0 - 30 + (((k * 211 + temps * v) % per) + per) % per);
    const c = [C.r3, C.lu, C.l0, C.j3][k % 4];
    for (let dx = -5; dx <= 5; dx++) for (let dy = -1; dy <= 1; dy++) {
      const xx = x + dx, yy = y + dy;
      if (!dansBaie(xx, yy) || !VITRE[yy * W + xx]) continue;
      if (dy === -1 && Math.abs(dx) > 2) continue;
      t.px[yy * W + xx] = dy === -1 ? C.l0 : dy === 1 ? C.k : c;
    }
    // phare devant, feu rouge derrière, faisceau
    const av = x + sens * 6, ar = x - sens * 6;
    if (dansBaie(av, y) && VITRE[y * W + av]) t.px[y * W + av] = C.y2;
    if (dansBaie(ar, y) && VITRE[y * W + ar]) t.px[y * W + ar] = C.e1;
    for (let d = 2; d < 16; d++) { const xx = av + sens * d; if (dansBaie(xx, y) && VITRE[y * W + xx]) t.teinte(xx, y, PAL, C.y2, (1 - d / 16) * .5); }
  }
}
function antennes(t, temps) {
  for (const [x, y, proche] of ANTENNES) {
    if (!dansBaie(x, y) || !VITRE[y * W + x]) continue;
    const on = Math.sin(temps * 2.2 + x * .37) > .55;
    if (!on) continue;
    t.pt(x, y, C.r4);
    if (proche) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) t.teinte(x + dx, y + dy, PAL, C.r4, .5);
  }
}
// Un reflet clair qui glisse en biais sur la vitre, très lentement.
function refletVitre(t, temps) {
  const per = BAIE.x1 - BAIE.x0 + 300;
  const x0 = BAIE.x0 - 150 + (temps * 22) % per;
  for (let y = BAIE.y0; y < BAIE.y1; y++) {
    const xc = Math.round(x0 + (BAIE.y1 - y) * .5);
    for (let dx = -14; dx <= 14; dx++) {
      const x = xc + dx;
      if (!dansBaie(x, y) || !VITRE[y * W + x]) continue;
      const k = dx > 9 ? .22 : dx < -5 ? .07 : .13;
      t.teinte(x, y, PAL, C.f3, k);
    }
  }
}
function paillettes(t, temps) {
  for (let i = 0; i < 40; i++) {
    const v = 5 + hacher(i, 1, 91) * 9, per = 540;
    const yy = Math.round(30 + ((hacher(i, 2, 91) * per + temps * v) % per));
    const x = Math.round((hacher(i, 3, 91) * W + Math.sin(temps * .4 + i) * 20 + temps * 3) % W);
    const face = Math.sin(temps * (2 + hacher(i, 4, 91) * 3) + i * 1.7);
    if (face > .93) {
      t.pt(x, yy, C.w);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) t.pt(x + dx, yy + dy, C.j4);
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) t.teinte(x + dx, yy + dy, PAL, C.j4, .5);
    } else if (face > .2) t.pt(x, yy, C.j3);
    else if (face > -.5) t.pt(x, yy, C.j1);
  }
}
// L'éclat qui court sur l'or des statues et du médaillon : une étoile à
// quatre branches qui apparaît, grandit et s'éteint.
const ECLATS = [[150 + 24, 170], [150 - 4, 200], [810 - 24, 170], [810 + 4, 200], [474, 292], [905, 60], [55, 60]];
function eclats(t, temps) {
  const cyc = temps * .7, n = Math.floor(cyc), ph = cyc - n;
  const [x, y] = ECLATS[Math.floor(hacher(n, 1, 92) * ECLATS.length)];
  const k = Math.sin(ph * Math.PI);
  if (k < .1) return;
  const L = Math.round(1 + k * 5);
  t.pt(x, y, C.w);
  for (let d = 1; d <= L; d++) {
    const a = (1 - d / (L + 1)) * k;
    for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) t.teinte(x + dx, y + dy, PAL, C.w, a);
  }
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    voitures(t, temps);
    antennes(t, temps);
    // l'enseigne BAR grésille
    if (Math.sin(temps * 3.1) + Math.sin(temps * 17.9) > 1.6) enseigneVille(t, ENSEIGNES[1], false);
    refletVitre(t, temps);
    paillettes(t, temps);
    eclats(t, temps);
    return t;
  }
  return { image };
}
