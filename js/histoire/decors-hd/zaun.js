// ---------------------------------------------------------------------------
// L'ENTREPÔT DES FOSSES (ZAUN) — chapitre 4 « Le Projet Alphonse », salle 1.
// Deux écrans de large (1920 × 600) : la caméra suit le héros vers la droite.
// Un entrepôt crasseux de la ville basse : tuyaux de chemtech, cuves de
// Shimmer fêlées qui fuient, caisses, un coffre-fort énorme à gauche, une
// chaudière à piston, et au milieu-droite une porte blindée défoncée de
// l'intérieur (un blaireau géant va passer par là). Plus loin, le quai de
// chargement et son rideau de fer à moitié levé : la sortie.
//
//   x 0–700      le coffre-fort, les deux cuves de Shimmer, les caisses ;
//   x 700–1220   la chaudière à piston, l'étagère de fûts, les tags ;
//   x 1220–1400  la porte blindée défoncée (l'entrée du blaireau) ;
//   x 1400–1920  la passerelle, les bocaux de Shimmer, le rideau du quai.
//
// VUE : sans point de fuite (la caméra défile) : le mur du fond est de face,
// les joints du sol qui reculent sont verticaux, les rangées de dalles
// s'épaississent vers nous.
//
// LUMIÈRE (déclarée d'abord) :
//  - à gauche, les deux cuves de Shimmer : la lumière principale, VIOLETTE,
//    qui coule sur le mur, la passerelle, le flanc du coffre, et fait une
//    flaque luisante sur le sol (là où la cuve fêlée fuit) ;
//  - au milieu, le hublot de la chaudière : un cœur de chemtech VERT qui bat ;
//  - la porte défoncée et le rideau du quai : par les trous entre le
//    brouillard VERT ACIDE de la ville basse, qui découpe deux nappes de
//    lumière sur le sol ;
//  - deux lampes-cages AMBRE suspendues, qui grésillent ;
//  - le reste dans une pénombre de suie vert-de-gris.
//
// MATIÈRES : briques noircies de suie, tôles d'acier rivetées rongées de
// rouille, cuivre et laiton verdis (tuyaux, cerclages, coffre, chaudière),
// verre épais des cuves, Shimmer violet, chemtech vert, bois de caisses au
// pochoir, peinture en bombe rose et cyan, béton gras du sol en dalles,
// caillebotis d'acier, chaînes de fer, lattes du rideau de fer.
//
// Plan vertical : plafond 0-40, mur 40-250 (briques 40-140, tôles 140-236,
// tuyau de cuivre au pied 236-250), passerelles à y 112, sol 250-600.
// SORTIE : le rideau du quai, x 1712-1848 ; SORTIE [1712, 206, 1848, 242] en
// centre de perso (convention des chapitres : les pieds sont 48 px plus bas).
// ENTRÉE DU BLAIREAU : la porte défoncée, trou x 1240-1360 × 96-252.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, bayer, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

// ---------------------------------------------------------------------------
// Ce dont le jeu se sert (BORNES et OBSTACLES : les PIEDS des persos ;
// SORTIE et PORTE_BLAIREAU : le centre du perso, comme dans les chapitres)
// ---------------------------------------------------------------------------
export const LARGEUR = 1920;
export const BORNES = [40, 258, 1880, 588];
export const SORTIE = [1712, 206, 1848, 242];
export const PORTE_BLAIREAU = [1240, 206, 1360, 242];
export const OBSTACLES = [
  [1328, 282, 1446, 340]    // le battant arraché, couché au sol devant la porte
];

const W = LARGEUR, H = 600;
const SOL = 250;

const PAL = new Palette({
  k: '#060508',
  // Rouille, fer brun, brique
  f0: '#100b0c', f1: '#1b1312', f2: '#2a1c18', f3: '#3c281e', f4: '#523524', f5: '#6c462c', f6: '#8c5c36', f7: '#b07a46',
  // Acier vert-de-gris, suie, béton
  s0: '#0a0d0c', s1: '#121715', s2: '#1a211e', s3: '#242d29', s4: '#313c36', s5: '#424f47', s6: '#58675c', s7: '#768678', s8: '#9cac9c',
  // Cuivre, laiton
  c0: '#2a1408', c1: '#4c2810', c2: '#764018', c3: '#a46026', c4: '#d08c3a', c5: '#f2be62',
  // Vert-de-gris du cuivre
  n1: '#123630', n2: '#1e5648', n3: '#307c66',
  // Shimmer violet
  v0: '#12061a', v1: '#260b38', v2: '#441262', v3: '#701c96', v4: '#a42ccc', v5: '#d65cf6', v6: '#f4b4ff',
  // Chemtech vert
  g0: '#051206', g1: '#0b260e', g2: '#124a16', g3: '#1f7c1c', g4: '#46c028', g5: '#9cee48', g6: '#e2ffa0',
  // Bois des caisses
  b1: '#2a1a0e', b2: '#4a3018', b3: '#6c4a26', b4: '#8e6838', b5: '#b08a52',
  // Lampe ambre, jaune danger
  a1: '#5a3008', a2: '#b06a10', a3: '#f0a828', a4: '#ffe08a',
  y1: '#5c4808', y2: '#c8a010', y3: '#f0d040',
  // Bombe rose et cyan des tags
  q1: '#8a1a5a', q2: '#ff4aa8', q3: '#ffa6d6', u1: '#0e5a7a', u2: '#2ac8f0', u3: '#a8f0ff',
  w: '#f4f0ff'
});
const C = PAL.c;
const BRIQUE = PAL.sous(['k', 'f0', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6']);
const ACIER = PAL.sous(['k', 's0', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8']);
const ROUILLE = PAL.sous(['k', 's1', 's2', 's3', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7']);
const CUIVRE = PAL.sous(['k', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'n1', 'n2', 'n3']);
const VIOLET = PAL.sous(['k', 'v0', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6']);
const VERT = PAL.sous(['k', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6']);
const BOIS = PAL.sous(['k', 'b1', 'b2', 'b3', 'b4', 'b5']);
const BETON = PAL.sous(['k', 's0', 's1', 's2', 's3', 's4', 's5', 's6', 'f2', 'f3']);

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c)) * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
// Profondeur du sol : sans point de fuite, seule l'épaisseur des rangées change.
const solZ = y => 51000 / (y + 300);
function halo(t, cx, cy, r, cible, k, ey = 1) {
  for (let y = Math.max(0, Math.floor(cy - r / ey)); y < Math.min(H, cy + r / ey); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}
// Remplit une zone avec f(x, y) → couleur (0 = rien) et la cerne de noir.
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
// Cylindre éclairé à gauche : luminosité selon u (-1..1).
const cyl = u => .35 + Math.sqrt(Math.max(0, 1 - u * u)) * .45 - u * .22;

// Les lumières, en intensité 0..1
const PORTE = { x0: 1240, x1: 1360, y0: 96, y1: SOL };
const QUAI = { x0: 1712, x1: 1848, y0: 92, ybas: 174, y1: SOL };
const LAMPES = [{ x: 600, y: 82 }, { x: 1560, y: 82 }];
function lumV(x, y) { return Math.exp(-(((x - 335) / 150) ** 2 + ((y - 150) / 120) ** 2)) + .6 * Math.exp(-(((x - 1550) / 90) ** 2 + ((y - 220) / 60) ** 2)); }
function lumG(x, y) { return Math.exp(-(((x - 1300) / 100) ** 2 + ((y - 190) / 110) ** 2)) + Math.exp(-(((x - 1780) / 100) ** 2 + ((y - 220) / 80) ** 2)) + .8 * Math.exp(-(((x - 876) / 90) ** 2 + ((y - 150) / 90) ** 2)); }
function lumA(x, y) { let k = 0; for (const L of LAMPES) k += Math.exp(-(((x - L.x) / 110) ** 2 + ((y - 130) / 90) ** 2)); return k; }

// ---------------------------------------------------------------------------
// Le mur : briques de suie en haut, tôles rivetées rouillées en bas
// ---------------------------------------------------------------------------
function peindreMur(t) {
  for (let y = 40; y < SOL; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y < 140) {
      const bh = 10, bw = 26, ry = Math.floor(y / bh), off = (ry & 1) * 13, rx = Math.floor((x + off) / bw);
      const jx = x + off - rx * bw, jy = y - ry * bh;
      let v = 62 + (hacher(rx, ry, 3) - .5) * 26 + (fbm(x * .05, y * .05, 3, 4) - .5) * 20;
      v *= 1 - lisse(.5, .75, fbm(x * .035, y * .008, 3, 5)) * .55 * (1 - (y - 40) / 140);
      if (jy === bh - 1 || jx === bw - 1) v *= .45; else if (jy === 0) v *= 1.15;
      v *= .9 + lumV(x, y) * .3 + lumA(x, y) * .4 + lumG(x, y) * .15;
      c = BRIQUE.tramer(v * 1.1, v * .8, v * .7, x, y, 2);
    } else {
      const pw = 96, ph = 48, ry = Math.floor((y - 140) / ph), rx = Math.floor((x + (ry & 1) * 40) / pw);
      const jx = x + (ry & 1) * 40 - rx * pw, jy = y - 140 - ry * ph;
      let v = 70 + (hacher(rx, ry, 6) - .5) * 20 + (fbm(x * .04, y * .06, 3, 7) - .5) * 26;
      const rouille = fbm(x * .06, y * .015, 3, 8) + (jy > ph - 14 ? .1 : 0);
      if (jx === 0 || jy === 0) v *= 1.4; else if (jx === pw - 1 || jy === ph - 1) v *= .35;
      if ((jy === 4 || jy === ph - 5) && jx % 12 === 6) v *= 1.8;
      if ((jy === 5 || jy === ph - 4) && jx % 12 === 7) v *= .5;
      v *= .85 + lumV(x, y) * .35 + lumA(x, y) * .35 + lumG(x, y) * .25;
      c = rouille > .62 ? ROUILLE.tramer(v * 1.25, v * .85, v * .65, x, y, 2) : ACIER.tramer(v * .9, v, v * .95, x, y, 2);
    }
    t.px[y * W + x] = c;
  }
  // le tuyau de cuivre qui court au pied du mur
  for (let y = 236; y < SOL; y++) for (let x = 0; x < W; x++) {
    const u = (y - 243) / 7;
    let v = cyl(u) * 200;
    if (x % 120 < 6) v *= .7;
    const vert = fbm(x * .08, y * .3, 2, 9) > .62;
    t.px[y * W + x] = vert ? CUIVRE.tramer(v * .3, v * .7, v * .6, x, y, 2) : CUIVRE.tramer(v * 1.1, v * .65, v * .35, x, y, 2);
  }
  t.hl(0, W - 1, 235, C.k); t.hl(0, W - 1, SOL - 1, C.k);
  for (let x = 4; x < W; x += 120) { t.rect(x, 234, 6, 17, C.s2); t.vl(x, 234, 250, C.s5); }
  // le plafond : poutrelle en I
  for (let y = 0; y < 40; y++) for (let x = 0; x < W; x++) {
    let v = 22 + fbm(x * .02, y * .1, 2, 10) * 14;
    if (y >= 6 && y < 12) v = y === 6 ? 120 : 80;
    if (y >= 12 && y < 26) v = 46 + (y === 12 ? -20 : 0);
    if (y >= 26 && y < 34) v = y === 26 ? 130 : y === 33 ? 30 : 86;
    if (x % 160 < 4 && y >= 12 && y < 26) v = 100;
    v *= .9 + lumA(x, 40) * .5;
    t.px[y * W + x] = ROUILLE.tramer(v * 1.05, v * .9, v * .8, x, y, 2);
  }
  t.hl(0, W - 1, 39, C.k);
}

// ---------------------------------------------------------------------------
// Tuyaux : un gros cuivre sous le plafond, deux tubes de chemtech vitrés,
// des descentes, une vanne qui crache de la vapeur.
// ---------------------------------------------------------------------------
const TUBES = [{ x0: 430, x1: 730, y: 60 }, { x0: 1420, x1: 1700, y: 60 }];
function tuyauH(t, x0, x1, yc, r, cuivre = true) {
  for (let y = yc - r; y <= yc + r; y++) for (let x = x0; x <= x1; x++) {
    const u = (y - yc) / r;
    let v = cyl(u) * 210;
    if ((x - x0) % 90 < 5) v *= (x - x0) % 90 === 0 ? 1.4 : .75;
    const c = Math.abs(u) > .92 ? C.k : cuivre ? (fbm(x * .07, y * .2, 2, 11) > .64 ? CUIVRE.tramer(v * .3, v * .7, v * .6, x, y, 2) : CUIVRE.tramer(v * 1.1, v * .66, v * .34, x, y, 2)) : ACIER.tramer(v * .8, v * .9, v * .85, x, y, 2);
    t.pt(x, y, c);
  }
}
function tuyauV(t, xc, y0, y1, r, cuivre = true) {
  for (let y = y0; y <= y1; y++) for (let x = xc - r; x <= xc + r; x++) {
    const u = (x - xc) / r;
    let v = cyl(u) * 200;
    if ((y - y0) % 70 < 4) v *= (y - y0) % 70 === 0 ? 1.4 : .75;
    const c = Math.abs(u) > .92 ? C.k : cuivre ? (fbm(x * .2, y * .05, 2, 12) > .64 ? CUIVRE.tramer(v * .3, v * .7, v * .6, x, y, 2) : CUIVRE.tramer(v * 1.1, v * .66, v * .34, x, y, 2)) : ACIER.tramer(v * .8, v * .9, v * .85, x, y, 2);
    t.pt(x, y, c);
  }
}
function peindreTuyaux(t) {
  tuyauH(t, 0, W - 1, 48, 7);
  let x = 0;
  for (const T of TUBES) { tuyauH(t, x, T.x0 - 1, 61, 4, false); x = T.x1 + 1; }
  tuyauH(t, x, W - 1, 61, 4, false);
  for (const T of TUBES) {
    for (let y = T.y - 5; y <= T.y + 5; y++) for (let x = T.x0; x <= T.x1; x++) {
      const u = (y - T.y) / 5;
      let c = Math.abs(u) > .85 ? C.k : u < -.5 ? C.g6 : u < -.1 ? C.g4 : u < .5 ? C.g3 : C.g2;
      if ((x - T.x0) % 60 < 4) c = Math.abs(u) > .85 ? C.k : u < 0 ? C.c4 : C.c2;
      t.pt(x, y, c);
    }
    halo(t, (T.x0 + T.x1) / 2, T.y + 8, 170, C.g4, .18, 3.2);
  }
  for (const [xx, r, cu] of [[214, 6, true], [692, 4, false], [1010, 6, true], [1206, 4, false], [1896, 6, true]]) {
    tuyauV(t, xx, cu ? 55 : 66, 235, r, cu);
    if (cu) { t.rect(xx - 8, 52, 17, 6, C.c2); t.hl(xx - 8, xx + 8, 52, C.c4); t.hl(xx - 8, xx + 8, 57, C.k); }
  }
  // la vanne à volant sur la descente de gauche, et son manomètre
  balayerDisque(214, 172, 8, (y, a, b) => { t.pt(a, y, C.k); t.pt(b, y, C.k); for (let x = a + 1; x < b; x++) t.pt(x, y, y < 170 ? C.c5 : C.c3); });
  balayerDisque(214, 172, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.s1); });
  t.hl(209, 219, 172, C.c4); t.vl(214, 167, 177, C.c4);
  balayerDisque(228, 140, 7, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x === a || x === b ? C.k : C.s8); });
  t.ligne(228, 140, 232, 136, C.f1); t.pt(228, 140, C.k); t.hl(220, 224, 140, C.s2);
  // robinets qui gouttent
  for (const rx of [692, 1206]) { t.rect(rx - 3, 228, 7, 4, C.s6); t.rect(rx - 1, 232, 3, 3, C.s4); }
}

// ---------------------------------------------------------------------------
// Les passerelles rouillées
// ---------------------------------------------------------------------------
function passerelle(t, x0, x1, y) {
  for (let yy = y + 6; yy < y + 26; yy++) for (let x = x0; x <= x1; x++) t.teinte(x, yy, PAL, C.k, .45 * (1 - (yy - y - 6) / 20));
  for (let x = x0 + 20; x < x1; x += 102) {
    for (let k = 0; k < 34; k++) { t.pt(x + k, y + 6 + 34 - k, C.f5); t.pt(x + k + 1, y + 6 + 34 - k, C.f3); t.pt(x + k + 2, y + 6 + 34 - k, C.k); }
    t.rect(x - 2, y + 6, 4, 38, C.f3); t.vl(x - 2, y + 6, y + 43, C.f6);
  }
  for (let yy = y; yy < y + 7; yy++) for (let x = x0; x <= x1; x++) {
    let c = yy === y ? C.f6 : yy === y + 6 ? C.k : ((x >> 2) & 1) && yy > y + 1 ? C.s1 : C.f4;
    if (fbm(x * .1, yy * .5, 2, 13) > .66) c = c === C.f4 ? C.f5 : c;
    t.pt(x, yy, c);
  }
  for (let x = x0; x <= x1; x += 34) { t.vl(x, y - 22, y, C.f5); t.vl(x + 1, y - 22, y, C.f2); }
  for (const [yy, c1, c2] of [[y - 22, C.f6, C.f3], [y - 11, C.f5, C.f2]]) { t.hl(x0, x1 + 1, yy, c1); t.hl(x0, x1 + 1, yy + 1, c2); }
}
function peindrePasserelles(t) {
  passerelle(t, 196, 736, 112);
  forme(t, 560, 100, 572, 111, (x, y) => y === 100 ? C.s6 : x < 564 ? C.s5 : C.s3);
  forme(t, 300, 96, 312, 111, (x, y) => (y - 96) % 5 === 0 ? C.g1 : x < 304 ? C.g3 : C.g2);
  passerelle(t, 1400, 1700, 112);
  // l'échelle qui descend de la passerelle de droite
  for (let y = 112; y < SOL; y++) { t.pt(1440, y, C.f5); t.pt(1441, y, C.f2); t.pt(1458, y, C.f5); t.pt(1459, y, C.f2); if ((y - 112) % 12 === 6) { t.hl(1442, 1457, y, C.f6); t.hl(1442, 1457, y + 1, C.k); } }
}

// ---------------------------------------------------------------------------
// Le coffre-fort
// ---------------------------------------------------------------------------
const COF = { x0: 24, x1: 196, y0: 66, y1: 254, cx: 112, cy: 160, r: 64 };
function peindreCoffre(t) {
  const { x0, x1, y0, y1, cx, cy, r } = COF;
  forme(t, x0, y0, x1, y1, (x, y) => {
    const bordL = Math.min(x - x0, x1 - x, y - y0, y1 - y);
    let v = 70 + (fbm(x * .05, y * .05, 3, 21) - .5) * 24 - (x - x0) * .08;
    if (x > x1 - 14) v *= .6;
    if (bordL < 7) {
      const vv = bordL < 2 ? 200 : bordL < 5 ? 150 : 90;
      return CUIVRE.tramer(vv * 1.1, vv * .7, vv * .35, x, y, 2);
    }
    if (bordL === 9 && (x + y) % 10 === 0) return C.c4;
    v *= .9 + lumV(x, y) * .6;
    return ACIER.tramer(v * .9, v, v * .95, x, y, 2);
  });
  balayerDisque(cx, cy, r, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const d = Math.hypot(x - cx, y - cy) / r, an = Math.atan2(y - cy, x - cx);
      let c;
      if (d > .86) {
        const l = 150 - (y - cy) * .8 - (x - cx) * .4;
        c = CUIVRE.tramer(l * 1.1, l * .7, l * .35, x, y, 2);
        if (d > .97) c = C.k;
        if (Math.abs(d - .92) < .03 && Math.abs(Math.sin(an * 12)) < .12) c = C.c5;
      } else {
        let l = 60 + (1 - d) * 40 - (x - cx + y - cy) * .25;
        if (Math.abs(d - .7) < .02 || Math.abs(d - .5) < .02) l -= 30;
        if (Math.abs(d - .72) < .02 || Math.abs(d - .52) < .02) l += 30;
        c = ACIER.tramer(l * .9, l, l * .95, x, y, 2);
      }
      t.pt(x, y, c);
    }
  });
  for (const gy of [cy - 40, cy + 30]) { t.rect(x0 + 8, gy, 20, 12, C.k); t.rect(x0 + 9, gy + 1, 18, 10, C.c2); t.hl(x0 + 9, x0 + 26, gy + 1, C.c4); t.vl(x0 + 17, gy, gy + 11, C.k); }
  for (let k = 0; k < 3; k++) {
    const an = -Math.PI / 2 + k * Math.PI * 2 / 3 + .3;
    for (let s = 6; s < 36; s++) {
      const x = Math.round(cx + Math.cos(an) * s), y = Math.round(cy + Math.sin(an) * s);
      t.pt(x, y, C.c4); t.pt(x + 1, y, C.c2); t.pt(x, y + 1, C.c1);
    }
    balayerDisque(Math.round(cx + Math.cos(an) * 37), Math.round(cy + Math.sin(an) * 37), 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y < cy + Math.sin(an) * 37 - 1 ? C.c5 : C.c3); });
  }
  balayerDisque(cx, cy, 7, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, Math.hypot(x - cx + 2, y - cy + 2) < 3 ? C.c5 : C.c3); t.pt(a, y, C.k); t.pt(b, y, C.k); });
  texte(t, 'COFFRE 07', x0 + 46, y0 + 12, C.s1);
  texte(t, 'COFFRE 07', x0 + 45, y0 + 11, C.y2);
  t.rect(cx - 22, y1 - 30, 44, 12, C.k); t.rect(cx - 21, y1 - 29, 42, 10, C.c3);
  texte(t, 'FOSSES', cx - 11, y1 - 27, C.c0);
  for (let y = y0 + 4; y < y1 - 2; y++) { t.teinte(x1 - 2, y, PAL, C.v5, .7); t.teinte(x1 - 3, y, PAL, C.v4, .4); }
}

// ---------------------------------------------------------------------------
// Les cuves de Shimmer (celle de gauche est fêlée, elle fuit)
// ---------------------------------------------------------------------------
const CUVES = [{ x: 286, niv: 124, fele: true }, { x: 384, niv: 94, fele: false }];
const CV = { y0: 80, y1: 226, r: 40 };
const FISSURE = [[304, 150], [309, 158], [305, 166], [312, 176], [309, 186], [316, 196], [314, 204]];
function peindreCuves(t) {
  for (const V of CUVES) {
    const cx = V.x, { y0, y1, r } = CV;
    tuyauV(t, cx + 10, 56, y0 - 14, 3);
    for (let y = y0; y < y1; y++) for (let x = cx - r; x <= cx + r; x++) {
      const u = (x - cx) / r, n = Math.sqrt(Math.max(0, 1 - u * u));
      let c;
      if (y < V.niv) {
        const v = 26 + n * 16;
        c = VIOLET.tramer(v * .9, v * .6, v * 1.2, x, y, 2);
      } else {
        const sw = fbm(x * .06 + y * .02, y * .035, 3, 30 + cx);
        let v = 70 + n * 110 + (sw - .5) * 120 - (y - V.niv) * .15;
        if (sw > .64) v += 50;
        c = VIOLET.tramer(v * .8, v * .35, v, x, y, 2);
        if (y < V.niv + 3) c = y === V.niv ? C.v6 : C.v5;
      }
      if (Math.abs(u + .62) < .045 && y > y0 + 6 && (y % 23) < 17) c = y < V.niv ? C.v3 : C.v6;
      if (Math.abs(u - .74) < .03 && y > y0 + 10 && (y % 31) < 9) c = y < V.niv ? C.v2 : C.v5;
      if (Math.abs(u) > .95) c = C.v1;
      t.pt(x, y, c);
    }
    t.vl(cx - r - 1, y0, y1 - 1, C.k); t.vl(cx + r + 1, y0, y1 - 1, C.k);
    for (const yc of [y0 + 30, y0 + 86, y1 - 18]) for (let y = yc; y < yc + 5; y++) for (let x = cx - r - 2; x <= cx + r + 2; x++) {
      const u = (x - cx) / (r + 2), v = cyl(u) * 180 + (y === yc ? 40 : y === yc + 4 ? -60 : 0);
      t.pt(x, y, x === cx - r - 2 || x === cx + r + 2 ? C.k : ROUILLE.tramer(v * 1.05, v * .85, v * .75, x, y, 2));
    }
    for (const [ya, yb, cu] of [[y0 - 14, y0, true], [y1, SOL + 4, false]]) for (let y = ya; y < yb; y++) for (let x = cx - r - 6; x <= cx + r + 6; x++) {
      const u = (x - cx) / (r + 6), fy = y - ya;
      let v = cyl(u) * (cu ? 210 : 150);
      if (fy === 0) v += 60; else if (fy === 1) v += 25; else if (fy === 4 || fy === (yb - ya) - 4) v -= 45;
      if (!cu && (x - cx + 60) % 16 === 0 && fy > 5) v -= 40;
      t.pt(x, y, x === cx - r - 6 || x === cx + r + 6 || y === yb - 1 ? C.k : cu ? CUIVRE.tramer(v * 1.1, v * .66, v * .34, x, y, 2) : ACIER.tramer(v * .85, v, v * .95, x, y, 2));
    }
    t.rect(cx - 10, y1 + 8, 20, 6, C.k); t.rect(cx - 9, y1 + 9, Math.round(18 * (V.fele ? .45 : .9)), 4, C.v5);
    if (V.fele) {
      for (let i = 0; i < FISSURE.length - 1; i++) {
        t.ligne(FISSURE[i][0], FISSURE[i][1], FISSURE[i + 1][0], FISSURE[i + 1][1], C.v6);
        t.ligne(FISSURE[i][0] + 1, FISSURE[i][1], FISSURE[i + 1][0] + 1, FISSURE[i + 1][1], C.v2);
      }
      t.ligne(309, 158, 318, 154, C.v6); t.ligne(312, 176, 302, 180, C.v6); t.ligne(309, 186, 320, 190, C.v6);
      for (let y = 204; y < SOL + 4; y++) { const x = 314 + (y > 226 ? 1 : 0) + ((y >> 3) & 1); t.pt(x, y, C.v5); t.pt(x + 1, y, C.v4); t.pt(x - 1, y, y & 1 ? C.v3 : C.v6); }
    }
  }
  halo(t, 335, 150, 210, C.v4, .3, .95);
  halo(t, 335, 150, 90, C.v5, .18, .9);
}

// ---------------------------------------------------------------------------
// Caisses et fûts
// ---------------------------------------------------------------------------
function caisse(t, x0, y0, x1, y1, pochoir, graine) {
  forme(t, x0, y0, x1, y1, (x, y) => {
    const fx = x - x0, fy = y - y0, l = x1 - x0, h = y1 - y0;
    const cadre = fx < 5 || fx > l - 5 || fy < 5 || fy > h - 5;
    const diag = Math.abs((fx - 5) / (l - 10) - (fy - 5) / (h - 10)) * Math.min(l, h) < 3.5;
    let v = 100 + (hacher(Math.floor(fy / 9), graine, 41) - .5) * 26 + (fbm(x * .3, y * .05, 2, 42) - .5) * 20;
    if (!cadre && fy % 9 === 0) v = 40;
    if (cadre || diag) v += 26;
    if (fx === 5 || fy === 5) v -= 30;
    v *= .7 + lumA(x, y) * .7 + lumV(x, y) * .2 + lumG(x, y) * .15;
    return BOIS.tramer(v * 1.2, v * .9, v * .6, x, y, 2);
  });
  if (pochoir) {
    const lw = largeurTexte(pochoir, 2), xt = Math.round((x0 + x1 - lw) / 2), yt = Math.round((y0 + y1) / 2 - 5);
    glyphes3x5(pochoir, (gx, gy) => { if (hacher(gx, gy, graine) > .05) t.rect(xt + gx * 2, yt + gy * 2, 2, 2, C.b1); });
  }
}
function danger(t, cx, cy) {
  balayerPoly([[cx, cy - 18], [cx + 18, cy], [cx, cy + 18], [cx - 18, cy]], (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.y2); });
  for (let k = 0; k < 4; k++) t.hl(cx - 3 + (k === 3 ? 1 : 0), cx + 3 - (k === 3 ? 1 : 0), cy - 6 + k, C.k);
  t.pt(cx - 2, cy - 5, C.y2); t.pt(cx + 2, cy - 5, C.y2); t.hl(cx - 2, cx + 2, cy + 1, C.k); t.pt(cx - 1, cy + 2, C.k); t.pt(cx + 1, cy + 2, C.k);
}
function fut(t, fx, haut, vert) {
  forme(t, fx - 15, haut, fx + 15, SOL + 5, (x, y) => {
    const u = (x - fx) / 15, v = cyl(u) * 190 * (.75 + lumA(x, y) * .5 + lumG(x, y) * .2);
    const cercle = (y - haut) % 18 < 3;
    return vert ? (cercle ? ACIER.tramer(v, v * 1.1, v, x, y, 2) : VERT.tramer(v * .3, v * .8, v * .3, x, y, 2)) : (cercle ? ACIER.tramer(v, v * 1.1, v, x, y, 2) : ROUILLE.tramer(v * 1.1, v * .75, v * .5, x, y, 2));
  });
  balayerEllipse(fx, haut + 1, 13, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, vert ? C.g2 : C.f3); });
}
function peindreCaisses(t) {
  caisse(t, 446, 184, 522, SOL + 4, 'CHEM', 1);
  caisse(t, 524, 196, 598, SOL + 4, null, 2);
  caisse(t, 468, 128, 536, 183, 'ZAUN', 3);
  danger(t, 561, 224);
  fut(t, 620, 200, true); fut(t, 654, 210, false);
  for (let k = 0; k < 4; k++) t.vl(612 + k * 4, 202, 206 + ((k * 5) % 9), C.g4);
}

// ---------------------------------------------------------------------------
// La chaudière à piston : un gros cylindre de cuivre riveté, un hublot où bat
// un cœur de chemtech vert, des manomètres ; le piston bouge (image()).
// ---------------------------------------------------------------------------
const CHAUD = { x0: 806, x1: 946, y0: 74, cx: 876, hx: 876, hy: 158 };
function peindreChaudiere(t) {
  const { x0, x1, y0, cx, hx, hy } = CHAUD;
  forme(t, x0, y0, x1, SOL + 4, (x, y) => {
    const u = (x - cx) / ((x1 - x0) / 2);
    const dome = y0 + 22 * (1 - Math.sqrt(Math.max(0, 1 - u * u)));
    if (y < dome) return 0;
    let v = cyl(u) * 150 * (.75 + lumG(x, y) * .3) * (1 - lisse(170, 260, y) * .3);
    const ry = (y - y0) % 34;
    if (ry < 3) v *= ry === 0 ? 1.4 : .7;
    if (ry === 6 && (x - x0) % 6 === 0) v *= 1.6;
    const vert = fbm(x * .06, y * .04, 3, 120) > .69;
    return vert ? CUIVRE.tramer(v * .3, v * .72, v * .62, x, y, 2) : CUIVRE.tramer(v * 1.1, v * .66, v * .34, x, y, 2);
  });
  // le hublot : couronne boulonnée, verre vert
  balayerDisque(hx, hy, 30, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const d = Math.hypot(x - hx, y - hy), an = Math.atan2(y - hy, x - hx);
      let c;
      if (d > 23) { c = (x - hx + y - hy) < 0 ? C.c4 : C.c2; if (Math.abs(d - 26.5) < 1 && Math.abs(Math.sin(an * 5)) < .2) c = C.c5; if (d > 29) c = C.k; }
      else { const v = 120 + (23 - d) * 5 + (fbm(x * .1, y * .1, 2, 121) - .5) * 60; c = VERT.tramer(v * .35, v, v * .35, x, y, 2); if (d > 21.5) c = C.k; }
      t.pt(x, y, c);
    }
  });
  for (const [mx, my] of [[828, 222], [920, 222]]) {
    balayerDisque(mx, my, 8, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x === a || x === b ? C.k : C.s8); });
    t.ligne(mx, my, mx + 4, my - 5, C.f1); t.pt(mx, my, C.k);
  }
  texte(t, 'PRESSION', cx - 15, 198, C.c0);
  tuyauV(t, 836, 54, y0 + 8, 4);
  // le bloc du piston, à droite
  for (let y = 120; y < SOL + 4; y++) for (let x = 950; x < 990; x++) {
    const u = (x - 970) / 20, v = cyl(u) * 160;
    t.pt(x, y, x === 950 || x === 989 || y === SOL + 3 ? C.k : ACIER.tramer(v * .9, v, v * .95, x, y, 2));
  }
  t.rect(946, 186, 8, 10, C.c2); t.hl(946, 953, 186, C.c4);
  halo(t, hx, hy, 120, C.g4, .26, 1);
}

// ---------------------------------------------------------------------------
// L'étagère de fûts et de bidons, et les tags à la bombe au-dessus
// ---------------------------------------------------------------------------
function peindreEtagere(t) {
  const x0 = 1030, x1 = 1196;
  for (const mx of [x0, x1 - 6]) for (let y = 150; y < SOL + 4; y++) { t.pt(mx, y, C.f6); for (let k = 1; k < 5; k++) t.pt(mx + k, y, k < 3 ? C.f4 : C.f2); t.pt(mx + 5, y, C.k); }
  for (const ty of [150]) for (let y = ty; y < ty + 6; y++) for (let x = x0; x < x1; x++) t.pt(x, y, y === ty ? C.f6 : y === ty + 5 ? C.k : C.f4);
  // bidons sur la tablette
  for (let i = 0; i < 6; i++) {
    const bx = x0 + 16 + i * 26, h = 28 + (i % 3) * 5, vert = i % 2 === 0;
    forme(t, bx - 9, 150 - h, bx + 9, 149, (x, y) => {
      const u = (x - bx) / 9, v = cyl(u) * 170 * (.8 + lumG(x, y) * .3);
      return (y - 150 + h) < 4 ? ACIER.tramer(v, v * 1.1, v, x, y, 2) : vert ? VERT.tramer(v * .3, v * .8, v * .3, x, y, 2) : ROUILLE.tramer(v * 1.1, v * .75, v * .5, x, y, 2);
    });
    if (!vert) t.rect(bx - 5, 150 - h + 10, 10, 6, C.y2);
  }
  // caisses au sol devant
  caisse(t, x0 + 6, 200, x0 + 80, SOL + 4, 'HEX', 5);
  fut(t, x0 + 104, 208, true);
  caisse(t, x0 + 124, 214, x1, SOL + 4, null, 6);
  // les tags : un sourire de chat à dents pointues, des flèches, une
  // signature qui coule, en rose et cyan
  const tag = (x, y, c) => { t.pt(x, y, c); t.pt(x + 1, y, c); t.pt(x, y + 1, c); };
  const sx = 1110, sy = 80;
  for (let k = -40; k <= 40; k++) { const y = Math.round(sy + 22 - Math.pow(k / 40, 2) * 10); tag(sx + k, y, C.q2); }
  for (let k = -36; k <= 36; k += 6) { tag(sx + k, sy + 22 - Math.round(Math.pow(k / 40, 2) * 10), C.w); tag(sx + k + 2, sy + 25 - Math.round(Math.pow(k / 40, 2) * 10), C.w); }
  for (const s of [-1, 1]) {
    balayerEllipse(sx + s * 22, sy, 9, 6, (y, a, b) => { tag(a, y, C.q2); tag(b, y, C.q2); });
    t.rect(sx + s * 22 - 2, sy - 2, 4, 5, C.u2);
    for (let k = 0; k < 5; k++) tag(sx + s * (12 + k * 2), sy - 8 - k, C.q2);
  }
  for (let i = 0; i < 6; i++) { const dx = sx - 30 + i * 12, L = 4 + (i * 7) % 11; for (let k = 0; k < L; k++) t.pt(dx, sy + 26 + k, C.q2); }
  for (let k = 0; k < 30; k++) tag(1036 + k, 118 + Math.round(Math.sin(k * .2) * 3), C.u2);
  for (let k = 0; k < 6; k++) { tag(1066 - k, 118 - k, C.u2); tag(1066 - k, 118 + k, C.u2); }
  texte(t, 'BOUM', 1158, 116, C.u1, 2); texte(t, 'BOUM', 1157, 115, C.u2, 2);
  for (const [x, y] of [[1032, 60], [1196, 100], [1186, 52]]) { t.rect(x, y, 3, 3, C.q3); t.pt(x + 1, y + 3, C.q2); t.pt(x + 1, y + 4, C.q2); }
}

// ---------------------------------------------------------------------------
// La porte blindée défoncée (l'entrée du blaireau)
// ---------------------------------------------------------------------------
function dehors(t, x0, x1, y0, y1, graine) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const p = (y - y0) / (y1 - y0);
    let v = 50 + p * 120 + (fbm(x * .03, y * .05, 3, graine) - .5) * 40;
    const b = Math.floor((x - x0) / 17), top = y0 + 10 + hacher(b, 0, graine + 1) * 60;
    const plan2 = y > top && p < .8;
    if (plan2) v = 30 + p * 40;
    let c = VERT.tramer(v * .35, v, v * .35, x, y, 2);
    if (plan2 && (x - x0) % 17 > 3 && (x % 4 === 1) && (y % 7 === 2) && hacher(x, y, graine + 2) < .4) c = hacher(x, y, graine + 3) < .5 ? C.a3 : C.g5;
    t.pt(x, y, c);
  }
  for (let x = x0; x < x1; x++) { t.pt(x, y0 + 54 + Math.round(Math.sin(x * .03) * 2), C.g1); t.pt(x, y0 + 55 + Math.round(Math.sin(x * .03) * 2), C.g0); }
}
function peindrePorte(t) {
  const P = PORTE, dx = P.x0 - 760;
  dehors(t, P.x0, P.x1, P.y0, P.y1, 51);
  for (let y = 78; y < SOL + 2; y++) for (let x = 742 + dx; x < 898 + dx; x++) {
    if (x >= P.x0 && x < P.x1 && y >= P.y0) continue;
    const linteau = y < P.y0;
    const e = linteau ? Math.min(y - 78, P.y0 - 1 - y) : x < P.x0 ? Math.min(x - 742 - dx, P.x0 - 1 - x) : Math.min(x - P.x1, 897 + dx - x);
    let v = 90 + (e < 2 ? 50 : e > 14 ? -40 : 0) + (fbm(x * .1, y * .1, 2, 55) - .5) * 30;
    let c = ACIER.tramer(v * .9, v, v * .95, x, y, 2);
    if (linteau && y > 82 && y < 92) c = ((x + y) >> 3) & 1 ? C.y3 : C.k;
    if (!linteau && e === 9 && y % 14 === 0) c = C.s8;
    if (e === 0) c = C.k;
    t.pt(x, y, c);
  }
  for (const gy of [116, 210]) { t.rect(758 + dx, gy, 6, 12, C.s6); t.ligne(764 + dx, gy + 2, 772 + dx, gy - 4, C.s7); t.ligne(764 + dx, gy + 3, 772 + dx, gy - 3, C.s3); }
  balayerPoly([[880 + dx, 98], [880 + dx, 250], [852 + dx, 236], [848 + dx, 112]], (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const bosse = Math.exp(-(((x - 866 - dx) / 10) ** 2 + ((y - 170) / 22) ** 2));
      let v = 70 + (x - 848 - dx) / 32 * 60 - bosse * 50 + (fbm(x * .2, y * .1, 2, 56) - .5) * 20;
      if ((y - 98) % 38 < 2) v += 40;
      t.pt(x, y, ACIER.tramer(v * .9, v, v * .95, x, y, 2));
    }
  });
  t.ligne(848 + dx, 112, 852 + dx, 236, C.s8); t.ligne(848 + dx, 112, 880 + dx, 98, C.k); t.ligne(852 + dx, 236, 880 + dx, 250, C.k);
  // griffures géantes : entailles en fuseau, fond noir, lèvre basse claire
  const griffe = (xa, ya, xb, yb, ep) => {
    const n = Math.max(Math.abs(xb - xa), Math.abs(yb - ya));
    for (let i = 0; i <= n; i++) {
      const s = i / n, e = Math.round(ep * Math.sin(Math.PI * Math.min(1, s * 1.15)));
      const x = Math.round(xa + (xb - xa) * s), y = Math.round(ya + (yb - ya) * s);
      for (let d = -e; d <= e; d++) t.pt(x + d, y, d === e ? C.s8 : d === -e ? C.s6 : C.k);
    }
  };
  for (let k = 0; k < 3; k++) { griffe(854 + dx + k * 8, 138 + k * 5, 868 + dx + k * 6, 196 + k * 4, 2); griffe(700 + dx + k * 13, 150 + k * 4, 722 + dx + k * 11, 212 + k * 3, 2); }
  for (let k = 0; k < 3; k++) griffe(762 + dx + k * 14, 79, 784 + dx + k * 14, 95, 1);
  t.rect(772 + dx, 62, 98, 13, C.k); t.rect(773 + dx, 63, 96, 11, C.y2);
  texte(t, 'ACCES INTERDIT', 776 + dx, 66, C.k);
  t.pt(779 + dx, 64, C.k); t.pt(780 + dx, 63, C.k);
  halo(t, 1300, 190, 150, C.g4, .26, .9);
}

// ---------------------------------------------------------------------------
// Les bocaux de Shimmer saisis, entassés sous la passerelle de droite
// ---------------------------------------------------------------------------
function peindreBocaux(t) {
  caisse(t, 1480, 206, 1560, SOL + 4, null, 7);
  caisse(t, 1564, 196, 1640, SOL + 4, 'SAISI', 8);
  for (let i = 0; i < 7; i++) {
    const bx = 1488 + i * 11, by = 206, h = 14 + (i % 3) * 3;
    forme(t, bx - 4, by - h, bx + 4, by - 1, (x, y) => {
      if (y < by - h + 3) return C.s6;
      return Math.abs((x - bx) / 4 + .5) < .2 ? C.v6 : (y - by + h) % 5 === 0 ? C.v3 : C.v4;
    });
  }
  for (let i = 0; i < 5; i++) {
    const bx = 1574 + i * 14, by = 196, h = 16;
    forme(t, bx - 5, by - h, bx + 5, by - 1, (x, y) => {
      if (y < by - h + 3) return C.c3;
      return Math.abs((x - bx) / 5 + .5) < .2 ? C.v6 : C.v4;
    });
  }
  halo(t, 1550, 200, 90, C.v5, .22, 1.1);
}

// ---------------------------------------------------------------------------
// Le rideau de fer du quai (la sortie), à moitié levé
// ---------------------------------------------------------------------------
function peindreQuai(t) {
  const Q = QUAI;
  dehors(t, Q.x0, Q.x1, Q.y0, Q.y1, 131);
  for (let x = Q.x0; x < Q.x1; x++) { t.pt(x, 226, C.g4); t.pt(x, 227, C.g2); }
  // cadre à bandes de danger, caisson d'acier
  for (let y = Q.y0 - 16; y < SOL + 2; y++) for (let x = Q.x0 - 14; x < Q.x1 + 14; x++) {
    if (x >= Q.x0 && x < Q.x1 && y >= Q.y0) continue;
    const e = y < Q.y0 ? Math.min(y - Q.y0 + 16, Q.y0 - 1 - y) : x < Q.x0 ? Math.min(x - Q.x0 + 14, Q.x0 - 1 - x) : Math.min(x - Q.x1, Q.x1 + 13 - x);
    let c = ((x + y) >> 3) & 1 ? C.y2 : C.k;
    if (y < Q.y0) c = ACIER.tramer(110, 120, 115, x, y, 2);
    if (e === 0) c = C.k;
    t.pt(x, y, c);
  }
  // le rideau à lattes, levé jusqu'à ybas
  for (let y = Q.y0; y < Q.ybas; y++) for (let x = Q.x0; x < Q.x1; x++) {
    const l = (y - Q.y0) % 8;
    let v = 90 + (l === 0 ? 50 : l === 7 ? -50 : 0) + (fbm(x * .05, y * .2, 2, 132) - .5) * 30;
    if (fbm(x * .04, y * .04, 3, 133) > .64) v *= .7;
    t.pt(x, y, ROUILLE.tramer(v * .95, v, v * .9, x, y, 2));
  }
  t.hl(Q.x0, Q.x1 - 1, Q.ybas, C.k); t.hl(Q.x0, Q.x1 - 1, Q.ybas - 1, C.s7);
  t.rect(Q.x0 + 60, Q.ybas - 6, 16, 4, C.k); t.rect(Q.x0 + 61, Q.ybas - 5, 14, 2, C.y3);
  // panneau QUAI 3 et sa flèche
  t.rect(Q.x0 + 30, Q.y0 - 40, 76, 18, C.k); t.rect(Q.x0 + 31, Q.y0 - 39, 74, 16, C.g2);
  texte(t, 'QUAI 3', Q.x0 + 38, Q.y0 - 34, C.g6);
  for (let k = 0; k < 6; k++) t.vl(Q.x0 + 90 + k, Q.y0 - 36 + k, Q.y0 - 26 - k, C.g6);
  halo(t, (Q.x0 + Q.x1) / 2, 220, 130, C.g4, .24, 1.1);
  // le pilier d'acier qui ferme l'entrepôt à droite
  for (let y = 40; y < SOL + 4; y++) for (let x = 1902; x < W; x++) { const u = (x - 1911) / 9; t.pt(x, y, x === 1902 ? C.k : ACIER.tramer(cyl(u) * 120, cyl(u) * 130, cyl(u) * 125, x, y, 2)); }
}

// ---------------------------------------------------------------------------
// Le sol : dalles de béton gras, caillebotis, grilles, flaques
// ---------------------------------------------------------------------------
let FLAQUE = null;
function peindreSol(t) {
  FLAQUE = new Uint8Array(W * H);
  for (let y = SOL; y < H; y++) {
    const Z = solZ(y), tz = (Z - 40) / 5, iz = Math.floor(tz), fz = tz - iz, pz = 5 * (y + 300) * (y + 300) / 51000;
    for (let x = 0; x < W; x++) {
      const tx = (x + (iz & 1) * 45) / 90, ix = Math.floor(tx), fx = tx - ix;
      const h = hacher(ix, iz, 61);
      let v = 58 + (h - .5) * 10 + (fbm(x * .02, Z * .4, 3, 62) - .5) * 18;
      if (fbm(x * .012, Z * .25, 3, 63) > .62) v *= .84;
      let c;
      if (h < .06) {
        const gx = (x / 6) % 1, gz = ((Z - 40) / .35) % 1;
        v = gx < .35 || gz < .35 ? 70 : 18;
        c = ACIER.tramer(v * .9, v, v * .95, x, y, 2.4);
      } else {
        if (fx * 90 < 1.3 || fz * pz < 1.3) v = 26;
        else if (fz * pz < 2.6) v += 12;
        if (hacher(x, y, 64) < .02) v -= 18;
        v *= 1 - (y - SOL) / 1100;
        c = BETON.tramer(v * .95, v, v * .95, x, y, 2.4);
      }
      t.px[y * W + x] = c;
    }
  }
  for (const gx of [436, 1060, 1600]) for (let y = 404; y < 432; y++) for (let x = gx; x < gx + 88; x++) {
    const bord = y === 404 || y === 431 || x === gx || x === gx + 87;
    t.pt(x, y, bord ? C.s6 : (x - gx) % 6 < 2 ? C.s4 : C.k);
  }
  const flaques = [[318, 278, 90, 20, 'v'], [262, 300, 46, 10, 'v'], [1290, 300, 70, 14, 'g'], [1180, 470, 60, 12, 'g'], [150, 420, 50, 10, 'n'], [780, 520, 70, 12, 'n'], [1540, 280, 40, 8, 'v'], [1780, 300, 60, 12, 'g']];
  for (const [cx, cy, rx, ry, sorte] of flaques) {
    for (let y = cy - ry - 2; y <= cy + ry + 2; y++) for (let x = cx - rx - 4; x <= cx + rx + 4; x++) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry) + (fbm(x * .05, y * .12, 2, 65 + cx) - .5) * .5;
      if (d > 1) continue;
      let c;
      if (sorte === 'v') c = d > .9 ? C.v2 : d > .6 ? (bayer(x, y) < .5 ? C.v3 : C.v4) : C.v4;
      else if (sorte === 'g') c = d > .85 ? C.g1 : (bayer(x, y) < .35 ? C.g3 : C.g2);
      else c = d > .85 ? C.s2 : C.s1;
      if (sorte !== 'n' && Math.abs((x - cx) / rx * .8 - (y - cy) / ry * .3) < .05) c = sorte === 'v' ? C.v6 : C.g5;
      t.pt(x, y, c);
      if (d < .8) FLAQUE[y * W + x] = sorte === 'v' ? 1 : sorte === 'g' ? 2 : 3;
    }
  }
  t.hl(0, W - 1, SOL, C.s6); t.hl(0, W - 1, SOL + 1, C.k);
  // la lumière au sol
  halo(t, 335, SOL + 40, 230, C.v4, .3, 2.4);
  halo(t, 876, SOL + 30, 160, C.g4, .2, 2.4);
  halo(t, 1550, SOL + 24, 110, C.v4, .2, 2.4);
  for (const L of LAMPES) halo(t, L.x, SOL + 30, 120, C.a4, .12, 2.6);
  for (const [x0, x1] of [[PORTE.x0, PORTE.x1], [QUAI.x0, QUAI.x1]]) for (let y = SOL + 2; y < H; y++) {
    const d = y - SOL;
    const xa = x0 - d * .55, xb = x1 + d * .15;
    for (let x = Math.floor(xa - 20); x <= xb + 20; x++) {
      if (x < 0 || x >= W) continue;
      const bordk = x < xa ? 1 - (xa - x) / 20 : x > xb ? 1 - (x - xb) / 20 : 1;
      const k = .4 * bordk * Math.exp(-d / 170);
      if (k > .04) t.teinte(x, y, PAL, C.g4, k);
    }
  }
  for (const [a, b] of [[COF.x0 - 2, COF.x1 + 10], [240, 430], [440, 676], [800, 994], [1030, 1200], [1476, 1646]]) for (let x = a; x < b; x++) for (let k = 0; k < 10; k++) t.teinte(x, SOL + 4 + k, PAL, C.k, .5 * (1 - k / 10));
}

// ---------------------------------------------------------------------------
// Premier plan : le battant arraché qui gît devant la porte, gravats, chaîne
// ---------------------------------------------------------------------------
function peindrePremierPlan(t) {
  const dx = 466;
  balayerPoly([[862 + dx, 286], [948 + dx, 274], [958 + dx, 322], [872 + dx, 336]], (y, a, b) => {
    for (let x = a; x <= b; x++) {
      let v = 78 + (fbm(x * .15, y * .2, 2, 71) - .5) * 30 - Math.exp(-(((x - 905 - dx) / 14) ** 2 + ((y - 305) / 8) ** 2)) * 40;
      if (((x - 862) + (y - 286) * 2) % 28 < 2) v += 30;
      t.pt(x, y, ACIER.tramer(v * .9, v, v * .95, x, y, 2));
    }
  });
  t.ligne(862 + dx, 286, 948 + dx, 274, C.s8); t.ligne(872 + dx, 336, 958 + dx, 322, C.k); t.ligne(862 + dx, 286, 872 + dx, 336, C.k); t.ligne(948 + dx, 274, 958 + dx, 322, C.s3);
  for (let k = 0; k < 3; k++) t.ligne(880 + dx + k * 10, 292, 892 + dx + k * 10, 326, C.s8);
  for (let x = 866 + dx; x < 960 + dx; x++) for (let k = 0; k < 5; k++) t.teinte(x, 337 + k - Math.round((x - 866 - dx) * .15), PAL, C.k, .5 * (1 - k / 5));
  for (let i = 0; i < 30; i++) {
    const x = 1190 + Math.floor(hacher(i, 0, 72) * 80), y = 256 + Math.floor(hacher(i, 1, 72) * 26), s = 1 + Math.floor(hacher(i, 2, 72) * 3);
    t.rect(x, y, s + 1, s, C.f4); t.hl(x, x + s, y, C.f6); t.hl(x, x + s, y + s, C.k);
  }
  for (let k = 0; k < 22; k++) {
    const x = 22 + k * 8, y = Math.round(566 + Math.sin(k * .45) * 8);
    for (let j = 0; j < 12; j++) t.teinte(x + j - 2, y + 5, PAL, C.k, .5);
    if (k & 1) {
      balayerEllipse(x + 4, y, 6, 4, (yy, a, b) => { t.pt(a, yy, C.k); t.pt(b, yy, C.k); for (let xx = a + 1; xx < b; xx++) t.pt(xx, yy, yy < y - 2 ? C.s7 : yy > y + 2 ? C.s3 : C.s5); });
      balayerEllipse(x + 4, y, 3, 1, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, C.k); });
    } else {
      t.rect(x - 1, y - 2, 11, 5, C.k); t.hl(x, x + 8, y - 1, C.s7); t.hl(x, x + 8, y, C.s5); t.hl(x, x + 8, y + 1, C.s3);
    }
  }
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
const CHAINES = [{ x: 152, L: 120, ph: 0 }, { x: 436, L: 70, ph: 1.7 }, { x: 664, L: 132, ph: 3.1 }, { x: 716, L: 96, ph: 4.4 }, { x: 1000, L: 60, ph: 2.2 }, { x: 1680, L: 110, ph: 5.1 }, { x: 1868, L: 150, ph: 3.7 }];
function chaines(t, temps) {
  for (const Ch of CHAINES) {
    const a = Math.sin(temps * .9 + Ch.ph) * .035 + Math.sin(temps * 2.3 + Ch.ph) * .008;
    let xb = Ch.x, yb = 40;
    for (let s = 0; s < Ch.L; s += 3) {
      const x = Math.round(Ch.x + Math.sin(a) * s), y = 40 + s;
      if ((s / 3) & 1) { t.pt(x, y, C.s6); t.pt(x, y + 1, C.s7); t.pt(x, y + 2, C.s3); }
      else { t.pt(x - 1, y, C.s5); t.pt(x + 1, y, C.s3); t.pt(x - 1, y + 1, C.s5); t.pt(x + 1, y + 1, C.s3); t.pt(x, y + 2, C.s4); }
      xb = x; yb = y + 3;
    }
    t.vl(xb, yb, yb + 6, C.s7); t.pt(xb + 1, yb + 6, C.s7); t.pt(xb + 2, yb + 5, C.s7); t.pt(xb + 2, yb + 4, C.s6); t.pt(xb - 1, yb + 7, C.s3); t.pt(xb, yb + 7, C.s5); t.pt(xb + 1, yb + 7, C.s5);
  }
}
function lampe(t, temps, L, n) {
  const f = Math.floor(temps * 15);
  const eteinte = hacher(f, n, 81) < .07 || (hacher(Math.floor(temps * 2), 1 + n, 81) < .12 && (f & 1));
  const { x, y } = L;
  t.vl(x, 40, y - 10, C.k); t.vl(x + 1, 40, y - 10, C.s4);
  for (let k = 0; k < 10; k++) { const d = 3 + k; t.hl(x - d, x + d + 1, y - 10 + k, k === 9 ? C.k : k < 2 ? C.s6 : C.s4); t.pt(x - d, y - 10 + k, C.k); t.pt(x + d + 1, y - 10 + k, C.k); }
  const cb = eteinte ? C.a1 : C.a4, cm = eteinte ? C.f3 : C.a3;
  balayerDisque(x, y + 3, 4, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, Math.hypot(xx - x + 1, yy - y - 2) < 2 ? cb : cm); });
  for (const dx of [-5, -2, 2, 5]) t.vl(x + dx + (dx > 0 ? 1 : 0), y, y + 8, C.s2);
  t.hl(x - 4, x + 5, y + 9, C.s2);
  if (!eteinte) {
    const k = .16 + .05 * Math.sin(temps * 30);
    for (let yy = y - 2; yy < y + 60; yy += 2) for (let xx = x - 70; xx <= x + 70; xx += 2) {
      const d = Math.hypot(xx - x, (yy - y - 6) * 1.3) / 70;
      if (d < 1 && d > .12) t.teinte(xx + ((yy >> 1) & 1), yy, PAL, C.a4, k * (1 - d));
    }
  }
}
function cuves(t, temps) {
  for (let i = 0; i < CUVES.length; i++) {
    const V = CUVES[i], cx = V.x;
    for (let b = 0; b < 12; b++) {
      const per = 2.2 + hacher(i, b, 90) * 2.4, q = (temps / per + hacher(i, b, 91)) % 1;
      const y = Math.round(CV.y1 - 4 - q * (CV.y1 - V.niv - 8));
      const x = Math.round(cx + (hacher(i, b, 92) - .5) * 56 + Math.sin(temps * 2.4 + b) * 2);
      if (hacher(i, b, 93) < .3) { t.pt(x, y - 1, C.v6); t.pt(x - 1, y, C.v6); t.pt(x + 1, y, C.v5); t.pt(x, y + 1, C.v5); t.pt(x, y, C.v3); }
      else t.pt(x, y, C.v6);
    }
    for (let x = cx - 37; x <= cx + 37; x++) {
      const dy = Math.round(Math.sin(x * .3 + temps * 4 + i) * 1.2);
      if (dy < 0) t.pt(x, V.niv - 1, C.v5); else if (dy > 0) t.pt(x, V.niv + 1, C.v6);
    }
    const k = .1 + .07 * Math.sin(temps * 1.8 + i * 2.4);
    for (let y = V.niv + 4; y < CV.y1; y += 2) for (let x = cx - 34; x <= cx + 34; x += 2) t.teinte(x + ((y >> 1) & 1), y, PAL, C.v6, k);
  }
}
// La chaudière : le cœur vert bat, le piston monte et descend, la soupape siffle.
function chaudiere(t, temps) {
  const { hx, hy } = CHAUD;
  const bat = Math.pow(Math.max(0, Math.sin(temps * 3.2)), 4);
  const r = 8 + bat * 6;
  balayerDisque(hx, hy, r, (y, a, b) => { for (let x = a; x <= b; x++) { const d = Math.hypot(x - hx, y - hy) / r; t.pt(x, y, d < .4 ? C.g6 : d < .75 ? C.g5 : (bayer(x, y) < .5 ? C.g4 : C.g5)); } });
  for (let i = 0; i < 8; i++) {
    const an = temps * 1.5 + i * Math.PI / 4, rr = 14 + Math.sin(temps * 2 + i) * 3;
    t.pt(Math.round(hx + Math.cos(an) * rr), Math.round(hy + Math.sin(an) * rr), C.g6);
  }
  const p = Math.sin(temps * 3.2), yp = Math.round(150 + p * 16);
  for (let y = yp; y < 186; y++) { t.pt(968, y, C.s8); t.pt(969, y, C.s7); t.pt(970, y, C.s5); t.pt(971, y, C.s3); }
  t.rect(958, yp - 8, 24, 8, C.k); t.rect(959, yp - 7, 22, 6, C.c3); t.hl(959, 980, yp - 7, C.c5);
  t.ligne(958, yp - 4, 940, 120 + Math.round(p * 4), C.c2); t.ligne(958, yp - 3, 940, 121 + Math.round(p * 4), C.c1);
  const u = temps % 2.6;
  if (u < .9) {
    for (let i = 0; i < 9; i++) {
      const q = u / .9 - i * .06;
      if (q < 0 || q > 1) continue;
      const x = CHAUD.cx + 30 + Math.sin(temps * 3 + i) * 2, y = 92 - q * 50, rr = 2 + q * 9;
      for (let yy = Math.floor(y - rr); yy <= y + rr; yy++) for (let xx = Math.floor(x - rr); xx <= x + rr; xx++) {
        const d = ((xx - x) ** 2 + (yy - y) ** 2) / (rr * rr);
        if (d < 1 && !((xx + yy) & 1)) t.teinte(xx, yy, PAL, C.s8, .55 * (1 - q) * (1 - d));
      }
    }
  }
}
const GOUTTES = [
  { x: 315, y0: SOL + 4, y1: 276, per: 1.1, c: C.v5, c2: C.v6, ph: 0 },
  { x: 692, y0: 235, y1: SOL + 6, per: 1.7, c: C.s7, c2: C.s8, ph: .3 },
  { x: 540, y0: 56, y1: 128, per: 2.3, c: C.g4, c2: C.g6, ph: .6 },
  { x: 120, y0: 56, y1: 66, per: 2.9, c: C.s7, c2: C.s8, ph: .1 },
  { x: 1206, y0: 235, y1: SOL + 6, per: 1.3, c: C.s7, c2: C.s8, ph: .45 },
  { x: 1590, y0: 66, y1: 106, per: 2.1, c: C.g4, c2: C.g6, ph: .2 }
];
function gouttes(t, temps) {
  for (const G of GOUTTES) {
    const u = ((temps / G.per + G.ph) % 1) * G.per;
    const tomber = Math.sqrt(2 * (G.y1 - G.y0) / 500);
    if (u < .45) {
      t.pt(G.x, G.y0, G.c); if (u > .22) t.pt(G.x, G.y0 + 1, G.c2);
    } else if (u < .45 + tomber) {
      const s = u - .45, y = Math.round(G.y0 + 250 * s * s);
      t.pt(G.x, y, G.c2); t.pt(G.x, y - 1, G.c); t.pt(G.x, y - 2, G.c);
    } else if (u < .45 + tomber + .16) {
      const s = (u - .45 - tomber) / .16;
      const r = Math.round(1 + s * 5);
      t.pt(G.x - r, G.y1 - Math.round(2 - s * 2), G.c2); t.pt(G.x + r, G.y1 - Math.round(2 - s * 2), G.c2);
      if (s < .5) { t.pt(G.x - 1, G.y1 - 3, G.c); t.pt(G.x + 1, G.y1 - 3, G.c); }
      t.pt(G.x - r - 1, G.y1, G.c); t.pt(G.x + r + 1, G.y1, G.c);
    }
  }
}
function vapeur(t, temps) {
  const u = temps % 3.2;
  for (let i = 0; i < 10; i++) {
    const q = ((u / 1.6) - i * .05);
    if (q < 0 || q > 1) continue;
    const x = 222 + q * 70 + Math.sin(temps * 2 + i) * 3, y = 172 - q * 40 - q * q * 30, r = 2 + q * 12;
    const k = .55 * (1 - q), r2 = r * r;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
      const d = ((xx - x) ** 2 + (yy - y) ** 2) / r2;
      if (d >= 1 || ((xx + yy) & 1)) continue;
      t.teinte(xx, yy, PAL, C.s8, k * (1 - d));
    }
  }
}
function flux(t, temps) {
  const dec = Math.floor(temps * 40);
  for (const T of TUBES) for (let x = T.x0 + 1; x < T.x1; x++) {
    if ((x - T.x0) % 60 < 4) continue;
    const m = (x + dec) % 26;
    if (m < 5) { t.pt(x, T.y - 1, C.g6); t.pt(x, T.y, C.g5); }
    else if (m === 13 || m === 14) t.pt(x, T.y + 2, C.g5);
  }
}
// Le brouillard vert entre par la porte et par le quai, en volutes
const MOTES = [];
for (let i = 0; i < 110; i++) MOTES.push([hacher(i, 0, 101), hacher(i, 1, 101), hacher(i, 2, 101), i % 2 ? 1360 : 1848]);
function brouillard(t, temps) {
  for (let i = 0; i < MOTES.length; i++) {
    const [a, b, c, x0] = MOTES[i];
    const per = 7 + c * 6, q = ((temps / per) + a) % 1;
    const x = Math.round(x0 - q * (260 + b * 220) + Math.sin(temps * .7 + i) * 6);
    const y = Math.round(110 + b * 160 + Math.sin(temps * .5 + i * 1.3) * 10 + q * 40);
    const vie = Math.sin(q * Math.PI);
    if (vie < .2) continue;
    t.teinte(x, y, PAL, i % 5 === 0 ? C.g6 : C.g5, .6 * vie);
    if (i % 3 === 0) t.teinte(x + 1, y, PAL, C.g4, .4 * vie);
  }
  for (const [x0, x1, y0, y1] of [[PORTE.x0, 1328, PORTE.y0, PORTE.y1], [QUAI.x0, QUAI.x1, QUAI.ybas + 1, QUAI.y1]]) for (let y = y0; y < y1; y += 2) {
    const off = Math.round(temps * 12 + y * .3) % 40;
    for (let x = x0 + ((y >> 1) & 1); x < x1; x += 2) {
      const n = Math.sin((x + off) * .16) + Math.sin(y * .11 - temps * .9);
      if (n > 1.1) t.teinte(x, y, PAL, C.g5, .25);
    }
  }
}
const ECLATS = [];
function scintille(t, temps) {
  for (const [x, y, ph, c] of ECLATS) {
    const v = Math.sin(temps * 2.2 + ph);
    if (v > .75) { t.pt(x, y, c); if (v > .92) { t.pt(x - 1, y, c); t.pt(x + 1, y, c); } }
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreSol(t);
  peindreTuyaux(t);
  peindrePasserelles(t);
  peindreCoffre(t);
  peindreCuves(t);
  peindreCaisses(t);
  peindreChaudiere(t);
  peindreEtagere(t);
  peindrePorte(t);
  peindreBocaux(t);
  peindreQuai(t);
  for (const L of LAMPES) halo(t, L.x, L.y + 40, 150, C.a3, .2, 1);
  peindrePremierPlan(t);
  // assombrir le haut et le bas (pas de vignette sur les côtés : la caméra défile)
  for (let y = 0; y < H; y++) {
    const k = Math.max(lisse(440, 640, y), 1 - lisse(0, 90, y)) * .5;
    if (k > .05) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.s0, k);
  }
  for (let i = 0; i < 900 && ECLATS.length < 50; i++) {
    const x = Math.floor(hacher(i, 0, 111) * W), y = SOL + Math.floor(hacher(i, 1, 111) * (H - SOL));
    const f = FLAQUE[y * W + x];
    if (f === 1 || f === 2) ECLATS.push([x, y, hacher(i, 2, 111) * 6.3, f === 1 ? C.v6 : C.g6]);
  }
  FOND = t;
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    cuves(t, temps);
    flux(t, temps);
    chaudiere(t, temps);
    chaines(t, temps);
    LAMPES.forEach((L, n) => lampe(t, temps, L, n));
    gouttes(t, temps);
    vapeur(t, temps);
    brouillard(t, temps);
    scintille(t, temps);
    return t;
  }
  return { image };
}
