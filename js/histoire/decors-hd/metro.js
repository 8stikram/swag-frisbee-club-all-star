// ---------------------------------------------------------------------------
// LA STATION AEROPOLIS-CENTRE — salle 3 du chapitre 1, en pixel art HD.
//
// Le mur du fond en carreaux de métro blancs biseautés, sa frise bleue, le
// panneau émaillé de la station, trois affiches (AERO COLA, CE SOIR, SWAG
// CLUB) et le tableau des départs. Dessous, la fosse des voies : paroi
// crasseuse, câbles, rail de traction, ballast, traverses, deux rails ; un
// tunnel à chaque bout. Devant, le bord du quai et sa bande podotactile
// jaune, puis le quai en granito où l'on se bat, deux bancs, un distributeur,
// des flaques sous les fuites du plafond.
//
// Le train est dessiné PAR-DESSUS par le jeu, entre y≈112 et 248 : la fosse,
// les rails et les tunnels restent là où ils étaient.
//
// LUMIÈRE (déclarée d'abord) :
//   1. les réglettes fluorescentes au pied du mur : blanc froid, un peu vert ;
//      elles blanchissent le carrelage autour d'elles et tombent dans la fosse.
//      Celle de x=340 grésille : son état éteint est pré-calculé ;
//   2. les plafonniers (hors champ, au-dessus de nous) : des nappes douces
//      sur le quai, alignées sur les réglettes ;
//   3. les accents : distributeur (cyan), tableau des départs (ambre), feux
//      des tunnels (rouge, vert). La fosse n'est éclairée que par eux.
//
// MATIÈRES : faïence biseautée et son joint, émail bleu, papier d'affiche
// (déchiré, agrafé), béton suintant, ballast, acier des rails (champignon
// brillant), granito du quai (éclats clairs et sombres), tôle laquée rouge.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5, ecrire3x5, largeur3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
const FRISE = [60, 72];
const LEVRE = 108, FOSSE = 114, BALLAST = 202, BORD = 242, PODO = 246, QUAI = 257;
const RAILS = [214, 232];
const TUBES = [60, 200, 340, 480, 620, 760, 900];
const TUBE_Y = 96;
const GRESILLE = 340;
const ZONE_GRES = [270, 40, 470, 340];
const FLAQUES = [{ x: 300, y: 460, rx: 54, ry: 10 }, { x: 700, y: 520, rx: 58, ry: 11 }, { x: 150, y: 560, rx: 30, ry: 6 }];
const BANCS = [270, 610];
const DISTRIB = { x0: 874, x1: 930, haut: 258, bas: 344 };

const PAL = new Palette({
  // Faïence blanche et son joint
  k0: '#2a2e38', k1: '#4a4e5a', k2: '#6e7280', k3: '#9296a4', k4: '#b4b8c4', k5: '#d2d6de', k6: '#eaecf0', k7: '#fafcff',
  // Émail bleu (frise, panneau)
  u0: '#0a1030', u1: '#142058', u2: '#1e3088', u3: '#2a48b4', u4: '#4a6ad4', u5: '#8aa4ec',
  // Fosse : béton noirci, suintements
  n0: '#050508', n1: '#0a0b10', n2: '#111219', n3: '#191b24', n4: '#232632', n5: '#2f3341',
  // Ballast, traverses
  g0: '#0c0b0c', g1: '#18161a', g2: '#252228', g3: '#343038', g4: '#48434c', g5: '#605a62',
  // Acier
  m0: '#08090c', m1: '#1a1c22', m2: '#2c2f38', m3: '#464a56', m4: '#6c717e', m5: '#a2a8b6', m6: '#dfe4ee',
  // Jaune podotactile, rail de traction
  j0: '#3a2c08', j1: '#7a5c10', j2: '#b8901c', j3: '#e8c030', j4: '#fff0a0',
  // Granito du quai
  q0: '#1c1e26', q1: '#272a34', q2: '#333744', q3: '#404554', q4: '#4e5464', q5: '#626878', q6: '#7e8494', q7: '#a8aebc',
  // Affiches
  p1: '#3a0a3a', p2: '#7a1a5a', p3: '#c8306e', p4: '#f2698c', p5: '#ffc0d4',
  c1: '#06243a', c2: '#0c4a6a', c3: '#1a86a8', c4: '#35e0ff', c5: '#b0f6ff',
  o1: '#4a2a0a', o2: '#8a4a10', o3: '#d07a18', o4: '#ffaa2a', o5: '#ffd860', o6: '#fff4c0',
  // Bancs, feux
  r0: '#2a0608', r1: '#5a0e12', r2: '#981c1e', r3: '#c8302a', r4: '#f0604a', r5: '#ffb0a0',
  v1: '#0a3018', v2: '#1a7a3a', v3: '#3ae070', v4: '#b0ffc8',
  // Lumière des réglettes
  l1: '#9ab8b0', l2: '#c8e8dc', l3: '#e8fff4', l4: '#ffffff',
  // Papier, eau
  w1: '#6a6a70', w2: '#a8a6a0', w3: '#d8d4c8', w4: '#f4f0e4',
  e1: '#1a2232', e2: '#2a3448', e3: '#46546c', e4: '#7a8aa4',
  x: '#06070a'
});
const C = PAL.c;
const FAIENCE = PAL.sous(['k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7']);
const EMAIL = PAL.sous(['u0', 'u1', 'u2', 'u3', 'u4', 'u5']);
const NOIR = PAL.sous(['n0', 'n1', 'n2', 'n3', 'n4', 'n5']);
const PIERRE = PAL.sous(['g0', 'g1', 'g2', 'g3', 'g4', 'g5']);
const GRANITO = PAL.sous(['q0', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6']);

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function halo(t, cx, cy, rx, ry, cible, k, p = 1.5) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) ** p);
  }
}
// Texte à l'échelle s, avec une ombre d'un pixel.
function texte(t, txt, x, y, s, c, ombre) {
  glyphes3x5(txt, (gx, gy) => {
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (ombre) t.pt(x + gx * s + i + 1, y + gy * s + j + 1, ombre);
    }
  });
  glyphes3x5(txt, (gx, gy) => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) t.pt(x + gx * s + i, y + gy * s + j, c); });
}
function largeur(txt, s) { let l = 0; glyphes3x5(txt, () => {}); return (l = glyphes3x5(txt, () => {})) * s; }

// ---------------------------------------------------------------------------
// 1. Le mur : faïence, frise, panneau, affiches
// ---------------------------------------------------------------------------
function carreau(x, y, sombre) {
  // carreaux de 22×10 à joint d'un pixel, rangs décalés d'un demi-carreau
  const rang = Math.floor(y / 11), dec = rang % 2 ? 11 : 0;
  const cx = (x + dec) % 23, cy = y % 11;
  const id = Math.floor((x + dec) / 23);
  if (cx === 22 || cy === 10) return { joint: true, id, rang };
  return { joint: false, cx, cy, id, rang };
}
function peindreMur(t) {
  for (let y = 0; y < LEVRE; y++) for (let x = 0; x < W; x++) {
    const k = carreau(x, y);
    let v;
    if (y >= FRISE[0] && y < FRISE[1]) {
      // frise de carreaux bleus, plus petits
      const fx = x % 12, fy = y - FRISE[0];
      let b = fx === 11 || fy === 0 || fy === 11 ? 40 : 120 + (hacher(Math.floor(x / 12), 0, 3) - .5) * 20;
      if (fy === 1 || fx === 0) b += 40; else if (fy === 10 || fx === 10) b -= 30;
      if (fy === 5 || fy === 6) b += (fx === 5 || fx === 6) ? 80 : 0;
      t.px[y * W + x] = EMAIL.tramer(b * .3, b * .45, b, x, y, 2);
      continue;
    }
    // la crasse : plus forte en bas, coulures, carreaux fendus
    const crasse = lisse(30, LEVRE, y) * .35 + Math.max(0, fbm(x * .04, y * .02, 3, 4) - .45) * 1.2;
    if (k.joint) v = 90 - crasse * 40;
    else {
      v = 214 + (hacher(k.id, k.rang, 5) - .5) * 14;
      if (k.cy === 0 || k.cx === 0) v += 20;
      else if (k.cy === 9 || k.cx === 21) v -= 40;
      else if (k.cy === 1 && k.cx > 2 && k.cx < 12) v += 26;   // le reflet sur le biseau
      v -= crasse * 70;
      if (hacher(k.id, k.rang, 6) > .985 && Math.abs(k.cx - k.cy * 2) < 1) v = 100;   // fêlure
    }
    // l'ombre au plafond, en haut
    v *= .7 + .3 * lisse(0, 30, y);
    t.px[y * W + x] = FAIENCE.tramer(v * .96, v * .98, v * 1.02, x, y, 2);
  }
  // carreaux manquants : le mortier gris dessous
  for (let i = 0; i < 9; i++) {
    const x = Math.round(hacher(i, 1, 7) * 900) + 20, y = 76 + Math.round(hacher(i, 2, 7) * 18);
    const k = carreau(x, y); if (k.joint) continue;
    const x0 = x - k.cx, y0 = y - k.cy;
    for (let j = 0; j < 10; j++) for (let i2 = 0; i2 < 22; i2++) t.pt(x0 + i2, y0 + j, hacher(x0 + i2, y0 + j, 8) > .5 ? C.k1 : C.k2);
    t.hl(x0, x0 + 21, y0, C.k0);
  }
  // la lèvre du mur et le chemin de câbles au-dessus de la fosse
  t.hl(0, W - 1, LEVRE, C.k4); t.hl(0, W - 1, LEVRE + 1, C.k2); t.rect(0, LEVRE + 2, W, 3, C.n4); t.hl(0, W - 1, LEVRE + 5, C.n1);
}
function panneauStation(t) {
  const x0 = 330, y0 = 10, l = 300, h = 40;
  t.rect(x0 - 2, y0 - 2, l + 4, h + 4, C.x);
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + l; x++) {
    const bx = Math.min(x - x0, x0 + l - 1 - x), by = Math.min(y - y0, y0 + h - 1 - y), b = Math.min(bx, by);
    let c;
    if (b === 0) c = y === y0 ? C.u5 : C.u2;
    else if (b === 3) c = C.k6;
    else {
      const v = 150 - (y - y0) * 1.6 + (fbm(x * .08, y * .08, 2, 9) - .5) * 14;
      c = EMAIL.tramer(v * .3, v * .45, v, x, y, 2);
      // éclats d'émail rouillés sur les bords
      if (b < 6 && hacher(x, y, 10) > .965) c = C.o2;
    }
    t.pt(x, y, c);
  }
  // le logo M sur pastille jaune
  balayerDisque(x0 + 22, y0 + 20, 12, (y, a, b) => t.hl(a, b, y, C.x));
  balayerDisque(x0 + 22, y0 + 20, 11, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x - (x0 + 22) + y - (y0 + 20) < -8 ? C.j4 : C.j3); });
  const M = ['1000001', '1100011', '1010101', '1001001', '1000001', '1000001', '1000001'];
  M.forEach((r, j) => [...r].forEach((b, i) => { if (b === '1') { t.pt(x0 + 19 + i - 0, y0 + 16 + j, C.x); t.pt(x0 + 18 + i, y0 + 16 + j, C.x); } }));
  // AEROPOLIS-CENTRE
  const txt = 'AEROPOLIS-CENTRE', s = 3, lt = glyphes3x5(txt, () => {}) * s;
  texte(t, txt, Math.round(x0 + 40 + (l - 48 - lt) / 2), y0 + 13, s, C.k7, C.u0);
  // vis de fixation
  for (const [vx, vy] of [[x0 + 6, y0 + 6], [x0 + l - 7, y0 + 6], [x0 + 6, y0 + h - 7], [x0 + l - 7, y0 + h - 7]]) { t.pt(vx, vy, C.k5); t.pt(vx + 1, vy + 1, C.u0); }
  // ombre portée sur la faïence
  for (let y = y0 + h + 2; y < y0 + h + 6; y++) for (let x = x0 + 2; x < x0 + l + 4; x++) t.teinte(x, y, PAL, C.k0, .4 * (1 - (y - y0 - h - 2) / 4));
}
// Les affiches : fond, illustration, titre ; papier un peu déchiré.
const AFFICHES = [
  { x: 40, titre: 'AERO COLA', fond: ['p2', 'p1'], c: 'p5', ombre: 'p1', sous: 'GLACE !' },
  { x: 190, titre: 'CE SOIR', fond: ['o3', 'o1'], c: 'o6', ombre: 'o1', sous: 'NEON LIVE 21H' },
  { x: 670, titre: 'SWAG CLUB', fond: ['c2', 'c1'], c: 'c5', ombre: 'c1', sous: 'FRISBEE ALL STAR' }
];
const AFF_Y = 8, AFF_L = 124, AFF_H = 46;
function affiche(t, A, i) {
  const { x } = A, y = AFF_Y;
  t.rect(x - 2, y - 2, AFF_L + 4, AFF_H + 4, C.x);
  t.rect(x - 1, y - 1, AFF_L + 2, AFF_H + 2, C.m3);
  const f0 = PAL.def[A.fond[0]], f1 = PAL.def[A.fond[1]];
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const [a, b] = [rgb(f0), rgb(f1)];
  for (let yy = y; yy < y + AFF_H; yy++) for (let xx = x; xx < x + AFF_L; xx++) {
    const u = (yy - y) / AFF_H + (fbm(xx * .05, yy * .05, 2, 11 + i) - .5) * .3;
    t.pt(xx, yy, PAL.tramer(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, xx, yy, 1.5));
  }
  // illustration
  if (i === 0) {
    // une bouteille de cola qui pétille
    const bx = x + 100, by = y + 8;
    for (let j = 0; j < 34; j++) {
      const w = j < 8 ? 2 : j < 12 ? 2 + (j - 8) : j < 30 ? 6 : 6 - (j - 30);
      for (let k = -w; k <= w; k++) t.pt(bx + k, by + j, Math.abs(k) === w ? C.x : j > 14 && j < 22 ? C.p5 : k < -2 ? C.p4 : C.p3);
    }
    t.rect(bx - 2, by - 2, 5, 2, C.r3);
    for (let k = 0; k < 7; k++) t.pt(bx - 12 + Math.round(hacher(k, 1, 12) * 24), by + Math.round(hacher(k, 2, 12) * 30), C.p5);
  } else if (i === 1) {
    // une chanteuse en silhouette sous un projecteur, des étoiles
    halo(t, x + 102, y + 26, 22, 22, C.o6, .5, 1);
    balayerDisque(x + 102, y + 16, 4, (yy, a2, b2) => t.hl(a2, b2, yy, C.o1));
    balayerPoly([[x + 96, y + 21], [x + 108, y + 21], [x + 112, y + 44], [x + 92, y + 44]], (yy, a2, b2) => t.hl(a2, b2, yy, C.o1));
    t.ligne(x + 107, y + 22, x + 113, y + 14, C.o1); t.pt(x + 113, y + 13, C.o1); t.pt(x + 114, y + 12, C.o1);
    for (const [sx, sy] of [[x + 86, y + 8], [x + 117, y + 30], [x + 84, y + 34]]) { t.pt(sx, sy, C.o6); t.pt(sx - 1, sy, C.o5); t.pt(sx + 1, sy, C.o5); t.pt(sx, sy - 1, C.o5); t.pt(sx, sy + 1, C.o5); }
  } else {
    // le disque du club, en vol, et sa traînée
    for (let k = 0; k < 26; k++) t.pt(x + 76 + k, y + 30 - Math.round(k * .5), k % 3 ? C.c3 : C.c4);
    balayerEllipse(x + 106, y + 16, 12, 5, (yy, a2, b2) => t.hl(a2, b2, yy, C.x));
    balayerEllipse(x + 106, y + 16, 11, 4, (yy, a2, b2) => { for (let xx = a2; xx <= b2; xx++) t.pt(xx, yy, yy < y + 15 ? C.c5 : C.c4); });
    balayerEllipse(x + 106, y + 16, 5, 1, (yy, a2, b2) => t.hl(a2, b2, yy, C.c3));
  }
  // titre et sous-titre
  texte(t, A.titre, x + 6, y + 8, 2, C[A.c], C[A.ombre]);
  ecrire3x5(t, A.sous, x + 6, y + 23, C[A.c]);
  t.hl(x + 6, x + 6 + largeur3x5(A.sous), y + 30, C[A.c]);
  // agrafes, coin déchiré, papier qui gondole
  for (const [ax, ay] of [[x + 2, y + 2], [x + AFF_L - 4, y + 2], [x + 2, y + AFF_H - 3]]) t.hl(ax, ax + 1, ay, C.k5);
  for (let j = 0; j < 9; j++) for (let k = 0; k < 9 - j; k++) t.pt(x + AFF_L - 9 + j + k, y + AFF_H - 1 - j, k === 0 ? C.w2 : C.k4);
  for (let yy = y; yy < y + AFF_H; yy += 7) t.hl(x, x + AFF_L - 1, yy + 3, PAL.teinter(t.lire(x + 5, yy + 3), C.x, .3, x, yy));
}
function tableauDeparts(t) {
  const x0 = 840, y0 = 14, l = 92, h = 34;
  t.rect(x0 - 3, y0 - 3, l + 6, h + 6, C.x); t.rect(x0 - 2, y0 - 2, l + 4, h + 4, C.m3); t.hl(x0 - 2, x0 + l + 1, y0 - 2, C.m5);
  t.rect(x0, y0, l, h, C.n0);
  // grille de diodes éteintes
  for (let y = y0 + 2; y < y0 + h - 2; y++) for (let x = x0 + 2; x < x0 + l - 2; x++) if ((x + y) % 2 === 0) t.pt(x, y, C.n2);
  // fixations au plafond
  for (const fx of [x0 + 10, x0 + l - 11]) for (let y = 0; y < y0 - 3; y++) { t.pt(fx, y, C.m1); t.pt(fx + 1, y, C.m3); }
  ecrire3x5(t, 'PROCHAIN', x0 + 4, y0 + 4, C.o2);
}

// ---------------------------------------------------------------------------
// 2. La fosse : paroi, câbles, voies, tunnels
// ---------------------------------------------------------------------------
function peindreFosse(t) {
  // la paroi : la même faïence qu'en haut, mais noircie par les freins et
  // l'eau ; posée en aplats par carreau (pas de trame qui fourmille)
  for (let y = FOSSE; y < BALLAST; y++) for (let x = 0; x < W; x++) {
    const k = carreau(x, y + 3);
    const sale = fbm(Math.floor((x + (k.rang % 2 ? 11 : 0)) / 23) * .4, k.rang * .5, 2, 13);
    const coul = fbm(x * .22, y * .012, 2, 14);
    let c;
    if (k.joint) c = C.n1;
    else {
      c = sale > .55 ? C.n2 : C.n3;
      if (k.cy === 0) c = sale > .55 ? C.n3 : C.n4;
      else if (k.cy === 8) c = C.n2;
      if (k.cy === 1 && k.cx > 3 && k.cx < 10 && sale < .5) c = C.n5;
    }
    // suintements : longues coulures sombres, traces calcaires claires
    if (coul > .66 && y > 120) c = coul > .72 ? C.n0 : C.n1;
    else if (coul < .2 && y > 160 && !k.joint) c = C.n4;
    // le pied de la paroi, noirci
    if (y > BALLAST - 14 && hacher(x, y, 15) < (y - BALLAST + 14) / 14) c = C.n1;
    t.px[y * W + x] = c;
  }
  // chemin de câbles : trois câbles qui pendent entre des crochets
  for (let x = 0; x < W; x += 60) { t.rect(x, 130, 3, 8, C.m2); t.pt(x, 130, C.m4); }
  for (const [y0, c1, c2, f] of [[134, C.n1, C.m3, 2], [137, C.n1, C.m2, 3], [140, C.n0, C.n4, 4]]) {
    for (let x = 0; x < W; x++) {
      const u = (x % 60) / 60, y = Math.round(y0 + Math.sin(u * Math.PI) * f);
      t.pt(x, y, c2); t.pt(x, y + 1, c1); t.pt(x, y + 2, C.n0);
    }
  }
  // panneaux DANGER, niche de refuge, numéro de voie
  for (const dx of [262, 690]) {
    const y = 160;
    balayerPoly([[dx, y + 18], [dx + 10, y], [dx + 20, y + 18]], (yy, a, b) => { for (let x = a; x <= b; x++) t.pt(x, yy, x === a || x === b || yy === y + 18 ? C.x : C.j3); });
    t.vl(dx + 10, y + 6, y + 12, C.x); t.pt(dx + 10, y + 15, C.x);
    ecrire3x5(t, 'DANGER', dx - 1, y + 22, C.j2);
  }
  {
    const nx = 470, ny = 150, l = 34, h = 52;
    for (let y = ny; y < ny + h; y++) for (let x = nx; x < nx + l; x++) {
      const arc = y - ny < 10 && Math.hypot((x - nx - l / 2) / (l / 2), (y - ny - 10) / 10) > 1;
      if (arc) continue;
      t.pt(x, y, x === nx || x === nx + l - 1 || (y === ny + h - 1) ? C.n5 : C.n0);
    }
    ecrire3x5(t, 'V1', nx + 11, ny + 18, C.n4);
  }
  // le rail de traction et son capot jaune
  for (let x = 0; x < W; x++) {
    t.pt(x, BALLAST - 2, C.j3); t.pt(x, BALLAST - 1, C.j2); t.pt(x, BALLAST, C.j1); t.pt(x, BALLAST + 1, C.n0);
    if (x % 48 === 0) { t.rect(x, BALLAST + 2, 3, 4, C.m2); }
  }
  // ballast : cailloux, éclairés par-dessus
  for (let y = BALLAST + 2; y < BORD; y++) for (let x = 0; x < W; x++) {
    const c = fbm(x * .5, y * .7, 2, 15), cail = hacher(x >> 1, y >> 1, 16);
    let v = 26 + (c - .5) * 22 + (cail > .8 ? 10 : cail < .15 ? -8 : 0);
    v *= .85 + .15 * Math.sin(y * .9 + x * .3);
    t.px[y * W + x] = PIERRE.tramer(v * 1.05, v, v * .98, x, y, 2);
  }
  // traverses de béton, tous les 24
  for (let x = 4; x < W; x += 24) for (let y = 208; y < 240; y++) for (let k = 0; k < 14; k++) {
    let c = k === 0 ? C.g5 : k === 13 ? C.g1 : y === 208 ? C.g5 : y === 239 ? C.g0 : (hacher(x + k, y, 17) > .85 ? C.g3 : C.g4);
    t.pt(x + k, y, c);
  }
  // les deux rails : ombre, âme, champignon brillant, attaches
  for (const ry of RAILS) {
    for (let x = 0; x < W; x++) {
      t.pt(x, ry - 1, C.m6); t.pt(x, ry, C.m5); t.pt(x, ry + 1, C.m3); t.pt(x, ry + 2, C.m2); t.pt(x, ry + 3, C.m1);
      t.pt(x, ry + 4, C.g0); if (x & 1) t.pt(x, ry + 5, C.g1);
    }
    for (let x = 4; x < W; x += 24) { t.rect(x + 3, ry + 1, 3, 3, C.m4); t.rect(x + 9, ry + 1, 3, 3, C.m4); t.pt(x + 4, ry + 2, C.m6); t.pt(x + 10, ry + 2, C.m6); }
  }
  // tunnels : portail de béton, anneaux qui s'enfoncent dans le noir
  for (const cote of [0, 1]) {
    const x0 = cote ? 884 : 0, x1 = cote ? W : 76, bord = cote ? x0 : x1 - 1;
    for (let y = 116; y < BORD; y++) for (let x = x0; x < x1; x++) {
      const prof = cote ? (x - x0) / (x1 - x0) : (x1 - 1 - x) / (x1 - x0);
      if (!dansTunnel(x, y, cote)) continue;
      let v = 18 * (1 - prof) ** 1.5;
      // anneaux de voussoirs, de plus en plus serrés
      const ring = Math.abs(Math.sin(Math.pow(prof, .5) * 22));
      if (ring < .12 && y < 200) v += 6 * (1 - prof);
      let c = NOIR.tramer(v * .9, v, v * 1.2, x, y, 3);
      if (y > BALLAST) c = prof > .5 ? C.n0 : PIERRE.tramer(14 * (1 - prof), 13 * (1 - prof), 13 * (1 - prof), x, y, 2);
      if (RAILS.some(r => y === r - 1 || y === r) && prof < .85) c = prof < .4 ? C.m4 : C.m2;
      t.pt(x, y, c);
    }
    // petites lampes de tunnel qui s'éloignent
    for (let k = 0; k < 3; k++) {
      const x = cote ? x0 + 14 + k * 22 : x1 - 15 - k * 22, y = 126 + k * 4;
      t.pt(x, y, k === 0 ? C.o5 : k === 1 ? C.o4 : C.o3);
      halo(t, x, y, 8 - k * 2, 5 - k, C.o3, .4 - k * .1, 1);
    }
    // portail : un bandeau de béton qui suit l'arc
    for (let y = 104; y < BORD; y++) for (let x = x0 - 12; x < x1 + 12; x++) {
      if (dansTunnel(x, y, cote)) continue;
      let d = 99;
      for (let k = 1; k <= 7 && d === 99; k++) for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [k, k], [-k, k]]) if (dansTunnel(x + dx, y + dy, cote)) { d = k; break; }
      if (d > 7) continue;
      const v = (fbm(x * .2, y * .2, 2, 27) - .5) * 10;
      t.pt(x, y, d === 1 ? C.x : d === 7 ? C.n0 : d === 2 ? C.k4 : d === 3 ? C.k3 : v > 2 ? C.k1 : C.k2);
    }
    // le feu de signalisation, sur le portail
    const sx = cote ? x0 - 16 : x1 + 8;
    t.rect(sx, 150, 9, 22, C.x); t.rect(sx + 1, 151, 7, 20, C.m2);
    balayerDisque(sx + 4, 156, 2, (y, a, b) => t.hl(a, b, y, C.r1));
    balayerDisque(sx + 4, 165, 2, (y, a, b) => t.hl(a, b, y, C.v1));
    t.vl(sx + 4, 172, 200, C.m2);
  }
}

// L'ouverture d'un tunnel : un arc dont on ne voit que la moitié, coupé par
// le bord de l'écran.
function dansTunnel(x, y, cote) {
  const bordX = cote ? 934 : 26, r = 46, haut = 118;
  if (y >= BORD || y < haut) return false;
  const u = cote ? x - bordX : bordX - x;   // > 0 : vers l'intérieur du tunnel
  if (u < -r) return false;
  if (u >= 0) return y >= haut;
  const dy = haut + r - y;
  return dy <= 0 || u * u + dy * dy <= r * r;
}

// ---------------------------------------------------------------------------
// 3. Le quai : bord, bande podotactile, granito, bancs, distributeur
// ---------------------------------------------------------------------------
const RANGS = [];
{ let y = QUAI; while (y < H) { RANGS.push(y); y += Math.round(24 + (y - QUAI) / 22); } RANGS.push(H); }
function peindreQuai(t) {
  // la margelle de pierre, puis la bande jaune à picots
  for (let x = 0; x < W; x++) {
    t.pt(x, BORD, C.q7); t.pt(x, BORD + 1, C.q6); t.pt(x, BORD + 2, C.q5); t.pt(x, BORD + 3, C.q3);
    for (let y = PODO; y < QUAI - 1; y++) {
      const px = (x + (((y - PODO) >> 2) & 1) * 2) % 4, py = (y - PODO) % 4;
      let c = C.j2;
      if (px === 1 && py === 1) c = C.j4; else if (px === 2 && py === 2) c = C.j1; else if (px === 1 && py === 2 || px === 2 && py === 1) c = C.j3;
      const use = fbm(x * .05, y * .3, 2, 18);
      if (use < .35 && c === C.j2) c = C.j1;
      t.pt(x, y, c);
    }
    t.pt(x, QUAI - 1, C.q0);
  }
  // le granito : grandes dalles, éclats clairs et sombres, usure
  for (let r = 0; r + 1 < RANGS.length; r++) {
    const y0 = RANGS[r], y1 = RANGS[r + 1], l = 48 + r * 4, dec = r % 2 ? l / 2 : 0;
    for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
      const id = Math.floor((x + dec) / l);
      const joint = y === y0 || (x + dec) % l === 0;
      // damier de deux granitos, et une frise de dalles sombres le long du bord
      const frise = r === 1;
      const pair = (id + r) % 2 === 0;
      let v = (frise ? 50 : pair ? 74 : 62) + (hacher(id, r, 19) - .5) * 6 + (fbm(x * .03, y * .04, 3, 20) - .5) * 12;
      // le passage use le sol : plus clair et poli au milieu du quai
      v += 6 * Math.exp(-(((y - 400) / 90) ** 2));
      v *= .82 + .18 * lisse(QUAI, 320, y);
      // les nappes des plafonniers, fondues dans la matière (pas de trame par-dessus)
      let nap = 0;
      for (const tx of TUBES) nap += Math.exp(-(((x - tx - 30) / 120) ** 2) - (((y - 390) / 150) ** 2));
      v += 16 * Math.min(1, nap);
      // taches d'humidité autour des flaques
      for (const f of FLAQUES) { const d = Math.hypot((x - f.x) / (f.rx * 1.8), (y - f.y) / (f.ry * 3)); if (d < 1) v -= 10 * (1 - d) * fbm(x * .1, y * .1, 2, 28); }
      let c = frise ? GRANITO.tramer(v * .8, v * .9, v * 1.3, x, y, 4) : GRANITO.tramer(v * .92, v * .96, v * 1.12, x, y, 4);
      // les éclats du granito : petits, peu contrastés, groupés par deux
      const e = hacher(x >> 1, y >> 1, 21), e2 = hacher(x, y, 26);
      if (e > .955 && e2 > .4) c = v > 70 ? C.q6 : C.q5; else if (e < .035 && e2 > .4) c = v > 70 ? C.q3 : C.q1;
      else if (e > .953 && e2 < .06) c = C.u2;
      if (joint) c = C.q1;
      else if (y === y0 + 1) c = PAL.teinter(c, C.q7, .25, x, y);
      t.px[y * W + x] = c;
    }
  }
  // la ligne blanche « ne pas dépasser », peinte, usée
  for (let x = 0; x < W; x++) for (let y = QUAI + 18; y < QUAI + 20; y++) {
    if (fbm(x * .08, y * .5, 2, 29) < .36) continue;
    t.px[y * W + x] = y === QUAI + 18 ? C.w3 : C.w2;
  }
  // le médaillon de la station, incrusté dans le granito : un M dans un anneau
  {
    const cx = 480, cy = 418, rx = 64, ry = 26;
    for (let y = cy - ry - 2; y <= cy + ry + 2; y++) for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (d > 1.02) continue;
      const c0 = t.px[y * W + x];
      if (d > .9) t.px[y * W + x] = PAL.teinter(c0, C.j1, .5, x, y);
      else if (d > .84) t.px[y * W + x] = PAL.teinter(c0, C.q0, .5, x, y);
      else t.px[y * W + x] = PAL.teinter(c0, C.u1, .4, x, y);
    }
    const M = ['1000000001', '1100000011', '1010000101', '1001001001', '1000110001', '1000000001', '1000000001'];
    M.forEach((rg, j) => [...rg].forEach((b, i) => {
      if (b !== '1') return;
      for (let dj = 0; dj < 4; dj++) for (let di = 0; di < 5; di++) {
        const x = cx - 25 + i * 5 + di, y = cy - 14 + j * 4 + dj;
        t.px[y * W + x] = PAL.teinter(t.px[y * W + x], C.j2, .4, x, y);
      }
    }));
  }
  // ombre au pied de la bande
  for (let y = QUAI; y < QUAI + 4; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.q0, .4 * (1 - (y - QUAI) / 4));
  // grilles de drainage (les « bases » de l'ancien décor)
  for (const gx of [150, 470, 790]) {
    t.rect(gx, QUAI + 6, 42, 9, C.x);
    for (let k = 2; k < 42; k += 3) t.vl(gx + k, QUAI + 7, QUAI + 13, C.m3);
    t.hl(gx, gx + 41, QUAI + 15, C.q5);
  }
  // chewing-gums, mégots, un ticket
  for (let i = 0; i < 60; i++) {
    const x = Math.round(hacher(i, 1, 22) * W), y = Math.round(QUAI + 10 + hacher(i, 2, 22) * (H - QUAI - 14));
    const v = hacher(i, 3, 22);
    if (v < .6) { t.pt(x, y, C.q2); t.pt(x + 1, y, C.q2); t.pt(x, y + 1, C.q1); }
    else if (v < .85) { t.hl(x, x + 2, y, C.w3); t.pt(x + 3, y, C.o3); }
    else { t.rect(x, y, 5, 3, C.w3); t.hl(x, x + 4, y, C.w4); t.pt(x + 1, y + 1, C.u3); }
  }
  // flaques : elles renvoient les réglettes et la faïence
  for (const f of FLAQUES) {
    for (let y = f.y - f.ry - 3; y < f.y + f.ry + 3; y++) for (let x = f.x - f.rx - 8; x < f.x + f.rx + 8; x++) {
      const d = ((x - f.x) / f.rx) ** 2 + ((y - f.y) / f.ry) ** 2 + (fbm(x * .08, y * .2, 2, 23) - .5) * .8;
      if (d >= 1) continue;
      const u = (y - (f.y - f.ry)) / (2 * f.ry);
      // l'eau renvoie la faïence blanche du fond : des bandes claires cassées
      let c = u < .5 ? (((y + (x >> 3)) % 3 === 0) ? C.e3 : C.e2) : C.e1;
      if (u < .3 && bruit(x * .15, y * .9, 30) > .5) c = C.k2;
      if (d > .82) c = C.q1;
      // reflet d'une réglette : un trait blanc couché, brisé par les rides
      if (Math.abs(y - (f.y - f.ry * .3)) < 1 && Math.abs(x - f.x - 6) < f.rx * .4 && bruit(x * .3, 0, 24) > .35) c = C.l2;
      else if (Math.abs(y - (f.y - f.ry * .3) - 2) < 1 && Math.abs(x - f.x - 6) < f.rx * .25) c = C.e4;
      else if (u < .25 && d > .5) c = C.e3;
      t.pt(x, y, c);
    }
  }
}
function banc(t, x0) {
  const y = 274;
  // ombre
  halo(t, x0 + 40, y + 28, 50, 6, C.q0, .7, .7);
  // pieds en tube
  for (const px of [x0 + 6, x0 + 72]) for (let yy = y + 8; yy < y + 28; yy++) { t.pt(px, yy, C.x); t.pt(px + 1, yy, C.m4); t.pt(px + 2, yy, C.m2); t.pt(px + 3, yy, C.x); }
  for (const px of [x0 + 2, x0 + 76]) for (let yy = y + 26; yy < y + 29; yy++) t.hl(px - 1, px + 4, yy, yy === y + 26 ? C.m4 : C.m1);
  // assise en lattes de tôle perforée
  for (let yy = y; yy < y + 9; yy++) for (let x = x0; x < x0 + 80; x++) {
    let c = yy === y ? C.r5 : yy === y + 1 ? C.r4 : yy < y + 6 ? C.r3 : yy < y + 8 ? C.r2 : C.r1;
    if (yy > y + 1 && yy < y + 6 && (x - x0) % 4 === 2 && (yy - y) % 2 === 1) c = C.r1;
    if (x === x0 || x === x0 + 79) c = C.x;
    t.pt(x, yy, c);
  }
  t.hl(x0, x0 + 79, y - 1, C.x); t.hl(x0, x0 + 79, y + 9, C.x);
  // dossier
  for (let yy = y - 18; yy < y - 2; yy++) for (let x = x0 + 2; x < x0 + 78; x++) {
    let c = (yy - y + 18) % 5 === 0 ? C.r1 : (yy - y + 18) % 5 === 1 ? C.r4 : C.r3;
    if (x === x0 + 2 || x === x0 + 77 || yy === y - 18) c = C.x;
    t.pt(x, yy, c);
  }
  for (const px of [x0 + 8, x0 + 70]) for (let yy = y - 2; yy < y; yy++) t.hl(px, px + 2, yy, C.m2);
}
function distributeur(t) {
  const D = DISTRIB;
  halo(t, (D.x0 + D.x1) / 2 - 4, D.bas + 2, 44, 7, C.q0, .8, .7);
  for (let y = D.haut; y < D.bas; y++) for (let x = D.x0; x < D.x1; x++) {
    const bx = x - D.x0, by = y - D.haut, l = D.x1 - D.x0;
    let c = bx < 4 ? C.u4 : bx > l - 6 ? C.u1 : C.u3;
    if (bx === 0 || bx === l - 1 || by === 0 || y === D.bas - 1) c = C.x;
    else if (by === 1) c = C.u5;
    // écran
    if (bx > 5 && bx < 34 && by > 6 && by < 30) c = by === 7 ? C.c5 : (hacher(x, y, 25) > .9 ? C.c3 : C.c4);
    // vitrine de canettes
    if (bx > 5 && bx < 34 && by > 33 && by < 64) {
      const cx = (bx - 6) % 7, cy = (by - 34) % 10;
      c = cx < 5 && cy < 8 ? ((Math.floor((bx - 6) / 7) + Math.floor((by - 34) / 10)) % 3 === 0 ? (cx < 2 ? C.p5 : C.p3) : (Math.floor((bx - 6) / 7) % 2 ? (cx < 2 ? C.o5 : C.o3) : (cx < 2 ? C.c5 : C.c3))) : C.u0;
    }
    // boutons et fente
    if (bx > 37 && bx < l - 6 && by > 8 && by < 36 && (by - 8) % 7 < 4) c = (by - 8) % 7 === 0 ? C.j4 : C.j3;
    if (bx > 38 && bx < l - 7 && by > 44 && by < 48) c = C.x;
    if (bx > 6 && bx < 34 && by > 70 && by < 80) c = by === 71 ? C.x : C.u1;
    t.pt(x, y, c);
  }
  ecrire3x5(t, 'AERO', D.x0 + 40, D.haut + 54, C.k6);
  halo(t, D.x0 + 20, D.haut + 18, 36, 26, C.c4, .3, 1.2);
  // la lueur de l'écran sur le quai
  halo(t, D.x0 + 14, D.bas + 10, 40, 10, C.c3, .3, 1.2);
}

// ---------------------------------------------------------------------------
// 4. La lumière
// ---------------------------------------------------------------------------
function reglette(t, x, allumee) {
  t.rect(x - 3, TUBE_Y - 1, 66, 11, C.x);
  t.rect(x - 2, TUBE_Y, 64, 9, C.m3); t.hl(x - 2, x + 61, TUBE_Y, C.m5);
  for (let k = 0; k < 60; k++) {
    t.pt(x + k, TUBE_Y + 3, allumee ? C.l4 : C.k2);
    t.pt(x + k, TUBE_Y + 4, allumee ? C.l3 : C.k1);
    t.pt(x + k, TUBE_Y + 5, allumee ? C.l2 : C.k1);
  }
  t.vl(x - 1, TUBE_Y + 2, TUBE_Y + 6, C.m1); t.vl(x + 60, TUBE_Y + 2, TUBE_Y + 6, C.m1);
}
function lumiereReglette(t, x, k = 1) {
  const cx = x + 30, cy = TUBE_Y + 4;
  // sur la faïence : une couronne qui blanchit les carreaux
  for (let y = Math.max(0, cy - 56); y < LEVRE; y++) for (let x = cx - 110; x <= cx + 110; x++) {
    const d = Math.hypot((x - cx) / 110, (y - cy + 6) / 50);
    if (d < 1) t.teinte(x, y, PAL, C.l3, .42 * k * (1 - d) ** 1.6);
  }
  // dans la fosse : une nappe qui s'effiloche vers le bas
  for (let y = FOSSE; y < BORD; y++) {
    const u = (y - FOSSE) / (BORD - FOSSE), larg = 50 + u * 60;
    for (let xx = Math.round(cx - larg); xx <= cx + larg; xx++) {
      const f = 1 - Math.abs(xx - cx) / larg;
      if (y >= BALLAST) t.teinte(xx, y, PAL, C.l2, .22 * k * f * (1 - u * .6));
      else if (f > .5) t.teinte(xx, y, PAL, C.n5, .5 * k * (f - .5) * 2 * (1 - u));
    }
  }
}
function lumiereQuai(t, x, k = 1) {
  halo(t, x + 30, 266, 110, 20, C.l3, .2 * k, 1.2);
}

// ---------------------------------------------------------------------------
// Le fond fixe et l'état « réglette éteinte »
// ---------------------------------------------------------------------------
let FOND = null, GRES = null;
function zone(toile, [x0, y0, x1, y1]) {
  const l = x1 - x0, z = new Uint32Array(l * (y1 - y0));
  for (let y = y0; y < y1; y++) z.set(toile.px.subarray(y * W + x0, y * W + x1), (y - y0) * l);
  return z;
}
function recopier(t, z, [x0, y0, x1, y1]) {
  const l = x1 - x0;
  for (let y = y0; y < y1; y++) t.px.set(z.subarray((y - y0) * l, (y - y0 + 1) * l), y * W + x0);
}
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  panneauStation(t);
  AFFICHES.forEach((A, i) => affiche(t, A, i));
  tableauDeparts(t);
  peindreFosse(t);
  peindreQuai(t);
  for (const x of BANCS) banc(t, x);
  distributeur(t);
  // un journal oublié sur le premier banc
  t.rect(284, 270, 16, 4, C.w3); t.hl(284, 299, 270, C.w4); t.hl(286, 296, 272, C.w1);
  // la lumière : toutes les réglettes sauf celle qui grésille…
  for (const x of TUBES) if (x !== GRESILLE) { lumiereReglette(t, x); lumiereQuai(t, x); }
  for (const x of TUBES) if (x !== GRESILLE) reglette(t, x, true);
  // … dont on garde l'état éteint, puis qu'on allume
  const eteinte = new Toile(W, H); eteinte.copier(t);
  reglette(eteinte, GRESILLE, false);
  lumiereQuai(eteinte, GRESILLE, .35);
  GRES = zone(eteinte, ZONE_GRES);
  lumiereReglette(t, GRESILLE); lumiereQuai(t, GRESILLE);
  reglette(t, GRESILLE, true);
  // feux des tunnels : halos fixes (les ampoules clignotent à l'image)
  halo(t, 84, 156, 16, 12, C.r3, .4, 1.2);
  halo(t, 872, 165, 16, 12, C.v3, .4, 1.2);
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
const RAT = [
  '..xx......',
  '.xmmx.....',
  'xmmmmxx..x',
  'xmmmmmmxx.',
  '.x.x.x....'
];
export function creer() {
  peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    // la réglette qui grésille
    const g = hacher(Math.floor(temps * 14), 7, 30);
    if (g < .14 || (g < .22 && Math.floor(temps * 30) % 2)) recopier(t, GRES, ZONE_GRES);

    // tableau des départs : compte à rebours et deux-points qui clignotent
    {
      const x0 = 840, y0 = 14, n = 9 - (Math.floor(temps) % 10);
      const txt = (Math.floor(temps * 2) % 2 ? '00:3' : '00 3') + n;
      glyphes3x5(txt, (gx, gy) => {
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) t.pt(x0 + 8 + gx * 2 + i, y0 + 14 + gy * 2 + j, j === 0 ? C.o5 : C.o4);
      });
      if (n < 3 && Math.floor(temps * 4) % 2) ecrire3x5(t, 'PROCHAIN', x0 + 4, y0 + 4, C.o5);
      for (let k = 0; k < 4; k++) t.pt(x0 + 64 + k * 5, y0 + 18, (Math.floor(temps * 3) + k) % 4 === 0 ? C.o5 : C.o2);
    }
    // feux des tunnels
    {
      const r = Math.sin(temps * 2) > -.6;
      balayerDisque(84 + 4 - 4 + 0, 156, 2, (y, a, b) => t.hl(a, b, y, r ? C.r4 : C.r2));
      if (r) t.pt(83, 155, C.r5);
      const v = Math.sin(temps * 1.3) > -.2;
      balayerDisque(872, 165, 2, (y, a, b) => t.hl(a, b, y, v ? C.v3 : C.v2));
      if (v) t.pt(871, 164, C.v4);
    }
    // un reflet qui court sur les rails
    for (const ry of RAILS) {
      const x = Math.round(((temps * 90 + ry * 7) % (W + 200)) - 100);
      for (let k = -8; k <= 8; k++) t.teinte(x + k, ry - 1, PAL, C.l4, .6 * (1 - Math.abs(k) / 9));
    }
    // un rat qui file le long du rail, de temps en temps
    {
      const p = (temps / 9) % 1;
      if (p < .25) {
        const x = Math.round(W + 20 - p / .25 * (W + 60)), y = 222, f = Math.floor(temps * 12) & 1;
        RAT.forEach((r, j) => [...r].forEach((ch, i) => {
          if (ch === '.') return;
          if (j === 4 && f && i % 2) return;
          t.pt(x + i, y + j, ch === 'x' ? C.x : C.g4);
        }));
        t.pt(x + 1, y + 2, C.r4);
      }
    }
    // l'affiche du SWAG CLUB : un coin décollé qui bat dans le courant d'air du tunnel
    {
      const A = AFFICHES[2], cx = A.x + AFF_L, cy = AFF_Y + AFF_H;
      const lev = Math.round(3 + Math.sin(temps * 6) * 2 + Math.sin(temps * 13) * 1);
      for (let j = 0; j < 9; j++) for (let k = 0; k < 9 - j; k++) t.pt(cx - 9 + j + k, cy - 1 - j - (k < lev ? lev - k : 0), k === 0 ? C.w2 : C.w3);
    }
    // les gouttes qui tombent du plafond dans les flaques, et leurs ronds
    FLAQUES.slice(0, 2).forEach((f, i) => {
      const per = 1.3 + i * .4, p = ((temps + i * .7) / per) % 1;
      const yb = f.y - 2, y = Math.round(p * p * (yb + 20)) - 10;
      if (y < yb) for (let k = 0; k < 4; k++) t.teinte(f.x, y - k, PAL, C.l3, .7 * (1 - k / 4));
      const q = ((temps + i * .7) / per + .999) % 1;
      if (p > .85 || p < .5) {
        const r = 1 + ((p > .85 ? p - .85 : p + .15) / .65) * 14, a0 = 1 - r / 15;
        for (let a = 0; a < 6.283; a += .18) {
          const x = Math.round(f.x + Math.cos(a) * r), yy = Math.round(f.y + Math.sin(a) * r * .32);
          t.teinte(x, yy, PAL, C.e4, .7 * a0);
        }
        if (p > .85 && p < .9) { t.pt(f.x, f.y - 3, C.l3); t.pt(f.x - 2, f.y - 2, C.e4); t.pt(f.x + 2, f.y - 2, C.e4); }
      }
      void q;
    });
    return t;
  }
  return { image };
}
